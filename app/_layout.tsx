import '../global.css';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import 'react-native-reanimated';
import {useFonts} from 'expo-font';
import {Stack} from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import React, {useEffect} from 'react';
import {setupStore} from '@/state/store';
import {Provider} from 'react-redux';
import useGetInitData from '@/hooks/useGetInitData';
import {LogBox} from 'react-native';
import {Try} from 'expo-router/build/views/Try';
import GlobalError from '@/app/GlobalError';
import {BottomSheetModalProvider} from '@gorhom/bottom-sheet';
import AuthProvider from '@/state/contexts/AuthContext';

LogBox.ignoreAllLogs(true);

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

const store = setupStore();

export default function RootLayout() {
  const [loaded] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return (
    <Provider store={store}>
      <Try catch={GlobalError}>
        <AuthProvider>
          <GestureHandlerRootView>
            <BottomSheetModalProvider>
              <RootLayoutNav />
            </BottomSheetModalProvider>
          </GestureHandlerRootView>
        </AuthProvider>
      </Try>
    </Provider>
  );
}

function RootLayoutNav() {
  const {} = useGetInitData();
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: {
          backgroundColor: '#0e0e0e',
        },
      }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="(delivery)" />
      <Stack.Screen name="+not-found" />
      <Stack.Screen
        name="stripe_payment"
        initialParams={{
          formData: {},
        }}
      />
    </Stack>
  );
}
