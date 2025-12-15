import React, { useEffect, useMemo, useState, useCallback, useRef } from 'react';
import {
  View,
  RefreshControl,
  Animated,
  InteractionManager,
  TouchableOpacity,
  Text,
  StyleSheet,
  FlatList
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useDispatch, useSelector, shallowEqual } from 'react-redux';
import { useFocusEffect } from '@react-navigation/native';
import Header from '../../../otherComponents/home/header';
import GetCategory from '../../../otherComponents/home/getAllCategories';
import SectionRenderer from '../../../otherComponents/home/sections';
import { styles } from './styles';
import { COLORS } from '@constants/index';
import { getCategories } from '../../../redux/slices/categorySlice';
import { getSubCategories } from '../../../redux/slices/subcategorySlice';
import { getProductsByCategory } from '../../../redux/slices/productSlice';
import EmptyState from '@components/emptyComponent/EmptyState';
import { fetchSections } from '../../../redux/slices/sectionSlice';
import ModernProductGrid from '../../../otherComponents/home/productCard';
import { getAllProducts } from '../../../redux/slices/allProductsSlice';
import ContentSkeletonLoader from '@components/Common/contentSkeletonLoader';
import AllProductsSection  from "../../../otherComponents/home/allProducts/index"
import FilterModal from '../../../otherComponents/home/filterModal';
import { applyFilters, getUniqueCategories } from '../../../utils/filterUtils';
import SortModal from "../../../otherComponents/home/filterModal/sortModal"
import CategoryModal from '../../../otherComponents/home/filterModal/categoryModal';
import GenderModal from '../../../otherComponents/home/filterModal/genderModal';
import FilterRow from "../../../otherComponents/home/filterModal/filterRow"

const DATA_CACHE_TIME = 5 * 60 * 1000;
const PRODUCT_BATCH_SIZE = 10000;
const PRODUCTS_PER_PAGE = 20; 
const HEADER_HEIGHT = 78;
const FILTER_HEIGHT = 56;

