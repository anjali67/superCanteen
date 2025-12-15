import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  ScrollView,
  Animated,
  RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import CustomCommonHeader from '@components/Common/CustomCommonHeader';
import CustomCartCard from '../../../Components/cartCard/customCartCard';
import AddressView from '../../../otherComponents/checkOut/addressView';
import OrderFilterModal from '../../../otherComponents/orders/orderFilter';
import PriceSummaryCard from '@components/Common/PriceSummaryCard';
import Footer from './footer';
import EmptyState from '@components/emptyComponent/EmptyState';
import ContentSkeletonLoader from '@components/Common/contentSkeletonLoader';
import { styles } from './styles';
import { fetchCartItems, removeCartItem, updateCartItem } from '../../../redux/slices/cartSlice'
import { useDispatch , useSelector } from 'react-redux';
import { fetchCartProductById } from '../../../redux/slices/cartProductsSlice';
import EligibleOffersSection from "../../../otherComponents/cart/eligibleOffers";
import ActiveOfferUserSection from "../../../otherComponents/cart/activeOfferUser"
import DeliveryNote from "../../../otherComponents/checkOut/deliveryNote"
import { getShippingRate } from "../../../redux/slices/shippingSlice"

const STATUS_CONFIG = {
  'All Items': [],
  'Makeup': ['makeup', 'cosmetics', 'beauty'],
  'Clothing': ['shirt', 'jeans', 't-shirt', 'clothing', 'wear'],
  'Accessories': ['accessories', 'jewelry']
};

const TIME_OPTIONS = [
  'All',
  'Last 7 Days',
  'This Month',
  'Older'
];

export default function CartScreen({ navigation }) {
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedStatuses, setSelectedStatuses] = useState(['All Items']);
  const [selectedTime, setSelectedTime] = useState('All');
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [skeletonAnimation] = useState(new Animated.Value(0));
  const { appliedCoupons } = useSelector(state => state.coupon);
  const { token, user } = useSelector(state => state.auth);

  const dispatch = useDispatch()
  

    useEffect(() => {
    dispatch(getShippingRate());
  }, [dispatch]);

  const { shippingRate } = useSelector((state) => state.shipping);

 const { items, eligibleOffers, loading: cartLoading } = useSelector((state) => ({
  items: state.cart.items,
  eligibleOffers: state.cart.eligibleOffers,
  loading: state.cart.loading
}));

  const inStockCartItems = items.filter(item => {
      if (typeof item.product === 'string') {
    return true;
  }
    const availableStock = item?.product?.outOfStock 
      ? 0 
      : (item?.variantDetails?.countInStock || item?.product?.countInStock || 0);
    return availableStock > 0;
  });


  const finalAmount = inStockCartItems.reduce((total, item) => {
  const price = item.product?.offerPrice ?? item.selectedPrice ?? 0;
  return total + price * item.qty;
}, 0);


  const checkTimeFilter = useCallback((itemDate, timeRange) => {
    if (timeRange === 'All') return true;
    
    const date = new Date(itemDate);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    switch(timeRange) {
      case 'Last 7 Days': return diffDays <= 7;
      case 'This Month': return diffDays <= 30;
      case 'Older': return diffDays > 30;
      default: return true;
    }
  }, []);

const filteredItems = useMemo(() => {
  if (!items || items.length === 0) return [];
  
  return items.filter(item => {
    // Skip items with null product (or show them differently)
    if (!item.product) return false; // or true if you want to keep them
    
    // Status filter
    const statusMatch = selectedStatuses.includes('All Items') || 
      selectedStatuses.some(status => {
        const statusValues = STATUS_CONFIG[status] || [status.toLowerCase()];
        const itemTags = item.product?.tags?.map(tag => tag.toLowerCase()) || [];
        const itemName = item.product?.name?.toLowerCase() || '';
        
        return statusValues.some(val => 
          itemTags.includes(val) || itemName.includes(val))
      });
    
    // Time filter
    const timeMatch = checkTimeFilter(item.createdAt, selectedTime);
    
    return statusMatch && timeMatch;
  });
}, [items, selectedStatuses, selectedTime, checkTimeFilter]);

  const toggleStatus = (status) => {
    setSelectedStatuses(prev => {
      if (status === 'All Items') return ['All Items'];
      
      const newStatuses = prev.filter(s => s !== 'All Items');
      return prev.includes(status) 
        ? newStatuses.filter(s => s !== status)
        : [...newStatuses, status];
    });
  };

  const handleApply = async () => {
    setModalVisible(false);
  };

  const handleCancel = () => {
    setSelectedStatuses(['All Items']);
    setSelectedTime('All');
    setModalVisible(false);
  };

