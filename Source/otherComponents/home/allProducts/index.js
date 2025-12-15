import React from 'react';
import {
  View,
  Text,
  StyleSheet,
} from 'react-native';
import { useSelector } from 'react-redux';
import ModernProductGrid from '../productCard';
import { COLORS, FontSize, Height } from '@constants/index';

const AllProductsSection = ({ navigation, allProducts }) => {
const allProductsLoading = useSelector(state => state.allProducts.loading);

// Use the allProducts passed from parent (already filtered to exclude shopByCategory products and randomized)
  const displayProducts = allProducts || [];

  if (!displayProducts?.length && !allProductsLoading) {
    return null;
  }

  return (
    <View style={styles.container}>
      {/* Header Section - Simplified without filter buttons */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.title}>All Products</Text>
        </View>
      </View>

      {/* Products Grid - Shows random products excluding shopByCategory products */}
      <ModernProductGrid 
        products={displayProducts}
        navigation={navigation}
        showAddToCart={true}
        gridType="allProducts"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingTop:Height(4)
    // paddingVertical: Height(15)
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Height(8),
    paddingHorizontal: Height(12),
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
  fontSize:   FontSize(15),
  fontFamily: "Inter-SemiBold",
  color: COLORS.green,
  marginRight: Height(8),
  marginBottom:Height(2)
  }
});

export default React.memo(AllProductsSection);