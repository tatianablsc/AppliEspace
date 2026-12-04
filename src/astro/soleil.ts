// Position approximée du Soleil (formule « basse précision » de
// l'Astronomical Almanac, précise à environ 0,01°, largement suffisant
// pour savoir s'il fait nuit et si l'ISS est éclairée).

const DEG = Math.PI / 180;
const KM_PAR_UA = 149597870.7;
const RAYON_TERRE_KM = 6378.137;

export type Vecteur = { x: number; y: number; z: number };

function jourJulien(date: Date): number {
  return date.getTime() / 86400000 + 2440587.5;
}

// Position du Soleil dans le repère ECI (centré sur la Terre, axes fixes
// par rapport aux étoiles), en kilomètres.
export function positionSoleil(date: Date): Vecteur {
  const t = (jourJulien(date) - 2451545.0) / 36525;

  const longitudeMoyenne = (280.46 + 36000.77 * t) % 360;
  const anomalieMoyenne = (357.5277233 + 35999.05034 * t) * DEG;
  const longitudeEcliptique =
    (longitudeMoyenne +
      1.914666471 * Math.sin(anomalieMoyenne) +
      0.019994643 * Math.sin(2 * anomalieMoyenne)) *
    DEG;
  const obliquite = (23.439291 - 0.0130042 * t) * DEG;
  const distanceUa =
    1.000140612 -
    0.016708617 * Math.cos(anomalieMoyenne) -
    0.000139589 * Math.cos(2 * anomalieMoyenne);

  const distanceKm = distanceUa * KM_PAR_UA;
  return {
    x: distanceKm * Math.cos(longitudeEcliptique),
    y: distanceKm * Math.cos(obliquite) * Math.sin(longitudeEcliptique),
    z: distanceKm * Math.sin(obliquite) * Math.sin(longitudeEcliptique),
  };
}

// Vrai si le satellite (position ECI en km) est éclairé par le Soleil.
// Modèle simple : l'ombre de la Terre est un cylindre derrière elle.
export function estEclaire(satellite: Vecteur, soleil: Vecteur): boolean {
  const normeSoleil = Math.hypot(soleil.x, soleil.y, soleil.z);
  const ux = soleil.x / normeSoleil;
  const uy = soleil.y / normeSoleil;
  const uz = soleil.z / normeSoleil;

  // Projection du satellite sur l'axe Terre-Soleil.
  const projection = satellite.x * ux + satellite.y * uy + satellite.z * uz;
  if (projection > 0) return true; // côté jour

  // Côté nuit : éclairé seulement s'il est hors du cylindre d'ombre.
  const distanceCarree =
    satellite.x ** 2 + satellite.y ** 2 + satellite.z ** 2 - projection ** 2;
  return Math.sqrt(distanceCarree) > RAYON_TERRE_KM;
}
