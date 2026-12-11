import { Catalogue } from "../api/catalogue";
import { tempsSideralLocal, versHorizontales } from "./coordonnees";
import { PLANETES, positionPlanete } from "./planetes";

const DEG = Math.PI / 180;

// Direction d'un objet dans le ciel, en vecteur de longueur 1 :
// e vers l'est, n vers le nord, h vers le haut (le zénith).
export type Direction = { e: number; n: number; h: number };

export type ObjetCiel = {
  id: string;
  nom: string | null;
  type: "etoile" | "planete";
  magnitude: number;
  couleur: string;
  direction: Direction;
  hauteur: number; // degrés
};

export type LigneCiel = {
  constellation: string;
  de: Direction;
  a: Direction;
};

export type NomConstellation = {
  id: string;
  nom: string;
  direction: Direction;
  hauteur: number;
  ascensionDroite: number; // position fixe sur la sphère céleste, en degrés
  declinaison: number;
};

export type Ciel = {
  objets: ObjetCiel[];
  lignes: LigneCiel[];
  constellations: NomConstellation[];
  latitude: number; // latitude de l'observateur, utile pour les fiches
};

function versDirection(hauteur: number, azimut: number): Direction {
  const h = hauteur * DEG;
  const a = azimut * DEG;
  return {
    e: Math.cos(h) * Math.sin(a),
    n: Math.cos(h) * Math.cos(a),
    h: Math.sin(h),
  };
}

// Couleur d'une étoile selon son indice B-V (sa température) :
// les étoiles chaudes sont bleutées, les froides orangées.
function couleurEtoile(bv: number): string {
  if (bv < 0) return "#AFC8FF";
  if (bv < 0.3) return "#E4ECFF";
  if (bv < 0.6) return "#FFF8EC";
  if (bv < 1.0) return "#FFE6B8";
  if (bv < 1.4) return "#FFCB8A";
  return "#FFAE70";
}

// Calcule où se trouve chaque étoile, planète et ligne de constellation
// dans le ciel de l'observateur à un instant donné.
export function calculerCiel(
  catalogue: Catalogue,
  latitude: number,
  longitude: number,
  date = new Date()
): Ciel {
  const tsl = tempsSideralLocal(date, longitude);
  const placer = (ad: number, dec: number) => {
    const pos = versHorizontales(ad, dec, latitude, tsl);
    return { ...pos, direction: versDirection(pos.hauteur, pos.azimut) };
  };

  const objets: ObjetCiel[] = catalogue.etoiles.map((etoile) => {
    const pos = placer(etoile.ascensionDroite, etoile.declinaison);
    return {
      id: `etoile-${etoile.id}`,
      nom: etoile.nom,
      type: "etoile",
      magnitude: etoile.magnitude,
      couleur: couleurEtoile(etoile.couleur),
      direction: pos.direction,
      hauteur: pos.hauteur,
    };
  });

  for (const planete of PLANETES) {
    const p = positionPlanete(planete, date);
    const pos = placer(p.ascensionDroite, p.declinaison);
    objets.push({
      id: planete.id,
      nom: planete.nom,
      type: "planete",
      magnitude: -2,
      couleur: planete.couleur,
      direction: pos.direction,
      hauteur: pos.hauteur,
    });
  }

  const lignes: LigneCiel[] = [];
  for (const constellation of catalogue.constellations) {
    for (const segment of constellation.lignes) {
      for (let i = 0; i < segment.length - 1; i++) {
        lignes.push({
          constellation: constellation.id,
          de: placer(segment[i][0], segment[i][1]).direction,
          a: placer(segment[i + 1][0], segment[i + 1][1]).direction,
        });
      }
    }
  }

  const constellations: NomConstellation[] = catalogue.constellations.map((c) => {
    const pos = placer(c.ascensionDroite, c.declinaison);
    return {
      id: c.id,
      nom: c.nom,
      direction: pos.direction,
      hauteur: pos.hauteur,
      ascensionDroite: c.ascensionDroite,
      declinaison: c.declinaison,
    };
  });

  return { objets, lignes, constellations, latitude };
}
