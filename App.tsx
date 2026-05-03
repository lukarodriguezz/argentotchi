import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useArgentochi, ArgentochiGame } from './src/hooks/useArgentochi';
import GameScreen from './src/screens/GameScreen';
import DeathScreen from './src/screens/DeathScreen';
import LoadingScreen from './src/screens/LoadingScreen';

/**
 * App root — maneja el routing entre las 3 pantallas:
 *   LoadingScreen  → mientras carga estado de disco
 *   DeathScreen    → si algún stat llegó a 0
 *   GameScreen     → juego normal
 *
 * El hook vive acá para que los 3 estados accedan al mismo contexto.
 */
export default function App() {
  const game = useArgentochi();

  const renderContent = () => {
    if (game.isLoading) {
      return (
        <>
          <StatusBar style="light" />
          <LoadingScreen />
        </>
      );
    }

    if (game.isDead) {
      return (
        <>
          <StatusBar style="light" />
          <DeathScreen
            offlineMinutes={game.offlineMinutes}
            onRevive={game.reviveCarpi}
          />
        </>
      );
    }

    return (
      <>
        <StatusBar style="dark" />
        <GameScreen game={game} />
      </>
    );
  };

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      {renderContent()}
    </GestureHandlerRootView>
  );
}
