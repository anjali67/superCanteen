import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from "react-native";
import { useSelector, useDispatch } from "react-redux";
import { fetchActiveOffers } from "../../../redux/slices/activeOfferSlice";

const { width } = Dimensions.get("window");

export default function ActiveOfferUserSection({
  onPress = () => {},
  containerStyle,
}) {
  const dispatch = useDispatch();
  const { items: cartItems,subtotal  } = useSelector(state => state.cart);
  const { offers, loading } = useSelector(state => state.activeOffers);
  const [bannerMessage, setBannerMessage] = useState(null);
  const [isCalculating, setIsCalculating] = useState(true);

  const currentCartTotal = subtotal

  useEffect(() => {
    dispatch(fetchActiveOffers());
  }, [dispatch]);

  useEffect(() => {
    calculateBannerMessage();
  }, [currentCartTotal, offers, cartItems]);

  const calculateBannerMessage = () => { 
    // Set calculating to true at the start
    setIsCalculating(true);
    
    if (!offers || !Array.isArray(offers) || offers.length === 0) {
      console.log("❌ No offers available");
      setBannerMessage(null);
      setIsCalculating(false);
      return;
    }

    if (currentCartTotal <= 0) {
      console.log("❌ Cart is empty");
      setBannerMessage(null);
      setIsCalculating(false);
      return;
    }

    const sortedOffers = [...offers].sort((a, b) => a.minPurchase - b.minPurchase);
    // console.log("Sorted offers by minPurchase:", sortedOffers.map(o => ({ 
    //   name: o.name, 
    //   minPurchase: o.minPurchase,
    //   type: o.type,
    //   productName: o.freeProduct?.product?.name
    // })));
    
    const nextOffer = sortedOffers.find(offer => offer.minPurchase > currentCartTotal);
 
    if (nextOffer) {
      const amountNeeded = Math.ceil(nextOffer.minPurchase - currentCartTotal);
      const productName = nextOffer.name || "Free Gift";
      const productDisplayName = nextOffer?.freeProduct?.product?.name
      
      // const message = `*${productName}! *`;

      const message = `*${ productName.replace(/free product/gi, productDisplayName)}! *`;

      const subMessage = `Shop for ₹${nextOffer.minPurchase} to unlock this offer`;
      
      setBannerMessage({ message, subMessage });
    } else {
      setBannerMessage(null);
    }
    
    // Set calculating to false after all calculations
    setIsCalculating(false);
  };

  if (loading) {
    return (
     <></>
    );
  }

  // Only return empty view when NOT calculating and NO banner message
  if (!isCalculating && !bannerMessage) {
    return null;
  }

  // Return null while calculating to prevent blinking
  if (isCalculating) {
    return null;
  }

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={onPress}
      style={[styles.wrapper, containerStyle]}
    >
      <View style={styles.inner}>
        <Text style={styles.headline} numberOfLines={2}>
          {bannerMessage.message}
        </Text>
        <Text style={styles.subtext} numberOfLines={2}>
          {bannerMessage.subMessage}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignSelf: "center",
    width: Math.min(0.94 * width, 720),
    borderRadius: 12,
    marginBottom: 13,
    marginTop: 0,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
    backgroundColor: "transparent",
  },
  inner: {
    backgroundColor: "#FFCF2F",
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    alignItems: "flex-start",
  },
  headline: {
    fontSize: 16,
    lineHeight: 20,
    fontWeight: "700",
    color: "#1D1D1D",
    letterSpacing: 0.1,
    textAlign: "center",
    width: "100%",
  },
  subtext: {
    marginTop: 6,
    fontSize: 12,
    lineHeight: 16,
    color: "#4a4a4a",
    opacity: 0.9,
    textAlign: "center",
    width: "100%",
  },
});