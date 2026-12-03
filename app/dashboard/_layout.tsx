
import { Stack, usePathname } from 'expo-router';
import {
  Animated,
  Easing,
  View,
} from 'react-native';

import DashboardFooter from '../../components/FooterDashboard';

import { useEffect, useRef } from 'react';

export default function DashboardLayout() {
  const pathname = usePathname();

  // Dashboard home check
  const isDashboardHome =
    pathname === '/dashboard' || pathname === '/dashboard/';

  // Background zoom animation
  const bgScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(bgScale, {
          toValue: 1.09,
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

  const backgroundImage = isDashboardHome
    ? require('../../assets/images/mainBg.png')
    : require('../../assets/images/innerpagebg.png');

  return (
    <View style={{ flex: 1, overflow: 'hidden' }}>

      <Animated.Image
        source={backgroundImage}
        resizeMode="cover"
        style={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          transform: [{ scale: bgScale }],
        }}
      />

      <View style={{ flex: 1 }}>
        <Stack
          screenOptions={{
            headerShown: false,
            animation: 'fade',
          }}
        />
      </View>

      <DashboardFooter />

    </View>
  );
}
