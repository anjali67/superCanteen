import { COLORS, Height } from "@constants/index";
import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
    container: {
    flex: 1,
    backgroundColor: COLORS.white,
    paddingTop: Height(8),
    
 
  },
  centerStyle:{
      justifyContent: 'center', alignItems: 'center',
   marginTop:Height(20)
  },
  center: {
    flex: 1, justifyContent: 'center', alignItems: 'center'
  },
  emptyText: {
    fontSize: 16, color: 'gray'
  },
   emptyStateContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    minHeight: 300,
  },
   secondaryButtonText: {
    color: COLORS.green,
    fontFamily: 'Inter-SemiBold',
    textAlign: 'center',
    borderColor:COLORS.green,
    borderWidth:1,
    padding:10
  },
  emptyStateText: {
    fontSize: 16,
    color: '#666',
    marginTop: 12,
    marginBottom: 20,
    textAlign: 'center',
    fontFamily: 'Inter-Medium',
    lineHeight: 22,
  },
  emptyStateActions: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
  },
  errorText: {
    fontSize: 16, color: 'red'
  },
   disabledStyle:{
      opacity:1
    },
      searchInput: {
      height: Height(34),  // Reduced height
      borderRadius: 5,     // Tighter radius
      paddingHorizontal: 12,
      fontSize: 14,        // Smaller font
     
    },
    searchView:{
   marginRight: 12,
    left:Height(8),
  },
}); 
 
 
 