import { Ionicons } from "@expo/vector-icons";
import { Pressable } from "react-native";
import { useModeNuit } from "../theme/ModeNuit";

export default function BoutonModeNuit() {
  const { modeNuit, basculerModeNuit, couleurs } = useModeNuit();

  return (
    <Pressable
      onPress={basculerModeNuit}
      hitSlop={10}
      style={{ paddingHorizontal: 16 }}
      accessibilityLabel={
        modeNuit ? "Désactiver la vision nocturne" : "Activer la vision nocturne"
      }
    >
      <Ionicons
        name={modeNuit ? "moon" : "moon-outline"}
        size={22}
        color={modeNuit ? couleurs.texte : couleurs.accent}
      />
    </Pressable>
  );
}
