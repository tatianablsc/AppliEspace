import { useState } from "react";
import { TextInput, TextInputProps } from "react-native";
import { ARRONDIS, ESPACES, POLICES, TAILLES } from "../../theme/design";
import { useModeNuit } from "../../theme/ModeNuit";

// Une zone de saisie. Son contour devient doré quand on écrit dedans.
export default function Champ({ style, onFocus, onBlur, multiline, ...reste }: TextInputProps) {
  const { couleurs } = useModeNuit();
  const [actif, setActif] = useState(false);

  return (
    <TextInput
      {...reste}
      multiline={multiline}
      placeholderTextColor={couleurs.texteDiscret}
      onFocus={(e) => {
        setActif(true);
        onFocus?.(e);
      }}
      onBlur={(e) => {
        setActif(false);
        onBlur?.(e);
      }}
      style={[
        {
          backgroundColor: couleurs.champ,
          color: couleurs.texte,
          borderColor: actif ? couleurs.accentTexte : couleurs.bordure,
          borderWidth: 1,
          borderRadius: ARRONDIS.bouton,
          paddingHorizontal: ESPACES.m,
          paddingVertical: 12,
          fontFamily: POLICES.texte,
          fontSize: TAILLES.texte,
        },
        multiline && { minHeight: 80, textAlignVertical: "top" },
        style,
      ]}
    />
  );
}
