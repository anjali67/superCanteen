// components/FilterRow.js
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { COLORS } from '@constants/index';


const FilterRow = ({ openModal = () => {}, getActiveFiltersCount , getSortFilterCount,getCategoryFilterCount,getGenderFilterCount,getMainFiltersCount }) => {
  // safe call: if prop is a function call it, else default to 0
    const activeCount = typeof getActiveFiltersCount === 'function' ? getActiveFiltersCount(): 0;
    const sortCount = typeof getSortFilterCount === "function" ? getSortFilterCount() : 0
    const categoryFilterCount = typeof getCategoryFilterCount === "function" ? getCategoryFilterCount() : 0
    const genderFilterCount = typeof getGenderFilterCount === "function" ? getGenderFilterCount() : 0

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.box} onPress={() => openModal('sort')}>
        <View style={styles.iconRow}>
          <MaterialIcons name="swap-vert" size={16} color={COLORS.text} />
          <Text style={styles.text}>Sort</Text>
        </View>
         {sortCount > 0 && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{sortCount}</Text>
          </View>
        )}
      </TouchableOpacity>

      <TouchableOpacity style={styles.box} onPress={() => openModal('category')}>
        <View style={styles.iconRow}>
          <Text style={styles.text}>Category</Text>
          <MaterialIcons name="arrow-drop-down" size={18} color={COLORS.text} />
        </View>
         {categoryFilterCount > 0 && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{categoryFilterCount}</Text>
          </View>
        )}
      </TouchableOpacity>

      <TouchableOpacity style={styles.box} onPress={() => openModal('gender')}>
        <View style={styles.iconRow}>
          <Text style={styles.text}>Gender</Text>
          <MaterialIcons name="arrow-drop-down" size={18} color={COLORS.text} />
        </View>
          {genderFilterCount > 0 && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{genderFilterCount}</Text>
          </View>
        )}
      </TouchableOpacity>

      <TouchableOpacity style={[styles.box, styles.lastBox]} onPress={() => openModal('filter')}>
        <View style={styles.iconRow}>
          <MaterialIcons name="tune" size={16} color={COLORS.text} />
          <Text style={styles.text}>Filters</Text>
        </View>
        {activeCount > 0 && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{activeCount}</Text>
          </View>
        )}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: COLORS.border,
    
  },
  box: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRightWidth: 1,
    borderColor: COLORS.border,
  },
  lastBox: { borderRightWidth: 0 },
  iconRow: { flexDirection: 'row', alignItems: 'center' },
  text: { fontSize: 13, color: COLORS.text, fontWeight: '500', marginLeft: 4 },
  badge: {
    position: 'absolute',
    top: 4,
    right: 10,
    backgroundColor: COLORS.green,
    borderRadius: 10,
    paddingHorizontal: 5,
    paddingVertical: 1,
  },
  badgeText: { color: '#fff', fontSize: 10, fontWeight: 'bold' },
});

export default FilterRow;
