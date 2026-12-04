import { createContext, ReactNode, useContext, useState } from "react";

export type Couleurs = {
  fond: string;
  carte: string;
  texte: string;
  texteSecondaire: string;
  accent: string;
  texteSurAccent: string;
  bordure: string;
};

const COULEURS_JOUR: Couleurs = {
  fond: "#FFFFFF",
  carte: "#F2F2F7",
  texte: "#000000",
  texteSecondaire: "#808080",
  accent: "#007AFF",
  texteSurAccent: "#FFFFFF",
  bordure: "#D1D1D6",
};

// Rouge sur noir : la lumière rouge ne fait pas perdre la vision
// nocturne, c'est ce qu'utilisent les astronomes sur le terrain.
const COULEURS_NUIT: Couleurs = {
  fond: "#000000",
  carte: "#140000",
  texte: "#FF4D4D",
  texteSecondaire: "#A33030",
  accent: "#5C0000",
  texteSurAccent: "#FF4D4D",
  bordure: "#3A0000",
};

type ValeurModeNuit = {
  modeNuit: boolean;
  basculerModeNuit: () => void;
  couleurs: Couleurs;
};

const ContexteModeNuit = createContext<ValeurModeNuit>({
  modeNuit: false,
  basculerModeNuit: () => {},
  couleurs: COULEURS_JOUR,
});

export function FournisseurModeNuit({ children }: { children: ReactNode }) {
  const [modeNuit, setModeNuit] = useState(false);

  const valeur: ValeurModeNuit = {
    modeNuit,
    basculerModeNuit: () => setModeNuit(!modeNuit),
    couleurs: modeNuit ? COULEURS_NUIT : COULEURS_JOUR,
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
