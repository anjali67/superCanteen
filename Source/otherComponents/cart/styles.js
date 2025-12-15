import { COLORS , FONTS, Height, Width} from "@constants/index";
import { Dimensions, StyleSheet } from "react-native";
const { width } = Dimensions.get('window');
export  const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.white,
    marginHorizontal: 16,
    marginBottom: Height(11),
    borderRadius: 12,
    // padding: 16,
    paddingVertical:16,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  header: {
    marginBottom: 12,
    marginHorizontal:Width(12)
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.black,
    marginLeft: 6,
    fontFamily:FONTS.medium
  },
  subtitle: {
    fontSize: 10,
    color: '#666',
    marginLeft: 26,
  },
 offerCard: {
  flexDirection: 'row',
  alignItems: 'center',
  backgroundColor: '#F8F9FA',
  paddingHorizontal: 6,
  paddingVertical:9,
  borderRadius: 8,
  marginRight: 10,
  
  borderWidth: 1,
  borderColor: '#e9ecef',
},
offerTitle: {
  fontSize: 14,
  fontWeight: '600',
  color: '#222',
  marginBottom: 6,
  lineHeight: 18,
  flexShrink: 1,       // <-- prevents overflow text from increasing card width
  flexWrap: 'wrap',    // <-- wraps long text inside card
},

  offerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FF7043',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 6,
    marginRight: 12,
    marginLeft:4
    
  },
  badgeText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: '700',
    marginLeft: 2,
  },
  offerContent: {
    flex: 1,
  },
  offerDetails: {
    marginBottom: 4,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  detailText: {
    fontSize: 11,
    color: '#666',
    marginLeft: 4,
  },
  savingsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  savingsText: {
    fontSize: 11,
    color: '#4CAF50',
    fontWeight: '600',
    marginLeft: 4,
  },
  arrowContainer: {
    marginLeft: 8,
  },
  contentContainerStyle:{
    paddingLeft:13,
  },
});