const HomeScreen = ({ navigation }) => {
  const [selectedCategoryIndex, setSelectedCategoryIndex] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [viewMode, setViewMode] = useState('all');
  const opacity = useRef(new Animated.Value(0)).current;
  const [currentPage, setCurrentPage] = useState(1);

  // Filter state
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [activeModal, setActiveModal] = useState(null); 

  const [filters, setFilters] = useState({
    sortBy: 'popularity',
    categories: [],
    priceRanges: [],
    minRating: null,
    minDiscount: null,
    genders: [],
    availability: undefined
  });

  const isMountedRef = useRef(true);
  const dataCacheRef = useRef({ categories: null, subCategories: null, sections: null, timestamp: 0 });
  const categoryChangeDebounceRef = useRef(false);
  const dispatch = useDispatch();
  const lastValidProducts = useRef([]);

  // Sticky filter state
  const [showStickyFilter, setShowStickyFilter] = useState(false);
  const flatListRef = useRef(null);
  const stickyFilterAnim = useRef(new Animated.Value(0)).current;
  const scrollYRef = useRef(0);

  const handleScroll = useCallback((event) => {
    const scrollY = event.nativeEvent.contentOffset.y;
    scrollYRef.current = scrollY;
    
    // Show sticky filter when GetCategory section scrolls away (approx after 100px scroll)
    const shouldShow = scrollY > 100;

    setShowStickyFilter(prev => {
      if (prev !== shouldShow) {
        Animated.timing(stickyFilterAnim, { 
          toValue: shouldShow ? 1 : 0, 
          duration: 200, 
          useNativeDriver: true 
        }).start();
      }
      return shouldShow;
    });
  }, [stickyFilterAnim]);

  // Get products from Redux
  const allProductsItems = useSelector(state => state.allProducts.items, shallowEqual);
  const allProductsLoading = useSelector(state => state.allProducts.loading);

  // Apply filters to all products
const filteredProducts = useMemo(() => {
  const result = applyFilters(allProductsItems, filters);
  return result;
}, [allProductsItems, filters]);

  // Get unique categories for filter modal
  const uniqueCategories = useMemo(() => {
    return getUniqueCategories(allProductsItems);
  }, [allProductsItems]);

  
  // Open specific modal
  const openModal = useCallback((modalType) => {
    setActiveModal(modalType);
  }, []);

  // Close all modals
  const closeAllModals = useCallback(() => {
    setActiveModal(null);
    setShowFilterModal(false);
  }, []);

  // Handle filter application
  const handleApplyFilters = useCallback((newFilters) => {
    setFilters(newFilters);
    closeAllModals();
  }, [closeAllModals]);

  // Get active filters count for each type
  const getActiveFiltersCount = () => {
    let count = 0;
    if (filters.priceRanges?.length) count += filters.priceRanges.length;
    if (filters.minRating) count += 1;
    if (filters.minDiscount) count += 1;
    return count;
  };

  // Get count for Sort filter (1 if not default)
  const getSortFilterCount = () => {
    return filters.sortBy !== 'popularity' ? 1 : 0;
  };

  // Get count for Category filter
  const getCategoryFilterCount = () => {
    return filters.categories?.length || 0;
  };

  // Get count for Gender filter
  const getGenderFilterCount = () => {
    return filters.genders?.length || 0;
  };

  // Get count for main Filters (excluding sort, category, gender)
  const getMainFiltersCount = () => {
    let count = 0;
    if (filters.priceRanges?.length) count += filters.priceRanges.length;
    if (filters.minRating) count += 1;
    if (filters.minDiscount) count += 1;
    if (filters.availability !== undefined) count += 1;
    return count;
  };

 
  // Sticky Filter Component
  const renderStickyFilter = useMemo(() => {
    const translateY = stickyFilterAnim.interpolate({ 
      inputRange: [0, 1], 
      outputRange: [-FILTER_HEIGHT, 0] 
    });
    const opacityAnim = stickyFilterAnim.interpolate({ 
      inputRange: [0, 1], 
      outputRange: [0, 1] 
    });

    return (
      <Animated.View style={[localStyles.stickyFilter, { 
        transform: [{ translateY }], 
        opacity: opacityAnim 
      }]}>
        <FilterRow 
          openModal={openModal} 
          getActiveFiltersCount={getActiveFiltersCount}
          getSortFilterCount={getSortFilterCount}
          getCategoryFilterCount={getCategoryFilterCount}
          getGenderFilterCount={getGenderFilterCount}
          getMainFiltersCount={getMainFiltersCount}
          compact={true} 
        />
      </Animated.View>
    );
  }, [stickyFilterAnim, openModal, getActiveFiltersCount, getSortFilterCount, getCategoryFilterCount, getGenderFilterCount, getMainFiltersCount]);

  // Function to shuffle array randomly (Fisher-Yates algorithm)
  const shuffleArray = useCallback((array) => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }, []);

  // COMMENTED: Function to get random products excluding shopByCategory products
  /* const getRandomProductsExcludingShopByCategory = useCallback((allProducts, shopByCategoryProducts) => {
    if (!allProducts?.length) return [];
    
    const shopByCategoryIds = new Set(shopByCategoryProducts.map(product => product._id));
    
    // Filter out products that are in shopByCategory
    const remainingProducts = allProducts.filter(product => 
      product.isEnable && !shopByCategoryIds.has(product._id)
    );
    
    // Shuffle remaining products randomly
    return shuffleArray(remainingProducts);
  }, [shuffleArray]); */

  // COMMENTED: Get one product per category logic
  /* const getOneProductPerCategory = useCallback((products) => {
    if (!products?.length) return lastValidProducts.current;
    const enabled = products.filter(p => p.isEnable);
    const map = new Map();
    enabled.forEach(p => {
      const cid = p.category?._id || p.category;
      if (cid && !map.has(cid)) map.set(cid, p);
    });
    const result = Array.from(map.values());
    if (result.length) lastValidProducts.current = result;
    return result;
  }, []); */

  // Redux selectors
  const categories = useSelector(state => state.category.categories, shallowEqual);
  const categoriesError = useSelector(state => state.category.error);
  const subCategories = useSelector(state => state.subCategory.subCategories, shallowEqual);
  const allProductsPage = useSelector(state => state.allProducts.page);
  const allProductsPagination = useSelector(state => state.allProducts.pagination);
  const sections = useSelector(state => state.section.items, shallowEqual);

  useEffect(() => {
    isMountedRef.current = true;
    const now = Date.now();
    if (dataCacheRef.current.timestamp > 0 && now - dataCacheRef.current.timestamp < DATA_CACHE_TIME) setIsReady(true);

    if (now - dataCacheRef.current.timestamp > DATA_CACHE_TIME && !allProductsItems.length) {
      const timer = setTimeout(() => dispatch(getAllProducts({ page: 1, limit: PRODUCT_BATCH_SIZE })), 100);
      return () => clearTimeout(timer);
    }

    return () => { isMountedRef.current = false; };
  }, [dispatch]);

  useFocusEffect(useCallback(() => {
    let isActive = true; let timeoutId = null;
    const fetchData = async () => {
      try {
        if (!isActive) return;
        const now = Date.now();
        const isDataFresh = now - dataCacheRef.current.timestamp < DATA_CACHE_TIME;
        setViewMode('all'); setSelectedCategoryIndex(null);
        if (isDataFresh && dataCacheRef.current.categories) { if (isActive && isMountedRef.current) setIsReady(true); return; }

        const promises = [];
        if (!categories?.length || !isDataFresh) promises.push(dispatch(getCategories()));
        if (!subCategories?.length || !isDataFresh) promises.push(dispatch(getSubCategories()));
        if (!sections?.length || !isDataFresh) promises.push(dispatch(fetchSections()));

        if (promises.length > 0 || !allProductsItems.length) {
          await Promise.all([ ...promises, allProductsItems.length ? null : dispatch(getAllProducts({ page: 1, limit: PRODUCT_BATCH_SIZE })) ].filter(Boolean));
          dataCacheRef.current = { categories, subCategories, sections, timestamp: Date.now() };
        }

        if (isActive && isMountedRef.current) setIsReady(true);
      } catch (error) { console.error('Data fetch error:', error); if (isActive && isMountedRef.current) setIsReady(true); }
    };

    timeoutId = setTimeout(() => InteractionManager.runAfterInteractions(fetchData), 150);
    return () => { isActive = false; if (timeoutId) clearTimeout(timeoutId); };
  }, [categories, subCategories, sections, dispatch]));

  const handleCategoryChange = useCallback((categoryId) => {
    if (categoryChangeDebounceRef.current) return; categoryChangeDebounceRef.current = true;
    const category = categories?.find(c => c._id === categoryId);
    if (categoryId !== selectedCategoryIndex) {
      setIsReady(false); setSelectedCategoryIndex(categoryId); setViewMode('category'); setCurrentPage(1);
      dispatch(getProductsByCategory(categoryId)).then(() => { if (isMountedRef.current) setIsReady(true); }).catch(() => { if (isMountedRef.current) setIsReady(true); }).finally(() => setTimeout(() => { categoryChangeDebounceRef.current = false; }, 300));
    } else categoryChangeDebounceRef.current = false;
    if (category) navigation.navigate('categoryProductsScreen', { categoryId, category });
  }, [navigation, categories, selectedCategoryIndex, dispatch]);

  const handleShowAllProducts = useCallback(() => { setViewMode('all'); setSelectedCategoryIndex(null); setCurrentPage(1); setIsReady(false); dispatch(getAllProducts({ page: 1, limit: PRODUCT_BATCH_SIZE })).then(() => { if (isMountedRef.current) setIsReady(true); }).catch(() => { if (isMountedRef.current) setIsReady(true); }); }, [dispatch]);

  useEffect(() => { if (isReady) Animated.timing(opacity, { toValue: 1, duration: 300, useNativeDriver: true }).start(); }, [isReady, opacity]);

  const handleRefresh = useCallback(async () => { if (!isMountedRef.current) return; setRefreshing(true); setCurrentPage(1); try { dataCacheRef.current = { categories: null, subCategories: null, sections: null, timestamp: 0 }; const promises = [ dispatch(getCategories()), dispatch(getSubCategories()), dispatch(fetchSections()), dispatch(getAllProducts({ page: 1, limit: PRODUCT_BATCH_SIZE })), ]; await Promise.all(promises); } catch (error) { console.error('Refresh failed:', error); } finally { if (isMountedRef.current) setRefreshing(false); } }, [dispatch]);

  // COMMENTED: Shop By Category Products logic
  /* const shopByCategoryProducts = useMemo(() => {
    return getOneProductPerCategory(filteredProducts);
  }, [filteredProducts, getOneProductPerCategory]); */

  // All Products - Show ALL filtered products directly (no exclusion logic)
  const allProductsForDisplay = useMemo(() => {
    // Simply return all filtered products, shuffled for variety
    return shuffleArray(filteredProducts.filter(product => product.isEnable));
  }, [filteredProducts, shuffleArray]);


  // COMMENTED: Current products for Shop By Category section
  /* const currentProducts = useMemo(() => {
    if (viewMode === 'category') return filteredProducts.filter(p => p.isEnable);
    const onePer = getOneProductPerCategory(filteredProducts);
    const endIndex = (currentPage) * PRODUCTS_PER_PAGE;
    return onePer.slice(0, endIndex);
  }, [filteredProducts, viewMode, currentPage, getOneProductPerCategory]); */

  // COMMENTED: All category products logic
  /* const allCategoryProducts = useMemo(() => getOneProductPerCategory(filteredProducts), [filteredProducts, getOneProductPerCategory]); */

  const loadMore = useCallback(() => {
    // Simple load more for all products
    if (allProductsPagination && allProductsPage < allProductsPagination.totalPages) {
      dispatch(getAllProducts({ page: allProductsPage + 1, limit: PRODUCT_BATCH_SIZE }));
    }
  }, [allProductsPagination, allProductsPage, dispatch]);

  const hasMore = useMemo(() => {
    return allProductsPagination ? allProductsPage < allProductsPagination.totalPages : false;
  }, [allProductsPagination, allProductsPage]);

  const renderHeader = useMemo(() => (
    <View style={{ backgroundColor: '#A3B9C3' }}>
      <LinearGradient colors={['#A3B9C3', '#FFFFFF']} start={{ x: 0.5, y: 0 }} end={{ x: 0.5, y: 1 }} style={[styles.gradientHeader, { height: HEADER_HEIGHT }]}> 
        <Header navigation={navigation} />
      </LinearGradient>
    </View>
  ), [navigation]);

  const renderSection = useMemo(() => <SectionRenderer navigation={navigation} />, [navigation]);

  // No Products Found Component
  const renderNoProductsFound = useMemo(() => (
    <View style={localStyles.noProductsContainer}>
      <Text style={localStyles.noProductsText}>No products found</Text>
      <Text style={localStyles.noProductsSubtext}>
        Try adjusting your filters or search terms
      </Text>
      <TouchableOpacity 
        style={localStyles.resetFiltersButton}
        onPress={() => setFilters({
          sortBy: 'popularity',
          categories: [],
          priceRanges: [],
          minRating: null,
          minDiscount: null,
          genders: [],
          availability: undefined
        })}
      >
        <Text style={localStyles.resetFiltersText}>Reset All Filters</Text>
      </TouchableOpacity>
    </View>
  ), []);

  const renderContent = useCallback(() => {
    if ((!isReady && !refreshing) || (allProductsLoading && allProductsPage === 1 && !isReady)) return <ContentSkeletonLoader />;
    if (categoriesError) return (<View style={styles.errorContainer}><Text style={styles.errorText}>Failed to load data. Please try again.</Text><TouchableOpacity style={styles.retryButton} onPress={handleRefresh}><Text style={styles.retryButtonText}>Retry</Text></TouchableOpacity></View>);

    // Check if no products found after filtering
    const hasProducts = allProductsForDisplay && allProductsForDisplay.length > 0;
    const isAllDataEmpty = (!categories || categories.length === 0) && !hasProducts;

    if (isAllDataEmpty && !allProductsLoading) return (<View style={localStyles.emptyContainer}><EmptyState allEmpty /></View>);

    return (
      <Animated.View style={{ opacity }}>
        {/* GetCategory Section - Will scroll away */}
        <GetCategory 
          categories={categories} 
          navigation={navigation} 
          selectedIndex={selectedCategoryIndex} 
          setSelectedIndex={handleCategoryChange} 
          onShowAllProducts={handleShowAllProducts} 
          viewMode={viewMode} 
        />
        
        {/* Static Filter Row - Below GetCategory - HIDDEN when sticky filter is shown */}
        {!showStickyFilter && (
          <View style={localStyles.staticFilter}>
            <FilterRow 
              openModal={openModal} 
              getActiveFiltersCount={getActiveFiltersCount}
              getSortFilterCount={getSortFilterCount}
              getCategoryFilterCount={getCategoryFilterCount}
              getGenderFilterCount={getGenderFilterCount}
              getMainFiltersCount={getMainFiltersCount}
            />
          </View>
        )}
        
        <View style={styles.mainContent}>
          {/* COMMENTED: Shop By Category Section */}
          {/* <ModernProductGrid 
            products={currentProducts} 
            navigation={navigation} 
            loadMore={viewMode === 'all' ? loadMore : undefined} 
            loading={allProductsLoading} 
            hasMore={hasMore} 
          /> */}
          
          {renderSection}
          
          {/* Show No Products Found or All Products Section */}
          {!hasProducts ? (
            renderNoProductsFound
          ) : (
            <AllProductsSection 
              navigation={navigation} 
              allProducts={allProductsForDisplay}
              loadMore={loadMore}
              loading={allProductsLoading}
              hasMore={hasMore}
            />
          )}
        </View>
      </Animated.View>
    );
  }, [
    isReady, refreshing, allProductsLoading, allProductsPage, categoriesError, 
    categories, navigation, selectedCategoryIndex, viewMode, 
    handleCategoryChange, handleShowAllProducts, handleRefresh, loadMore, 
    hasMore, renderSection, opacity, allProductsForDisplay, showStickyFilter, 
    openModal, getActiveFiltersCount, getSortFilterCount, getCategoryFilterCount, 
    getGenderFilterCount, getMainFiltersCount, renderNoProductsFound
  ]);

  const flatListProps = useMemo(() => ({
    ref: flatListRef,
    data: [],
    keyExtractor: (_, index) => index.toString(),
    ListHeaderComponent: (
      <>
        {renderHeader}
        {renderContent()}
      </>
    ),
    onScroll: handleScroll,
    scrollEventThrottle: 16,
    refreshControl: (<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} colors={[COLORS.green]} tintColor={COLORS.green} />),
    showsVerticalScrollIndicator: false,
    initialNumToRender: 10,
    maxToRenderPerBatch: 15,
    windowSize: 10,
    removeClippedSubviews: false,
    updateCellsBatchingPeriod: 50,
    onEndReachedThreshold: 0.3,
    // Add padding to ensure content doesn't get hidden behind sticky filter
    contentContainerStyle: [localStyles.scrollContent, { 
      paddingTop: 0,
      paddingBottom: 40 
    }],
  }), [renderHeader, renderContent, refreshing, handleRefresh, handleScroll]);

