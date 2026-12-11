import { ActivityIndicator, View } from "react-native";
import { ESPACES } from "../../theme/design";
import { useModeNuit } from "../../theme/ModeNuit";
import Texte from "./Texte";

// Roue de chargement au centre de l'écran, avec une phrase en dessous.
export default function Chargement({ texte, plein = true }: { texte?: string; plein?: boolean }) {
  const { couleurs } = useModeNuit();

  return (
    <View
      style={{
        flex: plein ? 1 : undefined,
        justifyContent: "center",
        alignItems: "center",
        gap: ESPACES.m,
        padding: ESPACES.l,
      }}
    >
      <ActivityIndicator size="large" color={couleurs.accentTexte} />
      {texte && (
        <Texte secondaire centre>
          {texte}
        </Texte>
      )}
    </View>
  );
}
