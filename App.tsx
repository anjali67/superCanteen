import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import RootStack from './Source/navigation/rootStack';
import { store, persistor } from './Source/redux/store';
import { fetchCartItems, setGuestCart, loadGuestCart } from './Source/redux/slices/cartSlice';
import { fetchWishlistItems } from './Source/redux/slices/wishlistSlice';
import { setAuthInitialized } from './Source/redux/slices/authSlice';
import { setSelectedAddress } from './Source/redux/slices/selectedAddressSlice';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { navigationRef } from './Source/navigation/navigationService';
import { useNotificationPermission } from './Source/hook/useNotificationPermission';
import { initializeNotifications } from './Source/services/notificationService';
import Toast from 'react-native-toast-message';
import { toastConfig } from '@components/toastConfig';
import CustomFlashMessage from '@components/flashMessage';
import notifee, { EventType } from '@notifee/react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'react-native';
import UpdateModal from "./Source/otherComponents/updateModal"


notifee.onBackgroundEvent(async ({ type, detail }) => {
  console.log('[Notifee Background Event]', type, detail);
  if (type === EventType.ACTION_PRESS) {
    console.log('User pressed action:', detail.pressAction?.id);
  }
});

const AppWrapper = () => {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Provider store={store}>
        <PersistGate loading={null} persistor={persistor}>
          <App />
        </PersistGate>
      </Provider>
    </GestureHandlerRootView>
  );
};

const App = () => {
  const dispatch = useDispatch();
  const { token, user } = useSelector(state => state.auth);
  const isLoggedIn = !!token;

   const {
    checkAndShowPermissionDialog
  } = useNotificationPermission();

  const loadStoredAddress = async () => {
    try {
      const stored = await AsyncStorage.getItem('selectedAddress');
      if (stored) {
        dispatch(setSelectedAddress(JSON.parse(stored)));
      }
    } catch (err) {
      console.error('Error loading stored address:', err);
    }
  };

  useEffect(() => {
    let unsubscribeNotifications;

    const initializeApp = async () => {
      try {
        const hasPermission = await checkAndShowPermissionDialog();
        if (hasPermission) {
          const { unsubscribe } = await initializeNotifications();
          unsubscribeNotifications = unsubscribe;
        }

        // Initialize cart based on auth status
        if (isLoggedIn) {
          await dispatch(fetchCartItems());
          if (user?.id) {
            await dispatch(fetchWishlistItems(user.id));
          }
        } else {
          const guestCart = await loadGuestCart();
          dispatch(setGuestCart(guestCart));
        }

        await loadStoredAddress();
      } catch (error) {
        console.error('Initialization error:', error);
      } finally {
        dispatch(setAuthInitialized());
      }
    };

    initializeApp();

    return () => {
      if (unsubscribeNotifications) {
        unsubscribeNotifications();
      }
    };
  }, [isLoggedIn, user?.id, dispatch]);

  return (
    <>
     <SafeAreaProvider>
    <StatusBar
        backgroundColor="#FFFFFF"
        barStyle="dark-content"
        translucent={false}
      />
          <UpdateModal />
         <SafeAreaView style={{ flex: 1, backgroundColor: '#FFFFFF' }}   edges={['top', 'left', 'right']}>
       <NavigationContainer ref={navigationRef}>
        <RootStack />
      </NavigationContainer>
      <CustomFlashMessage/>
      <Toast config={toastConfig} />
    </SafeAreaView>
    </SafeAreaProvider>
     
    </>
  );
};

export default AppWrapper;