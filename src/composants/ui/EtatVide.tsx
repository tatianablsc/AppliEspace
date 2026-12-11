import { Ionicons } from "@expo/vector-icons";
import { View } from "react-native";
import { ARRONDIS, ESPACES } from "../../theme/design";
import { useModeNuit } from "../../theme/ModeNuit";
import Bouton from "./Bouton";
import Texte from "./Texte";

type Props = {
  icone?: keyof typeof Ionicons.glyphMap;
  titre: string;
  texte?: string;
  // Un bouton facultatif (par exemple « Réessayer »)
  action?: { titre: string; onPress: () => void };
  // false : sans le cadre en pointillés (pour un écran entier)
  cadre?: boolean;
};

// Ce qui s'affiche quand une liste est vide, ou quand il y a une erreur.
export default function EtatVide({ icone = "sparkles-outline", titre, texte, action, cadre = true }: Props) {
  const { couleurs } = useModeNuit();

  return (
    <View
      style={{
        alignItems: "center",
        gap: ESPACES.s,
        padding: ESPACES.l,
        borderRadius: ARRONDIS.carte,
        borderWidth: cadre ? 1 : 0,
        borderStyle: "dashed",
        borderColor: couleurs.bordure,
      }}
    >
      <Ionicons name={icone} size={28} color={couleurs.accentTexte} />
      <Texte variante="gras" centre>
        {titre}
      </Texte>
      {texte && (
        <Texte variante="petit" centre>
          {texte}
        </Texte>
      )}
      {action && (
        <Bouton titre={action.titre} onPress={action.onPress} variante="secondaire" petit style={{ alignSelf: "center", marginTop: ESPACES.xs }} />
      )}
    </View>
  );
}
