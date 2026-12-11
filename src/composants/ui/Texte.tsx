import { Text, TextProps } from "react-native";
import { POLICES, TAILLES } from "../../theme/design";
import { Couleurs, useModeNuit } from "../../theme/ModeNuit";

export type VarianteTexte =
  | "chiffre"
  | "grandTitre"
  | "titre"
  | "sousTitre"
  | "texte"
  | "gras"
  | "petit"
  | "etiquette";

// Pour chaque variante : la police, la taille, et la couleur par défaut.
const STYLES: Record<
  VarianteTexte,
  { fontFamily: string; fontSize: number; lineHeight?: number; couleur: keyof Couleurs }
> = {
  chiffre: { fontFamily: POLICES.titre, fontSize: TAILLES.chiffre, couleur: "titre" },
  grandTitre: { fontFamily: POLICES.titre, fontSize: TAILLES.grandTitre, couleur: "titre" },
  titre: { fontFamily: POLICES.titre, fontSize: TAILLES.titre, couleur: "titre" },
  sousTitre: { fontFamily: POLICES.texteGras, fontSize: TAILLES.sousTitre, couleur: "texte" },
  texte: { fontFamily: POLICES.texte, fontSize: TAILLES.texte, lineHeight: 21, couleur: "texte" },
  gras: { fontFamily: POLICES.texteGras, fontSize: TAILLES.texte, lineHeight: 21, couleur: "texte" },
  petit: { fontFamily: POLICES.texte, fontSize: TAILLES.petit, lineHeight: 18, couleur: "texteSecondaire" },
  etiquette: { fontFamily: POLICES.texteMoyen, fontSize: TAILLES.etiquette, couleur: "texteSecondaire" },
};

type Props = TextProps & {
  variante?: VarianteTexte;
  // Une couleur précise (sinon : la couleur par défaut de la variante)
  couleur?: string;
  // Raccourci pour le texte gris (texteSecondaire)
  secondaire?: boolean;
  centre?: boolean;
};

// Tous les textes de l'appli passent par ce composant : comme ça, ils ont
// tous la bonne police et une taille prévue dans design.ts.
export default function Texte({
  variante = "texte",
  couleur,
  secondaire,
  centre,
  style,
  children,
  ...reste
}: Props) {
  const { couleurs } = useModeNuit();
  const v = STYLES[variante];
  const couleurFinale = couleur ?? (secondaire ? couleurs.texteSecondaire : couleurs[v.couleur]);

  return (
    <Text
      {...reste}
      style={[
        {
          fontFamily: v.fontFamily,
          fontSize: v.fontSize,
          lineHeight: v.lineHeight,
          color: couleurFinale,
          textAlign: centre ? "center" : undefined,
        },
        // Les étiquettes de section sont en majuscules, un peu espacées.
        variante === "etiquette" && { textTransform: "uppercase", letterSpacing: 1 },
        style,
      ]}
    >
      {children}
    </Text>
  );
}