return (
  <View style={styles.container}>
    {/* Fixed Main Header - HIGHEST z-index */}
    <View style={[localStyles.fixedHeader, { zIndex: 3000 }]}>
      {renderHeader}
    </View>

    {/* Sticky filter - LOWER z-index */}
    {showStickyFilter && (
      <Animated.View 
        style={[
          localStyles.stickyFilter, 
          { 
            transform: [{ translateY: stickyFilterAnim.interpolate({ 
              inputRange: [0, 1], 
              outputRange: [-FILTER_HEIGHT, 0] 
            }) }], 
            opacity: stickyFilterAnim.interpolate({ 
              inputRange: [0, 1], 
              outputRange: [0, 1] 
            }),
            zIndex: 2000 // Lower than header
          }
        ]}
        pointerEvents={showStickyFilter ? 'auto' : 'none'}
      >
        <FilterRow 
          openModal={openModal} 
          getActiveFiltersCount={getActiveFiltersCount}
          getSortFilterCount={getSortFilterCount}
          getCategoryFilterCount={getCategoryFilterCount}
          getGenderFilterCount={getGenderFilterCount}
          getMainFiltersCount={getMainFiltersCount}
          compact={true} 
        />
      </Animated.View>
    )}
 
    {/* FlatList - LOWEST z-index */}
    <FlatList 
      {...flatListProps}
      style={{ zIndex: 1000 }} // Lowest priority
    />

    {/* Individual Modals */}
    <SortModal
      visible={activeModal === 'sort'}
      onClose={closeAllModals}
      selectedSort={filters.sortBy}
      onApplySort={(sortBy) => handleApplyFilters({ ...filters, sortBy })}
    />

    <CategoryModal
      visible={activeModal === 'category'}
      onClose={closeAllModals}
      selectedCategories={filters.categories}
      onApplyCategories={(categories) => handleApplyFilters({ ...filters, categories })}
      categories={uniqueCategories}
    />

    <GenderModal
      visible={activeModal === 'gender'}
      onClose={closeAllModals}
      selectedGenders={filters.genders}
      onApplyGenders={(genders) => handleApplyFilters({ ...filters, genders })}
    />

    <FilterModal
      visible={activeModal === 'filter'}
      onClose={closeAllModals}
      filters={filters}
      onApplyFilters={handleApplyFilters}
    /> 
  </View>
);
};

