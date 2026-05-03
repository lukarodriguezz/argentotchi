import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  SafeAreaView,
} from 'react-native';
import Svg, { Ellipse, Rect, Path, Text as SvgText } from 'react-native-svg';

// Carpi muerto en SVG (simplificado)
const CarpinchoMuerto = () => (
  <Svg width={200} height={240} viewBox="0 0 200 240">
    {/* Patas */}
    <Rect x={50} y={195} width={28} height={33} rx={10} fill="#6B4220" />
    <Rect x={122} y={195} width={28} height={33} rx={10} fill="#6B4220" />
    {/* Cuerpo */}
    <Ellipse cx={100} cy={178} rx={62} ry={38} fill="#6B4220" />
    {/* Camiseta */}
    <Ellipse cx={100} cy={175} rx={52} ry={31} fill="#FFFFFF" />
    {/* Rayas celestes */}
    <Rect x={70} y={145} width={12} height={64} fill="#6CACE4" />
    <Rect x={94} y={145} width={12} height={64} fill="#6CACE4" />
    <Rect x={118} y={145} width={12} height={64} fill="#6CACE4" />
    {/* Tres estrellas */}
    <SvgText x={88} y={174} fontSize={11} fill="#F5C518">★★★</SvgText>
    {/* Brazos caídos */}
    <Ellipse cx={43} cy={185} rx={16} ry={22} fill="#6B4220" transform="rotate(30 43 185)" />
    <Ellipse cx={157} cy={185} rx={16} ry={22} fill="#6B4220" transform="rotate(-30 157 185)" />
    {/* Cabeza */}
    <Rect x={35} y={50} width={130} height={112} rx={30} fill="#6B4220" />
    <Ellipse cx={57} cy={55} rx={22} ry={16} fill="#6B4220" />
    <Ellipse cx={143} cy={55} rx={22} ry={16} fill="#6B4220" />
    {/* Hocico */}
    <Rect x={48} y={112} width={104} height={58} rx={22} fill="#4A2D10" />
    <Ellipse cx={74} cy={152} rx={9} ry={7} fill="#0A0400" />
    <Ellipse cx={126} cy={152} rx={9} ry={7} fill="#0A0400" />
    {/* Ojos X */}
    <Path d="M 58 85 L 80 108" stroke="#111" strokeWidth={5} strokeLinecap="round" />
    <Path d="M 80 85 L 58 108" stroke="#111" strokeWidth={5} strokeLinecap="round" />
    <Path d="M 120 85 L 142 108" stroke="#111" strokeWidth={5} strokeLinecap="round" />
    <Path d="M 142 85 L 120 108" stroke="#111" strokeWidth={5} strokeLinecap="round" />
    {/* Boca triste */}
    <Path d="M 78 142 Q 100 130 122 142" stroke="#3E2208" strokeWidth={3} fill="none" strokeLinecap="round" />
    {/* Cachetes */}
    <Ellipse cx={53} cy={107} rx={11} ry={8} fill="#E8857A" opacity={0.25} />
    <Ellipse cx={147} cy={107} rx={11} ry={8} fill="#E8857A" opacity={0.25} />
  </Svg>
);

interface DeathScreenProps {
  offlineMinutes: number;
  onRevive: () => void;
}

const DeathScreen: React.FC<DeathScreenProps> = ({ offlineMinutes, onRevive }) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const buttonScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1, friction: 5, useNativeDriver: true }),
    ]).start();
  }, [fadeAnim, scaleAnim]);

  const handlePress = () => {
    Animated.sequence([
      Animated.timing(buttonScale, { toValue: 0.9, duration: 80, useNativeDriver: true }),
      Animated.spring(buttonScale, { toValue: 1, friction: 4, useNativeDriver: true }),
    ]).start(() => onRevive());
  };

  const deadMessage = () => {
    if (!offlineMinutes || offlineMinutes < 5) {
      return 'Se fue de esta sin avisar. Así nomás, chau.';
    }
    if (offlineMinutes < 60) {
      return `Lo dejaste solo ${offlineMinutes} minutos y se mandó a mudar.`;
    }
    const horas = Math.round(offlineMinutes / 60);
    return `${horas} hora${horas > 1 ? 's' : ''} abandonado. Ni el Diego sobrevivía eso.`;
  };

  return (
    <SafeAreaView style={styles.safe}>
      <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
        {/* Header de duelo */}
        <View style={styles.header}>
          <Text style={styles.headerEmoji}>⚰️</Text>
          <Text style={styles.headerTitle}>CARPI SE FUE</Text>
          <Text style={styles.headerEmoji}>⚰️</Text>
        </View>

        {/* Personaje muerto */}
        <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
          <CarpinchoMuerto />
        </Animated.View>

        {/* Mensaje del velorio */}
        <View style={styles.velorioBox}>
          <Text style={styles.velorioTitle}>🕯️ In memoriam 🕯️</Text>
          <Text style={styles.velorioText}>{deadMessage()}</Text>
          <Text style={styles.velorioSubtext}>
            Carpincho 2024 - 2024{'\n'}
            «Que en paz descanse, che.»
          </Text>
        </View>

        {/* Botón de resurrección */}
        <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
          <TouchableOpacity onPress={handlePress} style={styles.reviveButton}>
            <Text style={styles.reviveIcon}>🇦🇷</Text>
            <Text style={styles.reviveText}>¡Dale, resucitalo!</Text>
            <Text style={styles.reviveSubtext}>Nuevo juego</Text>
          </TouchableOpacity>
        </Animated.View>

        <Text style={styles.footer}>No te olvides de activar las notificaciones la próxima</Text>
      </Animated.View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#1A0A00',
  },
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 20,
    backgroundColor: '#1A0A00',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  headerEmoji: {
    fontSize: 28,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '900',
    color: '#CCCCCC',
    letterSpacing: 3,
  },
  velorioBox: {
    backgroundColor: '#2A1500',
    borderRadius: 16,
    padding: 20,
    marginVertical: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#444',
    width: '100%',
  },
  velorioTitle: {
    fontSize: 16,
    color: '#DDDDDD',
    fontWeight: '700',
    marginBottom: 10,
  },
  velorioText: {
    fontSize: 15,
    color: '#BBBBBB',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 12,
    fontStyle: 'italic',
  },
  velorioSubtext: {
    fontSize: 12,
    color: '#777777',
    textAlign: 'center',
    lineHeight: 18,
  },
  reviveButton: {
    backgroundColor: '#74ACDF',
    borderRadius: 18,
    paddingVertical: 16,
    paddingHorizontal: 40,
    alignItems: 'center',
    shadowColor: '#74ACDF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 8,
    marginBottom: 20,
  },
  reviveIcon: {
    fontSize: 30,
    marginBottom: 4,
  },
  reviveText: {
    fontSize: 18,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  reviveSubtext: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 2,
  },
  footer: {
    fontSize: 11,
    color: '#555',
    textAlign: 'center',
    fontStyle: 'italic',
  },
});

export default DeathScreen;
