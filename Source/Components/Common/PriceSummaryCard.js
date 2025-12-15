import React, { useEffect, useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import FastImage from 'react-native-fast-image';
import { useDispatch, useSelector } from 'react-redux';
import { getShippingRate } from "../../redux/slices/shippingSlice"

const PriceSummaryCard = ({ product = null, items: propItems = [], priceDetails = {} }) => {
 const dispatch = useDispatch();
const { items: cartItems } = useSelector((state) => state.cart)
const { appliedCoupons } = useSelector(state => state.coupon)
 const appliedCoupon = product?.isSingleProductCheckout 
      ? appliedCoupons[product?._id]
      : appliedCoupons?.cartWide;

  // Fetch shipping rate when component mounts
  useEffect(() => {
    dispatch(getShippingRate());
  }, [dispatch]);

const { shippingRate } = useSelector((state) => state.shipping);    


      const {
  originalPrice,
  sellingPrice,
  totalDiscount,
  couponDiscount,
     shippingFee,
  taxAmount,
  totalAmount,
  subtotalAfterDiscount
} = useMemo(() => {
  const isSingleProduct = !!product;

 

  // === CASE 1: Single product checkout ===
  if (isSingleProduct) {
    const basePrice = product?.selectedVariant?.offerPrice
      ? product?.selectedVariant?.offerPrice
      : product.offerPrice || product.price || 0;

    const actualPrice = basePrice * product?.quantity;
    const mrp = product?.selectedVariant?.mrp
      ? product?.selectedVariant?.mrp
      : (product?.mrp || basePrice);

    // const shipping = product.shippingRate || 0;
    const tax = product.tax || 0;
    // const tax = Math.round((actualPrice * taxPercent) / 100);

    const couponDiscount = appliedCoupon?.percentage
      ? (actualPrice * appliedCoupon.percentage) / 100
      : appliedCoupon?.discountValue || 0;

         // Calculate delivery charge for single product: Free above ₹500, ₹30 below ₹500
      const subtotalAfterDiscount = actualPrice - couponDiscount;


      let deliveryCharge = 0;
      let isFreeDelivery = false;

      if (shippingRate) {
        deliveryCharge = subtotalAfterDiscount >= shippingRate.minPurchase ? 0 : shippingRate.shippingCharge;
        isFreeDelivery = deliveryCharge === 0;
      }

    // const total = actualPrice + shipping - couponDiscount;
      const total = subtotalAfterDiscount + deliveryCharge;

    return {
      originalPrice: mrp * product?.quantity,
      sellingPrice: actualPrice,
      totalDiscount: (mrp * product?.quantity) - actualPrice,
      couponDiscount,
      shippingFee: deliveryCharge,
      taxAmount: tax,
      totalAmount: Math.round(total),
      isSingleProduct: true,
       deliveryCharge,
        isFreeDelivery,
        subtotalAfterDiscount
    };
  }

  // === CASE 2: Full cart checkout ===
  let totalOriginal = 0;
  let totalSelling = 0;
  let tax = 0;
  let totalCouponDiscount = 0;

  const itemsToUse = cartItems;

  itemsToUse
    .filter(item => {
      if (typeof item.product === 'string') return true;
      if (item.variantDetails) {
        return (
          item.variantDetails.countInStock > 0 && !item.variantDetails.outOfStock
        );
      }
      return (item.product?.countInStock ?? 0) > 0 && !item.product?.outOfStock;
    })
    .forEach((item) => {
      if (item?.isFreeItem) return;

      const qty = item.qty || 1;
      let mrp = 0;
      let price = 0;

      if (typeof item.product === 'string') {
        mrp =   item.variantDetails?.offerPrice ||  item.selectedPrice || 0;
        price = item.variantDetails?.offerPrice|| item.selectedPrice || 0;
      } else {
        mrp = item.mrp || item.product?.mrp || item.price || 0;
        price =
          item.variantDetails?.offerPrice ||
          item.offerPrice ||
          item.price ||
          item.product?.offerPrice ||
          mrp;
      }

      const itemSubtotal = price * qty;

      const productId =
        typeof item.product === 'string'
          ? item.product
          : item.product?._id;

      const coupon = appliedCoupons?.[productId];

      if (coupon) {
        totalCouponDiscount += (itemSubtotal * coupon.percentage) / 100;
      }

      totalOriginal += mrp * qty;
      totalSelling += itemSubtotal;

       tax +=
        typeof item.product === 'object' && item.product !== null
          ? item.tax || item.product?.tax || 0
          : 0;


      // tax += (itemSubtotal * taxPercent) / 100;
    });

   

        // Calculate delivery charge for cart: Free above ₹500, ₹30 below ₹500
    const subtotalAfterDiscount = totalSelling - totalCouponDiscount;

       
    let deliveryCharge = 0;
    let isFreeDelivery = false;

    if (shippingRate) {
      deliveryCharge = subtotalAfterDiscount >= shippingRate.minPurchase ? 0 : shippingRate.shippingCharge;
      isFreeDelivery = deliveryCharge === 0;
    }
   
  return {
    originalPrice: totalOriginal,
    sellingPrice: totalSelling,
    totalDiscount: totalOriginal - totalSelling,
    couponDiscount: totalCouponDiscount,
    shippingFee: deliveryCharge,
    taxAmount: tax,
    totalAmount: subtotalAfterDiscount + deliveryCharge,
    isSingleProduct: false,
     deliveryCharge,
      isFreeDelivery,
      subtotalAfterDiscount
  };
}, [product, cartItems, appliedCoupons]);

  return (
    <View style={styles.container}>
      <View style={styles.headerAccent} />
      <View style={styles.card}>
        <View style={styles.titleContainer}>
          <FastImage
            style={styles.moneyIcon}
            source={require('../../../assets/Icons/money_bag.png')}
          />
          <Text style={styles.title}>PRICE DETAILS</Text>
        </View>

        <View style={styles.divider} />

        {/* Price Display - Same for both single product and cart */}
        <View style={styles.priceRow}>
          <Text style={styles.priceLabel}>Price</Text>
          <View style={styles.priceContainer}>
            {originalPrice > sellingPrice && (
              <Text style={styles.originalPrice}>₹{(originalPrice)}</Text>
            )}
            <Text style={styles.sellingPrice}>₹{(sellingPrice)}</Text>
          </View>
        </View>

        {/* You Save - Only show if there's a discount */}
        {(totalDiscount > 0) && (
          <View style={[styles.priceRow,{marginBottom:5}]}>
            <Text style={styles.priceLabel}>You Save</Text>
            <Text style={[styles.priceValue, styles.discountValue]}>
              ₹{(totalDiscount)}
            </Text>
          </View>
        )}

        {/* Coupon Discount */}
        {couponDiscount > 0 && (
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>
              Coupon Discount{appliedCoupon?.code ? ` (${appliedCoupon.code})` : ''}
            </Text>
            <Text style={[styles.priceValue, styles.discountValue]}>
              -₹{(couponDiscount.toFixed(2))}
            </Text>
          </View>
        )}

        {/* Tax */}
        {taxAmount > 0 && (
         <View style={[styles.priceRow,{marginBottom:7}]}>
<Text style={styles.priceLabel}>Tax (GST)</Text>
  <View style={{justifyContent:"flex-end",alignItems:"flex-end"}}>
    <Text style={styles.priceValue}>₹{taxAmount.toFixed(2)}</Text>
    <Text style={[styles.taxNote,styles.discountValue]}>(Inclusive of all taxes)</Text>
  </View>
</View>
        )}

        {/* Delivery */}
        <View style={[styles.priceRow,{marginTop:5}]}>
          <Text style={styles.priceLabel}>Delivery Charges</Text>
          <View style={{alignItems: 'flex-end'}}>
            <Text style={styles.priceValue}>
              {shippingFee === 0 ? 'FREE' : `₹${shippingFee}`}
            </Text>            
          </View>
        </View>


        {/* Total Amount */}
        <View style={styles.totalContainer}>
          <View style={styles.totalDivider} />
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total Amount</Text>
            <Text style={styles.totalValue}>₹{(totalAmount.toFixed(2))}</Text>
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { marginTop: 10 },
  headerAccent: {
    height: 4,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    backgroundColor: '#2E6074',
    marginHorizontal: 3,
    marginTop: 2
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#F0F4F8',
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 11,
  },
  moneyIcon: {
    height: 20,
    width: 20,
    marginRight: 10,
    tintColor: '#2E6074',
  },
  title: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: '#2E6074',
    letterSpacing: 0.5,
  },
  divider: {
    height: 1,
    backgroundColor: '#F0F4F8',
    marginBottom: 12,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 11,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  originalPrice: {
    fontSize: 14,
    textDecorationLine: 'line-through',
    color: '#999',
  },
  sellingPrice: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    color: '#333',
  },
  priceLabel: {
    fontSize: 14,
    color: '#555',
    fontFamily: 'Inter-SemiBold',
  },
  priceValue: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    color: '#333',
  },
    taxNote: {
  fontSize: 12,
  color: '#666',
  marginTop: 2,
  fontStyle: 'italic',
},
  discountValue: {
    color: '#4CAF50',
  },
  totalContainer: {
    marginTop: 8,
  },
  totalDivider: {
    height: 1,
    backgroundColor: '#F0F4F8',
    marginBottom: 12,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  totalLabel: {
    fontSize: 16,
    fontFamily: 'Inter-Medium',
    color: '#333',
  },
  totalValue: {
    fontSize: 16,
    fontFamily: 'Inter-Bold',
    color: '#2E6074',
  },
});

export default PriceSummaryCard;