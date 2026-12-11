import { useEffect, useRef } from "react";
import { Animated, Easing, View } from "react-native";

type Props = {
  largeur: number; // taille de l'écran du Viseur
  hauteur: number;
  couleur: string; // blanc doré, ou rouge en vision nocturne
  onFin: () => void; // appelée quand l'étoile a fini de traverser l'écran
};

const DUREE_MS = 1100;
const LONGUEUR_TRAINEE = 150;
// La traînée est faite de plusieurs morceaux, de plus en plus pâles vers
// l'arrière : ça donne l'effet d'une queue qui s'efface.
const MORCEAUX = 6;

// Une étoile filante qui traverse l'écran en diagonale, du haut à droite
// vers le bas à gauche, avec sa traînée, puis disparaît.
export default function EtoileFilante({ largeur, hauteur, couleur, onFin }: Props) {
  // progression va de 0 (départ) à 1 (arrivée)
  const progression = useRef(new Animated.Value(0)).current;

  const depart = { x: largeur * 0.9, y: hauteur * 0.12 };
  const arrivee = { x: largeur * 0.1, y: hauteur * 0.55 };
  // Angle du trajet : la traînée est tournée dans ce sens.
  const angle = Math.atan2(arrivee.y - depart.y, arrivee.x - depart.x);

  useEffect(() => {
    Animated.timing(progression, {
      toValue: 1,
      duration: DUREE_MS,
      easing: Easing.out(Easing.quad), // rapide au début, puis ralentit
      useNativeDriver: true,
    }).start(() => onFin());
  }, []);

  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        // L'étoile avance de « depart » vers « arrivee »...
        transform: [
          { translateX: progression.interpolate({ inputRange: [0, 1], outputRange: [depart.x, arrivee.x] }) },
          { translateY: progression.interpolate({ inputRange: [0, 1], outputRange: [depart.y, arrivee.y] }) },
          { rotate: `${angle}rad` },
        ],
        // ...et s'efface pendant le dernier quart du trajet.
        opacity: progression.interpolate({ inputRange: [0, 0.75, 1], outputRange: [1, 1, 0] }),
      }}
    >
      {/* La traînée, derrière l'étoile (à gauche, puisque tout est tourné
          dans le sens du trajet). */}
      {Array.from({ length: MORCEAUX }, (_, i) => {
        const longueur = LONGUEUR_TRAINEE / MORCEAUX;
        return (
          <View
            key={i}
            style={{
              position: "absolute",
              left: -(i + 1) * longueur,
              top: -1,
              width: longueur,
              height: 2,
              backgroundColor: couleur,
              opacity: 0.8 * (1 - i / MORCEAUX),
            }}
          />
        );
      })}
      {/* La tête de l'étoile, avec un halo autour */}
      <View
        style={{
          position: "absolute",
          left: -7,
          top: -7,
          width: 14,
          height: 14,
          borderRadius: 7,
          backgroundColor: couleur,
          opacity: 0.3,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: -3,
          top: -3,
          width: 6,
          height: 6,
          borderRadius: 3,
          backgroundColor: "#FFFFFF",
        }}
      />
    </Animated.View>
  );
}
