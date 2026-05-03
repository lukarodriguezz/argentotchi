import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, StyleSheet } from 'react-native';
import { STATS_CONFIG, THRESHOLDS, StatKey } from '../constants/gameConfig';

interface NeedsBarProps {
  statKey: StatKey;
  value: number;
}

const NeedsBar: React.FC<NeedsBarProps> = ({ statKey, value }) => {
  const config = STATS_CONFIG[statKey];
  const fillAnim = useRef(new Animated.Value(value)).current;

  useEffect(() => {
    Animated.timing(fillAnim, {
      toValue: value,
      duration: 500,
      useNativeDriver: false, // width no soporta native driver
    }).start();
  }, [value, fillAnim]);

  const barWidth = fillAnim.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  });

  const barColor = fillAnim.interpolate({
    inputRange: [0, THRESHOLDS.critical, THRESHOLDS.low, 60, 100],
    outputRange: ['#E74C3C', '#E74C3C', '#F39C12', '#27AE60', '#27AE60'],
  });

  const isCritical = value < THRESHOLDS.critical;
  const isLow = value < THRESHOLDS.low;

  return (
    <View style={styles.row}>
      <Text style={styles.icon}>{config.icon}</Text>
      <View style={styles.track}>
        <Animated.View
          style={[
            styles.fill,
            { width: barWidth, backgroundColor: barColor },
          ]}
        />
      </View>
      <Text style={[
        styles.value,
        isCritical && styles.valueCritical,
        isLow && !isCritical && styles.valueLow,
      ]}>
        {Math.round(value)}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 5,
    paddingHorizontal: 4,
  },
  icon: {
    fontSize: 20,
    width: 30,
    textAlign: 'center',
  },
  track: {
    flex: 1,
    height: 14,
    backgroundColor: '#E8E8E8',
    borderRadius: 7,
    marginHorizontal: 10,
    overflow: 'hidden',
    // Sombra interior (Android)
    elevation: 1,
  },
  fill: {
    height: '100%',
    borderRadius: 7,
  },
  value: {
    width: 30,
    fontSize: 13,
    fontWeight: '700',
    color: '#555',
    textAlign: 'right',
  },
  valueCritical: {
    color: '#E74C3C',
  },
  valueLow: {
    color: '#F39C12',
  },
});

export default NeedsBar;
