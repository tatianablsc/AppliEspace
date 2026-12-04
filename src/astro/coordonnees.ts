import { gstime } from "satellite.js";

const DEG = Math.PI / 180;

export type Horizontales = {
  hauteur: number; // degrés au-dessus de l'horizon (négatif = sous l'horizon)
  azimut: number; // degrés, 0 = nord, 90 = est, 180 = sud, 270 = ouest
};

// Temps sidéral local : l'angle dont le ciel a tourné au-dessus de
// l'observateur. C'est lui qui dit quelles étoiles sont au sud à un instant.
export function tempsSideralLocal(date: Date, longitude: number): number {
  return gstime(date) + longitude * DEG; // en radians
}

// Transforme une position fixe sur la sphère céleste (ascension droite,
// déclinaison) en position dans le ciel de l'observateur (hauteur, azimut).
export function versHorizontales(
  ascensionDroite: number,
  declinaison: number,
  latitude: number,
  tsl: number
): Horizontales {
  const angleHoraire = tsl - ascensionDroite * DEG;
  const dec = declinaison * DEG;
  const lat = latitude * DEG;

  const sinHauteur =
    Math.sin(dec) * Math.sin(lat) + Math.cos(dec) * Math.cos(lat) * Math.cos(angleHoraire);
  const hauteur = Math.asin(Math.max(-1, Math.min(1, sinHauteur)));

  const azimut = Math.atan2(
    -Math.sin(angleHoraire) * Math.cos(dec),
    Math.sin(dec) * Math.cos(lat) - Math.cos(dec) * Math.sin(lat) * Math.cos(angleHoraire)
  );

  return {
    hauteur: hauteur / DEG,
    azimut: ((azimut / DEG) % 360 + 360) % 360,
  };
}
