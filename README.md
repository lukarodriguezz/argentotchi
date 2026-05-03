# 🐾 Argentochi — El Tamagotchi Argentino

Un tamagotchi con toda la cultura nacional. Cuidá a **Carpi**, el carpincho más albiceleste del mundo.

---

## Personaje

**Carpi** es un carpincho con camiseta de la Selección (3 estrellas incluidas ⭐⭐⭐).
Basado en el formato chibi-expresivo de Zakumi (mascota del Mundial 2010) pero convertido en el animal más meme de Argentina.

---

## Mecánicas

| Necesidad | Problema | Acción |
|-----------|----------|--------|
| 🧉 Mate | Tiene hambre | Cebar mate |
| 🚿 Higiene | Está mugriento | Baño de gloria |
| ⚽ Diversión | Se aburre | Picadito |
| 💤 Siesta | Le caen los párpados | Hacer siesta |

Cada stat baja con el tiempo. Si cae a crítico (< 20), Carpi entra en modo drama total.

---

## Setup

### Requisitos
- Node.js 18+
- npm o yarn
- Expo Go en tu celu (iOS o Android)

### Instalación

```bash
# Clonar o descomprimir el proyecto
cd argentochi

# Instalar dependencias
npm install

# Levantar Expo
npx expo start
```

Escaneá el QR con **Expo Go** desde el celu y listo.

### Para correr en emulador

```bash
# Android
npx expo start --android

# iOS (solo Mac)
npx expo start --ios
```

---

## Estructura del proyecto

```
argentochi/
├── App.js                          # Entry point
├── app.json                        # Config de Expo
├── package.json
└── src/
    ├── constants/
    │   └── gameConfig.js           # Stats, decay rates, frases argentinas
    ├── hooks/
    │   └── useArgentochi.js        # Lógica del juego
    ├── components/
    │   ├── CarpinchoSVG.js         # El personaje (SVG animado)
    │   ├── NeedsBar.js             # Barras de necesidades
    │   └── ActionButton.js         # Botones de acción
    └── screens/
        └── GameScreen.js           # Pantalla principal
```

---

## Implementado

- [x] Persistencia con AsyncStorage — Carpi recuerda su estado entre sesiones
- [x] Decay offline — si cerraste la app, las barras bajan durante el tiempo que estuviste ausente
- [x] Muerte real — si un stat llega a 0, aparece la pantalla de velorio con tiempo offline
- [x] Notificaciones locales — 8 notificaciones (low + critical × 4 stats) programadas al ir a background
- [x] Auto-cancelación — las notificaciones se cancelan al volver a primer plano
- [x] Revive — botón para reiniciar con stats en 100

## Próximas features posibles

- [ ] Modo noche (después de las 22hs se pone más exigente con la siesta)
- [ ] Sistema de niveles / experiencia
- [ ] Más accesorios (birra, asado, banderas)
- [ ] Sonidos (canto de cancha, tango, cumbia)
- [ ] Estadísticas de partidas anteriores

---

*Hecho con React Native + Expo. Ningún carpincho fue lastimado en el proceso.*