const onRefresh = useCallback(async () => {
  setRefreshing(true);
  try {
    const result = await dispatch(fetchCartItems()).unwrap();

    // Now refresh product details
    if (result && result.length > 0) {
      result.forEach((item, index) => {
        const productId = item.product?._id || item.product;
        if (productId) {
          setTimeout(() => {
            dispatch(fetchCartProductById(productId));
          }, index * 200); // delay between calls
        }
      });
    }
  } catch (error) {
    console.error('Error refreshing cart:', error);
  } finally {
    setRefreshing(false);
  }
}, [dispatch]);


const handleQuantityChange = useCallback(async (itemId, payload) => {
  try {
    await dispatch(updateCartItem({ itemId, payload })).unwrap();
    await dispatch(fetchCartItems()).unwrap();
  } catch (error) {
    console.error('Failed to update quantity:', error);
    throw error;
  } finally {
  }
}, [dispatch]);


const handleRemoveItem = useCallback(async (itemId) => {
  try {
    // Remove the item
    await dispatch(removeCartItem(itemId)).unwrap();
    
    // 🔥 CRITICAL: Refresh cart to recalculate offers
    await dispatch(fetchCartItems()).unwrap();
    
  } catch (error) {
    console.error('Failed to remove item:', error);
    throw error;
  }
}, [dispatch]);


  // Skeleton animation
  useEffect(() => {
    const animateSkeleton = () => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(skeletonAnimation, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(skeletonAnimation, {
            toValue: 0,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      ).start();
    };

    if (isLoading) {
      animateSkeleton();
    }

    return () => {
      skeletonAnimation.stopAnimation();
    };
  }, [isLoading]);

  // Data loading with focus effect
  useFocusEffect(
    useCallback(() => {
      let isActive = true;
      
      const loadData = async () => {
        setIsLoading(true);
        try {
          await dispatch(fetchCartItems());
        } catch (error) {
          console.error('Failed to load cart:', error);
        } finally {
          if (isActive) setIsLoading(false);
        }
      };
      
      loadData();
      
      return () => {
        isActive = false;
      };
    }, [dispatch])
  );

  const renderSkeleton = () => (
    <View style={styles.loaderContainer}>
      <ContentSkeletonLoader shimmerAnimation={skeletonAnimation} />
      <ContentSkeletonLoader shimmerAnimation={skeletonAnimation} />
      <ContentSkeletonLoader shimmerAnimation={skeletonAnimation} />
    </View>
  );

  const renderEmptyCart = () => (
    <EmptyState
      title={'Your cart is empty'}
      imageSource={require('../../../../assets/Icons/emptyCart.jpg')}
      onPress={() => navigation.navigate('Main')}
    />
  );

  const renderCartContent = () => (
    <ScrollView 
      contentContainerStyle={styles.contentContainerStyle} 
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          colors={['#2E6074']}
          tintColor={'#2E6074'}
        />
      }
    >
      {/* Address Section */}     
      <View style={styles.addressView}>
        <AddressView navigation={navigation} />
      </View>

    { finalAmount >=  shippingRate?.minPurchase ? <></> : <DeliveryNote finalAmount={finalAmount}/> } 
     
<ActiveOfferUserSection/>  

  {user && eligibleOffers?.length > 0 &&
    <EligibleOffersSection cartData={eligibleOffers} />}
    
      {/* Cart Items */}
      <CustomCartCard navigation={navigation} items={filteredItems}  onQuantityChange={handleQuantityChange} onRemoveItem={handleRemoveItem}/>

      {/* Price Details */}
      <View style={styles.main}>
        <PriceSummaryCard items={filteredItems} />
      </View> 
    </ScrollView>
  );


  return (
    <View style={styles.container}>
     <CustomCommonHeader title={'Your Cart'} navigation={navigation} /> 
      {isLoading ? (
        renderSkeleton()
      ) :  filteredItems.length > 0 ? (
        renderCartContent()
      ) : (
        renderEmptyCart()
      )}
      <OrderFilterModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        selectedStatuses={selectedStatuses}
        selectedTime={selectedTime}
        toggleStatus={toggleStatus}
        setSelectedTime={setSelectedTime}
        statusOptions={Object.keys(STATUS_CONFIG)}
        timeOptions={TIME_OPTIONS}
        onApply={handleApply}
        onCancel={handleCancel}
      />

      {/* Footer - Only show when not loading and cart has items */}
      {!isLoading && filteredItems.length > 0 && (
        <Footer cartItems={filteredItems} navigation={navigation} />
      )}
    </View>
  );
}