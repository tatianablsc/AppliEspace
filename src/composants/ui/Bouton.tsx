import { Ionicons } from "@expo/vector-icons";
import { ActivityIndicator, Pressable, StyleProp, Text, ViewStyle } from "react-native";
import { ARRONDIS, ESPACES, POLICES, TAILLES } from "../../theme/design";
import { useModeNuit } from "../../theme/ModeNuit";

// principal : rempli, pour l'action la plus importante de l'écran (une seule)
// secondaire : avec un contour, pour les autres actions
// discret : juste du texte, pour « Annuler » ou un lien
// danger : contour rouge, pour supprimer ou se déconnecter
export type VarianteBouton = "principal" | "secondaire" | "discret" | "danger";

type Props = {
  titre: string;
  onPress: () => void;
  variante?: VarianteBouton;
  icone?: keyof typeof Ionicons.glyphMap;
  // Affiche une roue de chargement à la place du texte
  chargement?: boolean;
  // Le bouton prend toute la largeur
  large?: boolean;
  petit?: boolean;
  style?: StyleProp<ViewStyle>;
};

export default function Bouton({
  titre,
  onPress,
  variante = "principal",
  icone,
  chargement = false,
  large = false,
  petit = false,
  style,
}: Props) {
  const { couleurs } = useModeNuit();

  // Couleur du fond, du contour et du texte selon la variante
  const apparence = {
    principal: { fond: couleurs.accent, contour: couleurs.accent, texte: couleurs.texteSurAccent },
    secondaire: { fond: "transparent", contour: couleurs.accentTexte, texte: couleurs.accentTexte },
    discret: { fond: "transparent", contour: "transparent", texte: couleurs.texteSecondaire },
    danger: { fond: "transparent", contour: couleurs.danger, texte: couleurs.danger },
  }[variante];

  return (
    <Pressable
      onPress={onPress}
      disabled={chargement}
      accessibilityRole="button"
      accessibilityLabel={titre}
      style={({ pressed }) => [
        {
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: ESPACES.s,
          backgroundColor: apparence.fond,
          borderColor: apparence.contour,
          borderWidth: variante === "discret" ? 0 : 1.5,
          borderRadius: ARRONDIS.bouton,
          paddingVertical: petit ? 8 : 13,
          paddingHorizontal: petit ? ESPACES.m : ESPACES.l,
          alignSelf: large ? "stretch" : "flex-start",
          opacity: pressed ? 0.7 : 1,
          transform: [{ scale: pressed ? 0.98 : 1 }],
        },
        style,
      ]}
    >
      {chargement ? (
        <ActivityIndicator color={apparence.texte} />
      ) : (
        <>
          {icone && <Ionicons name={icone} size={petit ? 16 : 18} color={apparence.texte} />}
          <Text
            style={{
              color: apparence.texte,
              fontFamily: variante === "discret" ? POLICES.texteMoyen : POLICES.texteGras,
              fontSize: petit ? TAILLES.petit : TAILLES.texte,
            }}
          >
            {titre}
          </Text>
        </>
      )}
    </Pressable>
  );
}
