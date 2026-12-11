import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Pressable } from "react-native";
import { useCompte } from "../compte/Compte";
import { useModeNuit } from "../theme/ModeNuit";

// Icône en haut à droite de chaque écran : elle ouvre l'écran Mon compte.
// L'icône est pleine quand on est connecté, vide sinon.
export default function BoutonCompte() {
  const { couleurs, modeNuit } = useModeNuit();
  const { session } = useCompte();
  const router = useRouter();

  return (
    <Pressable
      onPress={() => router.push("/compte")}
      hitSlop={10}
      style={{ paddingLeft: 16 }}
      accessibilityLabel="Mon compte"
    >
      <Ionicons
        name={session ? "person-circle" : "person-circle-outline"}
        size={26}
        color={modeNuit ? couleurs.texte : couleurs.accent}
      />
    </Pressable>
  );
}
