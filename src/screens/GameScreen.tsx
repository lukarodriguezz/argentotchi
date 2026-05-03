import React, { useRef, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Platform,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import Animated, { 
  FadeIn, 
  FadeOut, 
  useSharedValue, 
  useAnimatedStyle, 
  withTiming 
} from 'react-native-reanimated';
import CarpinchoSVG from '../components/CarpinchoSVG';
import NeedsBar from '../components/NeedsBar';
import ActionButton from '../components/ActionButton';
import InventoryModal from '../components/InventoryModal';
import ParallaxBackground from '../components/ParallaxBackground';
import MinigameScreen from './MinigameScreen';
import { STATS_CONFIG, StatKey, Stats } from '../constants/gameConfig';
import { ArgentochiGame } from '../hooks/useArgentochi';
import { useEnvironment } from '../hooks/useEnvironment';
import { startBGM, stopBGM } from '../utils/sounds';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// ─── Burbuja de diálogo (Vanguard Style) ─────────────────────────────────────
const SpeechBubble = ({ message }: { message: string }) => (
  <Animated.View 
    entering={FadeIn.duration(400)} 
    exiting={FadeOut.duration(300)}
    style={styles.bubbleContainer}
  >
    <BlurView intensity={60} tint="light" style={styles.bubbleBlur}>
      <Text style={styles.bubbleText}>{message}</Text>
    </BlurView>
    <View style={styles.bubbleTail} />
  </Animated.View>
);

// ─── Pantalla Principal ───────────────────────────────────────────────────────
interface GameScreenProps {
  game: ArgentochiGame;
}

const GameScreen: React.FC<GameScreenProps> = ({ game }) => {
  const [isInventoryVisible, setIsInventoryVisible] = useState(false);
  const [isMinigameVisible, setIsMinigameVisible] = useState(false);
  const { theme } = useEnvironment();
  
  // UI Inmersiva: Desvanecer HUD tras inactividad
  const hudOpacity = useSharedValue(1);

  useEffect(() => {
    startBGM();
    return () => { stopBGM(); };
  }, []);

  const {
    stats,
    characterState,
    message,
    performAction,
    isActionInProgress,
    activeAction,
    overallMood,
    pesos,
    inventory,
    buyItem,
    useItem,
    stage,
    evolutionPath,
    generation,
    priceMultiplier,
    setStats,
    setPesos,
    showFlash,
    petCarpi,
  } = game;

  const handleMinigameEnd = (score: number, bonusPesos: number) => {
    setIsMinigameVisible(false);
    const adjustedBonus = Math.floor(bonusPesos * priceMultiplier);
    setPesos((p: number) => p + adjustedBonus);
    setStats((prev: Stats) => ({
      ...prev,
      fun: Math.min(100, prev.fun + Math.floor(score / 5)),
    }));
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    showFlash(`¡Juntaste $${adjustedBonus} atajando la inflación! 🇦🇷`, 4000);
  };

  const handlePet = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    petCarpi();
  };

  const hudStyle = useAnimatedStyle(() => ({
    opacity: hudOpacity.value,
  }));

  if (isMinigameVisible) {
    return <MinigameScreen onEnd={handleMinigameEnd} />;
  }

  return (
    <View style={styles.mainContainer}>
      <StatusBar barStyle={theme.isDark ? "light-content" : "dark-content"} />
      
      {/* Fase 4: Fondo de Paralaje con Sensores */}
      <ParallaxBackground colors={theme.background} isDark={theme.isDark} />

      <SafeAreaView style={styles.safe}>
        {/* Header Glassmorphism */}
        <Animated.View style={[styles.header, hudStyle]}>
          <BlurView intensity={40} tint={theme.isDark ? "dark" : "light"} style={styles.glassHeader}>
            <View style={styles.headerInfo}>
              <View>
                <Text style={styles.headerTitle}>🐾 ARGENTOCHI G.{generation}</Text>
                <Text style={styles.subHeaderTitle}>
                  {evolutionPath.toUpperCase()} | INF: {Math.round((priceMultiplier - 1) * 100)}%
                </Text>
              </View>
              <View style={styles.headerRight}>
                <View style={styles.pesosBadge}>
                  <Text style={styles.pesosText}>$ {pesos}</Text>
                </View>
                <TouchableOpacity 
                  style={styles.inventoryBtn}
                  onPress={() => setIsInventoryVisible(true)}
                >
                  <Text style={styles.inventoryIcon}>🏪</Text>
                </TouchableOpacity>
              </View>
            </View>
          </BlurView>
        </Animated.View>

        {/* Carpi y Burbuja */}
        <View style={styles.characterSection}>
          <SpeechBubble message={message} />
          <CarpinchoSVG 
            characterState={characterState} 
            stage={stage} 
            evolutionPath={evolutionPath}
            onPet={handlePet}
          />
        </View>

        {/* HUD de Necesidades */}
        <Animated.View style={[styles.hudContainer, hudStyle]}>
          <BlurView intensity={80} tint="default" style={styles.glassHUD}>
            <Text style={styles.sectionTitle}>Estado de Carpi</Text>
            <View style={styles.barsContainer}>
              {(Object.keys(STATS_CONFIG) as StatKey[]).map((key) => (
                <NeedsBar key={key} statKey={key} value={stats[key]} />
              ))}
            </View>
            
            <View style={styles.actionsRow}>
              {(Object.keys(STATS_CONFIG) as StatKey[]).map((key) => (
                <ActionButton
                  key={key}
                  statKey={key}
                  onPress={key === 'fun' ? () => setIsMinigameVisible(true) : performAction}
                  disabled={isActionInProgress}
                  isActive={activeAction === key}
                />
              ))}
            </View>
          </BlurView>
        </Animated.View>
      </SafeAreaView>

      <InventoryModal
        visible={isInventoryVisible}
        onClose={() => setIsInventoryVisible(false)}
        pesos={pesos}
        priceMultiplier={priceMultiplier}
        inventory={inventory}
        onBuy={buyItem}
        onUse={useItem}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: '#000',
  },
  safe: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    marginTop: 10,
  },
  glassHeader: {
    borderRadius: 20,
    overflow: 'hidden',
    padding: 15,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  headerInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: '#FFF',
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowRadius: 4,
  },
  subHeaderTitle: {
    fontSize: 10,
    fontWeight: 'bold',
    color: 'rgba(255,255,255,0.7)',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  pesosBadge: {
    backgroundColor: 'rgba(39, 174, 96, 0.8)',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  pesosText: {
    color: '#FFF',
    fontWeight: '900',
    fontSize: 14,
  },
  inventoryBtn: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 8,
  },
  inventoryIcon: {
    fontSize: 18,
  },
  characterSection: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bubbleContainer: {
    position: 'absolute',
    top: '15%',
    zIndex: 10,
    width: '80%',
    alignItems: 'center',
  },
  bubbleBlur: {
    borderRadius: 20,
    overflow: 'hidden',
    padding: 15,
    width: '100%',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  bubbleText: {
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  bubbleTail: {
    width: 0,
    height: 0,
    borderLeftWidth: 10,
    borderRightWidth: 10,
    borderTopWidth: 15,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: 'rgba(255,255,255,0.5)',
    marginTop: -2,
  },
  hudContainer: {
    padding: 15,
    paddingBottom: Platform.OS === 'ios' ? 5 : 20,
  },
  glassHUD: {
    borderRadius: 30,
    overflow: 'hidden',
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '900',
    color: 'rgba(0,0,0,0.4)',
    textTransform: 'uppercase',
    letterSpacing: 2,
    marginBottom: 10,
    textAlign: 'center',
  },
  barsContainer: {
    marginBottom: 15,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
});

export default GameScreen;
