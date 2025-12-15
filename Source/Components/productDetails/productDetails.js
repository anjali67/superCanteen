import React, { useEffect, useState, useCallback, useMemo, useRef } from 'react';
import {
  View,
  ScrollView,
  Text,
  ActivityIndicator,
  RefreshControl,
  Pressable
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProductById } from '../../redux/slices/productDetailSlice';
import { formatProductDetailData, stripHtml } from '../../utils/dataFormatters';
import { styles } from './styles';
import CustomHeader from '../CustomHeader';
import HorizontalLine from '../../otherComponents/home/horizontalLine';
import BottomPurchaseBar from '../../otherComponents/bottomPurchase';
import CustomSimilarProducts from '../order/similarProducts/customSimilarProdcuts';
import AddressRow from '@components/CustomAddressRow';
import { CurruncyRupees } from '../../../assets/Icons/svgIcons/currencyRupees';
import CustomProductDetailsData from '@components/CustomProductDetailsData';
import Description from './description';
import CustomZoomCasual from './zommableImage/customZoomCasual';
import { fetchProductsBySubcategory } from '../../redux/slices/subCategoryProductSlice';
import { formateSubCategoryProducts } from '../../utils/dataFormatters';
import { addToCart } from '../../redux/slices/cartSlice';
import CustomSearch from '../../Components/searchInput';
import { AddToCartAnimation } from '../../otherComponents/addToCartAnimation';
import VariantSelector from './variantSelector';
import { IMGURL } from '../../utils/dataFormatters';
import CouponSection from './couponSection';
import Share from 'react-native-share';
import { showMessage } from 'react-native-flash-message';
import ContentSkeletonLoader from '@components/Common/contentSkeletonLoader';
import { calculateProductPrice } from '../../utils/helper'
import { ReturnsSection } from '../../otherComponents/home/returnsSection'
import PackSize from './packSize';
import QuantitySelector from './quantitySelector';

// Memoized components to prevent unnecessary re-renders
const MemoizedCustomHeader = React.memo(CustomHeader);
const MemoizedHorizontalLine = React.memo(HorizontalLine);
const MemoizedCustomZoomCasual = React.memo(CustomZoomCasual);
const MemoizedDescription = React.memo(Description);
const MemoizedPackSize = React.memo(PackSize);
const MemoizedVariantSelector = React.memo(VariantSelector);
const MemoizedCouponSection = React.memo(CouponSection);
const MemoizedAddressRow = React.memo(AddressRow);
const MemoizedCustomProductDetailsData = React.memo(CustomProductDetailsData);
const MemoizedReturnsSection = React.memo(ReturnsSection);
const MemoizedCustomSimilarProducts = React.memo(CustomSimilarProducts);
const MemoizedBottomPurchaseBar = React.memo(BottomPurchaseBar);

