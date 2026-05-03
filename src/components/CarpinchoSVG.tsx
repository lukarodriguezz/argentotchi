/**
 * CarpinchoSVG — Carpi el Carpincho Argentino: Vanguard Edition
 * 
 * Ahora con soporte para "PETTING" (caricias) y SISTEMA DE PARTÍCULAS integrado.
 */

import React, { useEffect, useMemo, useState, useCallback } from 'react';
import { View, StyleSheet, Text } from 'react-native';
import Svg, {
  G,
  Ellipse,
  Rect,
  Circle,
  Path,
  Defs,
  ClipPath,
  Text as SvgText,
} from 'react-native-svg';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withRepeat,
  withSequence,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import { GrowthStage, EvolutionPath } from '../constants/gameConfig';

// ─── Paleta de colores ────────────────────────────────────────────────────────
const C = {
  brown: '#6B4220',
  brownLight: '#8B5E35',
  brownDark: '#3E2208',
  muzzle: '#4A2D10',
  eyeWhite: '#F8F5F0',
  eyeDark: '#0D0500',
  pink: '#D4847A',
  jerseyWhite: '#FFFFFF',
  jerseyBlue: '#6CACE4',
  gold: '#F5C518',
  accent: '#E74C3C',
};

// ─── Componente Partícula de Corazón ──────────────────────────────────────────
const HeartParticle = ({ x, y, onComplete }: { x: number; y: number; onComplete: () => void }) => {
  const opacity = useSharedValue(1);
  const translateY = useSharedValue(y);
  const scale = useSharedValue(0.5);

  useEffect(() => {
    translateY.value = withTiming(y - 100, { duration: 1000 });
    opacity.value = withTiming(0, { duration: 1000 });
    scale.value = withSpring(1.5);
    
    const timeout = setTimeout(onComplete, 1100);
    return () => clearTimeout(timeout);
  }, []);

  const style = useAnimatedStyle(() => ({
    position: 'absolute',
    left: x,
    top: translateY.value,
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
    zIndex: 99,
  }));

  return (
    <Animated.View style={style}>
      <Text style={{ fontSize: 24 }}>❤️</Text>
    </Animated.View>
  );
};

// ─── Sub-componentes estáticos del Carpincho ──────────────────────────────────
const EyesNormal = () => (
  <G>
    <Circle cx={70} cy={98} r={13} fill={C.eyeWhite} />
    <Circle cx={130} cy={98} r={13} fill={C.eyeWhite} />
    <Circle cx={72} cy={100} r={8} fill={C.eyeDark} />
    <Circle cx={132} cy={100} r={8} fill={C.eyeDark} />
  </G>
);

const EyesHappy = () => (
  <G>
    <Path d="M 57 102 Q 70 90 83 102" stroke={C.eyeDark} strokeWidth={4} fill="none" strokeLinecap="round" />
    <Path d="M 117 102 Q 130 90 143 102" stroke={C.eyeDark} strokeWidth={4} fill="none" strokeLinecap="round" />
  </G>
);

const EyesDying = () => (
  <G>
    <Path d="M 60 90 L 80 110" stroke={C.eyeDark} strokeWidth={4} strokeLinecap="round" />
    <Path d="M 80 90 L 60 110" stroke={C.eyeDark} strokeWidth={4} strokeLinecap="round" />
    <Path d="M 120 90 L 140 110" stroke={C.eyeDark} strokeWidth={4} strokeLinecap="round" />
    <Path d="M 140 90 L 120 110" stroke={C.eyeDark} strokeWidth={4} strokeLinecap="round" />
  </G>
);

const AccessoryMessi = () => (
  <G>
    <Path d="M 80 40 L 90 20 L 100 40 L 110 20 L 120 40 Z" fill={C.gold} />
    <Circle cx={100} cy={180} r={5} fill={C.gold} />
  </G>
);

const AccessorySindicalista = () => (
  <G>
    <Rect x={85} y={155} width={30} height={40} fill="#FFF" rx={2} />
    <Path d="M 90 155 L 100 190 L 110 155" fill="#333" />
    <Rect x={55} y={90} width={90} height={15} fill="#111" rx={5} opacity={0.8} />
  </G>
);

const AccessoryBolichero = () => (
  <G>
    <Rect x={65} y={45} width={70} height={20} fill="#E91E63" rx={10} />
    <Path d="M 65 55 L 40 65 L 65 65" fill="#C2185B" />
    <Circle cx={65} cy={100} r={18} fill="#111" opacity={0.6} />
    <Circle cx={135} cy={100} r={18} fill="#111" opacity={0.6} />
  </G>
);

