import React, { useRef, useState, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Platform,
  Image,
} from 'react-native';
import FastImage from 'react-native-fast-image';
import ImageZoomViewer from './ImageZoomViewer';
import { COLORS, Height, Width } from '@constants/index';

const SCREEN_WIDTH = Dimensions.get('window').width;
const SCREEN_HEIGHT = Dimensions.get('window').height;

// ✅ Normalize URLs
const normalizeUri = (uri) => {
  if (!uri) return null;
  return uri
    .replace(/(https?:\/\/[^/]+)\/(\/+)/, '$1/')
    .replace(/([^:]\/)\/+/g, '$1');
};

const CustomZoomCasual = ({
  data = [],
  cardWidth,
  cardHeight,
  cardRadius,
  paddingHorizontal = Width(12),
  borderWidth,
  resizeMode,
  cardStyle,
  containerStyle,
  onImagePress,
}) => {
  // ✅ Remove duplicates
  const uniqueImages = useMemo(() => {
    const seen = new Set();
    return data.filter((item) => {
      let url;
      if (typeof item === 'string') url = item;
      else if (item?.image) url = typeof item.image === 'string' ? item.image : item.image.uri;
      else if (item?.uri) url = item.uri;

      const normalizedUrl = url ? normalizeUri(url) : null;
      if (normalizedUrl && !seen.has(normalizedUrl)) {
        seen.add(normalizedUrl);
        return true;
      }
      return false;
    });
  }, [data]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [zoomVisible, setZoomVisible] = useState(false);
  const [selectedImage, setSelectedImage] = useState('');
  const flatListRef = useRef();
  const width = cardWidth || SCREEN_WIDTH - Width(25);
  const height = cardHeight || SCREEN_HEIGHT - Height(280);
  const radius = cardRadius || Width(14);
  const imageCacheRef = useRef(new Map());

  // ✅ Clear + preload images when data changes
  useEffect(() => {
    if (uniqueImages.length === 0) return;

    imageCacheRef.current.clear(); // clear old cache

    const preloadImages = uniqueImages
      .map((item) => {
        const source = getImageSource(item);
        if (source?.uri) {
          const normalizedUri = normalizeUri(source.uri);
          imageCacheRef.current.set(`img-${normalizedUri}`, { uri: normalizedUri });
          return {
            uri: normalizedUri,
            priority: FastImage.priority.high,
            cache: FastImage.cacheControl.immutable,
          };
        }
        return null;
      })
      .filter(Boolean);

    if (preloadImages.length > 0) {
      FastImage.preload(preloadImages);
    }
  }, [uniqueImages]);

  // ✅ Resolve image source (check cache first)
  const getImageSource = useCallback((item) => {
    let url;
    if (typeof item === 'string') url = normalizeUri(item);
    else if (item?.image)
      url = normalizeUri(typeof item.image === 'string' ? item.image : item.image.uri);
    else if (item?.uri) url = normalizeUri(item.uri);

    const cached = imageCacheRef.current.get(`img-${url}`);
    if (cached) return cached;
    return url ? { uri: url } : null;
  }, []);

  // ✅ Viewability tracker
  const onViewableItemsChanged = useRef(({ viewableItems }) => {
    if (viewableItems?.length > 0 && viewableItems[0]?.index !== undefined) {
      setCurrentIndex(viewableItems[0].index);
    }
  }).current;

  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 60,
    minimumViewTime: 50,
  }).current;

  // ✅ Zoom press handler
  const handleImagePress = useCallback(
    (item) => {
      const source = getImageSource(item);
      if (source?.uri) {
        setSelectedImage(source.uri);
        setZoomVisible(true);
        onImagePress?.(source.uri);
      }
    },
    [onImagePress, getImageSource]
  );

  // ✅ Improved Auto-fit image component with consistent height
  const AutoFitImage = React.memo(({ source, borderRadius }) => {
    const [size, setSize] = useState({ width: 0, height: 0 });
    const [error, setError] = useState(false);

    useEffect(() => {
      if (source?.uri) {
        Image.getSize(
          source.uri,
          (w, h) => setSize({ width: w, height: h }),
          () => setError(true)
        );
      }
    }, [source]);

    // Calculate aspect ratio while maintaining consistent container height
    const aspectRatio = size.width && size.height ? size.width / size.height : 1;
    
    // Determine if image is portrait or landscape
    const isPortrait = aspectRatio < 1;
    
    // Calculate display dimensions that fit within the container
    let displayWidth = width;
    let displayHeight = height;

    if (size.width && size.height) {
      const containerAspectRatio = width / height;
      const imageAspectRatio = size.width / size.height;

      if (imageAspectRatio > containerAspectRatio) {
        // Image is wider than container - fit to width
        displayWidth = width;
        displayHeight = width / imageAspectRatio;
      } else {
        // Image is taller than container - fit to height
        displayHeight = height;
        displayWidth = height * imageAspectRatio;
      }
    }

    return (
      <View
        style={{
          width: '100%',
          height: height,
          borderRadius: borderRadius,
          overflow: 'hidden',
          backgroundColor: COLORS.white,
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        {!error ? (
          <FastImage
            source={{
              ...source,
              cache: FastImage.cacheControl.immutable,
              priority: FastImage.priority.high,
            }}
            style={{
              width: displayWidth,
              height: displayHeight,
              maxWidth: '100%',
              maxHeight: '100%',
              borderRadius: borderRadius,
            }}
            resizeMode={FastImage.resizeMode.contain}
            fallback={Platform.OS === 'android'}
            onError={() => setError(true)}
          />
        ) : (
          <View
            style={{
              width: '100%',
              height: '100%',
              backgroundColor: '#F0F0F0',
              borderRadius: borderRadius,
              justifyContent: 'center',
              alignItems: 'center',
            }}
          />
        )}
      </View>
    );
  });

  // ✅ Render each image card with consistent sizing
  const renderItem = useCallback(
    ({ item }) => {
      const source = getImageSource(item);
      return (
        <TouchableOpacity 
          activeOpacity={0.9} 
          onPress={() => handleImagePress(item)}
          style={[
            styles.cardContainer,
            {
              width: width,
              marginRight: Width(12),
              marginBottom: uniqueImages.length > 1 ? Height(25) : Height(11)
            }
          ]}
        >
          <View
            style={[
              styles.card,
              {
                width: '100%',
                borderRadius: radius,
                borderWidth: borderWidth ?? 1,
                borderColor: '#E3E3E3',
                ...cardStyle,
              },
            ]}
          >
            {source ? (
              <AutoFitImage source={source} borderRadius={radius} />
            ) : (
              <View
                style={{
                  width: '100%',
                  height: height,
                  backgroundColor: '#F0F0F0',
                  borderRadius: radius,
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              />
            )}
          </View>
        </TouchableOpacity>
      );
    },
    [width, radius, borderWidth, cardStyle, height, handleImagePress, getImageSource]
  );

  // ✅ Generate a key to force FlatList refresh
  const flatListKey = useMemo(
    () =>
      uniqueImages
        .map((i) =>
          typeof i === 'string' ? i : i?.image?.uri || i?.uri || ''
        )
        .join('-'),
    [uniqueImages]
  );

  return (
    <View style={[styles.container, containerStyle]}>
      <FlatList
        key={flatListKey}
        ref={flatListRef}
        data={uniqueImages}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item, index) => {
          const uri =
            typeof item === 'string'
              ? item
              : item?.image
              ? typeof item.image === 'string'
                ? item.image
                : item.image.uri
              : item?.uri;
          return uri ? `img-${uri}` : `idx-${index}`;
        }}
        snapToAlignment="center"
        decelerationRate="fast"
        contentContainerStyle={{ 
          paddingHorizontal: paddingHorizontal,
          alignItems: 'center',
        }}
        renderItem={renderItem}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        removeClippedSubviews={false} // Prevent cutting issues during scroll
        initialNumToRender={3}
        maxToRenderPerBatch={3}
        windowSize={5}
        updateCellsBatchingPeriod={100}
        scrollEventThrottle={32}
        getItemLayout={(data, index) => ({
          length: width + Width(12),
          offset: (width + Width(12)) * index,
          index,
        })}
      />

      {uniqueImages.length > 1 && (
        <View style={styles.pagination}>
          {uniqueImages.map((_, index) => (
            <View
              key={index}
              style={[
                styles.dot,
                {
                  backgroundColor: index === currentIndex ? '#2E6074' : '#FFFFFF',
                  width: index === currentIndex ? Width(14) : Width(9),
                },
              ]}
            />
          ))}
        </View>
      )}

      <ImageZoomViewer
        visible={zoomVisible}
        imageUrls={[{ url: selectedImage }]}
        onClose={() => setZoomVisible(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: Height(8),
    position: 'relative',
  },
  cardContainer: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    marginBottom: Height(25),
  },
  card: {
    overflow: 'hidden',
    backgroundColor: '#fff',
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: Height(18),
    position: 'absolute',
    bottom: Height(10),
    left: 0,
    right: 0,
  },
  dot: {
    width: Width(9),
    height: Width(9),
    borderRadius: Width(10),
    marginHorizontal: Width(2),
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E3E3E3',
  },
});

export default React.memo(CustomZoomCasual);