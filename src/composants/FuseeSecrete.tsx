import { Ionicons } from "@expo/vector-icons";
import { useEffect, useRef, useState } from "react";
import { Animated, Easing, Modal, Text, useWindowDimensions, Vibration, View } from "react-native";
import { POLICES } from "../theme/design";
import { useModeNuit } from "../theme/ModeNuit";

type Props = {
  visible: boolean;
  onFin: () => void; // appelée quand la fusée a quitté l'écran
};

const TAILLE_FUSEE = 64;

// Décollage secret : un compte à rebours 3, 2, 1, puis une fusée part du
// bas de l'écran et monte jusqu'en haut, avec ses flammes, pendant que le
// téléphone vibre. Déclenché par un appui long sur le compte à rebours.
export default function FuseeSecrete({ visible, onFin }: Props) {
  const { couleurs } = useModeNuit();
  const { width, height } = useWindowDimensions();
  // Chiffre affiché avant le départ (3, 2, 1), puis null pendant le vol.
  const [chiffre, setChiffre] = useState<number | null>(3);
  const montee = useRef(new Animated.Value(0)).current; // 0 = en bas, 1 = sortie en haut
  const flamme = useRef(new Animated.Value(0)).current; // fait trembler les flammes

  useEffect(() => {
    if (!visible) return;
    setChiffre(3);
    montee.setValue(0);

    // Le compte à rebours : un chiffre toutes les 0,6 s.
    const minuteurs = [
      setTimeout(() => setChiffre(2), 600),
      setTimeout(() => setChiffre(1), 1200),
      setTimeout(() => {
        setChiffre(null);
        // Vibrations pendant le décollage : 400 ms, pause 100 ms, 400 ms.
        Vibration.vibrate([0, 400, 100, 400]);
        // Les flammes tremblent en boucle...
        Animated.loop(
          Animated.sequence([
            Animated.timing(flamme, { toValue: 1, duration: 80, useNativeDriver: true }),
            Animated.timing(flamme, { toValue: 0, duration: 80, useNativeDriver: true }),
          ])
        ).start();
        // ...et la fusée monte, lentement puis de plus en plus vite.
        Animated.timing(montee, {
          toValue: 1,
          duration: 1800,
          easing: Easing.in(Easing.quad),
          useNativeDriver: true,
        }).start(() => {
          flamme.stopAnimation();
          onFin();
        });
      }, 1800),
    ];
    return () => minuteurs.forEach(clearTimeout);
  }, [visible]);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={() => {}}>
      <View style={{ flex: 1, backgroundColor: "rgba(10,12,30,0.75)" }}>
        {/* Le compte à rebours, au centre */}
        {chiffre !== null && (
          <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
            <Text style={{ fontFamily: POLICES.titre, fontSize: 120, color: couleurs.attention }}>{chiffre}</Text>
          </View>
        )}

        {/* La fusée et ses flammes, qui montent ensemble */}
        {chiffre === null && (
          <Animated.View
            style={{
              position: "absolute",
              left: width / 2 - TAILLE_FUSEE / 2,
              top: 0,
              alignItems: "center",
              transform: [
                {
                  translateY: montee.interpolate({
                    inputRange: [0, 1],
                    outputRange: [height - 220, -260], // du bas de l'écran jusqu'au-dessus du haut
                  }),
                },
              ],
            }}
          >
            {/* L'icône « rocket » pointe vers le haut à droite : on la tourne
                de -45° pour qu'elle pointe tout droit vers le haut. */}
            <Ionicons
              name="rocket"
              size={TAILLE_FUSEE}
              color={couleurs.titre}
              style={{ transform: [{ rotate: "-45deg" }] }}
            />
            {/* Les flammes : trois ronds, du jaune à l'orange, qui grossissent
                et rétrécissent très vite. */}
            <Animated.View
              style={{
                alignItems: "center",
                marginTop: -6,
                transform: [{ scaleY: flamme.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1.3] }) }],
              }}
            >
              <View style={{ width: 18, height: 26, borderRadius: 9, backgroundColor: "#FFE38A" }} />
              <View style={{ width: 14, height: 30, borderRadius: 7, backgroundColor: "#FFA53D", marginTop: -12 }} />
              <View
                style={{ width: 8, height: 34, borderRadius: 4, backgroundColor: "#E8603C", marginTop: -18, opacity: 0.8 }}
              />
            </Animated.View>
          </Animated.View>
        )}
      </View>
    </Modal>
  );
}
