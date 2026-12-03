import { DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';

import {
  Animated,
  Easing,
  View
} from 'react-native';

import { useEffect, useRef } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';


import Header from '@/components/Header';

import {
  Audiowide_400Regular,
  useFonts,
} from '@expo-google-fonts/audiowide';

import * as Notifications from 'expo-notifications';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});


const MyTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: 'transparent',
  },
};

const bgScale = useRef(new Animated.Value(1)).current;

useEffect(() => {
  const animation = Animated.loop(
    Animated.sequence([
      Animated.timing(bgScale, {
        toValue: 1.20,
        duration: 10000,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      }),

      Animated.timing(bgScale, {
        toValue: 1,
        duration: 10000,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      }),
    ])
  );

  animation.start();

  return () => {
    animation.stop();
  };
}, [bgScale]);

export default function RootLayout() {

  const [fontsLoaded] = useFonts({
    Audiowide_400Regular,
  });



  return (
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: '#000',
      }}
    >

      <ThemeProvider value={MyTheme}>

        <View style={{ flex: 1, overflow: 'hidden' }}>

  <Animated.Image
    source={require('../assets/images/mainBg.png')}
    resizeMode="cover"
    style={{
      position: 'absolute',
      width: '100%',
      height: '100%',
      transform: [{ scale: bgScale }],
    }}
  />

  <Header />

  <Stack
    screenOptions={{
      headerShown: false,
      animation: 'fade',
    }}
  />

</View>

      </ThemeProvider>

    </SafeAreaView>
  );
}