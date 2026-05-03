import React, { useRef } from 'react';
import { TouchableOpacity, Text, Animated, StyleSheet } from 'react-native';
import { STATS_CONFIG, StatKey } from '../constants/gameConfig';

interface ActionButtonProps {
  statKey: StatKey;
  onPress: (key: StatKey) => void;
  disabled: boolean;
  isActive: boolean;
}

const ActionButton: React.FC<ActionButtonProps> = ({ statKey, onPress, disabled, isActive }) => {
  const config = STATS_CONFIG[statKey];
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePress = () => {
    if (disabled) return;
    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 0.88, duration: 100, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1, friction: 4, useNativeDriver: true }),
    ]).start();
    onPress(statKey);
  };

  return (
    <TouchableOpacity
      onPress={handlePress}
      disabled={disabled}
      activeOpacity={0.85}
      style={styles.wrapper}
    >
      <Animated.View
        style={[
          styles.button,
          isActive && styles.buttonActive,
          disabled && !isActive && styles.buttonDisabled,
          { transform: [{ scale: scaleAnim }] },
        ]}
      >
        <Text style={styles.icon}>{config.actionIcon}</Text>
        <Text style={[styles.label, disabled && styles.labelDisabled]}>
          {isActive ? '...' : config.actionLabel}
        </Text>
      </Animated.View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    marginHorizontal: 4,
  },
  button: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
    // Sombra
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1.5,
    borderColor: '#E8E8E8',
    minHeight: 68,
  },
  buttonActive: {
    backgroundColor: '#EAF4FF',
    borderColor: '#6CACE4',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  icon: {
    fontSize: 24,
    marginBottom: 4,
  },
  label: {
    fontSize: 10,
    fontWeight: '700',
    color: '#333',
    textAlign: 'center',
    lineHeight: 13,
  },
  labelDisabled: {
    color: '#AAA',
  },
});

export default ActionButton;
