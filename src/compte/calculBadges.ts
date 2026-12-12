import { Couleurs } from "../theme/ModeNuit";
import { Ionicons } from "@expo/vector-icons";
import { Observation } from "../api/observations";

// Tout est calculé à partir du carnet d'observation : rien de plus n'est
// enregistré sur Supabase. Si on supprime une observation, les statistiques
// et les badges se recalculent tout seuls.

// Met un nom sous une forme comparable : « Vénus », « venus » et « VENUS »
// deviennent tous « venus ».
function normaliser(texte: string): string {
  return texte
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "") // enlève les accents
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

// Nombre de valeurs différentes dans une liste.
function compterDifferents(liste: string[]): number {
  return new Set(liste.map(normaliser)).size;
}

// Le jour (dans le fuseau horaire du téléphone) d'une observation, ex. « 2026-12-11 ».
function jour(iso: string): string {
  const d = new Date(iso);
  const mois = String(d.getMonth() + 1).padStart(2, "0");
  const date = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mois}-${date}`;
}

function objetsDe(observations: Observation[], categorie: Observation["categorie"]): string[] {
  return observations.filter((o) => o.categorie === categorie).map((o) => o.objet);
}

// Les moments spéciaux sont enregistrés dans le carnet avec ces noms-là,
// pour que les badges puissent les retrouver.
export const OBJET_VOEU = "Étoile filante"; // un vœu fait sur une étoile filante
export const OBJET_REGARD = "Regards croisés"; // même cible qu'un ami, au même moment
export const NOTE_TRESOR = "Message caché"; // début de la note d'un message trouvé

export type Statistiques = {
  total: number;
  constellations: number; // constellations différentes
  planetes: number; // planètes différentes
  soirees: number; // jours différents avec au moins une observation
};

export function calculerStatistiques(observations: Observation[]): Statistiques {
  return {
    total: observations.length,
    constellations: compterDifferents(objetsDe(observations, "constellation")),
    planetes: compterDifferents(objetsDe(observations, "planete")),
    soirees: new Set(observations.map((o) => jour(o.observe_le))).size,
  };
}

const ZODIAQUE = [
  "belier", "taureau", "gemeaux", "cancer", "lion", "vierge",
  "balance", "scorpion", "sagittaire", "capricorne", "verseau", "poissons",
];

export type Badge = {
  id: string;
  titre: string;
  description: string;
  icone: keyof typeof Ionicons.glyphMap;
  couleur: keyof Couleurs; // une des couleurs du thème
  objectif: number; // valeur à atteindre
  // Calcule où en est l'utilisateur (le badge est obtenu quand on atteint l'objectif).
  progression: (observations: Observation[]) => number;
};

export const BADGES: Badge[] = [
  {
    id: "premiere",
    titre: "Premier regard",
    description: "Noter sa toute première observation.",
    icone: "sparkles",
    couleur: "rose",
    objectif: 1,
    progression: (obs) => obs.length,
  },
  {
    id: "iss",
    titre: "Chasseuse d'ISS",
    description: "Voir passer la Station spatiale internationale.",
    icone: "rocket",
    couleur: "attention",
    objectif: 1,
    progression: (obs) => objetsDe(obs, "iss").length,
  },
  {
    id: "planetes",
    titre: "Tour du système solaire",
    description: "Observer 5 planètes différentes.",
    icone: "planet",
    couleur: "lavande",
    objectif: 5,
    progression: (obs) => compterDifferents(objetsDe(obs, "planete")),
  },
  {
    id: "constellations",
    titre: "Dix constellations",
    description: "Observer 10 constellations différentes.",
    icone: "star",
    couleur: "rose",
    objectif: 10,
    progression: (obs) => compterDifferents(objetsDe(obs, "constellation")),
  },
  {
    id: "zodiaque",
    titre: "Le zodiaque complet",
    description: "Observer les 12 constellations du zodiaque.",
    icone: "infinite",
    couleur: "lavande",
    objectif: 12,
    progression: (obs) => {
      const vues = new Set(objetsDe(obs, "constellation").map(normaliser));
      return ZODIAQUE.filter((nom) => vues.has(nom)).length;
    },
  },
  {
    id: "nuit",
    titre: "Oiseau de nuit",
    description: "Observer le ciel entre minuit et 5 h du matin.",
    icone: "moon",
    couleur: "positif",
    objectif: 1,
    progression: (obs) => obs.filter((o) => new Date(o.observe_le).getHours() < 5).length,
  },
  {
    id: "fidele",
    titre: "Fidèle au ciel",
    description: "Observer pendant 3 soirées différentes.",
    icone: "calendar",
    couleur: "positif",
    objectif: 3,
    progression: (obs) => new Set(obs.map((o) => jour(o.observe_le))).size,
  },
  {
    id: "exploratrice",
    titre: "Exploratrice",
    description: "Observer l'ISS, une planète, une étoile et une constellation.",
    icone: "compass",
    couleur: "positif",
    objectif: 4,
    progression: (obs) =>
      (["iss", "planete", "etoile", "constellation"] as const).filter((c) =>
        obs.some((o) => o.categorie === c)
      ).length,
  },
  {
    id: "voeu",
    titre: "Fais un vœu",
    description: "Faire un vœu sur une étoile filante.",
    icone: "sparkles-outline",
    couleur: "attention",
    objectif: 1,
    progression: (obs) => obs.filter((o) => o.objet === OBJET_VOEU).length,
  },
  {
    id: "regards",
    titre: "Regards croisés",
    description: "Regarder la même étoile qu'un ami, au même moment.",
    icone: "eye",
    couleur: "lavande",
    objectif: 1,
    progression: (obs) => obs.filter((o) => o.objet === OBJET_REGARD).length,
  },
  {
    id: "tresor",
    titre: "Message dans les étoiles",
    description: "Trouver un message caché dans une constellation.",
    icone: "mail-open",
    couleur: "rose",
    objectif: 1,
    progression: (obs) => obs.filter((o) => o.note?.startsWith(NOTE_TRESOR)).length,
  },
  {
    id: "astronome",
    titre: "Astronome confirmée",
    description: "Noter 25 observations.",
    icone: "trophy",
    couleur: "accentTexte",
    objectif: 25,
    progression: (obs) => obs.length,
  },
];
