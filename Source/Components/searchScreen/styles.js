import { StyleSheet } from "react-native";
import { Height } from "../../constants";

export const styles = StyleSheet.create({
   container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Height(15),
    paddingHorizontal:Height(10),
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    backgroundColor: '#fff',
    elevation: 2,
  },
  iconStyle: {
    paddingVertical: Height(5),
   marginRight:Height(7)
  },
  searchContainer: {
    flex: 0.97
  },
   searchInput: {
    height: Height(34), 
    borderRadius: 5,     
    paddingHorizontal: 12,
    fontSize: 14,      
  },
dropdownContainer: {
  paddingHorizontal: Height(15),
  paddingTop: 10,
  backgroundColor: '#fff',
},

dropdownItem: {
  flexDirection: 'row',
  alignItems: 'center',
  paddingVertical: 12,
  borderBottomWidth: 0.5,
  borderColor: '#ddd',
},

dropdownText: {
  flex: 1,
  fontSize: 14,
  color: '#000',
},
  placeholderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
    paddingHorizontal: 40,
    lineHeight: 22,
  },


});