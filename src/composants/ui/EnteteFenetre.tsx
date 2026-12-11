import { Ionicons } from "@expo/vector-icons";
import { Platform, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ESPACES } from "../../theme/design";
import { useModeNuit } from "../../theme/ModeNuit";
import Texte from "./Texte";

// Le haut d'une fenêtre qui glisse depuis le bas (Modal) : un titre et une
// croix pour fermer.
export default function EnteteFenetre({ titre, onFermer }: { titre: string; onFermer: () => void }) {
  const { couleurs } = useModeNuit();
  const marges = useSafeAreaInsets();

  return (
    <View
      style={{
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: ESPACES.m,
        // Sur iPhone, la fenêtre a déjà de la place en haut. Sur Android, elle
        // prend tout l'écran : on laisse la place de la barre d'état.
        paddingTop: Platform.OS === "ios" ? ESPACES.m : marges.top + ESPACES.s,
        paddingBottom: ESPACES.s,
      }}
    >
      <Texte variante="titre">{titre}</Texte>
      <Pressable onPress={onFermer} hitSlop={10} accessibilityLabel="Fermer">
        <Ionicons name="close-circle" size={30} color={couleurs.texteDiscret} />
      </Pressable>
    </View>
  );
}
