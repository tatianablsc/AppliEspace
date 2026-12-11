import { createContext, ReactNode, useContext, useState } from "react";
import { useColorScheme } from "react-native";

export type Couleurs = {
  // Fonds
  fond: string;
  carte: string;
  champ: string;
  bordure: string;
  // Textes
  titre: string;
  texte: string;
  texteSecondaire: string;
  texteDiscret: string;
  // Couleur principale (boutons, onglet actif) et texte posé dessus
  accent: string;
  texteSurAccent: string;
  // Accent lisible sur le fond : icônes, liens, contours de bouton
  accentTexte: string;
  // Couleurs avec un sens
  positif: string; // ISS, bonne soirée, message envoyé
  lavande: string; // constellations, étoiles
  rose: string; // favoris, messages reçus
  attention: string; // planètes, lancements
  danger: string; // erreurs, suppression
};

// Thème sombre : bleu nuit et or pâle. C'est le thème principal de l'appli.
const COULEURS_SOMBRE: Couleurs = {
  fond: "#141833",
  carte: "#232850",
  champ: "#1A1F40",
  bordure: "#3A4170",
  titre: "#D9B96E",
  texte: "#ECE7DA",
  texteSecondaire: "#A9AECB",
  texteDiscret: "#6F7598",
  accent: "#D9B96E",
  texteSurAccent: "#141833",
  accentTexte: "#D9B96E",
  positif: "#8FD3C1",
  lavande: "#B9AEE8",
  rose: "#E79AB8",
  attention: "#E8B95A",
  danger: "#E07A70",
};

// Thème clair (quand le téléphone est en mode clair) : fond parchemin.
const COULEURS_CLAIR: Couleurs = {
  fond: "#F6F1E6",
  carte: "#FFFDF8",
  champ: "#EFE8D8",
  bordure: "#E2D8C2",
  titre: "#22264A",
  texte: "#22264A",
  texteSecondaire: "#6B6F8E",
  texteDiscret: "#9A9CB2",
  accent: "#A8823A",
  texteSurAccent: "#FFFDF8",
  accentTexte: "#A8823A",
  positif: "#2F8F7A",
  lavande: "#7C6FB8",
  rose: "#C2577E",
  attention: "#B9781E",
  danger: "#C0463F",
};

// Vision nocturne : rouge sur noir. La lumière rouge ne fait pas perdre la
// vision nocturne, c'est ce qu'utilisent les astronomes sur le terrain.
// Toutes les couleurs deviennent du rouge.
const ROUGE = "#FF4D4D";
const COULEURS_NUIT: Couleurs = {
  fond: "#000000",
  carte: "#140000",
  champ: "#0A0000",
  bordure: "#3A0000",
  titre: ROUGE,
  texte: ROUGE,
  texteSecondaire: "#A33030",
  texteDiscret: "#6B2020",
  accent: "#5C0000",
  texteSurAccent: ROUGE,
  accentTexte: ROUGE,
  positif: ROUGE,
  lavande: ROUGE,
  rose: ROUGE,
  attention: ROUGE,
  danger: ROUGE,
};

type ValeurModeNuit = {
  modeNuit: boolean;
  // true quand le fond est sombre (thème bleu nuit ou vision nocturne)
  sombre: boolean;
  basculerModeNuit: () => void;
  couleurs: Couleurs;
};

const ContexteModeNuit = createContext<ValeurModeNuit>({
  modeNuit: false,
  sombre: true,
  basculerModeNuit: () => {},
  couleurs: COULEURS_SOMBRE,
});

export function FournisseurModeNuit({ children }: { children: ReactNode }) {
  const [modeNuit, setModeNuit] = useState(false);
  // Réglage clair / sombre du téléphone
  const schema = useColorScheme();
  const clair = schema === "light";

  const valeur: ValeurModeNuit = {
    modeNuit,
    sombre: modeNuit || !clair,
    basculerModeNuit: () => setModeNuit(!modeNuit),
    couleurs: modeNuit ? COULEURS_NUIT : clair ? COULEURS_CLAIR : COULEURS_SOMBRE,
  };

  return (
    <ContexteModeNuit.Provider value={valeur}>
      {children}
    </ContexteModeNuit.Provider>
  );
}

export function useModeNuit() {
  return useContext(ContexteModeNuit);
}
