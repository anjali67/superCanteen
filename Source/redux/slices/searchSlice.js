import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { getData } from '../../utils/apiClient';
import { PRODUCT_SEARCH, GETALLCATEGORIES, POPULARPRODUCTS } from '../../api';
import { IMG_URL } from '../../api';

export const fetchSearchResults = createAsyncThunk(
  'search/fetchResults',
  async (keyword, { rejectWithValue }) => {
    try {
      if (!keyword.trim()) return { 
        products: [], 
        suggestions: [],
        brands: [],
        categories: [],
        subCategories: [],
        segments: []
      };
      
      const searchResponse = await getData(`${PRODUCT_SEARCH}${encodeURIComponent(keyword)}`);
      console.log('Search API Response:', searchResponse);
      
      return {
        products: (searchResponse?.products || []).map(product => ({
          ...product,
          images: Array.isArray(product.images)
            ? product.images.map(img => `${IMG_URL}${img}`)
            : [],
        })),
        suggestions: Array.isArray(searchResponse?.products)
          ? searchResponse.products.map(p => p.name).slice(0, 10)
          : [],
        brands: searchResponse?.brands || [],
        categories: searchResponse?.categories || [],
        subCategories: searchResponse?.subCategories || [],
        segments: searchResponse?.segments || []
      };
    } catch (error) {
      console.log("FETCH RESULTS ERROR IS", error);
      const errorMessage = error.response?.data?.message || error.message || 'Search failed';
      return rejectWithValue(errorMessage);
    }
  }
);

export const fetchInitialSuggestions = createAsyncThunk(
  'search/fetchInitialSuggestions',
  async (_, { rejectWithValue }) => {
    try {
      const [popularProducts, categories] = await Promise.all([
        getData(POPULARPRODUCTS),
        getData(GETALLCATEGORIES)
      ]);
      
      // Safe mapping for popular products
      const popularSearches = Array.isArray(popularProducts?.products) 
        ? popularProducts.products.map(p => p.name).filter(Boolean)
        : [];
      
      return {
        popularSearches,
        categories: Array.isArray(categories) ? categories.slice(0, 6) : []
      };
    } catch (error) {
      console.log("Error in fetchInitialSuggestions:", error);
      const errorMessage = error.response?.data?.message || error.message || 'Failed to load suggestions';
      return rejectWithValue(errorMessage);
    }
  }
);

const searchSlice = createSlice({
  name: 'search',
  initialState: {
    keyword: '',
    results: {
      products: [],
      brands: [],
      categories: [],
      subCategories: [],
      segments: []
    },
    suggestions: [],
    recentSearches: [],
    popularSearches: [],
    loading: false,
    error: null,
    isDebouncing: false,
    initialCategories: [],
  },
  reducers: {
    setKeyword: (state, action) => {
      state.keyword = action.payload;
      state.isDebouncing = true;
    },
    clearResults: (state) => {
      state.results = {
        products: [],
        brands: [],
        categories: [],
        subCategories: [],
        segments: []
      };
      state.suggestions = [];
      state.keyword = '';
      state.error = null;
    },
    addRecentSearch: (state, action) => {
      state.recentSearches = [
        action.payload,
        ...state.recentSearches.filter(item => item !== action.payload)
      ].slice(0, 5);
    },
    endDebouncing: (state) => {
      state.isDebouncing = false;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSearchResults.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSearchResults.fulfilled, (state, action) => {
        state.loading = false;
        state.results = {
          products: action.payload.products,
          brands: action.payload.brands,
          categories: action.payload.categories,
          subCategories: action.payload.subCategories,
          segments: action.payload.segments
        };
        state.suggestions = action.payload.suggestions;
        state.isDebouncing = false;
      })
      .addCase(fetchSearchResults.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.isDebouncing = false;
      })
      .addCase(fetchInitialSuggestions.fulfilled, (state, action) => {
        state.popularSearches = action.payload.popularSearches;
        state.initialCategories = action.payload.categories;
      })
      .addCase(fetchInitialSuggestions.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export const { 
  setKeyword, 
  clearResults, 
  addRecentSearch,
  endDebouncing,
  clearError
} = searchSlice.actions;

export default searchSlice.reducer;