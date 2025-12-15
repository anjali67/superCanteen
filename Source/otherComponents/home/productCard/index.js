import React, { useState, useEffect } from 'react';
import {
  View,
  FlatList,
  TouchableOpacity,
  Text,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart } from '../../../redux/slices/cartSlice';
import { IMGURL } from '../../../utils/dataFormatters';
import FastImage from 'react-native-fast-image';
import { styles } from './styles';
import { COLORS, Height } from '@constants/index';
import { showMessage } from 'react-native-flash-message';
import { showWishlistToast } from '../../../utils/helper';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
const { width } = Dimensions.get('window');
const itemWidth = width / 3 - 12; // 3 items per row
const itemHeight = itemWidth * 1;

const ModernProductGrid = ({ products, navigation, gridType = 'category' }) => {
  const dispatch = useDispatch();
  const [cartLoadingId, setCartLoadingId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
 const { items } = useSelector((state) => state.cart);
  // 🕒 Delay loader – hides after products load or 1.5s max
  useEffect(() => {
    const timeout = setTimeout(() => setIsLoading(false), 1500);

    if (products && products.length > 0) {
      setIsLoading(false);
    }

    return () => clearTimeout(timeout);
  }, [products]);

const handleAddToCart = async (item) => {
  // 1. Check if product is out of stock
  if (item.outOfStock) {
    showMessage({
      message: 'This item is currently out of stock',
      type: 'danger',
      duration: 4000,
    });
    return;
  }

  // 2. Check if product has any stock available
  if (item.countInStock < 1) {
    showMessage({
      message: 'Insufficient stock available',
      type: 'danger',
      duration: 4000,
    });
    return;
  }

   const existingCartItem = items.find(cartItem => 
    cartItem.product?._id === item._id || cartItem.product === item._id
  );
  const alreadyInCartQty = existingCartItem ? existingCartItem.qty : 0;
  const realAvailableStock = item.countInStock - alreadyInCartQty;

    if (realAvailableStock < 1) {
    showMessage({
      message: `Only ${item.countInStock} items available. ${alreadyInCartQty} already in cart.`,
      type:'default',
      duration: 4000,
    });
    return;
  }

  // 3. Calculate available quantity (considering both stock and max order limits)
  const availableQuantity = Math.min(item.countInStock, item.maxOrderQuantity || 100);
  
  // 4. Check if we can add at least 1 item
  if (availableQuantity < 1) {
    showMessage({
      message: 'Cannot add item to cart due to stock limitations',
      type: 'danger',
      duration: 4000,
    });
    return;
  }

  
  // Determine the max order quantity based on available variant info
let maxQty;

if (item?.colorVariants?.length > 0) {
  // Case 1: Color variants exist
  const firstColor = item.colorVariants[0];
  const firstSize = firstColor?.sizes?.[0];
  maxQty = firstSize?.maxOrderQuantity 
    ?? item?.variantDetails?.maxOrderQuantity 
    ?? item?.maxOrderQuantity 
    ?? 9999;

} else if (item?.flatVariants?.length > 0) {
  // Case 2: Flat variants exist
  const firstFlat = item.flatVariants[0];
  maxQty = firstFlat?.maxOrderQuantity 
    ?? item?.variantDetails?.maxOrderQuantity 
    ?? item?.maxOrderQuantity 
    ?? 9999;

} else {
  // Case 3: Normal product or single variant
  maxQty = item?.variantDetails?.maxOrderQuantity 
    ?? item?.maxOrderQuantity 
    ?? 9999;
}

if (existingCartItem) {
  if (existingCartItem.qty >= maxQty) {
    showMessage({
      message: `Maximum order quantity reached (${maxQty} items). You can't add more of this product.`,
      type: 'warning',
      duration: 4000,
    });
    return; // 🚫 stop here — don’t add more
  }
}
 
const variantId =
  item?.productType === "WeightPack"
    ? item?.flatVariants?.[0]?._id
    : item?.productType === "ColorSize"
    ? item?.colorVariants?.[0]?.sizes?.[0]?._id
    : item?.variantId || null;

   const variantDetails =
  item?.productType === "WeightPack"
    ? {
        ...item?.flatVariants?.[0],
        type: "WeightPack",
      }
    : item?.productType === "ColorSize"
    ? {
        ...item?.colorVariants?.[0]?.sizes?.[0],
        color: {
          name: item?.colorVariants?.[0]?.name,
          code: item?.colorVariants?.[0]?.code,
        },
        type: "ColorSize",
      }
    : item?.variantDetails || null;

  // All validations passed - proceed to add to cart
   setCartLoadingId(item._id);
   try {
   await dispatch(
       addToCart({
         productId: item._id,
         quantity: 1, // Always add 1 initially
         price: item.offerPrice || item.mrp || item.price,
         variantId: variantId, // Include if variant product
         variantDetails: variantDetails, // Include if variant product
       })
     ).unwrap();
    
    showWishlistToast(
      'Added to cart',
      <MaterialIcons name="add-shopping-cart" size={18} color="#fff" />
    );
  } catch (error) {
    console.error('Add to cart error:', error);
  } finally {
    setCartLoadingId(null);
  }
};

  const handleProductPress = (productId) => {
    navigation.navigate('ProductDetails', { productId });
  };

  const renderItem = ({ item }) => {
    const imageUrl = item.images?.[0] ? `${IMGURL}${item.images[0]}` : null;
    const discountPercentage =
      item.mrp && item.offerPrice
        ? Math.round(((item.mrp - item.offerPrice) / item.mrp) * 100)
        : 0;

    return (
      <TouchableOpacity
        style={[styles.productContainer, { width: itemWidth }]}
        onPress={() => handleProductPress(item._id)}
        activeOpacity={0.8}
      >
        {/* Image section */}
        <View style={[styles.imageWrapper, { height: itemHeight }]}>
          {imageUrl ? (
            <FastImage
              source={{ uri: imageUrl }}
              style={styles.productImage}
              resizeMode={FastImage.resizeMode.contain}
            />
          ) : (
            <View style={styles.imagePlaceholder} />
          )}

          {discountPercentage > 0 && (
            <View style={styles.offerBadge}>
              <Text style={styles.offerBadgeText}>{discountPercentage}% OFF</Text>
            </View>
          )}

          <TouchableOpacity
            style={styles.addButton}
            onPress={() => handleAddToCart(item)}
            disabled={cartLoadingId === item._id}
          >
            {cartLoadingId === item._id ? (
              <ActivityIndicator size="small" color={COLORS.green}  style={{ transform: [{ scale: 0.8 }] }} />
            ) : (
              <Text style={styles.addButtonText}>+</Text>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.infoSection}>
          <Text numberOfLines={2} style={styles.productName}>
            {item.name}
          </Text>

          {item.weight && (
            <Text style={styles.productWeight}>
              {item.weight} {item.weightUnit || ''}
            </Text>
          )}

          {item.offerText ? (
            <Text numberOfLines={1} style={styles.offerText}>
              {item.offerText}
            </Text>
          ) : null}

          <View style={styles.priceRow}>
            <Text style={styles.offerPrice}>₹{item.offerPrice || item.price}</Text>
            {item.mrp > (item.offerPrice || item.price) && (
              <Text style={styles.originalPrice}>₹{item.mrp}</Text>
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

    const getTitle = () => {
    switch (gridType) {
      case 'allProducts':
        return 'All Products';
      case 'category':
      default:
        return 'Shop By Category';
    }
  };


  // 🌀 Show loader if loading
  // if (isLoading) {
  //   return (
  //     <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 300 }}>
  //       <ActivityIndicator size="large" color={COLORS.green} />
  //     </View>
  //   );
  // }

  return (
   <View style={{marginHorizontal:Height(8)}}>
     {gridType === 'category' && (
        <Text style={styles.title}>{getTitle()}</Text>
      )}
     <FlatList
      data={products}
      renderItem={renderItem}
      keyExtractor={(item) => item._id}
      numColumns={3}
      columnWrapperStyle={styles.columnWrapper}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    />
   </View>
  );
};

export default React.memo(ModernProductGrid);