const ProductDetails = ({ navigation, route }) => {
  const { productId } = route?.params;
  const dispatch = useDispatch();
  const { product, loading, error } = useSelector(state => state.productDetail);
  const [refreshing, setRefreshing] = useState(false);
  const [addToCartLoading, setAddtoCartLoading] = useState(false);
  const [showAnimation, setShowAnimation] = useState(false);
  const [animationKey, setAnimationKey] = useState(0);
  const [animationImage, setAnimationImage] = useState(null);
  const [selectionError, setSelectionError] = useState(null);
  const [localAppliedCoupon, setLocalAppliedCoupon] = useState(null);
  const cartItems = useSelector(state => state.cart.items);
  const [selectedQuantity, setSelectedQuantity] = useState(1);
  const productData = product?.product;

  // FIX: Clear previous product data when productId changes
  const [currentProductId, setCurrentProductId] = useState(productId);
  const [localProductData, setLocalProductData] = useState(null);

  const [selectedVariant, setSelectedVariant] = useState(null);
  const subCategoryProducts = useSelector(
    state => state.subCategoryProducts.productsBySubcategory[productData?.subCategory] || []
  );
  const similarLoading = useSelector(state => state.subCategoryProducts.loading);
  const similarError = useSelector(state => state.subCategoryProducts.error);
  const { user } = useSelector(state => state.auth);
  const didSetDefaultVariant = useRef(false);
  const variantRef = useRef(null);
  const prevProductId = useRef(null);

  // FIX: Reset all local state when productId changes
  useEffect(() => {
    if (productId !== currentProductId) {
      setCurrentProductId(productId);
      setLocalProductData(null);
      setSelectedVariant(null);
      setLocalAppliedCoupon(null);
      setSelectionError(null);
      variantRef.current = null;
      didSetDefaultVariant.current = false;
      prevProductId.current = productId;
    }
  }, [productId]);

    // Reset quantity when product or variant changes
  useEffect(() => {
    setSelectedQuantity(1);
  }, [localProductData?._id, selectedVariant?._id]);

  // FIX: Update local product data only when we have fresh data
  useEffect(() => {
    if (product?.product && product.product._id === productId) {
      setLocalProductData(product.product);
    }
  }, [product, productId]);

  // Set default variant when product data loads
  useEffect(() => {
    if (localProductData?.productType === "WeightPack") {
      if (Array.isArray(localProductData?.flatVariants) && localProductData?.flatVariants.length > 0) {
        setSelectedVariant(localProductData?.flatVariants[0]);
      } else {
        setSelectedVariant(null);
      }
    }
  }, [localProductData]);

  // Get image URLs for display - memoized
  const getImageUrls = useCallback((images) => {
    if (!images || !Array.isArray(images)) return [];
    return images.map(img => {
      const url = img?.url || img;
      return url?.startsWith('http') ? url : `${IMGURL}${url}`;
    }).filter(Boolean);
  }, [IMGURL]);

  const imagesToShow = useMemo(() => {
    // If we have a selected variant with images, use those
    if (selectedVariant?.images?.length) {
      return getImageUrls(selectedVariant.images);
    }

    // Otherwise use product images
    return getImageUrls(localProductData?.images);
  }, [localProductData, selectedVariant, getImageUrls]);

 const hasVariants = useMemo(() => {
  const hasColorVariants =
    Array.isArray(localProductData?.colorVariants) && localProductData.colorVariants.length > 0;

  const hasFlatVariants =
    Array.isArray(localProductData?.flatVariants) && localProductData.flatVariants.length > 0;

  return hasColorVariants || hasFlatVariants;
}, [localProductData]);

  const flattenedVariants = useMemo(() => {
    if (!hasVariants) return [];
    return localProductData.colorVariants.flatMap(colorVar =>
      colorVar.sizes.map(size => ({
        colorCode: colorVar.code,
        colorName: colorVar.name,
        images: colorVar.images,
        ...size
      }))
    );
  }, [localProductData, hasVariants]);

  const getPriceDetails = useCallback(
    (variant = hasVariants ? selectedVariant : null) => {
      return calculateProductPrice(localProductData, variant, localAppliedCoupon,selectedQuantity);
    },
    [localProductData, selectedVariant, localAppliedCoupon, hasVariants,selectedQuantity]
  );

  useEffect(() => {
    if (hasVariants && flattenedVariants.length > 0 && !selectedVariant) {
      setSelectedVariant(flattenedVariants[0]);
    }
  }, [flattenedVariants, hasVariants]);

  const handleVariantChange = useCallback((variant) => {
    setSelectedVariant(variant);
    variantRef.current = variant;
    setSelectionError(null);
  }, []);

  // Share product - memoized
  const shareWithImage = useCallback(async () => {
    if (!localProductData) return;
    
    const shareOptions = {
      title: localProductData?.name,
      message: stripHtml(localProductData?.description),
      urls: [imagesToShow].flat(),
    };
    try {
      await Share.open(shareOptions);
    } catch (err) {
      console.log(err);
    }
  }, [localProductData, imagesToShow]);



 const OnAddToCart = useCallback((item) => {
  console.log("OnAddtOCart Called with item:", item)
  try {
    const selectedItem = item || localProductData;
    if (!selectedItem) return;

    // quick guards
    if (selectedItem.outOfStock) {
      showMessage({ message: 'This product is currently unavailable', type: 'danger' });
      return;
    }

    const hasFlatVariants = Array.isArray(selectedItem?.flatVariants) && selectedItem.flatVariants.length > 0;
    const hasColorVariants = Array.isArray(selectedItem?.colorVariants) && selectedItem.colorVariants.length > 0;

    // finalVariant will be normalized to always include _id, images, countInStock, type
    let finalVariant = null;
    let variantStock = 0;
    let variantOutOfStock = false;

    // ---------- FLAT VARIANTS ----------
    if (hasFlatVariants) {

  // 1️⃣ MATCH the selected flat variant  
  const matchedFlat = selectedVariant && selectedVariant._id
    ? selectedItem.flatVariants.find(v => v._id === selectedVariant._id)
    : selectedItem.flatVariants[0];

  finalVariant = {
    ...matchedFlat,
    _id: matchedFlat?._id,
    images: matchedFlat?.images || selectedItem.images || [],
    type: 'WeightPack'
  };

  variantStock = matchedFlat?.countInStock ?? 0;
  variantOutOfStock = variantStock <= 0;

  console.log("[Flat] selected:", matchedFlat);

  // ---------------------------
  // 2️⃣ Flat variant ordering rules
  // ---------------------------

  // Minimum order from variant → fallback to product → fallback to 1
  const minOrder = 
    matchedFlat?.minOrderQuantity && Number(matchedFlat.minOrderQuantity) > 0
      ? Number(matchedFlat.minOrderQuantity)
      : (selectedItem.minOrderQuantity && Number(selectedItem.minOrderQuantity) > 0
          ? Number(selectedItem.minOrderQuantity)
          : 1);

  // Maximum order from variant → fallback to product → fallback to stock
  const maxOrder =
    matchedFlat?.maxOrderQuantity && Number(matchedFlat.maxOrderQuantity) > 0
      ? Number(matchedFlat.maxOrderQuantity)
      : (selectedItem.maxOrderQuantity && Number(selectedItem.maxOrderQuantity) > 0
          ? Number(selectedItem.maxOrderQuantity)
          : variantStock);

  // Cannot exceed available stock
  const effectiveMax = Math.min(maxOrder, variantStock);

  console.log("[FlatVariant] stock:", variantStock,
    "minOrder:", minOrder, "maxOrder:", maxOrder,
    "effectiveMax:", effectiveMax,
    "selectedQuantity(raw):", selectedQuantity);

  // 3️⃣ OUT OF STOCK check
  if (variantStock <= 0 || effectiveMax <= 0) {
    showMessage({ message: 'This variant is out of stock', type: 'danger' });
    return;
  }

  // 4️⃣ MIN ORDER > STOCK
  if (minOrder > variantStock) {
    showMessage({
      message: `Only ${variantStock} available. Minimum order is ${minOrder}.`,
      type: 'danger'
    });
    return;
  }

  // 5️⃣ Validate USER quantity (Amazon style)
  let effectiveQty = Number(selectedQuantity) || 1;

  if (effectiveQty < minOrder) {
    showMessage({
      message: `You must order at least ${minOrder} for this variant.`,
      type: 'danger'
    });
    return;
  }

  if (effectiveQty > effectiveMax) {
    showMessage({
      message: `You can order maximum ${effectiveMax} of this variant.`,
      type: 'danger'
    });
    return;
  }

  // 6️⃣ Low stock hint — Amazon style
  const existingCartItem = cartItems.find(
    ci =>
      (ci.product?._id === selectedItem._id || ci.product === selectedItem._id) &&
      ci.variantId === matchedFlat._id
  );

  const alreadyInCart = existingCartItem?.qty || 0;
  const remainingAfterCart = Math.max(0, variantStock - alreadyInCart);

  const lowStockThreshold = matchedFlat?.variantStockThreshold || 5;

  if (remainingAfterCart > 0 && remainingAfterCart <= lowStockThreshold) {
    showMessage({
      message: `Only ${remainingAfterCart} left in this variant. Order soon.`,
      type: 'warning'
    });
  }

  // 7️⃣ store calculated qty
  finalVariant._effectiveQty = effectiveQty;
}


    // ---------- COLOR + SIZE VARIANTS ----------
   else if (hasColorVariants) {

  // -----------------------------------
  // 1️⃣ Identify matched color + size
  // -----------------------------------
  let matchedColor = null;
  let matchedSize = null;

  // Case A: selectedVariant contains color object
  if (selectedVariant && selectedVariant.color) {
    matchedColor = selectedItem.colorVariants.find(c =>
      (selectedVariant.color._id && c._id === selectedVariant.color._id) ||
      (selectedVariant.color.name && c.name === selectedVariant.color.name)
    );
  }

  // Case B: selectedVariant is a size object or ID
  if (!matchedColor && selectedVariant && selectedVariant._id) {
    for (const c of selectedItem.colorVariants) {
      const s = c.sizes?.find(sz => sz._id === selectedVariant._id);
      if (s) {
        matchedColor = c;
        matchedSize = s;
        break;
      }
    }
  }

  // Case C: selectedVariant is a plain ID
  if (!matchedSize && typeof selectedVariant === 'string') {
    for (const c of selectedItem.colorVariants) {
      const s = c.sizes?.find(sz => sz._id === selectedVariant);
      if (s) {
        matchedColor = c;
        matchedSize = s;
        break;
      }
    }
  }

  // Case D: No selection → default to first
  if (!matchedColor) matchedColor = selectedItem.colorVariants[0];
  if (!matchedSize) matchedSize = matchedColor?.sizes?.[0];

  if (!matchedSize) {
    showMessage({ message: 'Invalid size selection', type: 'danger' });
    console.warn('No matching size found');
    return;
  }

  // -----------------------------------
  // 2️⃣ Build finalVariant
  // -----------------------------------
  finalVariant = {
    ...matchedSize,
    _id: matchedSize._id,
    color: { name: matchedColor?.name, code: matchedColor?.code, _id: matchedColor?._id },
    images: (matchedSize.images?.length > 0)
      ? matchedSize.images
      : (matchedColor.images?.length > 0)
        ? matchedColor.images
        : selectedItem.images || [],
    type: 'ColorSize'
  };

  variantStock = matchedSize?.countInStock ?? 0;
  variantOutOfStock = variantStock <= 0;

  console.log("[ColorVariant Selected]", matchedColor.name, matchedSize.size, variantStock);

  // -----------------------------------
  // 3️⃣ ColorVariant ordering rules
  // -----------------------------------

  // minOrder from variant → fallback product → fallback 1
  const minOrder =
    matchedSize.minOrderQuantity && Number(matchedSize.minOrderQuantity) > 0
      ? Number(matchedSize.minOrderQuantity)
      : (selectedItem.minOrderQuantity && Number(selectedItem.minOrderQuantity) > 0
          ? Number(selectedItem.minOrderQuantity)
          : 1);

  // maxOrder from variant → fallback product → fallback stock
  const maxOrder =
    matchedSize.maxOrderQuantity && Number(matchedSize.maxOrderQuantity) > 0
      ? Number(matchedSize.maxOrderQuantity)
      : (selectedItem.maxOrderQuantity && Number(selectedItem.maxOrderQuantity) > 0
          ? Number(selectedItem.maxOrderQuantity)
          : variantStock);

  const effectiveMax = Math.min(maxOrder, variantStock);

  console.log("[ColorVariant RULES] stock:", variantStock,
    "minOrder:", minOrder, "maxOrder:", maxOrder,
    "effectiveMax:", effectiveMax, "rawQty:", selectedQuantity);

  // -----------------------------------
  // 4️⃣ Validate Stock & Order Rules (Amazon-style)
  // -----------------------------------
  
  if (variantStock <= 0 || effectiveMax <= 0) {
    showMessage({ message: 'This variant is out of stock', type: 'danger' });
    return;
  }

  if (minOrder > variantStock) {
    showMessage({
      message: `Only ${variantStock} available. Minimum order is ${minOrder}.`,
      type: 'danger'
    });
    return;
  }

  let effectiveQty = Number(selectedQuantity) || 1;

  if (effectiveQty < minOrder) {
    showMessage({
      message: `You must order at least ${minOrder} of this variant.`,
      type: 'danger'
    });
    return;
  }

  if (effectiveQty > effectiveMax) {
    showMessage({
      message: `You can order a maximum of ${effectiveMax} for this variant.`,
      type: 'danger'
    });
    return;
  }

  // -----------------------------------
  // 5️⃣ Low Stock Warning (Amazon-style)
  // -----------------------------------
  const existingCartItem = cartItems.find(ci =>
    (ci.product?._id === selectedItem._id || ci.product === selectedItem._id) &&
    ci.variantId === matchedSize._id
  );

  const alreadyInCart = existingCartItem?.qty || 0;
  const remainingAfterCart = Math.max(0, variantStock - alreadyInCart);

  const lowStockThreshold = matchedSize.variantStockThreshold || 5;

  if (remainingAfterCart > 0 && remainingAfterCart <= lowStockThreshold) {
    showMessage({
      message: `Only ${remainingAfterCart} left in this variant — order soon.`,
      type: 'warning'
    });
  }

  // Save qty for payload
  finalVariant._effectiveQty = effectiveQty;
}

    // ---------- SIMPLE PRODUCT ----------
    else {
      finalVariant = {
        ...selectedItem,
        _id: selectedItem._id,
        images: selectedItem.images || [],
        type: 'Simple'
      };

      variantStock = selectedItem.countInStock ?? 0;
      variantOutOfStock = selectedItem.outOfStock ?? (variantStock <= 0);
      // ----------------------------
      // Simple product ordering rules
      // ----------------------------
      const minOrder = (selectedItem.minOrderQuantity && Number(selectedItem.minOrderQuantity) > 0)
        ? Number(selectedItem.minOrderQuantity)
        : 1;
      // if maxOrderQuantity provided and > 0, use it; otherwise fallback to variantStock
      const maxOrder = (selectedItem.maxOrderQuantity && Number(selectedItem.maxOrderQuantity) > 0)
        ? Number(selectedItem.maxOrderQuantity)
        : variantStock;

      // effective maximum cannot exceed stock
      const effectiveMax = Math.min(maxOrder, variantStock);

      console.log("[Simple] product stock:", variantStock,
        "minOrder:", minOrder, "maxOrder:", maxOrder,
        "effectiveMax:", effectiveMax,
        "selectedQuantity(raw):", selectedQuantity);

      // If no stock available or effectiveMax is 0 -> out of stock
      if (variantStock <= 0 || effectiveMax <= 0) {
        showMessage({ message: 'This item is out of stock', type: 'danger' });
        return;
      }

      // If minOrder itself exceeds stock -> cannot add
      if (minOrder > variantStock) {
        showMessage({ message: `Only ${variantStock} available. Minimum order quantity is ${minOrder}`, type: 'danger' });
        return;
      }

      // Determine effective quantity to use for validations and adding
      // We do not mutate external selectedQuantity state; we use local effectiveQty.
      let effectiveQty = Number(selectedQuantity) || 1;

      // If user selected less than minOrder -> use minOrder (Amazon-like: start at min)
      if (effectiveQty < minOrder) {
  showMessage({
   message: `You need to buy at least ${minOrder} of this item.`,
    type: 'danger',
  });
  return;  // prevent adding to cart
} 
      // If user selected more than allowed (either maxOrder or stock) -> block
      if (effectiveQty > effectiveMax) {
        showMessage({
          message: `You can order maximum ${effectiveMax} of this item.`,
          type: 'danger'
        });
        return;
      }

      // Amazon-style low-stock hint
      const remainingAfterCart = (() => {
        const existingCartItem = cartItems.find(ci => (ci.product?._id === selectedItem._id || ci.product === selectedItem._id));
        const alreadyInCart = existingCartItem?.qty || 0;
        return Math.max(0, variantStock - alreadyInCart);
      })();

      const lowStockThreshold = 5; // you can tweak threshold
      if (remainingAfterCart > 0 && remainingAfterCart <= lowStockThreshold) {
        // e.g. "Only 3 left — order soon"
        showMessage({ message: `Only ${remainingAfterCart} left in stock. Order soon.`, type: 'warning' });
      }

      // Store effectiveQty on finalVariant for later payload usage if needed
      finalVariant._effectiveQty = effectiveQty;
      // NOTE: later in the function we'll use this effectiveQty variable for cart checks
    }

    // Final checks
    if (variantOutOfStock || variantStock <= 0) {
      showMessage({ message: 'This item is out of stock', type: 'danger' });
      return;
    }

    // Cart existing item check (match by product + variantId)
    const cartItem = cartItems.find(ci => {
      const sameProduct = (ci.product?._id === selectedItem._id || ci.product === selectedItem._id);
      // Many carts store variantId as sizeId/flatId. Use finalVariant._id
      const sameVariant =
        (!!ci.variantId && !!finalVariant?._id)
          ? ci.variantId === finalVariant._id
          : !ci.variantId && !finalVariant?._id;

      // 3️⃣ Return true if both match
      return sameProduct && sameVariant;
    });

    const currentQty = cartItem?.qty || 0;

    // For simple product, prefer the effectiveQty we computed; otherwise use selectedQuantity
    const qtyToAdd = (finalVariant && (finalVariant.type === 'Simple') && finalVariant._effectiveQty)
      ? finalVariant._effectiveQty
      : (Number(selectedQuantity) || 1);

    if (currentQty + qtyToAdd > variantStock) {
      showMessage({
        message: `Only ${variantStock} available. You already have ${currentQty} in your cart.`,
        type: 'danger',
      });
      return;
    }

    // Choose image for animation / UI: prefer first image from finalVariant, else product images
    const imageUrl = finalVariant?.images?.[0]
      ? (finalVariant.images[0].startsWith('http') ? finalVariant.images[0] : `${IMGURL}${finalVariant.images[0]}`)
      : (selectedItem.images?.[0] ? (selectedItem.images[0].startsWith('http') ? selectedItem.images[0] : `${IMGURL}${selectedItem.images[0]}`) : null);

    setAnimationImage(imageUrl);
    setAddtoCartLoading(true);
    setAnimationKey(prev => prev + 1);
    setShowAnimation(true);

    const priceDetails = calculateProductPrice(selectedItem, finalVariant, localAppliedCoupon);

    const finalVariantToUse = {
      ...finalVariant,
      variantId: finalVariant?._id,
      priceDetails,
    };

    // Construct the cart payload (use qtyToAdd as the quantity)
     const cartPayload = {
      productId: productId,
      quantity: qtyToAdd, // updated to use effective qty
      price: priceDetails.finalPrice,
      originalPrice: priceDetails.variantPrice,
      ...(priceDetails.coupon && {
        coupon: priceDetails.coupon,
        discountAmount: priceDetails.discountAmount,
        discountPercentage: priceDetails.discountPercentage,
      }),
      ...(selectedItem?.isDigital !== undefined && { isDigital: selectedItem?.isDigital }),
      ...(finalVariantToUse?._id && { variantId: finalVariantToUse._id }),
      ...(finalVariantToUse && Object.keys(finalVariantToUse).length > 0 && {
        variantDetails: finalVariantToUse,
      }),
    };

    console.log("🧾 Final Cart Payload:", cartPayload);
      dispatch(addToCart(cartPayload))
        .then(() => {
          console.log("🛒 Added to cart:", cartPayload);
        })
        .catch((error) => {
          console.log("❌ Add to cart failed", error);
          setAddtoCartLoading(false);
          setShowAnimation(false);
        });

  } catch (error) {
    showMessage({ message: error.message, type: 'danger' });
  }
}, [localProductData, productId, selectedVariant, cartItems, localAppliedCoupon, dispatch, selectedQuantity]);


    const handleQuantityChange = useCallback((newQuantity) => {
    setSelectedQuantity(newQuantity);
  }, []);

const getMaxQuantity = useCallback(() => {
  if (!localProductData) return 0;
  let variantStock = 0;

  // ✅ CASE 1: Product Type = WeightPack → flatVariants
  if (
    localProductData.productType === "WeightPack" &&
    selectedVariant?._id
  ) {
    const matchedFlatVariant = localProductData.flatVariants?.find(
      (flat) => flat._id === selectedVariant._id
    );
   
    variantStock = matchedFlatVariant?.countInStock ?? 0;
  }

  // ✅ CASE 2: Product Type = ColorSize → colorVariants + sizes
  else if (
    localProductData.productType === "ColorSize" &&
    selectedVariant?._id
  ) {
    // Find the selected color
    const matchedColor = localProductData.colorVariants?.find(
      (color) => color.name === selectedVariant.colorName
    );

    // Then find the matching size inside that color
    const matchedSize = matchedColor?.sizes?.find(
      (size) => size._id === selectedVariant._id
    );

    variantStock = matchedSize?.countInStock ?? 0;
  }

  // ✅ CASE 3: If no variants, use main product stock
  else {
    variantStock = localProductData.countInStock ?? 0;
  }

  // ✅ Find if the same product + variant exists in cart
  const cartItem = cartItems.find(
    (ci) =>
      (ci.product?._id === localProductData._id ||
        ci.product === localProductData._id) &&
      (!ci.variantId || ci.variantId === selectedVariant?._id)
  );

  const currentQty = cartItem?.qty || 0;
  const availableStock = Math.max(0, variantStock);
  return availableStock > 0 ? availableStock : 0;
}, [localProductData, selectedVariant, cartItems]);




// Buy Now handler - memoized
const handleBuyNow = useCallback(() => {
  try {
    // 🧍 1️⃣ Check user login
    if (!user || !user.username) {
      navigation.reset({
        index: 0,
        routes: [{ name: 'Auth', state: { routes: [{ name: 'Signin' }] } }],
      });
      return;
    }

    // 🧾 2️⃣ Ensure product data is loaded
    if (!localProductData) {
      showMessage({ message: 'Product data not loaded yet', type: 'warning' });
      return;
    }

    // 🧩 3️⃣ Detect variants
    const hasFlatVariants =
      Array.isArray(localProductData?.flatVariants) && localProductData.flatVariants.length > 0;
    const hasColorVariants =
      Array.isArray(localProductData?.colorVariants) && localProductData.colorVariants.length > 0;

    let variantStock = 0;
    let variantOutOfStock = false;
    let finalVariant = null;

    // 🧮 4️⃣ Handle Flat Variants
    if (hasFlatVariants) {
      const variant = selectedVariant?._id
        ? localProductData.flatVariants.find(v => v._id === selectedVariant._id)
        : localProductData.flatVariants[0];

      variantStock = variant?.countInStock ?? 0;
      variantOutOfStock = variantStock <= 0;
      finalVariant = { ...variant, type: 'WeightPack' };

    }

    // 🎨 5️⃣ Handle Color + Size Variants
    else if (hasColorVariants) {
      let matchedColor = null;
      let matchedSize = null;

      // Case A: If selectedVariant has color object
      if (selectedVariant && selectedVariant.color) {
        matchedColor = localProductData.colorVariants.find(
          c =>
            c._id === selectedVariant.color._id ||
            c.name === selectedVariant.color.name
        );
      }

      // Case B: If selectedVariant is just a size object or id
      if (!matchedColor && selectedVariant?._id) {
        for (const c of localProductData.colorVariants) {
          const s = c.sizes?.find(sz => sz._id === selectedVariant._id);
          if (s) {
            matchedColor = c;
            matchedSize = s;
            break;
          }
        }
      }

      // Case C: Fallback to first color/size if none selected
      if (!matchedColor) matchedColor = localProductData.colorVariants[0];
      if (!matchedSize) matchedSize = matchedColor?.sizes?.[0];

      if (!matchedSize) {
        showMessage({ message: 'Invalid variant selection', type: 'danger' });
        return;
      }

      variantStock = matchedSize?.countInStock ?? 0;
      variantOutOfStock = variantStock <= 0;
      finalVariant = {
        ...matchedSize,
        color: { name: matchedColor?.name, code: matchedColor?.code, _id: matchedColor?._id },
        type: 'ColorSize',
      };

    }

    // 🧍 6️⃣ Handle Simple Product
    else {
      variantStock = localProductData.countInStock || 0;
      variantOutOfStock = localProductData.outOfStock || variantStock <= 0;
      finalVariant = { ...localProductData, type: 'Single' };


      const minOrder = Number(localProductData.minOrderQuantity) > 0
  ? Number(localProductData.minOrderQuantity)
  : 1;

const maxOrder = Number(localProductData.maxOrderQuantity) > 0
  ? Number(localProductData.maxOrderQuantity)
  : variantStock;

// Ensure max never exceeds stock
const effectiveMax = Math.min(maxOrder, variantStock);

// 🚫 If min order is greater than available stock → can't buy
if (minOrder > variantStock) {
  showMessage({
    message: `Only ${variantStock} left in stock. Minimum order is ${minOrder}.`,
    type: 'danger',
  });
  return;
}

// Selected quantity
let qty = Number(selectedQuantity) || 1;

// 🟡 If selected quantity is below minimum → block (Buy Now can't auto-adjust)
if (qty < minOrder) {
  showMessage({
    message: `You need to buy at least ${minOrder} of this item.`,
    type: 'danger',
  });
  return;
}

// 🔴 If selected quantity is above maximum allowed → block
if (qty > effectiveMax) {
  showMessage({
    message: `You can order maximum ${effectiveMax} of this item.`,
    type: 'danger',
  });
  return;
}
    }


    // 🚫 7️⃣ Check stock availability
    if (variantOutOfStock || variantStock <= 0) {
      showMessage({ message: 'This product is currently unavailable', type: 'danger' });
      return;
    }

    // 🛒 8️⃣ Validate existing cart quantity
    const cartItem = cartItems.find(ci =>
      (ci.product?._id === localProductData._id || ci.product === localProductData._id) &&
      (!ci.variantId || ci.variantId === finalVariant?._id)
    );
    const currentQty = cartItem?.qty || 0;

    if (currentQty + selectedQuantity > variantStock) {
      showMessage({
        message: `Only ${variantStock} available. You already have ${currentQty} in your cart.`,
        type: 'danger',
      });
      return;
    }

    // 💰 9️⃣ Calculate price details
    const priceDetails = getPriceDetails(finalVariant);

    // 🧭 🔟 Navigate to Checkout
    navigation.navigate('ProductCheckoutScreen', {
      product: {
        ...localProductData,
        ...priceDetails,
        selectedVariant: finalVariant,
        quantity: selectedQuantity,
        isSingleProductCheckout: true,
        availableStock: variantStock,
      },
    });

  } catch (error) {
    console.log('❌ handleBuyNow Error:', error);
    showMessage({ message: error.message, type: 'danger' });
  }
}, [
  user,
  localProductData,
  selectedVariant,
  getPriceDetails,
  navigation,
  selectedQuantity,
  cartItems,
]);


  // Handle animation completion
  const handleAnimationComplete = useCallback(() => {
    setShowAnimation(false);
    setAddtoCartLoading(false);
  }, []);

  // Refresh data - memoized
  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await dispatch(fetchProductById(productId)).unwrap();
      if (localProductData?.subCategory) {
        await dispatch(fetchProductsBySubcategory(localProductData.subCategory));
      }
    } catch (error) {
      console.error("Refresh failed:", error);
    } finally {
      setRefreshing(false);
    }
  }, [productId, dispatch, localProductData?.subCategory]);

  // Initial data load
  useEffect(() => {
    if (productId) {
      dispatch(fetchProductById(productId));
    }
  }, [productId, dispatch]);

  // Load similar products
  useEffect(() => {
    if (localProductData?.subCategory) {
      dispatch(fetchProductsBySubcategory(localProductData.subCategory));
    }
  }, [localProductData?.subCategory, dispatch]);

  // Memoized formatted product
  const formattedProduct = useMemo(() => {
    return localProductData ? formatProductDetailData(localProductData) : null;
  }, [localProductData]);
  
  // Memoized similar products data
  const similarProductsData = useMemo(() => {
    return formateSubCategoryProducts(
      subCategoryProducts.filter(p => p._id !== productId)
    );
  }, [subCategoryProducts, productId]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ContentSkeletonLoader type="product" itemCount={6} />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={{ color: 'red' }}>Error loading product: {error.message}</Text>
      </View>
    );
  }

  if (!formattedProduct) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#416F81" />
      </View>
    );
  }

  return (
    <View style={styles.wrapper}>
      <ScrollView
        style={styles.container}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 80 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={['#416F81']}
            tintColor={'#416F81'}
          />
        }
        // Performance optimizations for ScrollView
        removeClippedSubviews={true}
        maxToRenderPerBatch={5}
        windowSize={5}
      >
        <View style={styles.mainContainer}>
          <MemoizedCustomHeader navigation={navigation} showCartIcon={true} />
          <Pressable 
            style={styles.searchPressable}
            onPress={() => navigation.navigate('Search')}
          >
            <CustomSearch
              disabledStyle={styles.disabledStyle}
              backgroundColor={'#fff'}
              disabled
              containerStyle={styles.searchInput}
              inputStyle={{ fontSize: 14, paddingVertical: 10, marginLeft: 2}}
            />
          </Pressable>
        </View>
        
        <View>
          <MemoizedHorizontalLine containerStyle={{ paddingVertical: 6 }} lineStyle={{ backgroundColor: '#E8E8E8' }} />
          <MemoizedCustomZoomCasual
            onImagePress={(uri) =>{}}
            data={imagesToShow}
          />
        </View>
        
        <MemoizedDescription 
          productData={formattedProduct}
          selectedVariant={selectedVariant}
          onVariantChange={handleVariantChange}
        />
        
        {localProductData.productType === "WeightPack"  && <>
          {localProductData?.flatVariants?.length > 0 && (
            <MemoizedPackSize
              flatVariants={localProductData.flatVariants}
              selectedVariant={selectedVariant}
              onVariantChange={handleVariantChange}
            />
          )}
        </>}

        {localProductData.productType === "ColorSize" && <>
          {hasVariants && (
            <MemoizedVariantSelector
              variants={flattenedVariants}
              onVariantChange={handleVariantChange}
              setSelectionError={setSelectionError}
            />
          )}
        </> }

         <View style={styles.quantitySection}>
          <QuantitySelector
            quantity={selectedQuantity}
            onQuantityChange={handleQuantityChange}
            maxQuantity={getMaxQuantity()}
            minQuantity={1}
          />
        </View>
        
        {localProductData?.coupons?.length > 0 && (
          <>
            <View style={styles.borderStyle}/>
            <MemoizedCouponSection
              productId={localProductData?._id}
              data={localProductData?.coupons}
              onCouponApplied={setLocalAppliedCoupon}
              localAppliedCoupon={localAppliedCoupon}
              priceDetails={getPriceDetails()}
            />
          </>
        )}
        
        {user?.id && (
          <MemoizedAddressRow
            navigation={navigation}
            address={user?.addresses}
          />
        )}
        
        <MemoizedCustomProductDetailsData productData={formattedProduct} />
        
        {formattedProduct?.returnPolicy?.returnable && (
          <MemoizedReturnsSection returnWindow={formattedProduct?.returnPolicy?.returnWindow} />
        )}
        
        {similarLoading ? (
         <View style={styles.loadingContainer}>
           <ActivityIndicator size="small" color="#416F81"/>
         </View>
        ) : similarError ? (
          <Text style={styles.errorText}>Failed to load similar products</Text>
        ) : similarProductsData.length > 0 ? (
          <View style={styles.sectionWrapper}>
            <Text style={styles.sectionTitle}>You might also like</Text>
            <MemoizedCustomSimilarProducts
              data={similarProductsData}
              navigation={navigation}
              onAddToCart={OnAddToCart}
            />
          </View>
        ) : null}
      </ScrollView>
       <AddToCartAnimation
        key={animationKey}
        visible={showAnimation}
        imageUrl={animationImage}
        onComplete={handleAnimationComplete}
      />
      <MemoizedBottomPurchaseBar
        addToCartLoading={addToCartLoading}
        onSharePress={shareWithImage}
        onAddToCart={OnAddToCart}
        onBuyNow={handleBuyNow}
        selectedVariant={selectedVariant}
        selectionError={selectionError}
        hasVariants={hasVariants}
      />
    </View>
  );
};

export default React.memo(ProductDetails);