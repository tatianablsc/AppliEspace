import {
  degreesToRadians,
  ecfToLookAngles,
  eciToEcf,
  gstime,
} from "satellite.js";
import { Nuages } from "../api/meteo";
import { getPhaseLune, PhaseLune } from "./lune";
import { positionSoleil } from "./soleil";

// Le ciel est vraiment noir quand le Soleil est à plus de 12° sous
// l'horizon (fin du crépuscule nautique) : on voit alors les étoiles.
const SOLEIL_NUIT_NOIRE = -12;

export type Soiree = {
  note: number; // de 0 à 10
  phrase: string;
  nuagesMoyens: number; // en %
  meilleureHeure: Date | null;
  debutNuit: Date | null;
  lune: PhaseLune;
};

export function hauteurSoleil(date: Date, latitude: number, longitude: number): number {
  const observateur = {
    latitude: degreesToRadians(latitude),
    longitude: degreesToRadians(longitude),
    height: 0,
  };
  const soleilEcf = eciToEcf(positionSoleil(date), gstime(date));
  return (ecfToLookAngles(observateur, soleilEcf).elevation * 180) / Math.PI;
}

function phraseSelonNote(note: number): string {
  if (note >= 8) return "Excellente nuit pour observer, sors ce soir !";
  if (note >= 6) return "Bonne nuit pour observer.";
  if (note >= 4) return "Nuit moyenne : les objets brillants resteront visibles.";
  if (note >= 2) return "Nuit difficile, beaucoup de nuages.";
  return "Ciel bouché ce soir, mieux vaut rester au chaud.";
}

// Donne une note à la nuit qui vient, à partir des nuages et de la Lune.
// On regarde les 6 premières heures de nuit noire, les plus pratiques
// pour observer avant d'aller dormir.
export function evaluerSoiree(nuages: Nuages[], latitude: number, longitude: number): Soiree {
  const maintenant = Date.now();
  const lune = getPhaseLune();

  const heuresDeNuit = nuages
    .filter((n) => n.heure.getTime() >= maintenant - 60 * 60 * 1000)
    .filter((n) => hauteurSoleil(n.heure, latitude, longitude) < SOLEIL_NUIT_NOIRE)
    .slice(0, 6);

  if (heuresDeNuit.length === 0) {
    return {
      note: 0,
      phrase: "Pas de nuit noire dans les prochaines heures à cet endroit.",
      nuagesMoyens: 0,
      meilleureHeure: null,
      debutNuit: null,
      lune,
    };
  }

  const nuagesMoyens =
    heuresDeNuit.reduce((total, n) => total + n.couverture, 0) / heuresDeNuit.length;

  const meilleure = heuresDeNuit.reduce((min, n) =>
    n.couverture < min.couverture ? n : min
  );

  // Les nuages comptent le plus. Une pleine lune éclaire le ciel et cache
  // les étoiles faibles : elle enlève jusqu'à 3 points.
  const noteBrute = 10 * (1 - nuagesMoyens / 100) - 3 * lune.eclairement;
  const note = Math.max(0, Math.min(10, Math.round(noteBrute)));

  return {
    note,
    phrase: phraseSelonNote(note),
    nuagesMoyens: Math.round(nuagesMoyens),
    meilleureHeure: meilleure.heure,
    debutNuit: heuresDeNuit[0].heure,
    lune,
  };
}
