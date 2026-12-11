import { Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { POLICES } from "../theme/design";
import { useModeNuit } from "../theme/ModeNuit";
import BoutonCompte from "./BoutonCompte";
import BoutonModeNuit from "./BoutonModeNuit";

// Barre du haut de l'onglet Photo, dessinée à la main pour qu'elle soit
// identique à celle des autres onglets : compte et messages à gauche, mode
// nuit à droite. Le titre au centre est facultatif (les onglets n'en ont plus).
// (La barre « native » de la pile Photo met sur iPhone un fond gris arrondi
// derrière les icônes, ce qui ne ressemblait pas au reste de l'appli.)
export default function EnteteOnglet({ titre }: { titre?: string }) {
  const { couleurs } = useModeNuit();
  const marges = useSafeAreaInsets(); // place prise par l'heure, la batterie, l'encoche

  return (
    <View style={{ paddingTop: marges.top, backgroundColor: couleurs.fond }}>
      <View style={{ height: 44, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        {/* Le titre est placé en absolu pour rester bien centré,
            même si les icônes de gauche et de droite n'ont pas la même largeur. */}
        {titre && (
          <Text
            numberOfLines={1}
            style={{
              position: "absolute",
              left: 90,
              right: 90,
              textAlign: "center",
              fontFamily: POLICES.titre,
              fontSize: 24,
              color: couleurs.titre,
            }}
          >
            {titre}
          </Text>
        )}
        <BoutonCompte />
        <BoutonModeNuit />
      </View>
    </View>
  );
}
