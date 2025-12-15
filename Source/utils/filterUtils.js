// utils/filterUtils.js

// Filter types
export const FILTER_TYPES = {
  SORT: 'sort',
  CATEGORY: 'category',
  PRICE: 'price',
  RATING: 'rating',
  DISCOUNT: 'discount',
  AVAILABILITY: 'availability',
  GENDER: 'gender'
};

// Sort options
export const SORT_OPTIONS = [
  { id: 'popularity', label: 'Popularity', value: 'popularity' },
  { id: 'price_low_high', label: 'Price: Low to High', value: 'price_low_high' },
  { id: 'price_high_low', label: 'Price: High to Low', value: 'price_high_low' },
  { id: 'newest', label: 'Newest First', value: 'newest' },
  { id: 'rating', label: 'Customer Rating', value: 'rating' },
  { id: 'discount', label: 'Best Discount', value: 'discount' }
];

// Price ranges
export const PRICE_RANGES = [
  { id: '0-500', label: 'Under ₹500', min: 0, max: 500 },
  { id: '500-1000', label: '₹500 - ₹1000', min: 500, max: 1000 },
  { id: '1000-2000', label: '₹1000 - ₹2000', min: 1000, max: 2000 },
  { id: '2000-5000', label: '₹2000 - ₹5000', min: 2000, max: 5000 },
  { id: '5000+', label: 'Above ₹5000', min: 5000, max: Infinity }
];

// Rating options
export const RATING_OPTIONS = [
  { id: '4.5', label: '4.5 & above', value: 4.5 },
  { id: '4', label: '4 & above', value: 4 },
  { id: '3.5', label: '3.5 & above', value: 3.5 },
  { id: '3', label: '3 & above', value: 3 }
];

// Discount ranges
export const DISCOUNT_OPTIONS = [
  { id: '10', label: '10% and above', value: 10 },
  { id: '20', label: '20% and above', value: 20 },
  { id: '30', label: '30% and above', value: 30 },
  { id: '40', label: '40% and above', value: 40 },
  { id: '50', label: '50% and above', value: 50 }
];

// Gender options
export const GENDER_OPTIONS = [
  { id: 'men', label: 'Men', value: 'men' },
  { id: 'women', label: 'Women', value: 'women' },
  { id: 'kids', label: 'Kids', value: 'kids' },
  { id: 'unisex', label: 'Unisex', value: 'unisex' }
];

// Availability options
export const AVAILABILITY_OPTIONS = [
  { id: 'in_stock', label: 'In Stock', value: true },
  { id: 'out_of_stock', label: 'Out of Stock', value: false }
];

// Main filter function
export const applyFilters = (products, filters) => {
  if (!products?.length) return [];
  
  let filteredProducts = [...products];

  // Apply category filter
  if (filters.categories?.length > 0) {
    filteredProducts = filteredProducts.filter(product => 
      filters.categories.includes(product.category?._id)
    );
  }

  // Apply price range filter
  if (filters.priceRanges?.length > 0) {
    filteredProducts = filteredProducts.filter(product => {
      return filters.priceRanges.some(range => {
        const price = product.offerPrice || product.mrp;
        return price >= range.min && price <= range.max;
      });
    });
  }

  // Apply rating filter
  if (filters.minRating) {
    filteredProducts = filteredProducts.filter(product => 
      product.rating >= filters.minRating
    );
  }

  // Apply discount filter
  if (filters.minDiscount) {
    filteredProducts = filteredProducts.filter(product => {
      const discount = ((product.mrp - product.offerPrice) / product.mrp) * 100;
      return discount >= filters.minDiscount;
    });
  }

  // Apply availability filter
  if (filters.availability !== undefined) {
    filteredProducts = filteredProducts.filter(product => 
      product.outOfStock !== filters.availability
    );
  }

  // Apply gender filter (you might need to adjust this based on your product data structure)
  if (filters.genders?.length > 0) {
    filteredProducts = filteredProducts.filter(product => {
      // This assumes you have gender data in your products
      // You might need to adjust this based on your actual data structure
      return filters.genders.some(gender => 
        product.tags?.includes(gender) || 
        product.keywords?.includes(gender) ||
        product.name?.toLowerCase().includes(gender)
      );
    });
  }

  // Apply sorting
  if (filters.sortBy) {
    switch (filters.sortBy) {
      case 'price_low_high':
        filteredProducts.sort((a, b) => (a.offerPrice || a.mrp) - (b.offerPrice || b.mrp));
        break;
      case 'price_high_low':
        filteredProducts.sort((a, b) => (b.offerPrice || b.mrp) - (a.offerPrice || a.mrp));
        break;
      case 'newest':
        filteredProducts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        break;
      case 'rating':
        filteredProducts.sort((a, b) => b.rating - a.rating);
        break;
      case 'discount':
        filteredProducts.sort((a, b) => {
          const discountA = ((a.mrp - a.offerPrice) / a.mrp) * 100;
          const discountB = ((b.mrp - b.offerPrice) / b.mrp) * 100;
          return discountB - discountA;
        });
        break;
      case 'popularity':
      default:
        // Default sorting - you can implement based on your business logic
        filteredProducts.sort((a, b) => b.numReviews - a.numReviews);
        break;
    }
  }

  return filteredProducts;
};

// Extract unique categories from products
// utils/filterUtils.js - Update getUniqueCategories function
export const getUniqueCategories = (products) => {
  if (!products?.length) return [];
  
  const categoryMap = new Map();
  
  products.forEach(product => {
    const category = product.category;
    
    // Handle different category data structures
    if (category && (category._id || typeof category === 'string')) {
      const categoryId = category._id || category;
      const categoryName = category.name || 'Uncategorized';
      
      if (!categoryMap.has(categoryId)) {
        categoryMap.set(categoryId, {
          id: categoryId,
          name: categoryName,
          count: 0
        });
      }
      
      const existing = categoryMap.get(categoryId);
      categoryMap.set(categoryId, {
        ...existing,
        count: existing.count + 1
      });
    }
  });
  
  const result = Array.from(categoryMap.values());
  return result;
};