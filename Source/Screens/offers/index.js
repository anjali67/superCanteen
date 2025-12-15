import React, { useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { fetchActiveOffers } from "../../redux/slices/activeOfferSlice"
import { styles } from './styles';
import { IMGURL } from "../../utils/dataFormatters"
import Header from "../../otherComponents/home/header"
import { COLORS } from '@constants/index';

export default function Offers({navigation}) {
  const dispatch = useDispatch();
  const { offers, loading, error } = useSelector((state) => state.activeOffers);
  const { items} = useSelector((state) => ({items: state.cart.items}));

  console.log("Active items is",items.length)

  useEffect(() => {
    dispatch(fetchActiveOffers());
  }, [dispatch]);

  const calculateDaysLeft = useCallback((validTill) => {
    const today = new Date();
    const validDate = new Date(validTill);
    const diffTime = validDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  }, []);

  // Direct navigation without any processing
const handleOfferPress = useCallback(() => {
  requestAnimationFrame(() => {
    if (items?.length > 0) {
      navigation.navigate('Cart');
    } else {
      navigation.navigate('Main', { screen: 'Home' });
    }
  });
}, [navigation, items]);


  // Memoized card renderer
  const renderOfferCard = useCallback((offer, index) => {
    const daysLeft = calculateDaysLeft(offer.validTill);
    const product = offer.freeProduct.product;
    
    const imageUrl = product.images?.[0] 
      ? `${IMGURL}${product.images[0]}` 
      : 'https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=300&h=300&fit=crop';

    return (
      <TouchableOpacity
        key={offer._id}
        style={styles.offerCard}
        onPress={() => handleOfferPress(product?.category?._id, product?.category?.name)}
        activeOpacity={0.6}
        delayPressIn={0}
      >
        {/* Product Image with Overlay Badge */}
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: imageUrl }}
            style={styles.productImage}
            resizeMode="cover"
          
          />
          <View style={styles.imageOverlay}>
            <View style={styles.freeBadge}>
              <Text style={styles.freeBadgeText}>FREE</Text>
            </View>
            {daysLeft > 0 && (
              <View style={styles.expiryBadge}>
                <Icon name="access-time" size={10} color="#fff" />
                <Text style={styles.expiryText}>{daysLeft}d</Text>
              </View>
            )}
          </View>
        </View>

        {/* Offer Details */}
        <View style={styles.detailsContainer}>
          <Text style={styles.productName} numberOfLines={2}>
            {product.name}
          </Text>
          
          <Text style={styles.categoryText}>
            {product.category?.name} • {product.subCategory?.name}
          </Text>

          {/* Offer Condition */}
          <View style={styles.offerCondition}>
            <Text style={styles.conditionText}>
              Get FREE on cart of ₹{offer.minPurchase}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  }, [calculateDaysLeft, handleOfferPress]);

  // Memoized offers list
  const renderOffers = useCallback(() => {
    if (offers.length === 0) {
      return (
        <View style={styles.emptyContainer}>
          <Icon name="local-offer" size={64} color="#e0e0e0" />
          <Text style={styles.emptyText}>No offers available</Text>
          <Text style={styles.emptySubtext}>
            Check back later for new deals
          </Text>
        </View>
      );
    }

    return (
      <View style={styles.offersGrid}>
        {offers.map((offer, index) => renderOfferCard(offer, index))}
      </View>
    );
  }, [offers, renderOfferCard]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.green} />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Icon name="error-outline" size={48} color="#95a5a6" />
        <Text style={styles.errorText}>Couldn't load offers</Text>
        <TouchableOpacity 
          style={styles.retryButton}
          onPress={() => dispatch(fetchActiveOffers())}
        >
          <Text style={styles.retryText}>Try Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Header navigation={navigation} />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Offers</Text>  
      </View>
      
      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        removeClippedSubviews={true} // Optimize scrolling
      >
        {renderOffers()}
      </ScrollView>
    </View>
  );
}