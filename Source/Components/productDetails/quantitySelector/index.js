import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { styles } from './styles';

const QuantitySelector = ({ 
  quantity, 
  onQuantityChange, 
  maxQuantity = Infinity,
  minQuantity = 1,
  containerStyle = {},
  textStyle = {},
  buttonStyle = {}
}) => {

  
  const handleDecrease = () => {
    if (quantity > minQuantity) {
      onQuantityChange(quantity - 1);
    }
  };

  const handleIncrease = () => {
    if (quantity < maxQuantity) {
      onQuantityChange(quantity + 1);
    }
  };

  return (
    <View style={[styles.container, containerStyle]}>
      <Text style={[styles.label, textStyle]}>Quantity:</Text>
      
      <View style={styles.selectorContainer}>
        <TouchableOpacity 
          style={[
            styles.button, 
            buttonStyle,
            quantity <= minQuantity && styles.disabledButton
          ]}
          onPress={handleDecrease}
          disabled={quantity <= minQuantity}
          activeOpacity={0.7}
        >
          <Text style={[
            styles.buttonText,
            quantity <= minQuantity && styles.disabledButtonText,{fontSize:20}
          ]}>-</Text>
        </TouchableOpacity>
        
        <View style={styles.quantityDisplay}>
          <Text style={[styles.quantityText, textStyle]}>{quantity}</Text>
        </View>
        
        <TouchableOpacity 
          style={[
            styles.button, 
            buttonStyle,
            quantity >= maxQuantity && styles.disabledButton
          ]}
          activeOpacity={0.7}
          onPress={handleIncrease}
          disabled={quantity >= maxQuantity}
        >
          <Text style={[
            styles.buttonText,
            quantity >= maxQuantity && styles.disabledButtonText
          ]}>+</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default React.memo(QuantitySelector);