// ─── Componente Principal ─────────────────────────────────────────────────────

interface CarpinchoSVGProps {
  characterState?: string;
  stage?: GrowthStage;
  evolutionPath?: EvolutionPath;
  onPet?: () => void;
}

const CarpinchoSVG: React.FC<CarpinchoSVGProps> = ({
  characterState = 'happy',
  stage = 'baby',
  evolutionPath = 'normal',
  onPet
}) => {
  const [particles, setParticles] = useState<{ id: number; x: number; y: number }[]>([]);
  
  // Shared Values
  const translateY = useSharedValue(0);
  const scaleX = useSharedValue(1);
  const scaleY = useSharedValue(1);

  useEffect(() => {
    translateY.value = withRepeat(
      withSequence(withTiming(-8, { duration: 1500 }), withTiming(0, { duration: 1500 })),
      -1,
      true
    );
  }, []);

  const spawnHeart = useCallback((x: number, y: number) => {
    const id = Date.now() + Math.random();
    setParticles((prev) => [...prev, { id, x, y }]);
    if (onPet) onPet();
  }, [onPet]);

  // Gestos Combinados
  const tapGesture = Gesture.Tap().onStart((e) => {
    scaleX.value = withSequence(withTiming(1.2, { duration: 100 }), withSpring(1));
    scaleY.value = withSequence(withTiming(0.8, { duration: 100 }), withSpring(1));
    runOnJS(spawnHeart)(e.x, e.y);
  });

  const panGesture = Gesture.Pan().onUpdate((e) => {
    // Si el movimiento es rápido, spawneamos corazones (acariciar)
    if (Math.abs(e.velocityX) > 500 || Math.abs(e.velocityY) > 500) {
      runOnJS(spawnHeart)(e.x, e.y);
    }
  });

  const composedGesture = Gesture.Exclusive(tapGesture, panGesture);

  const animatedStyle = useAnimatedStyle(() => {
    const baseScale = stage === 'baby' ? 0.7 : stage === 'teen' ? 0.9 : 1.1;
    return {
      transform: [
        { translateY: translateY.value },
        { scaleX: scaleX.value * baseScale },
        { scaleY: scaleY.value * baseScale },
      ],
    };
  });

  const eyes = useMemo(() => {
    if (characterState === 'dying') return <EyesDying />;
    if (characterState === 'happy' || characterState === 'playing') return <EyesHappy />;
    return <EyesNormal />;
  }, [characterState]);

  const evolutionAccessory = useMemo(() => {
    if (stage !== 'adult') return null;
    switch (evolutionPath) {
      case 'messi': return <AccessoryMessi />;
      case 'sindicalista': return <AccessorySindicalista />;
      case 'bolichero': return <AccessoryBolichero />;
      default: return null;
    }
  }, [stage, evolutionPath]);

  return (
    <View style={styles.wrapper}>
      {particles.map((p) => (
        <HeartParticle
          key={p.id}
          x={p.x}
          y={p.y}
          onComplete={() => setParticles((prev) => prev.filter((i) => i.id !== p.id))}
        />
      ))}
      
      <GestureDetector gesture={composedGesture}>
        <Animated.View style={[styles.container, animatedStyle]}>
          <Svg width={200} height={248} viewBox="0 0 200 248">
            <Ellipse cx={100} cy={185} rx={62} ry={38} fill={C.brown} />
            <Ellipse cx={100} cy={182} rx={52} ry={31} fill={evolutionPath === 'messi' ? C.gold : '#FFF'} />
            <Defs>
              <ClipPath id="c"><Ellipse cx={100} cy={182} rx={52} ry={31} /></ClipPath>
            </Defs>
            <G clipPath="url(#c)">
              <Rect x={70} y={150} width={12} height={70} fill={C.jerseyBlue} />
              <Rect x={94} y={150} width={12} height={70} fill={C.jerseyBlue} />
              <Rect x={118} y={150} width={12} height={70} fill={C.jerseyBlue} />
            </G>
            <Rect x={35} y={55} width={130} height={112} rx={30} fill={C.brown} />
            <Rect x={48} y={118} width={104} height={58} rx={22} fill={C.muzzle} />
            {eyes}
            {evolutionAccessory}
            <SvgText x={88} y={180} fontSize={10} fill="#333" fontWeight="bold">
              {stage === 'baby' ? 'Pibe' : stage === 'teen' ? 'Che' : 'Capo'}
            </SvgText>
          </Svg>
        </Animated.View>
      </GestureDetector>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    width: 200,
    height: 248,
    alignItems: 'center',
    justifyContent: 'center',
  },
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default React.memo(CarpinchoSVG);
