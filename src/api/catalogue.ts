import AsyncStorage from "@react-native-async-storage/async-storage";

// Catalogue d'étoiles et de constellations du projet open source
// d3-celestial (données Hipparcos et IAU), servi par le CDN jsDelivr.
const URL_DONNEES = "https://cdn.jsdelivr.net/npm/d3-celestial@0.7.35/data";
const CLE_CACHE = "catalogue-ciel-v1";

// On garde les étoiles jusqu'à la magnitude 5 : ce sont celles qu'on voit
// à l'œil nu depuis une ville ou sa banlieue (plus la magnitude est petite,
// plus l'étoile est brillante).
const MAGNITUDE_MAX = 5;

export type Etoile = {
  id: number;
  ascensionDroite: number; // en degrés, de 0 à 360
  declinaison: number; // en degrés, de -90 à 90
  magnitude: number;
  couleur: number; // indice B-V : négatif = bleu, ~0,6 = jaune, > 1,2 = rouge
  nom: string | null;
};

export type Constellation = {
  id: string; // code à 3 lettres, ex. "Ori" pour Orion
  nom: string;
  ascensionDroite: number; // position du nom sur le ciel
  declinaison: number;
  lignes: [number, number][][]; // segments en [ascension droite, déclinaison]
};

export type Catalogue = {
  etoiles: Etoile[];
  constellations: Constellation[];
};

// Ce que renvoient les fichiers de d3-celestial (format GeoJSON) : seulement
// les champs dont on se sert.
type EtoileGeo = {
  id: number;
  properties: { mag: number; bv: string };
  geometry: { coordinates: [number, number] };
};
type NomsEtoiles = Record<string, { name?: string; fr?: string }>;
type ConstellationGeo = {
  id: string;
  properties: { name: string; fr?: string };
  geometry: { coordinates: [number, number] };
};
type LignesGeo = { id: string; geometry: { coordinates: [number, number][][] } };

// d3-celestial écrit l'ascension droite entre -180° et 180° :
// on la remet entre 0° et 360°.
function versAscensionDroite(longitude: number): number {
  return longitude < 0 ? longitude + 360 : longitude;
}

async function telecharger<T>(fichier: string): Promise<T> {
  let reponse: Response;
  try {
    reponse = await fetch(`${URL_DONNEES}/${fichier}`);
  } catch {
    throw new Error(
      "Impossible de télécharger la carte du ciel. Vérifie ta connexion Internet."
    );
  }
  if (!reponse.ok) {
    throw new Error(`Le catalogue d'étoiles a renvoyé une erreur (code ${reponse.status}).`);
  }
  return (await reponse.json()) as T;
}

async function construireCatalogue(): Promise<Catalogue> {
  const [stars, starnames, constellations, lignes] = await Promise.all([
    telecharger<{ features: EtoileGeo[] }>("stars.6.json"),
    telecharger<NomsEtoiles>("starnames.json"),
    telecharger<{ features: ConstellationGeo[] }>("constellations.json"),
    telecharger<{ features: LignesGeo[] }>("constellations.lines.json"),
  ]);

  const etoiles: Etoile[] = stars.features
    .filter((f) => f.properties.mag <= MAGNITUDE_MAX)
    .map((f) => {
      const noms = starnames[f.id];
      const nom = noms ? noms.fr || noms.name || null : null;
      return {
        id: f.id,
        ascensionDroite: versAscensionDroite(f.geometry.coordinates[0]),
        declinaison: f.geometry.coordinates[1],
        magnitude: f.properties.mag,
        couleur: parseFloat(f.properties.bv) || 0.6,
        nom: nom && nom.length > 0 ? nom : null,
      };
    });

  const lignesParId = new Map<string, [number, number][][]>();
  for (const f of lignes.features) {
    lignesParId.set(
      f.id,
      f.geometry.coordinates.map((segment: [number, number][]) =>
        segment.map(([lon, lat]) => [versAscensionDroite(lon), lat] as [number, number])
      )
    );
  }

  const listeConstellations: Constellation[] = constellations.features.map((f) => ({
    id: f.id,
    nom: f.properties.fr || f.properties.name,
    ascensionDroite: versAscensionDroite(f.geometry.coordinates[0]),
    declinaison: f.geometry.coordinates[1],
    lignes: lignesParId.get(f.id) ?? [],
  }));

  return { etoiles, constellations: listeConstellations };
}

// Le catalogue ne change jamais : on le télécharge une seule fois, puis
// on le garde dans le téléphone (il marche ensuite sans Internet).
export async function getCatalogue(): Promise<Catalogue> {
  try {
    const cache = await AsyncStorage.getItem(CLE_CACHE);
    if (cache) return JSON.parse(cache) as Catalogue;
  } catch {
    // cache illisible : on retélécharge
  }

  const catalogue = await construireCatalogue();
  try {
    await AsyncStorage.setItem(CLE_CACHE, JSON.stringify(catalogue));
  } catch {
    // pas grave si on ne peut pas sauvegarder, on l'a quand même en mémoire
  }
  return catalogue;
}
