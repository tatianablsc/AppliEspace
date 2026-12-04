import AsyncStorage from "@react-native-async-storage/async-storage";

// Les « TLE » (Two-Line Elements) sont 2 lignes de chiffres qui décrivent
// l'orbite de l'ISS à un instant donné. CelesTrak les met à jour plusieurs
// fois par jour. À partir de ces 2 lignes, on peut calculer où sera l'ISS.
const URL_TLE =
  "https://celestrak.org/NORAD/elements/gp.php?CATNR=25544&FORMAT=TLE";

const CLE_CACHE = "tle-iss";
const DUREE_CACHE_MS = 12 * 60 * 60 * 1000; // 12 heures

export type Tle = {
  ligne1: string;
  ligne2: string;
  recupereLe: number;
};

async function lireCache(): Promise<Tle | null> {
  try {
    const texte = await AsyncStorage.getItem(CLE_CACHE);
    return texte ? (JSON.parse(texte) as Tle) : null;
  } catch {
    return null;
  }
}

async function telechargerTle(): Promise<Tle> {
  let reponse: Response;
  try {
    reponse = await fetch(URL_TLE);
  } catch {
    throw new Error(
      "Impossible de récupérer l'orbite de l'ISS. Vérifie ta connexion Internet."
    );
  }
  if (!reponse.ok) {
    throw new Error(`CelesTrak a renvoyé une erreur (code ${reponse.status}).`);
  }

  const lignes = (await reponse.text())
    .split("\n")
    .map((ligne) => ligne.trim())
    .filter((ligne) => ligne.length > 0);

  const ligne1 = lignes.find((ligne) => ligne.startsWith("1 "));
  const ligne2 = lignes.find((ligne) => ligne.startsWith("2 "));
  if (!ligne1 || !ligne2) {
    throw new Error("Les données d'orbite reçues sont illisibles.");
  }

  return { ligne1, ligne2, recupereLe: Date.now() };
}

// On garde les TLE 12 h en mémoire du téléphone : CelesTrak bloque les
// applis qui téléchargent trop souvent, et l'orbite change peu en 12 h.
export async function getTleIss(): Promise<Tle> {
  const cache = await lireCache();
  if (cache && Date.now() - cache.recupereLe < DUREE_CACHE_MS) {
    return cache;
  }

  try {
    const tle = await telechargerTle();
    await AsyncStorage.setItem(CLE_CACHE, JSON.stringify(tle));
    return tle;
  } catch (erreur) {
    // Pas de réseau : un TLE de quelques jours reste assez précis.
    if (cache) return cache;
    throw erreur;
  }
}
