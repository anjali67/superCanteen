import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  Dimensions
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { styles } from './styles';

const EligibleOffersBanner = ({ cartData }) => {
  const navigation = useNavigation();
  const offersToShow = cartData || [];

const { width } = Dimensions.get('window');
  const handleOfferPress = (selectedOffer) => {
    const relatedProducts = cartData
      .map(offer => ({
        _id: offer._id,
        name: offer.name,
        images: offer.freeProduct?.product?.images || [],
        mrp: offer.freeProduct?.product?.mrp || 0,
        offerPrice: offer.minPurchase,
        rating: 4.5,
        description: `Get ${offer.freeProduct?.product?.name} free on purchase of ₹${offer.minPurchase}`,
        category: 'offers',
        minPurchase: offer.minPurchase,
        freeProduct: offer.freeProduct,
        validTill: offer.validTill,
        type: 'OFFER',
      }));

    navigation.navigate('OfferDetailsScreen', { 
      offer: selectedOffer,
      relatedProducts,
    });
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  if (offersToShow.length === 0) return null;

  const renderOffer = ({ item: offer }) => (
    <TouchableOpacity
      key={offer._id}
      style={[styles.offerCard,{width: offersToShow.length === 1 ? width * 0.85 : width * 0.7}]}
      onPress={() => handleOfferPress(offer)}
      activeOpacity={0.7}
    >
      <View style={styles.offerBadge}>
        <Ionicons name="gift" size={14} color="#fff" />
        <Text style={styles.badgeText}>FREE</Text>
      </View>

      <View style={styles.offerContent}>
        <Text style={styles.offerTitle} numberOfLines={1} ellipsizeMode="tail">
          {offer.name}
        </Text>
        
        <View style={styles.offerDetails}>
          <View style={styles.detailRow}>
            <Ionicons name="bag-handle-outline" size={12} color="#666" />
            <Text style={styles.detailText}>
              Min. ₹{offer.minPurchase}
            </Text>
          </View>
          
          <View style={styles.detailRow}>
            <Ionicons name="calendar-outline" size={12} color="#666" />
            <Text style={styles.detailText}>
              Till {formatDate(offer.validTill)}
            </Text>
          </View>
        </View>

        <View style={styles.savingsContainer}>
          <Ionicons style={{marginTop:3}} name="pricetag-outline" size={10} color="#4CAF50" />
          <Text style={styles.savingsText}>
            Save ₹{offer.freeProduct?.product?.offerPrice || 0}
          </Text>
        </View>
      </View>

      <View style={styles.arrowContainer}>
        <Ionicons name="chevron-forward" size={16} color="#FF7043" />
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.titleSection}>
          <View style={styles.titleRow}>
            <Ionicons name="sparkles" size={20} color="#FF7043" />
            <Text style={styles.title}>
              You're eligible for {offersToShow.length} offers
            </Text>
          </View>
          <Text style={styles.subtitle}>
            Add more items to unlock more offers
          </Text>
        </View>
      </View>

      {/* Offers List */}
      <FlatList
        horizontal
        showsHorizontalScrollIndicator={false}
        data={offersToShow}
        keyExtractor={(item) => item._id}
        renderItem={renderOffer}
        contentContainerStyle={styles.contentContainerStyle}
      />
    </View>
  );
};

export default EligibleOffersBanner;
