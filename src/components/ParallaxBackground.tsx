import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Dimensions } from 'react-native';
import { Accelerometer } from 'expo-sensors';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';

const { width, height } = Dimensions.get('window');

interface ParallaxBackgroundProps {
  colors: [string, string, ...string[]];
  isDark: boolean;
}

const ParallaxBackground: React.FC<ParallaxBackgroundProps> = ({ colors, isDark }) => {
  const tiltX = useSharedValue(0);
  const tiltY = useSharedValue(0);

  useEffect(() => {
    const subscription = Accelerometer.addListener(({ x, y }) => {
      tiltX.value = withSpring(x * 30, { damping: 20 });
      tiltY.value = withSpring(y * 30, { damping: 20 });
    });
    Accelerometer.setUpdateInterval(32); // ~30fps for performance

    return () => subscription.remove();
  }, []);

  const layer1Style = useAnimatedStyle(() => ({
    transform: [
      { translateX: tiltX.value * 0.5 },
      { translateY: tiltY.value * 0.5 },
    ],
  }));

  const layer2Style = useAnimatedStyle(() => ({
    transform: [
      { translateX: tiltX.value * -0.8 },
      { translateY: tiltY.value * -0.8 },
    ],
  }));

  return (
    <View style={StyleSheet.absoluteFill}>
      <LinearGradient colors={colors} style={StyleSheet.absoluteFill} />
      
      {/* Capa de Nubes / Estrellas lejanas */}
      <Animated.View style={[styles.layer, layer1Style]}>
        <View style={[styles.dot, { left: 40, top: 100, opacity: isDark ? 0.8 : 0.2 }]} />
        <View style={[styles.dot, { left: 240, top: 150, opacity: isDark ? 0.8 : 0.2 }]} />
        <View style={[styles.dot, { left: 100, top: 300, opacity: isDark ? 0.8 : 0.2 }]} />
      </Animated.View>

      {/* Capa de Nubes / Estrellas cercanas */}
      <Animated.View style={[styles.layer, layer2Style]}>
        <View style={[styles.dotLarge, { left: 180, top: 80, opacity: isDark ? 1 : 0.3 }]} />
        <View style={[styles.dotLarge, { left: 50, top: 220, opacity: isDark ? 1 : 0.3 }]} />
        <View style={[styles.dotLarge, { left: 300, top: 350, opacity: isDark ? 1 : 0.3 }]} />
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  layer: {
    ...StyleSheet.absoluteFillObject,
  },
  dot: {
    position: 'absolute',
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#FFF',
  },
  dotLarge: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FFF',
  },
});

export default ParallaxBackground;
