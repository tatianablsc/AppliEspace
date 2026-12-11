import { ReactNode } from "react";
import { Pressable, StyleProp, View, ViewStyle } from "react-native";
import { ARRONDIS, ESPACES } from "../../theme/design";
import { useModeNuit } from "../../theme/ModeNuit";
import { OrnementsCarte } from "./Ornements";

type Props = {
  children: ReactNode;
  // Couleur d'un trait fin en haut de la carte (pour la catégorie)
  couleurBord?: string;
  // Ajoute les décorations dorées (cadre, coins, petite étoile)
  orne?: boolean;
  onPress?: () => void;
  onLongPress?: () => void;
  style?: StyleProp<ViewStyle>;
};

// Le bloc arrondi qui contient une information. Si on lui donne onPress ou
// onLongPress, on peut appuyer dessus.
export default function Carte({ children, couleurBord, orne, onPress, onLongPress, style }: Props) {
  const { couleurs } = useModeNuit();

  const styleCarte: ViewStyle = {
    backgroundColor: couleurs.carte,
    borderRadius: ARRONDIS.carte,
    borderWidth: 1,
    borderColor: couleurs.bordure,
    // Une carte décorée a plus de marge, pour que le texte ne touche pas
    // le cadre doré.
    padding: orne ? ESPACES.l : ESPACES.m,
    gap: ESPACES.s,
    overflow: "hidden",
  };

  const trait = couleurBord ? (
    <View
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        height: 3,
        backgroundColor: couleurBord,
      }}
    />
  ) : null;

  if (onPress || onLongPress) {
    return (
      <Pressable
        onPress={onPress}
        onLongPress={onLongPress}
        style={({ pressed }) => [styleCarte, { opacity: pressed ? 0.8 : 1 }, style]}
      >
        {trait}
        {children}
        {orne && <OrnementsCarte />}
      </Pressable>
    );
  }

  return (
    <View style={[styleCarte, style]}>
      {trait}
      {children}
      {orne && <OrnementsCarte />}
    </View>
  );
}
