// otherComponents/home/SortModal.js
import React, { useRef } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Animated
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { COLORS } from '@constants/index';

const {  height } = Dimensions.get('window');

const SORT_OPTIONS = [
  { id: 'popularity', label: 'Popularity', value: 'popularity' },
  // { id: 'price_low_high', label: 'Price: Low to High', value: 'price_low_high' },
  // { id: 'price_high_low', label: 'Price: High to Low', value: 'price_high_low' },
  { id: 'newest', label: 'Newest First', value: 'newest' },
  { id: 'rating', label: 'Customer Rating', value: 'rating' },
  { id: 'discount', label: 'Best Discount', value: 'discount' }
];

const SortModal = ({ visible, onClose, selectedSort, onApplySort }) => {
  
  const slideAnim = useRef(new Animated.Value(height)).current;

  React.useEffect(() => {
    if (visible) {
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    } else {
      slideAnim.setValue(height);
    }
  }, [visible]);

  const handleSortSelect = (sortValue) => {
    onApplySort(sortValue);
  };

  const handleReset = () => {
    onApplySort('popularity'); // Reset to default
  };

  const isResetDisabled = selectedSort === 'popularity';

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="none"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <TouchableOpacity 
          style={styles.overlayTouchable}
          onPress={onClose}
          activeOpacity={1}
        />
        <Animated.View 
          style={[
            styles.modalContainer,
            {
              transform: [{ translateY: slideAnim }]
            }
          ]}
        >
            <View style={styles.header}>
                      <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                        <MaterialIcons name="close" size={24} color={COLORS.text} />
                      </TouchableOpacity>
                      <Text style={styles.headerTitle}>{SORT_OPTIONS ? "Sort" : "Categories"}</Text>
                      <TouchableOpacity onPress={handleReset} style={styles.resetButton}>
                        <Text style={styles.resetText}>Reset</Text>
                      </TouchableOpacity>
                    </View>

          {/* Sort Options */}
          <View style={styles.content}>
            {SORT_OPTIONS.map(option => (
              <TouchableOpacity
                key={option.id}
                style={[
                  styles.optionItem,
                  selectedSort === option.value && styles.optionItemSelected
                ]}
                onPress={() => handleSortSelect(option.value)}
              >
                <Text style={[
                  styles.optionText,
                  selectedSort === option.value && styles.optionTextSelected
                ]}>
                  {option.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>        
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  overlayTouchable: {
    flex: 1,
  },
  modalContainer: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    height: height * 0.4, // Increased height to accommodate reset button
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
  },
    resetText: {
    color: COLORS.green,
    fontSize: 14,
    fontWeight: '600',
  },
  closeButton: {
    padding: 4,
  },
  content: {
    paddingVertical: 3,
    flex: 1,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 10,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F5F5',
  },
  optionItemSelected: {
    backgroundColor: '#F0F9F4',
  },
  optionText: {
    fontSize: 16,
    color: COLORS.text,
  },
  optionTextSelected: {
    color: COLORS.green,
    fontWeight: '500',
  },
  
});

export default SortModal;