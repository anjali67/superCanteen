// otherComponents/home/FilterModal.js - Updated version
import React, { useState, useRef } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Dimensions,
  Animated
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { COLORS } from '@constants/index';

const { width, height } = Dimensions.get('window');

const PRICE_RANGES = [
  { id: '0-500', label: 'Under ₹500', min: 0, max: 500 },
  { id: '500-1000', label: '₹500 - ₹1000', min: 500, max: 1000 },
  { id: '1000-2000', label: '₹1000 - ₹2000', min: 1000, max: 2000 },
  { id: '2000-5000', label: '₹2000 - ₹5000', min: 2000, max: 5000 },
  { id: '5000+', label: 'Above ₹5000', min: 5000, max: Infinity }
];

const RATING_OPTIONS = [
  { id: '4.5', label: '4.5 & above', value: 4.5 },
  { id: '4', label: '4 & above', value: 4 },
  { id: '3.5', label: '3.5 & above', value: 3.5 },
  { id: '3', label: '3 & above', value: 3 }
];

const DISCOUNT_OPTIONS = [
  { id: '10', label: '10% and above', value: 10 },
  { id: '20', label: '20% and above', value: 20 },
  { id: '30', label: '30% and above', value: 30 },
  { id: '40', label: '40% and above', value: 40 },
  { id: '50', label: '50% and above', value: 50 }
];

const FilterModal = ({ visible, onClose, filters, onApplyFilters }) => {
  const [tempFilters, setTempFilters] = useState(filters);
  const slideAnim = useRef(new Animated.Value(height)).current;

  React.useEffect(() => {
    if (visible) {
      setTempFilters(filters);
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    } else {
      slideAnim.setValue(height);
    }
  }, [visible]);

  const handleFilterChange = (type, value) => {
    setTempFilters(prev => {
      switch (type) {
        case 'price':
          const priceRanges = prev.priceRanges || [];
          const newPriceRanges = priceRanges.find(range => range.id === value.id)
            ? priceRanges.filter(range => range.id !== value.id)
            : [...priceRanges, value];
          return { ...prev, priceRanges: newPriceRanges };
        
        case 'rating':
          return { ...prev, minRating: prev.minRating === value ? null : value };
        
        case 'discount':
          return { ...prev, minDiscount: prev.minDiscount === value ? null : value };
        
        case 'availability':
          return { ...prev, availability: value };
        
        default:
          return prev;
      }
    });
  };

  const handleApply = () => {
    onApplyFilters(tempFilters);
  };

  const handleReset = () => {
    setTempFilters({
      ...filters,
      priceRanges: [],
      minRating: null,
      minDiscount: null,
      availability: undefined
    });
  };

  const getAppliedFiltersCount = () => {
    let count = 0;
    if (tempFilters.priceRanges?.length) count += tempFilters.priceRanges.length;
    if (tempFilters.minRating) count += 1;
    if (tempFilters.minDiscount) count += 1;
    if (tempFilters.availability !== undefined) count += 1;
    return count;
  };

  if (!visible) return null; // 👈 prevents the modal from even rendering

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
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <MaterialIcons name="close" size={24} color={COLORS.text} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Filters</Text>
            <TouchableOpacity onPress={handleReset} style={styles.resetButton}>
              <Text style={styles.resetText}>Reset</Text>
            </TouchableOpacity>
          </View>

          {/* Filter Options */}
          <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
            {/* Price Range */}
            <View style={styles.filterSection}>
              <Text style={styles.sectionTitle}>Price</Text>
              <View style={styles.chipContainer}>
                {PRICE_RANGES.map(range => (
                  <TouchableOpacity
                    key={range.id}
                    style={[
                      styles.chip,
                      tempFilters.priceRanges?.find(r => r.id === range.id) && styles.chipSelected
                    ]}
                    onPress={() => handleFilterChange('price', range)}
                  >
                    <Text style={[
                      styles.chipText,
                      tempFilters.priceRanges?.find(r => r.id === range.id) && styles.chipTextSelected
                    ]}>
                      {range.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Customer Rating */}
            <View style={styles.filterSection}>
              <Text style={styles.sectionTitle}>Customer Rating</Text>
              <View style={styles.chipContainer}>
                {RATING_OPTIONS.map(option => (
                  <TouchableOpacity
                    key={option.id}
                    style={[
                      styles.chip,
                      tempFilters.minRating === option.value && styles.chipSelected
                    ]}
                    onPress={() => handleFilterChange('rating', option.value)}
                  >
                    <Text style={[
                      styles.chipText,
                      tempFilters.minRating === option.value && styles.chipTextSelected
                    ]}>
                      {option.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Discount */}
            <View style={styles.filterSection}>
              <Text style={styles.sectionTitle}>Discount</Text>
              <View style={styles.chipContainer}>
                {DISCOUNT_OPTIONS.map(option => (
                  <TouchableOpacity
                    key={option.id}
                    style={[
                      styles.chip,
                      tempFilters.minDiscount === option.value && styles.chipSelected
                    ]}
                    onPress={() => handleFilterChange('discount', option.value)}
                  >
                    <Text style={[
                      styles.chipText,
                      tempFilters.minDiscount === option.value && styles.chipTextSelected
                    ]}>
                      {option.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </ScrollView>

          {/* Footer */}
          <View style={styles.footer}>
            <TouchableOpacity style={styles.applyButton} onPress={handleApply}>
              <Text style={styles.applyButtonText}>
                Apply ({getAppliedFiltersCount()})
              </Text>
            </TouchableOpacity>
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
    height: height * 0.8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
  },
  closeButton: {
    padding: 4,
  },
  resetButton: {
    padding: 4,
  },
  resetText: {
    color: COLORS.green,
    fontSize: 14,
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
  filterSection: {
    padding: 10,
    paddingHorizontal:20,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F5F5',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 12,
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    backgroundColor: '#FFFFFF',
    marginBottom: 8,
  },
  chipSelected: {
    borderColor: COLORS.green,
    backgroundColor: '#F0F9F4',
  },
  chipText: {
    fontSize: 14,
    color: '#666666',
  },
  chipTextSelected: {
    color: COLORS.green,
    fontWeight: '500',
  },
  footer: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  applyButton: {
    backgroundColor: COLORS.green,
    paddingVertical: 12,
    borderRadius: 8,
  },
  applyButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
});

export default FilterModal;