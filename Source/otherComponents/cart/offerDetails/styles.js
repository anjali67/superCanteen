import { COLORS, FONTS, FontSize, Height, Width } from "@constants/index";
import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',

  },
  scrollView: {
    flex: 1,
  },
  appliedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#4CAF50',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  offerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#222',
    marginBottom: 12,
    lineHeight: 22,
  },
  freeProductSection: {
    marginBottom: 12,
  },
  freeProductLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#222',
    marginBottom: 8,
  },
  freeProductInfo: {
    flexDirection: 'row',
    backgroundColor: '#F8F9FA',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  freeProductImage: {
    width: 50,
    height: 50,
    borderRadius: 6,
    marginRight: 12,
  },
  freeProductDetails: {
    flex: 1,
    justifyContent: 'center',
  },
  freeProductName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#222',
    marginBottom: 4,
  },
  freeProductPrice: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  originalPriceLarge: {
    fontSize: 13,
    color: '#999',
    textDecorationLine: 'line-through',
    marginRight: 8,
  },
  freePrice: {
    fontSize: 15,
    fontWeight: '700',
    color: '#4CAF50',
  },
  offerConditions: {
    marginTop: 8,
  },
  conditionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  conditionText: {
    fontSize: 13,
    color: '#555',
    marginLeft: 8,
    flex: 1,
  },
  removeOfferCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF5F5',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.green,
    marginTop: 12,
  },
  removeOfferText: {
    color: COLORS.green,
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
 
  amountNeeded: {
    fontSize: 13,
    color: '#FF7043',
    fontWeight: '600',
    textAlign: 'center',
    padding: 8,
    backgroundColor: '#FFF5F2',
    borderRadius: 6,
  },
  amountReached: {
    fontSize: 13,
    color: '#4CAF50',
    fontWeight: '600',
    textAlign: 'center',
    padding: 8,
    backgroundColor: '#F0F9F0',
    borderRadius: 6,
  },
  productsSection: {
    paddingTop: 16,
    paddingTop: 0,
    paddingHorizontal:16
  },
  productCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    position: 'relative',
  },
  selectedProductCard: {
    borderColor: '#4CAF50',
    backgroundColor: '#F8FFF8',
  },
  productImageContainer: {
    position: 'relative',
  },
  productImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
    marginRight: 12,
  },
  selectedBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#4CAF50',
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  productInfo: {
    flex: 1,
  },
  productName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#222',
    marginBottom: 4,
    width:Width(221),
    lineHeight:Height(18)
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  productDescription: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
    lineHeight: 16,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  currentPrice: {
    fontSize: 16,
    fontWeight: '700',
    color: '#222',
    marginRight: 8,
  },
  originalPrice: {
    fontSize: 14,
    color: '#999',
    textDecorationLine: 'line-through',
    marginRight: 8,
  },
  discount: {
    fontSize: 12,
    color: '#4CAF50',
    fontWeight: '600',
  },
  applyOfferButton: {
    backgroundColor: '#FF7043',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 8,
    alignSelf:'flex-end',
    minWidth: 80,
    alignItems:'flex-end',
  },
  selectedApplyButton: {
    backgroundColor: '#4CAF50',
  },
  applyOfferButtonText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '600',
  },
  howToUseSection: {
    padding: 16,
    paddingTop: 0,
    paddingBottom: 100,
    marginTop:2,
    
  },
  sectionTitle:{
    color:COLORS.black,
    fontSize:16,
    fontFamily:FONTS.semiBold,
    marginBottom:6
  },
  stepsContainer: {
    backgroundColor: COLORS.white,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderColor:COLORS.border,
    borderWidth:1,
    paddingTop:10
  },
  step: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  stepNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
   
  },
  stepNumberText: {
    color: COLORS.black,
    fontSize: 12,
    fontWeight: '700',
  },
  stepText: {
    flex: 1,
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  variantContainer: {
    flexDirection: 'row',
    alignItems: 'center',
   
  },

  variantText: {
    fontSize: 12,
    color: '#555', // neutral gray for size text
    marginRight: 10,
    marginBottom:5
  },
  colorDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: '#ccc',
    marginRight: 5,
  },
 
});