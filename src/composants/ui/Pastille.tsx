import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { ARRONDIS, ESPACES, POLICES, TAILLES } from "../../theme/design";
import { useModeNuit } from "../../theme/ModeNuit";

type Props = {
  libelle: string;
  icone?: keyof typeof Ionicons.glyphMap;
  // Couleur de la pastille (sinon : la couleur d'accent)
  couleur?: string;
  // Pastille remplie (choisie) ou juste entourée
  choisie?: boolean;
  onPress?: () => void;
};

// Petite étiquette arrondie : une catégorie à choisir, un statut, etc.
export default function Pastille({ libelle, icone, couleur, choisie = false, onPress }: Props) {
  const { couleurs } = useModeNuit();
  const c = couleur ?? couleurs.accentTexte;
  const couleurTexte = choisie ? couleurs.fond : c;

  const contenu = (
    <>
      {icone && <Ionicons name={icone} size={14} color={couleurTexte} />}
      <Text style={{ color: couleurTexte, fontFamily: POLICES.texteGras, fontSize: TAILLES.petit }}>
        {libelle}
      </Text>
    </>
  );

  const style = {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    alignSelf: "flex-start" as const,
    gap: ESPACES.xs,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: ARRONDIS.rond,
    borderWidth: 1,
    borderColor: c,
    backgroundColor: choisie ? c : "transparent",
  };

  if (!onPress) return <View style={style}>{contenu}</View>;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: choisie }}
      style={({ pressed }) => [style, { opacity: pressed ? 0.7 : 1 }]}
    >
      {contenu}
    </Pressable>
  );
}
