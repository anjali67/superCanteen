import { COLORS , Height } from "@constants/index";
import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  container: {
    marginTop:6,
    marginBottom:7

  },
  emptyStateContainer:{
    flex:1,
    alignItems:"center",
    justifyContent:"center"
  },
  emptyStateText:{
  fontSize: 14,
    color:COLORS.black,
    fontFamily: 'Inter-Medium',
    marginBottom: 4,
    marginTop:10
  },
  listContent: {
    paddingHorizontal: 4,  
    paddingBottom:Height(120),
    padding:10,
    marginHorizontal:5,    
  },
  columnWrapper: {
    justifyContent: 'space-between',
    marginBottom:10
  },
 card: {
  borderRadius: 12,
  backgroundColor: '#fff',
  marginHorizontal: 10,
  elevation: 4,
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.15,
  shadowRadius: 4,
  overflow: 'hidden',
  marginBottom:6
},

 imageContainer: {
    flex: 1, // 68% of total card height
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f9f9f9',
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,

  },

  productImage: {
    width: '90%',
    height: '90%', // will auto-scale within the container
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.7)',
  },
  favouriteButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: COLORS.green,
    borderRadius: 20,
    padding: 6,
  },
  discountBadge: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    backgroundColor: '#E53E3E',
    borderRadius: 4,
    paddingHorizontal: 6,
  },
  discountText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontFamily: 'Inter-Bold',
  },
  detailsContainer: {
    paddingHorizontal: 12,
  },
  brandName: {
    fontSize: 10,
    color: '#718096',
    fontFamily: 'Inter-Medium',
    marginBottom: 4,
    marginTop:10
  },
  productName: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: '#2D3748',
    marginBottom: 4,
  marginTop:10
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom:11.5
  },
  currentPrice: {
    fontSize: 16,
    fontFamily: 'Inter-Bold',
    color: '#2C3E50',
  },
  originalPrice: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: '#A0AEC0',
    textDecorationLine: 'line-through',
    marginLeft: 6,
  },
});