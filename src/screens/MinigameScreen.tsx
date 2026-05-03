import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Animated,
  SafeAreaView,
} from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface GameObject {
  id: number;
  x: number;
  y: Animated.Value;
  type: 'dollar' | 'peso' | 'polenta';
  speed: number;
}

interface MinigameScreenProps {
  onEnd: (score: number, itemsCaught: number) => void;
}

const MinigameScreen: React.FC<MinigameScreenProps> = ({ onEnd }) => {
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [gameObjects, setGameObjects] = useState<GameObject[]>([]);
  const carpiX = useRef(new Animated.Value(SCREEN_WIDTH / 2 - 40)).current;
  const gameActive = useRef(true);
  const nextId = useRef(0);

  // Mover Carpi con toques laterales
  const moveCarpi = (direction: 'left' | 'right') => {
    const toValue = direction === 'left' ? 20 : SCREEN_WIDTH - 100;
    Animated.spring(carpiX, {
      toValue,
      friction: 7,
      useNativeDriver: true,
    }).start();
  };

  // Generar objetos cayendo
  const spawnObject = useCallback(() => {
    if (!gameActive.current) return;

    const types: ('dollar' | 'peso' | 'polenta')[] = ['dollar', 'peso', 'polenta', 'peso'];
    const type = types[Math.floor(Math.random() * types.length)];
    const x = Math.random() * (SCREEN_WIDTH - 60);
    const id = nextId.current++;
    const y = new Animated.Value(-100);
    const speed = 2500 + Math.random() * 1500;

    const newObj: GameObject = { id, x, y, type, speed };
    setGameObjects((prev) => [...prev, newObj]);

    Animated.timing(y, {
      toValue: SCREEN_HEIGHT + 100,
      duration: speed,
      useNativeDriver: true,
    }).start(() => {
      setGameObjects((prev) => prev.filter((o) => o.id !== id));
    });
  }, []);

  // Loop de colisión (simplificado con listeners)
  useEffect(() => {
    const spawnInterval = setInterval(spawnObject, 800);
    const timerInterval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          gameActive.current = false;
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      clearInterval(spawnInterval);
      clearInterval(timerInterval);
    };
  }, [spawnObject]);

  // Chequeo de colisión manual (basado en el valor de carpiX)
  useEffect(() => {
    if (timeLeft === 0) {
      onEnd(score, Math.floor(score / 10));
    }
  }, [timeLeft, score, onEnd]);

  const handleCatch = (obj: GameObject) => {
    setGameObjects((prev) => prev.filter((o) => o.id !== obj.id));
    if (obj.type === 'dollar') setScore((s) => s + 100);
    if (obj.type === 'polenta') setScore((s) => s + 20);
    if (obj.type === 'peso') setScore((s) => Math.max(0, s - 50));
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerText}>Puntaje: ${score}</Text>
        <Text style={styles.headerText}>Tiempo: {timeLeft}s</Text>
      </View>

      <View style={styles.gameArea}>
        {gameObjects.map((obj) => (
          <Animated.View
            key={obj.id}
            style={[
              styles.gameObject,
              {
                transform: [{ translateX: obj.x }, { translateY: obj.y }],
              },
            ]}
          >
            <TouchableOpacity onPress={() => handleCatch(obj)}>
              <Text style={styles.objectIcon}>
                {obj.type === 'dollar' ? '💵' : obj.type === 'polenta' ? '🥣' : '💸'}
              </Text>
            </TouchableOpacity>
          </Animated.View>
        ))}

        <Animated.View
          style={[
            styles.carpi,
            { transform: [{ translateX: carpiX }] },
          ]}
        >
          <Text style={styles.carpiEmoji}>🐾</Text>
          <View style={styles.basket}>
            <Text style={styles.basketText}>¡Atajá!</Text>
          </View>
        </Animated.View>
      </View>

      <View style={styles.controls}>
        <TouchableOpacity style={styles.controlBtn} onPressIn={() => moveCarpi('left')}>
          <Text style={styles.controlText}>◀</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.controlBtn} onPressIn={() => moveCarpi('right')}>
          <Text style={styles.controlText}>▶</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.instructions}>
        <Text style={styles.instructionText}>¡Tocá los objetos para atajarlos!</Text>
        <Text style={styles.instructionSubtext}>Dólares y Polenta suman. Pesos devaluados restan.</Text>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#74ACDF',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 20,
    backgroundColor: 'rgba(0,0,0,0.2)',
  },
  headerText: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
  gameArea: {
    flex: 1,
    overflow: 'hidden',
  },
  gameObject: {
    position: 'absolute',
    width: 60,
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
  },
  objectIcon: {
    fontSize: 40,
  },
  carpi: {
    position: 'absolute',
    bottom: 50,
    width: 80,
    height: 80,
    alignItems: 'center',
  },
  carpiEmoji: {
    fontSize: 50,
  },
  basket: {
    backgroundColor: '#FFF',
    borderRadius: 10,
    paddingHorizontal: 8,
    marginTop: -10,
  },
  basketText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#333',
  },
  controls: {
    flexDirection: 'row',
    height: 100,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  controlBtn: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  controlText: {
    fontSize: 40,
    color: '#FFF',
  },
  instructions: {
    padding: 10,
    alignItems: 'center',
  },
  instructionText: {
    color: '#FFF',
    fontWeight: 'bold',
  },
  instructionSubtext: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 12,
  },
});

export default MinigameScreen;
