// screens/OfferDetailsScreen.js
import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  StatusBar,
  SafeAreaView,
  FlatList,
} from 'react-native';
import { useRoute } from '@react-navigation/native';
import CustomCommonHeader from '@components/Common/CustomCommonHeader';
import { styles } from './styles';
import { IMGURL } from "../../../utils/dataFormatters"
import { applyOffer } from "../../../redux/slices/offerSlice"
import { useDispatch } from "react-redux";
import { showMessage } from 'react-native-flash-message';

const OfferDetailsScreen = ({navigation}) => {
  const route = useRoute();
  const { relatedProducts } = route.params;
  const [selectedProduct, setSelectedProduct] = useState(null);
  const dispatch = useDispatch();

  const handleProductSelection = (product) => {
  setSelectedProduct(product);
  const offerData = {
    offerId: product._id,
  };

 

  dispatch(applyOffer(offerData))
    .unwrap() // to handle async result properly
    .then((res) => {
      console.log("Offer applied successfully:", res);
       showMessage({
            message: 'Offer applied successfully',
            type: 'success',
            icon: 'success',
            duration: 3000,
          });
      navigation.goBack(); // navigate only after success
    })
    .catch((err) => {
      console.log("Failed to apply offer:", err);
    });
};


  const renderProductCard = ({ item }) => {
    const isSelected = selectedProduct && selectedProduct._id === item._id;
    const variantId = item?.freeProduct?.variantId
    const hasVariant = !!variantId;
    const variantDetails = item?.freeProduct?.variantDetails
    const productName = item?.freeProduct?.product?.name
    const mrp =  hasVariant ? variantDetails?.mrp : item?.freeProduct?.product?.mrp
    const offerPrice = hasVariant ? variantDetails?.offerPrice : item?.freeProduct?.product?.offerPrice
     const fallbackImage = item?.freeProduct?.product?.images[0] 
    const image =
  variantDetails?.color?.images?.[0] ? variantDetails.color.images[0] :
  item?.freeProduct?.product?.images?.[0] ? item.freeProduct.product.images[0] :
  fallbackImage;
   
    const size = variantDetails?.size
    const colorCode = variantDetails?.color?.code
    
    return (
      <TouchableOpacity 
        style={[
          styles.productCard,
          isSelected && styles.selectedProductCard
        ]}
        onPress={() => handleProductSelection(item)}
        activeOpacity={0.7}
      >
   <View style={styles.productImageContainer}>
          <Image
            source={{ uri: IMGURL + image }}
            style={styles.productImage}
          />
        </View>

        <View style={styles.productInfo}>
          <Text style={styles.productName} numberOfLines={2}>
            {item.name}
          </Text>
           <Text style={styles.productDescription} numberOfLines={2}>
            {productName}
          </Text>
          
<View style={styles.variantContainer}>
  {/* Display size */}
  {size ? <Text style={styles.variantText}>Size: {size}</Text> : null}

  {/* Display color */}
  {colorCode ? (
    <View style={[styles.colorDot, { backgroundColor: colorCode }]} />
  ) : null}
</View>
    
          <View style={styles.priceContainer}>
            <Text style={styles.currentPrice}>₹{offerPrice}</Text>
            <Text style={styles.originalPrice}>₹{mrp}</Text>
          </View>
        
        </View>

        <TouchableOpacity 
          style={[
            !isSelected &&   styles.applyOfferButton,
            isSelected && styles.selectedApplyButton
          ]}
          onPress={() => handleProductSelection(item)}
        >
          <Text style={styles.applyOfferButtonText}>
            {isSelected ? '' : 'Apply Offer'}
          </Text>
        </TouchableOpacity> 
 
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
       <CustomCommonHeader title={"Eligible Offers"} navigation={navigation}/>
      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        {/* Related Products Section */}
     <View style={styles.productsSection}>
          <FlatList
            data={relatedProducts}
            renderItem={renderProductCard}
            keyExtractor={(item) => item._id}
            scrollEnabled={false}
            
          />
        </View>  
        {/* How to Use Section */}
      <View style={styles.howToUseSection}>
          <Text style={styles.sectionTitle}>How it works</Text>
          
          <View style={styles.stepsContainer}>          
            <View style={styles.step}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>1</Text>
              </View>
              <Text style={styles.stepText}>
                Click "Apply Offer" on the product
              </Text>
            </View>
            
            <View style={styles.step}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>2</Text>
              </View>
              <Text style={styles.stepText}>
                The free product will be automatically added
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>

    </SafeAreaView>
  );
};
export default OfferDetailsScreen;



