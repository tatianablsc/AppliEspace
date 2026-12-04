import { Catalogue } from "../api/catalogue";
import { calculerCiel, Direction } from "./ciel";
import { direction } from "./passages";

export type ObjetAReperer = {
  nom: string;
  hauteur: number; // degrés
  cote: string; // "nord", "sud-est"...
};

export type CeSoir = {
  heure: Date;
  planetes: ObjetAReperer[];
  constellations: ObjetAReperer[];
  etoiles: ObjetAReperer[];
};

function azimut(d: Direction): number {
  return ((Math.atan2(d.e, d.n) * 180) / Math.PI + 360) % 360;
}

// Liste ce qu'on peut voir à une heure donnée : les planètes au-dessus de
// l'horizon, les constellations les plus hautes et les étoiles brillantes.
export function calculerCeSoir(
  catalogue: Catalogue,
  latitude: number,
  longitude: number,
  heure: Date
): CeSoir {
  const ciel = calculerCiel(catalogue, latitude, longitude, heure);

  const planetes = ciel.objets
    .filter((o) => o.type === "planete" && o.hauteur > 5)
    .sort((a, b) => b.hauteur - a.hauteur)
    .map((o) => ({
      nom: o.nom ?? "",
      hauteur: Math.round(o.hauteur),
      cote: direction(azimut(o.direction)),
    }));

  const constellations = ciel.constellations
    .filter((c) => c.hauteur > 25)
    .sort((a, b) => b.hauteur - a.hauteur)
    .slice(0, 6)
    .map((c) => ({
      nom: c.nom,
      hauteur: Math.round(c.hauteur),
      cote: direction(azimut(c.direction)),
    }));

  const etoiles = ciel.objets
    .filter((o) => o.type === "etoile" && o.nom && o.magnitude < 1.2 && o.hauteur > 10)
    .sort((a, b) => a.magnitude - b.magnitude)
    .slice(0, 5)
    .map((o) => ({
      nom: o.nom ?? "",
      hauteur: Math.round(o.hauteur),
      cote: direction(azimut(o.direction)),
    }));

  return { heure, planetes, constellations, etoiles };
}
