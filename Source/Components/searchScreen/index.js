import React, { useState, useEffect } from 'react';
import { TouchableOpacity, View, Text, FlatList, ActivityIndicator } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import Entypo from 'react-native-vector-icons/Entypo';
import { useDispatch, useSelector } from 'react-redux';
import { styles } from './styles';
import CustomSearch from '../searchInput';
import {
  fetchSearchResults,
  clearResults,
  fetchInitialSuggestions,
  addRecentSearch,
  clearError
} from '../../redux/slices/searchSlice';
import { COLORS, FONTS } from '@constants/index';

const SearchScreen = ({ navigation }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const dispatch = useDispatch();

  const { loading, results, recentSearches } = useSelector(state => state.search);

  // Initial suggestions
  useEffect(() => {
    dispatch(fetchInitialSuggestions());
    dispatch(clearError());
  }, [dispatch]);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery.trim());
    }, 400);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Fetch results
  useEffect(() => {
    if (debouncedQuery.length > 0) {
      dispatch(fetchSearchResults(debouncedQuery));
      dispatch(addRecentSearch(debouncedQuery));
    } else {
      dispatch(clearResults());
    }
  }, [debouncedQuery, dispatch]);

  const handleSearchChange = text => setSearchQuery(text);

  const handleItemPress = (item, type) => {
    switch (type) {
      case 'product':
        navigation.navigate('ProductDetails', { productId: item._id });
        break;
      case 'brand':
        navigation.navigate('ProductCategoryScreen', { brandId: item._id, categoryData: {name: item.name} });
        break;
      case 'category':
        navigation.navigate('ProductsByCategoryScreen', { categoryId: item._id, categoryName: item?.name  });
        break;
      case 'subCategory':
        navigation.navigate('ProductCategoryScreen', { selectedCategory: item._id, categoryData: {name: item.name} });
        break;
      case 'segment':
        navigation.navigate('ProductCategoryScreen', { segmentId: item._id, categoryData: {name: item.name} });
        break;
      case 'recent':
        setSearchQuery(item);
        break;
      default:
        break;
    }
  };

  // Merge all types into one list for API results
  const mergedResults = [
    ...(results?.categories?.map(c => ({ ...c, type: 'category' })) || []),
    ...(results?.subCategories?.map(s => ({ ...s, type: 'subCategory' })) || []),
    ...(results?.brands?.map(b => ({ ...b, type: 'brand' })) || []),
    ...(results?.segments?.map(s => ({ ...s, type: 'segment' })) || []),
    ...(results?.products?.map(p => ({ ...p, type: 'product' })) || []),
  ];

  // Render each dropdown item
  const renderDropdownItem = ({ item }) => (
    <TouchableOpacity
      style={styles.dropdownItem}
      onPress={() => handleItemPress(item, item.type)}
    >
      <Icon name="search" size={20} color="#333" style={{ marginRight: 8 }} />
      <Text numberOfLines={1} style={styles.dropdownText}>
        {item.name || item} {/* recent search is string */}
      </Text>
      <Entypo name="chevron-small-right" size={22} color="#333" style={{ marginLeft: 'auto' }} />
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconStyle}>
          <Entypo name="chevron-small-left" size={26} color="#1C1B1F" />
        </TouchableOpacity>
        <View style={styles.searchContainer}>
          <CustomSearch
            showCrossIcon={!!searchQuery}
            onChangeText={handleSearchChange}
            value={searchQuery}
            onCrossPress={() => setSearchQuery('')}
            placeholder="Search products, categories, or brands"
            autoFocus={true}
            containerStyle={styles.searchInput}
            backgroundColor="#fff"
            inputStyle={{ fontSize: 14, paddingVertical: 10, marginLeft: 2 }}
          />
        </View>
      </View>

      {/* Loading */}
      {loading && <ActivityIndicator size="large" color={COLORS.green} style={{ marginTop: 20 }} />}

      {/* Show recent searches if search bar is empty */}
{!loading && searchQuery.length === 0 && (
  recentSearches.length > 0 ? (
    <View>
      <Text style={{ marginLeft: 16,marginTop:15, fontFamily:FONTS.bold,color:COLORS.black,fontWeight:"600"}}>Recent Searches</Text>
      <FlatList
        data={recentSearches.map(r => ({ type: 'recent', value: r }))}
        keyExtractor={(item, index) => item.value + index}
        renderItem={({ item }) => renderDropdownItem({ item: item.value })}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.dropdownContainer}
      />
    </View>
  ) : (
    <View style={styles.placeholderContainer}>
      <Text style={styles.placeholderText}>
       Start searching for products
      </Text>
    </View>
  )
)}


      {/* Dropdown results for API search */}
      {!loading && searchQuery.length > 0 && mergedResults.length > 0 && (
        <FlatList
          data={mergedResults}
          keyExtractor={(item, index) => item._id + index}
          renderItem={renderDropdownItem}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.dropdownContainer}
        />
      )}

      {/* No results */}
      {!loading && searchQuery.length > 0 && mergedResults.length === 0 && (
        <View style={{ marginTop: 40, alignItems: 'center' }}>
          <Text style={{ color: '#777' }}>No results for "{searchQuery}"</Text>
        </View>
      )}
    </View>
  );
};

export default SearchScreen;
