import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Animated,
  ActivityIndicator,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import Icon from 'react-native-vector-icons/AntDesign';
import Entypo from 'react-native-vector-icons/Entypo';
import FastImage from 'react-native-fast-image';
import { useDispatch, useSelector } from 'react-redux';
import {
  updateCartItem,
  removeCartItem,
  fetchCartItems,
  removeMultipleGuestCartItems
} from '../../redux/slices/cartSlice';
import { COLORS } from '@constants/index';
import { stripHtml } from '../../utils/validation';
import { IMGURL } from '../../utils/dataFormatters';
import { fetchCartProductById } from '../../redux/slices/cartProductsSlice';
import { styles } from './styles';
import DeleteConfirmationModal from '../../otherComponents/deleteConfirmationModal';
import { showMessage } from 'react-native-flash-message';
import { removeOffer } from "../../redux/slices/offerSlice"

const CartCard = React.memo(
  ({
    item,
    isSelected,
    onSelect,
    onQuantityChange,
    onRemoveItem,
    isDeleteLoading,
  }) => {
    const [removingOffer, setRemovingOffer] = useState(false);
    const scaleAnim = useRef(new Animated.Value(1)).current;
    const dispatch = useDispatch();
    const [activeButton, setActiveButton] = useState(null);
    const productId = item.product?._id ? item.product._id : item.product;
    const { products, loading, errors } = useSelector(
      (state) => state.cartProducts
    );
    const product = products[productId];
    const isLoadingProduct = loading[productId] || false;
    const errorProduct = errors[productId];
    
    // Get variant details properly
    const matchedVariant = item?.variantDetails || 
      (product?.variants?.find((v) => v._id === item.variantId)) ||
      (product?.flatVariants?.find((v) => v._id === item.variantId));

    const colorVariants = product?.colorVariants || [];
    const matchedColorVariant = colorVariants.find(color => 
      color?.sizes?.some(size => size._id === item?.variantId)
    );
    const variantImages = matchedColorVariant?.images || [];

  
// DYNAMIC stock validation logic - FIXED
const getStockInfo = useCallback(() => {
  if (!product) return { 
    availableStock: 0, 
    minOrder: 1, 
    maxOrder: 100, 
    isOutOfStock: true,
    effectiveMaxOrder: 0,
    canAddToCart: false
  };


  let availableStock =  product.countInStock || 0;
  let minOrder = product.minOrderQuantity || 1;
  let maxOrder = product.maxOrderQuantity || 100;

 

  // Check if product is out of stock at product level
  if (product.outOfStock) {
    return { 
      availableStock: 0, 
      minOrder, 
      maxOrder, 
      isOutOfStock: true, 
      effectiveMaxOrder: 0,
      canAddToCart: false
    };
  }

  // DYNAMIC: Get values from API response
  if (item.variantId && product.hasVariants) {
    if (matchedVariant) {
      console.log("MATCHED VARIANT IS",matchedVariant)
      // Use variant-specific values from API
      availableStock = matchedVariant.countInStock || 0;
      minOrder = matchedVariant.minOrderQuantity || product.minOrderQuantity || 1;
      maxOrder = matchedVariant.maxOrderQuantity || product.maxOrderQuantity || 100;
    } else {
      availableStock = 0;
    }
  } else {

   
    // Use product-level values from API
    availableStock = product.countInStock || 0;
    minOrder = product.minOrderQuantity || 1;
    maxOrder = product.maxOrderQuantity || 100;
  }

  // DYNAMIC OUT OF STOCK: Only when no stock available
  const isOutOfStock = product.countInStock <= 0;

  const finalAvailablestock = item.variantId && product.hasVariants ? availableStock : product.countInStock

  // DYNAMIC EFFECTIVE MAX ORDER: 
  const effectiveMaxOrder = Math.min(maxOrder,finalAvailablestock );
  // DYNAMIC CART AVAILABILITY: Product can be added if stock exists
  const canAddToCart = availableStock > 0;
  return {
    availableStock,
    minOrder,
    maxOrder,
    isOutOfStock,
    effectiveMaxOrder,
    canAddToCart
  };
}, [product, item.variantId, matchedVariant]);

    const stockInfo = useMemo(() => getStockInfo(), [getStockInfo]);
    const { availableStock, minOrder, maxOrder, isOutOfStock, effectiveMaxOrder } = stockInfo;

    console.log("MIN:", minOrder, "MAX:", maxOrder, "AVAILABLE:", availableStock);

    useEffect(() => {
      if (productId && !product && !isLoadingProduct && !errorProduct) {
        dispatch(fetchCartProductById(productId));
      }
    }, [productId, product, isLoadingProduct, errorProduct, dispatch]);

    const handlePressIn = useCallback(() => {
      Animated.spring(scaleAnim, {
        toValue: 0.98,
        useNativeDriver: true,
      }).start();
    }, [scaleAnim]);

    const handlePressOut = useCallback(() => {
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 3,
        tension: 40,
        useNativeDriver: true,
      }).start();
    }, [scaleAnim]);
    
    const handleQtyChange = useCallback(
  async (newQty, type) => {
    if (item?.isFreeItem) return; 

    const parsedNewQty = parseInt(newQty);

    if (isNaN(parsedNewQty) || parsedNewQty < 1) {
      showMessage({
        message: 'Oops! Quantity must be at least 1',
        type: 'danger',
        duration: 4000,
      });
      return;
    }

    // DYNAMIC: Check if product is out of stock
    if (isOutOfStock) {
      showMessage({
        message: 'This item is out of stock',
        type: 'danger',
        duration: 4000,
      });
      return;
    }

    // DYNAMIC: Check maximum order (respects both platform limits and stock limits)
    if (parsedNewQty > effectiveMaxOrder) {
      showMessage({
        message: `Maximum available quantity is ${effectiveMaxOrder}`,
        type: 'danger',
        duration: 4000,
      });
      return;
    }

    // DYNAMIC: Show warning for min order but don't block
if (parsedNewQty < minOrder) {
  showMessage({
    message: `Minimum order quantity is ${minOrder}`,
    type: 'danger',
    duration: 3000,
  });
  return;  // ⛔ STOP here
}

if (parsedNewQty > effectiveMaxOrder) {
  showMessage({
    message: `Maximum allowed quantity is ${effectiveMaxOrder}`,
    type: 'danger',
    duration: 3000,
  });
  return; // ⛔ STOP here
}

if (parsedNewQty > availableStock) {
  showMessage({
    message: `Only ${availableStock} available in stock`,
    type: 'danger',
    duration: 4000,
  });
 
}

    const payload = {
      product: productId,
      qty: parsedNewQty,
      selectedPrice: item.selectedPrice,
      isDigital: item.isDigital || false,
      variantId: item.variantId || null,
      variantDetails: item.variantDetails || null,
    };

    try {
      setActiveButton(type);
      await onQuantityChange(item._id || item.id, payload);
    } catch (error) {
      console.error('Failed to update quantity:', error);
    } finally {
      setActiveButton(null);
    }
  },
  [minOrder, effectiveMaxOrder, isOutOfStock, productId, item, onQuantityChange]
);

    const getDisplayPrice = useCallback(() => {
      if (!product) return item.selectedPrice;

      // For variant products, use variant price
      if (matchedVariant) {
        return matchedVariant.offerPrice || matchedVariant.mrp || item.selectedPrice;
      }

      // For simple products
      return product.offerPrice || product.mrp || item.selectedPrice;
    }, [product, item.selectedPrice, matchedVariant]);

    const handleRemoveOffer = async (item) => {
      if (!item?.offerId) return;

      const offerData = { offerId: item?.offerId };
      setRemovingOffer(true);
      try {
        await dispatch(removeOffer(offerData)).unwrap();
        showMessage({ message: 'Offer removed successfully!', type: 'success' });
        await dispatch(fetchCartItems());
      } catch (err) {
        showMessage({ message: 'Failed to remove offer', type: 'danger' });
      } finally {
        setRemovingOffer(false);
      }
    };

    const handleRemove = useCallback(() => {
      onRemoveItem(item._id || item.id);
    }, [item, onRemoveItem]);

    const offerPrice = item.isFreeItem
      ? 0 // Free items should show 0 price
      : matchedVariant
      ? matchedVariant?.offerPrice || matchedVariant?.mrp
      : product?.offerPrice || product?.mrp || item.selectedPrice;

    if (errorProduct || (!product && !isLoadingProduct)) {
      return <></>;
    }

    if (isLoadingProduct || !product) {
      return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" color={COLORS.green} />
        </View>
      );
    }

    const price = getDisplayPrice();
    const mrp = matchedVariant ? matchedVariant.mrp : product.mrp;
    const discount = mrp && price ? Math.round(((mrp - price) / mrp) * 100) : 0;
    // Check if current quantity is valid with current stock
 const isCurrentQtyValid = !isOutOfStock && item.qty <= effectiveMaxOrder;
    return (
      <Animated.View
        style={[
          styles.card,
          isSelected && styles.selectedCard,
     isOutOfStock && styles.outOfStockCard,
          { transform: [{ scale: scaleAnim }] },
          item.isFreeItem && styles.freeItemCard,
        ]}
      >
        <TouchableOpacity
          style={styles.selectButton}
          onPress={() => onSelect(item._id || item.id)}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          activeOpacity={0.9}
       disabled={item?.isFreeItem || isOutOfStock}
        >
          {item?.isFreeItem && (
            <View style={styles.freeBadge}>
              <Text style={styles.freeBadgeText}>FREE ITEM</Text>
            </View>
          )}

          <View style={styles.checkboxContainer}>
            {isSelected ? (
              <View style={styles.checkedBox}>
                <Feather name="check" size={14} color="#fff" />
              </View>
            ) : (
              <View style={styles.uncheckedBox} />
            )}
          </View>
        </TouchableOpacity>

        <FastImage
          source={{
            uri: `${IMGURL}${
              matchedVariant?.images?.[0]?.url ||
              matchedVariant?.images?.[0] ||
              variantImages[0] ||
              product?.images?.[0]?.url ||
              product?.images?.[0] ||
              ''
            }`,
            priority: FastImage.priority.normal,
          }}
          style={styles.image}
          resizeMode="contain"
        />

        <View style={styles.details}>
          <View style={styles.titleRow}>
            <Text style={[
              styles.title, 
             isOutOfStock && styles.outOfStockText
            ]} numberOfLines={1}>
              {product?.name}
            </Text>
            <Text style={[
              styles.price,
              isOutOfStock && styles.outOfStockText
            
            ]}>
             {isOutOfStock ? 'Out of stock' : `₹${Math.round(offerPrice)}`}
            </Text>
          </View>

          <Text style={styles.subtitle} numberOfLines={2}>
            {stripHtml(product?.description || '')}
          </Text>

          {/* Stock status badges */}
          {isOutOfStock && (
            <View style={styles.outOfStockBadge}>
              <Text style={[styles.outOfStockText, { color: COLORS.white }]}>Out of Stock</Text>
            </View>
          )}

         
          {mrp && price < mrp && (
            <View style={styles.priceInfo}>
              <Text style={styles.originalPrice}>
                ₹{mrp}
              </Text>
              <Text style={styles.discount}>{discount}% off</Text>
            </View>
          )}

          <View style={styles.dropdownRow}>
            <View style={styles.stepperContainer}>
              <TouchableOpacity
                onPress={() => !isOutOfStock && handleQtyChange(item.qty - 1, 'decrement')}
                style={[
                  styles.stepperButton,
                  (item.qty <= minOrder || activeButton !== null || item.isFreeItem || isOutOfStock) && 
                  styles.stepperButtonDisabled,
                ]}
                disabled={
  item.qty <= minOrder || 
  activeButton !== null || 
  item.isFreeItem || 
  isOutOfStock
}
              >
                <View style={{ width: 20, alignItems: 'center' }}>
                  {activeButton === 'decrement' ? (
                    <ActivityIndicator size="small" color={COLORS.green} />
                  ) : (
                    <Text style={styles.stepperText}>−</Text>
                  )}
                </View>
              </TouchableOpacity>

              <Text style={[
                styles.qtyText,
                !isCurrentQtyValid && styles.invalidQtyText
              ]}>
                {item.qty}
              </Text>

              <TouchableOpacity
                onPress={() => !isOutOfStock && handleQtyChange(item.qty + 1, 'increment')}
                style={[
                  styles.stepperButton,
                  (item.qty >= effectiveMaxOrder || activeButton !== null || item.isFreeItem || isOutOfStock) && 
                  styles.stepperButtonDisabled,
                ]}
             disabled={
  item.qty >= effectiveMaxOrder ||
  activeButton !== null ||
  item.isFreeItem ||
  isOutOfStock
}
              >
                <View style={{ width: 20, alignItems: 'center' }}>
                  {activeButton === 'increment' ? (
                    <ActivityIndicator size="small" color={COLORS.green} />
                  ) : (
                    <Text style={styles.stepperText}>+</Text>
                  )}
                </View>
              </TouchableOpacity>
            </View>
          </View>

         {item.qty >= effectiveMaxOrder && (
  <Text style={styles.textStyle}>
    Only {effectiveMaxOrder} items available
  </Text>
)}



          <View style={styles.variantContainer}>
            {item?.variantDetails?.size ? (
              <View style={styles.variantPill}>
                <Text style={styles.variantPillText}>Size: {item.variantDetails.size}</Text>
              </View>
            ) : 
               product?.size &&  <View style={styles.variantPill}>
                <Text style={styles.variantPillText}>Size: {product?.size}</Text>
              </View> 
            }
          
            {item?.variantDetails?.color?.code && (
              <View style={styles.variantPill}>
                <Text style={styles.variantPillText}>Color: </Text>
                <View style={[styles.colorStyle, { backgroundColor: item?.variantDetails?.color?.code }]} />
              </View>
            )}
          </View>

          {/* Stock message */}
          {/* {!isOutOfStock && availableStock > 0 && (
            availableStock <= (matchedVariant?.variantStockThreshold || product.lowStockThreshold || 5) && (
              <Text style={[styles.stockMessage, styles.lowStockMessage]}>
                Only {availableStock} left!
              </Text>
            )
          )} */}



         
          <View
            style={{
              flexDirection: 'row',
              flex: 1,
              justifyContent: product?.isBestSeller ? 'space-between' : 'flex-end',
              alignItems: 'center',
            }}
          >
            {product?.isBestSeller && (
              <Text style={styles.seller}>Best Seller</Text>
            )}

            {item.isFreeItem ? (
              <TouchableOpacity
                style={[styles.removeButton, styles.removeOfferButton]}
                onPress={() => handleRemoveOffer(item)}
                disabled={isDeleteLoading || removingOffer}
              >
                {removingOffer ? (
                  <ActivityIndicator size="small" color={COLORS.white} />
                ) : (
                  <Text style={styles.removeOfferText}>Remove Offer</Text>
                )}
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={styles.removeButton}
                onPress={handleRemove}
              >
                {isDeleteLoading ? (
                  <ActivityIndicator size="small" color={COLORS.green} />
                ) : (
                  <Icon name="delete" size={16} color={COLORS.error} />
                )}
              </TouchableOpacity>
            )}
          </View>
        </View>
      </Animated.View>
    );
  }
);

