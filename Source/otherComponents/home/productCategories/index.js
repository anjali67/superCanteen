import React, { useMemo } from 'react';
import { View } from 'react-native';
import CustomCategoryList from '../../../Components/CustomCategoryList';
import { FontSize, Height, Width } from '../../../constants';
import { formatSubcategoryData } from '../../../utils/dataFormatters';
import { useSelector } from 'react-redux';
import ContentSkeletonLoader from '@components/Common/contentSkeletonLoader';
import ErrorView from '@components/Common/errorView';

export default function ProductCategories({
  navigation,
  subcategories = [],
  selectedCategoryId,
  selectedCategoryItems = {},
  setSelectedCategoryItems = () => {},  // default no-op function for safety
  containerStyle,
  gotoScreen,
  mainStyle
}) {
  const { loading: subCategoriesLoading, error: subCategoriesError } = useSelector((state) => state.subCategory);
  // Format subcategories
  const formattedSubcategories = useMemo(() => formatSubcategoryData(subcategories), [subcategories]);

  // If no subcategories to show
  if (!subcategories.length && !subCategoriesLoading && !subCategoriesError) {
    return null;
  }



  return (
    <View style={{ marginTop: Height(2),...mainStyle}}>
      {subCategoriesError ? (
        <ErrorView 
          message={subCategoriesError}
          onRetry={() => {}} // You can optionally pass handleRefresh here
          containerStyle={{ marginVertical: Height(20) }}
        />
      ) : subCategoriesLoading ? (
        <ContentSkeletonLoader
          type="category"
          itemCount={3}
        />
      ) : (
        <>
          <CustomCategoryList
            navigation={navigation}
            data={formattedSubcategories}
            horizontal={false}
            numColumns={3}
            bgColor="#D4DEF226"
            width={Width(97)}
            height={Height(95)}
            borderRadius={Width(5)}
            selectedBorderColor="#008ECC"
            textColor="#333"
            textStyle={{ fontSize: FontSize(13), marginBottom: Height(6) }}
            containerStyle={{ paddingTop: Height(8), marginHorizontal: containerStyle ? containerStyle :  Width(12) }}
            gap={Width(13)}
            imageSize={Height(78)}
            selected={selectedCategoryItems[selectedCategoryId] || ''}
            onSelect={(name) =>
              setSelectedCategoryItems((prev) => ({
                ...prev,
                [selectedCategoryId]: name,
              }))
            }
            gotoScreen={gotoScreen}
          />
        </>
      )}
    </View>
  );
}
