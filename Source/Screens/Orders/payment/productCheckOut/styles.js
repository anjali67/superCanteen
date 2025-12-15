import { StyleSheet } from "react-native";
import { COLORS , Height } from "@constants/index";

export const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor:COLORS.white
  },
   borderStyle:{
       borderTopWidth: 1,
   marginTop:Height(5),
    borderColor: '#E8E8E8'
    },
  scrollContent: { 
    padding: 16,
    paddingBottom: Height(160)
  },
  deliveryImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },

  priceSummary: {
    marginVertical: 16,
  },
  bankContainer: {
    marginTop: 8,
  },
  bankLogos: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Height(18),
  },
  bankLogo: {
    width: 48,
    height: 32,
    resizeMode: 'contain',
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.white,
    paddingHorizontal:16,
    borderTopWidth: 1,
    borderTopColor: '#E8E8E8',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  paymentButton: {
    paddingBottom: Height(4),
    alignItems: 'center',
    margin: 3,
    paddingTop:Height(5),
    marginTop:6
  },
  paymentText: {
    color: '#2E6074',
   fontFamily:'Inter-SemiBold',
    fontSize: 14,

  },
  confirmButton: {
    borderRadius: 8,
    height: 48,
  },
  confirmButtonText: {
    fontSize: 16,
    fontFamily:'Inter-Bold'
  },
});

export const productStyles = StyleSheet.create({
  sectionTitle: {
    fontSize: 16,
    fontFamily:"Inter-SemiBold",
    color: COLORS.green,
    marginBottom: 8,
    fontFamily: 'Inter-SemiBold',
  },
  container: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: 8,
    padding: 10,
    paddingHorizontal:2,
    marginBottom: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingBottom:12
  },
 freeItemCard: {
  borderColor: COLORS.green,
  borderWidth: 2,
  backgroundColor: '#E8F5E9', // soft green for free item
},
freeBadge: {
  // position: 'absolute',
  right: 10,
  paddingHorizontal: 8,
  borderRadius: 12,
  zIndex: 2,
  marginHorizontal:10,
  marginTop:0,
  marginBottom:4
},

freeBadgeText: {
  color: COLORS.green,
  fontSize: 11,
  fontWeight: '800',
},
  image: {
    width:85,
    height:85,
    borderRadius: 8,
    marginHorizontal: 12,

  },
  details: {
    flex: 1,
    marginLeft:6
  },
  name: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.text,
    marginBottom: 4,
    fontFamily: 'Inter-Medium',
    lineHeight:Height(20)
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  price: {
    fontSize: 14,
    fontWeight: '700',
  color: COLORS.green,
    marginRight: 8,
    fontFamily: 'Inter-Bold'
  },
  originalPrice: {
    fontSize: 12,
        color: '#999',
    textDecorationLine: 'line-through',
    fontFamily: 'Inter-Regular'
  },
  variantContainer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
       gap: 8,
       marginTop:4,
       right:8
    },
  
    variantPill: {
      paddingVertical: 6,
      paddingHorizontal: 12,
      borderRadius: 16,
      backgroundColor: '#e8f4f8', 
      borderWidth: 1,
      borderColor: '#d1e3ea', 
      alignSelf: 'flex-start',
       marginTop: Height(10),
       flexDirection:"row",
       alignItems:"center"
    },
    colorStyle:{
      height:13,width:13,borderRadius:40,
    },
    variantPillText: {
      fontSize: 13,
      fontWeight: '500',
      color: '#2d3e50', 
    },
    colorPill: {
      backgroundColor: '#f0f0f0',
      borderColor: '#d9d9d9', 
    },
    sizePill: {
      backgroundColor: '#e8f4f8',
      borderColor: '#008ecc', 
    },
  qty: {
    fontSize: 13,
    color: COLORS.content,
    fontFamily: 'Inter-Regular'
  },
  deliveryEstimate: {
    flexDirection: 'row',
    alignItems: 'center',
 
  },
  deliveryIcon: {
    marginRight: 6,
  },
  deliveryText: {
    fontSize: 12,
    color: COLORS.content,
    fontFamily: 'Inter-Regular'
  },
});