const CustomCartCard = ({onQuantityChange , onRemoveItem }) => {
  const dispatch = useDispatch();
  const { items, loading, error } = useSelector((state) => state.cart);
  const [selectedItems, setSelectedItems] = useState([]);
  const [isAllSelected, setIsAllSelected] = useState(false);
  const [deletingItemId, setDeletingItemId] = useState(null);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const slideAnim = useRef(new Animated.Value(300)).current;

  useEffect(() => {
    dispatch(fetchCartItems());
  }, [dispatch]);

  const selectedCount = useMemo(
    () => selectedItems.length,
    [selectedItems.length]
  );

  const handleSelect = useCallback((itemId) => {
    setSelectedItems((prev) =>
      prev.includes(itemId)
        ? prev.filter((id) => id !== itemId)
        : [...prev, itemId]
    );
  }, []);

const handleSelectAll = useCallback(() => {
  if (isAllSelected) {
    setSelectedItems([]);
    setIsAllSelected(false);
    setShowConfirmation(false);
  } else {
    const allValidItemIds = validItems
      .filter(item => {
        // Don't select free items
        if (item.isFreeItem) return false;
        
        const product = item.product;
        // If product is just an ID (guest user), allow selection
        if (typeof product === 'string' || !product) {
          console.log("Guest user item - allowing selection");
          return true;
        }

        // If product is an object (logged-in user), perform stock validation
        let availableStock = 0;
        
        if (item?.variantId && product.hasVariants) {
          const variant = item.variantDetails || 
            product.variants?.find(v => v._id === item.variantId) ||
            product.flatVariants?.find(v => v._id === item.variantId);
          availableStock = variant?.countInStock || 0;
        } else {
          availableStock = product.countInStock || 0;
        }
        
        const isValid = !product.outOfStock && availableStock >= item.qty;
        return isValid;
      })
      .map((item) => item._id || item.id);
    setSelectedItems(allValidItemIds);
    setIsAllSelected(true);
  }
}, [isAllSelected, validItems]);

  const confirmAction = useCallback(() => {
    if (selectedItems.length > 0) {
      handleDeleteSelected();
    }
    setShowConfirmation(false);
  }, [selectedItems]);

  const handleDeleteSelected = useCallback(async () => {
    if (selectedItems.length === 0) return;

    try {
      await dispatch(removeMultipleGuestCartItems(selectedItems)).unwrap();
      setSelectedItems([]);
      setIsAllSelected(false);
    } catch (error) {
      console.error('Failed to remove items:', error);
    }
  }, [selectedItems, dispatch]);

  const showDeleteConfirmation = useCallback(() => {
    if (selectedItems.length > 0) {
      setShowConfirmation(true);
    }
  }, [selectedItems.length]);

    const handleQuantityChange = useCallback(
    async (itemId, payload) => {
      try {
        await onQuantityChange(itemId, payload); // Use the passed handler
      } catch (error) {
        console.error('Failed to update quantity:', error);
        showMessage({
          type: 'danger',
          message: error.message || 'Failed to update quantity',
        });
        throw error;
      }
    },
    [onQuantityChange]
  );
  
    const handleRemoveItem = useCallback(
    async (itemId) => {
      setDeletingItemId(itemId);
      try {
        await onRemoveItem(itemId); // 🔥 Use the prop instead of direct dispatch
        setSelectedItems((prev) => prev.filter((id) => id !== itemId));
      } catch (error) {
        console.error('Failed to remove item:', error);
      } finally {
        setDeletingItemId(null);
      }
    },
    [onRemoveItem] // 🔥 Update dependency
  );

  const validItems = useMemo(() => {
    return items
      .filter(item => item.product !== null)
      .sort((a, b) => {
        if (a.isFreeItem && !b.isFreeItem) return 1;
        if (!a.isFreeItem && b.isFreeItem) return -1;
        return 0;
      });
  }, [items]);

  useEffect(() => {
    if (showConfirmation) {
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(slideAnim, {
        toValue: 300,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  }, [showConfirmation, slideAnim]);

  if (loading && items.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.green} />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={() => dispatch(fetchCartItems())}
        >
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerContainer}>
        <View style={styles.selectionControls}>
          <TouchableOpacity
            onPress={handleSelectAll}
            style={styles.selectAllButton}
            activeOpacity={0.7}
          >
            {isAllSelected ? (
              <View style={styles.checkedBox}>
                <Feather name="check" size={14} color="#fff" />
              </View>
            ) : (
              <View style={styles.uncheckedBox} />
            )}
            <Text style={styles.selectAllText}>
              {isAllSelected ? 'Deselect All' : 'Select All'}
            </Text>
          </TouchableOpacity>

          <Text style={styles.selectionText}>
            {selectedCount}/{validItems.length} ITEMS SELECTED
          </Text>
        </View>

        <TouchableOpacity
          onPress={showDeleteConfirmation}
          style={[
            styles.deleteButton,
            selectedCount === 0 && styles.deleteButtonDisabled,
          ]}
          disabled={selectedCount === 0}
          activeOpacity={0.6}
        >
          <Icon
            name="delete"
            size={16}
            color={selectedCount > 0 ? '#FF3B30' : '#999'}
          />
        </TouchableOpacity>
      </View>

      <FlatList
        data={validItems}
        keyExtractor={(item) => (item._id || item.id).toString()}
        renderItem={({ item }) => (
          <CartCard
            item={item}
            isSelected={selectedItems.includes(item._id || item.id)}
            onSelect={handleSelect}
            onQuantityChange={handleQuantityChange}
            onRemoveItem={handleRemoveItem}
            isDeleteLoading={deletingItemId === (item._id || item.id)}
          />
        )}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyCart}>
            <Feather name="shopping-cart" size={40} color="#ccc" />
            <Text style={styles.emptyCartText}>Your cart is empty</Text>
          </View>
        }
      />

      <DeleteConfirmationModal
        visible={showConfirmation}
        onClose={() => setShowConfirmation(false)}
        onConfirm={confirmAction}
        selectedCount={selectedCount}
        slideAnim={slideAnim}
      />
    </View>
  );
};

export default CustomCartCard;