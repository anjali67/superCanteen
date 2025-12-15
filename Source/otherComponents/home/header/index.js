import { View, Pressable, Text, TouchableOpacity } from 'react-native';
import { styles } from './styles';
import CustomSearch from '../../../Components/searchInput';
import FastImage from 'react-native-fast-image';
import { useSelector } from 'react-redux';
import React from 'react';

// Header.js
export default function Header({ navigation, containerStyle }) {
  const { items, initialized } = useSelector((state) => state.cart);
  
  // ✅ Optimized cart items calculation
  const validCartItems = React.useMemo(() => 
    items?.filter(item => item.product !== null) || [], 
    [items]
  );
  
  const itemCount = validCartItems.length;

  // ✅ Use useCallback to prevent function recreation
  const handleCartPress = React.useCallback(() => {
    console.log("🛒 CART ICON CLICKED - Item count:", itemCount);
    
    // ✅ Use setTimeout to break any blocking JS thread
    setTimeout(() => {
      if (navigation?.navigate) {
        navigation.navigate('Cart');
      }
    }, 10);
  }, [navigation, itemCount]);

  const handleSearchPress = React.useCallback(() => {
    setTimeout(() => {
      if (navigation?.navigate) {
        navigation.navigate('Search');
      }
    }, 10);
  }, [navigation]);

  // ✅ Remove heavy useEffect or make it lighter
  React.useEffect(() => {
    console.log("🔄 Header mounted");
  }, []);

  return (
    <View style={styles.container} pointerEvents="box-none">
      <View style={styles.searchContainer}>
        <Pressable 
          style={styles.searchPressable}
          onPress={handleSearchPress}
          unstable_pressDelay={100} // Add press delay
        >
          <CustomSearch
            disabledStyle={styles.disabledStyle}
            backgroundColor={'#fff'}
            disabled
            containerStyle={[styles.searchInput, containerStyle]}
            inputStyle={{ fontSize: 14, paddingVertical: 10, marginLeft: 2 }}
          />
        </Pressable>
        
        <TouchableOpacity 
          style={[styles.cartPressable, { position: 'relative' }]}
          onPress={handleCartPress}
          activeOpacity={0.6}
          hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }} // Increased hitSlop
          delayPressIn={0} // Immediate response
          unstable_pressDelay={100}
        >
          <FastImage
            style={styles.cartImg}
            source={require('../../../../assets/Icons/shopping_cart.png')}
            resizeMode={FastImage.resizeMode.contain}
          />
          {initialized && itemCount > 0 && (
            <View style={styles.badgeContainer} pointerEvents="none">
              <Text style={styles.badgeText}>
                {itemCount > 99 ? '99+' : itemCount}
              </Text>
            </View>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}