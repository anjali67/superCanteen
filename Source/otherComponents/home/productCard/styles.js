import { StyleSheet } from 'react-native';
import { COLORS, FONTS, FontSize, Height } from '@constants/index';

export const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 6,
    backgroundColor: COLORS.white,

  },
  columnWrapper: {
    justifyContent:'flex-start',
  },
  productContainer: {
    marginBottom: 14,
     left:Height(2),
     marginHorizontal:2
  },
  imageWrapper: {
    backgroundColor:COLORS.white,
    borderRadius: 8,
    position: 'relative',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    elevation:0,
    borderColor:COLORS.border,
    borderWidth:1,
    width:"97%",
  },
  productImage: {
    width: '100%',
    height: '100%',
  },
  imagePlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
    height: 100,
  },
  offerBadge: {
    position: 'absolute',
    top: 6,
    left: 6,
    backgroundColor:COLORS.green, // Orange badge color
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  offerBadgeText: {
    fontSize: 9,
    color: '#fff',
    fontWeight: 'bold',
  },
  addButton: {
    position: 'absolute',
    top: 6,
    right: 6,
    backgroundColor: COLORS.white,
    borderRadius: Height(4),
    width: Height(23),
    height: Height(23),
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
    justifyContent:"center",
    borderColor:COLORS.green,
    borderWidth:1
  },
  addButtonText: {
    fontSize: 19,
    fontFamily: FONTS.bold,
    color: COLORS.green,
    bottom:2
  },
  infoSection: {
    marginTop: 4,
    paddingHorizontal: 2,
  },
  productName: {
    fontSize: 13,
    color:COLORS.text,
    fontFamily:FONTS.regular,
    lineHeight:Height(17)
   
  },
  productWeight: {
    fontSize: 10,
    color: '#888',
    marginTop: 2,
  },
  offerText: {
    fontSize: 10,
    color:COLORS.primary,
    fontWeight: '600',
    marginTop: 3,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 3,
  },
  priceContainer:{
    backgroundColor:COLORS.darkGray,
    paddingVertical:1,
    paddingHorizontal:15,
    borderRadius:5
  },
  offerPrice: {
    fontSize: 16,
    color: COLORS.content,
    fontWeight: 'bold',
  },
  originalPrice: {
    fontSize: 10,
    color: '#999',
    textDecorationLine: 'line-through',
    marginLeft: 4,
  },
  // Add to your styles.js
outOfStockBadge: {
  position: 'absolute',
  top: 8,
  left: 8,
  backgroundColor: 'rgba(255, 59, 48, 0.9)',
  paddingHorizontal: 8,
  paddingVertical: 4,
  borderRadius: 4,
},
outOfStockText: {
  color: '#fff',
  fontSize: 10,
  fontWeight: '600',
},
lowStockBadge: {
  position: 'absolute',
  top: 8,
  left: 8,
  backgroundColor: 'rgba(255, 149, 0, 0.9)',
  paddingHorizontal: 8,
  paddingVertical: 4,
  borderRadius: 4,
},
lowStockText: {
  color: '#fff',
  fontSize: 10,
  fontWeight: '600',
},
addButtonDisabled: {
  backgroundColor: '#ccc',
},
addButtonTextDisabled: {
  color: '#666',
},
minOrderText: {
  fontSize: 10,
  color: '#666',
  marginTop: 2,
},
title:{
  fontSize: FontSize(15),
    fontFamily: "Inter-SemiBold",
    color: COLORS.green,
  marginBottom:Height(10),
  marginHorizontal:5
}
});