const localStyles = StyleSheet.create({
    scrollContent: { 
    flexGrow: 1,
  },
  emptyContainer: { 
    flex: 1, 
    alignItems: 'center', 
    justifyContent: 'center', 
    minHeight: 300 
  },
  fixedHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 3000, // ✅ INCREASED to be above sticky filter
    backgroundColor: '#FFFFFF',
  },
  stickyFilter: {
    position: 'absolute',
    top: HEADER_HEIGHT,
    left: 0,
    right: 0,
    height: FILTER_HEIGHT,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
    paddingVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 6,
    zIndex: 2000, // ✅ LOWER than fixed header
    // ✅ Add pointerEvents to ensure touch events pass through when not visible
    // pointerEvents: showStickyFilter ? 'auto' : 'none',
  },
  staticFilter: {
    backgroundColor: '#FFFFFF',
    paddingTop: 6,
    paddingBottom: 5
  },
  // No Products Found Styles
  noProductsContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 20,
  },
  noProductsText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
    textAlign: 'center',
  },
  noProductsSubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 20,
  },
  resetFiltersButton: {
    backgroundColor: COLORS.green,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  resetFiltersText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  filterRow: {
    height: FILTER_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
  },
  filterRowCompact: {
    paddingHorizontal: 4,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 6,
  },
  filterButtonRight: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: 'transparent',
    position: 'relative',
  },
  filterButtonActive: {
    backgroundColor: '#F0F9F4',
  },
  filterLabel: {
    marginLeft: 6,
    fontSize: 14,
    color: '#222',
  },
  filterBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: '#FF4444',
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  filterBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
});

export default React.memo(HomeScreen);