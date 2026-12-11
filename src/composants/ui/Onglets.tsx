import { Pressable, StyleProp, Text, View, ViewStyle } from "react-native";
import { ARRONDIS, ESPACES, POLICES, TAILLES } from "../../theme/design";
import { useModeNuit } from "../../theme/ModeNuit";

type Option<T extends string> = { valeur: T; libelle: string };

type Props<T extends string> = {
  options: Option<T>[];
  valeur: T;
  onChange: (valeur: T) => void;
  style?: StyleProp<ViewStyle>;
};

// Une barre de choix côte à côte (Carnet / Messages / Amis par exemple).
// <T extends string> : le composant marche avec n'importe quelle liste de
// valeurs, et TypeScript vérifie qu'on ne se trompe pas de nom.
export default function Onglets<T extends string>({ options, valeur, onChange, style }: Props<T>) {
  const { couleurs } = useModeNuit();

  return (
    <View
      style={[
        {
          flexDirection: "row",
          backgroundColor: couleurs.carte,
          borderColor: couleurs.bordure,
          borderWidth: 1,
          borderRadius: ARRONDIS.bouton,
          padding: ESPACES.xs,
        },
        style,
      ]}
    >
      {options.map((o) => {
        const actif = o.valeur === valeur;
        return (
          <Pressable
            key={o.valeur}
            onPress={() => onChange(o.valeur)}
            accessibilityRole="tab"
            accessibilityState={{ selected: actif }}
            style={{
              flex: 1,
              paddingVertical: ESPACES.s,
              borderRadius: ARRONDIS.bouton - 3,
              alignItems: "center",
              backgroundColor: actif ? couleurs.accent : "transparent",
            }}
          >
            <Text
              style={{
                color: actif ? couleurs.texteSurAccent : couleurs.texteSecondaire,
                fontFamily: actif ? POLICES.texteGras : POLICES.texteMoyen,
                fontSize: TAILLES.petit + 1,
              }}
            >
              {o.libelle}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
