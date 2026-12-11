import {
  degreesToRadians,
  ecfToLookAngles,
  eciToEcf,
  eciToGeodetic,
  gstime,
  propagate,
  SatRec,
} from "satellite.js";
import { Direction } from "./ciel";
import { estEclaire, positionSoleil, Vecteur } from "./soleil";

const RAD = 180 / Math.PI;
// Même règle que pour les passages : il faut que le Soleil soit à plus
// de 6° sous l'horizon pour que le ciel soit assez sombre.
const SOLEIL_MAXIMUM = -6;

export type IssDansLeCiel = {
  direction: Direction; // où regarder (même format que les étoiles)
  hauteur: number; // degrés au-dessus de l'horizon (négatif = sous l'horizon)
  azimut: number; // degrés, 0 = nord, 90 = est
  distance: number; // km entre toi et l'ISS
  altitude: number; // km au-dessus du sol
  vitesse: number; // km/h
  visible: boolean; // visible à l'œil nu : nuit noire + ISS éclairée + au-dessus de l'horizon
};

export type PointTrajet = {
  direction: Direction;
  hauteur: number;
  futur: boolean; // false = là où elle est déjà passée
};

// Transforme une hauteur et un azimut en vecteur (est, nord, haut),
// exactement comme pour les étoiles dans ciel.ts.
function versDirection(hauteur: number, azimut: number): Direction {
  const h = hauteur / RAD;
  const a = azimut / RAD;
  return {
    e: Math.cos(h) * Math.sin(a),
    n: Math.cos(h) * Math.cos(a),
    h: Math.sin(h),
  };
}

function lieuEnRadians(latitude: number, longitude: number) {
  return {
    latitude: degreesToRadians(latitude),
    longitude: degreesToRadians(longitude),
    height: 0,
  };
}

// Calcule où se trouve l'ISS dans TON ciel à un instant précis.
// Contrairement aux étoiles, l'ISS est tout près (400 km) : sa position
// dépend beaucoup de l'endroit où tu es, d'où ecfToLookAngles qui part
// de ta position GPS.
export function issDansLeCiel(
  satellite: SatRec,
  latitude: number,
  longitude: number,
  date = new Date()
): IssDansLeCiel | null {
  const resultat = propagate(satellite, date);
  if (!resultat || typeof resultat.position !== "object") return null;
  const position = resultat.position as Vecteur;
  const vitesse = resultat.velocity as Vecteur;

  const gmst = gstime(date);
  const lieu = lieuEnRadians(latitude, longitude);
  const angles = ecfToLookAngles(lieu, eciToEcf(position, gmst));
  const hauteur = angles.elevation * RAD;
  const azimut = angles.azimuth * RAD;

  const soleil = positionSoleil(date);
  const hauteurSoleil = ecfToLookAngles(lieu, eciToEcf(soleil, gmst)).elevation * RAD;

  return {
    direction: versDirection(hauteur, azimut),
    hauteur,
    azimut,
    distance: angles.rangeSat,
    altitude: eciToGeodetic(position, gmst).height,
    vitesse: Math.hypot(vitesse.x, vitesse.y, vitesse.z) * 3600,
    visible: hauteur > 0 && hauteurSoleil < SOLEIL_MAXIMUM && estEclaire(position, soleil),
  };
}

// Le chemin de l'ISS dans le ciel : de 3 minutes avant à 8 minutes
// après maintenant, un point toutes les 20 secondes. Ça permet de
// dessiner sa trajectoire et de savoir d'où elle arrive.
export function trajetIss(
  satellite: SatRec,
  latitude: number,
  longitude: number,
  date = new Date()
): PointTrajet[] {
  const points: PointTrajet[] = [];
  for (let s = -180; s <= 480; s += 20) {
    const p = issDansLeCiel(satellite, latitude, longitude, new Date(date.getTime() + s * 1000));
    if (p) points.push({ direction: p.direction, hauteur: p.hauteur, futur: s >= 0 });
  }
  return points;
}
