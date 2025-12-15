import { View, Text, StyleSheet } from 'react-native'
import React, { useEffect } from 'react'
import { getShippingRate } from "../../../redux/slices/shippingSlice"
import { useSelector,useDispatch } from 'react-redux';

export default function DeliveryNote({ finalAmount,containerStyle }) {
   const dispatch = useDispatch();
   const { shippingRate } = useSelector((state) => state.shipping);

    useEffect(() => {
    dispatch(getShippingRate());
  }, [dispatch]);



const remainingAmount = shippingRate ? shippingRate?.minPurchase - finalAmount : 0;
  const isEligible = remainingAmount <= 0

  
  return (
    <View style={[styles.container, { backgroundColor: isEligible ? '#E6F4EA' : '#FFF7E0' },containerStyle]}>
      {isEligible ? (
        <></>
      ) : (
        <Text style={styles.remainingText}>
          Add products worth  ₹{remainingAmount} to get FREE delivery
        </Text>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 6,
    marginBottom: 10
  },
  eligibleText: {
    color: '#1B7E40',
    fontSize: 14,
    fontWeight: '600',
  },
  remainingText: {
    color: '#A05D00',
    fontSize: 14,
    fontWeight: '600'
  }
})
