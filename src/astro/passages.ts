import {
  degreesLat,
  degreesLong,
  degreesToRadians,
  ecfToLookAngles,
  eciToEcf,
  eciToGeodetic,
  gstime,
  propagate,
  SatRec,
  twoline2satrec,
} from "satellite.js";
import { estEclaire, positionSoleil, Vecteur } from "./soleil";

const RAD = 180 / Math.PI;

// En dessous de 10° de hauteur, l'ISS est cachée par les immeubles,
// les arbres et la brume de l'horizon : on ne compte pas le passage.
const HAUTEUR_MINIMUM = 10;
// Il faut que le Soleil soit à plus de 6° sous l'horizon pour que le
// ciel soit assez sombre pour voir l'ISS (fin du crépuscule civil).
const SOLEIL_MAXIMUM = -6;
const PAS_SECONDES = 20;

export type Observateur = {
  latitude: number; // en degrés
  longitude: number; // en degrés
};

export type Passage = {
  debut: Date;
  fin: Date;
  moment: Date; // quand l'ISS est au plus haut
  hauteurMax: number; // en degrés au-dessus de l'horizon
  azimutDebut: number; // direction où elle apparaît, en degrés
  azimutFin: number; // direction où elle disparaît, en degrés
  visible: boolean; // visible à l'œil nu (nuit + ISS éclairée)
};

export type PositionIss = {
  latitude: number;
  longitude: number;
  altitude: number; // km
  vitesse: number; // km/h
};

export function creerSatellite(ligne1: string, ligne2: string): SatRec {
  return twoline2satrec(ligne1, ligne2);
}

function positionEci(satellite: SatRec, date: Date) {
  const resultat = propagate(satellite, date);
  if (!resultat || typeof resultat.position !== "object") return null;
  return {
    position: resultat.position as Vecteur,
    vitesse: resultat.velocity as Vecteur,
  };
}

export function getPositionIss(satellite: SatRec, date = new Date()): PositionIss | null {
  const eci = positionEci(satellite, date);
  if (!eci) return null;

  const geo = eciToGeodetic(eci.position, gstime(date));
  const vitesseKmS = Math.hypot(eci.vitesse.x, eci.vitesse.y, eci.vitesse.z);

  return {
    latitude: degreesLat(geo.latitude),
    longitude: degreesLong(geo.longitude),
    altitude: geo.height,
    vitesse: vitesseKmS * 3600,
  };
}

type Mesure = {
  hauteur: number;
  azimut: number;
  visible: boolean;
};

function mesurer(
  satellite: SatRec,
  date: Date,
  observateur: { latitude: number; longitude: number; height: number }
): Mesure | null {
  const eci = positionEci(satellite, date);
  if (!eci) return null;

  const gmst = gstime(date);
  const angles = ecfToLookAngles(observateur, eciToEcf(eci.position, gmst));

  const soleil = positionSoleil(date);
  const anglesSoleil = ecfToLookAngles(observateur, eciToEcf(soleil, gmst));

  return {
    hauteur: angles.elevation * RAD,
    azimut: angles.azimuth * RAD,
    visible:
      anglesSoleil.elevation * RAD < SOLEIL_MAXIMUM &&
      estEclaire(eci.position, soleil),
  };
}

// Calcule les passages de l'ISS au-dessus de l'observateur pendant les
// prochains jours. On avance de 20 s en 20 s et on regarde à quelle
// hauteur se trouve l'ISS dans le ciel à chaque instant.
export function calculerPassages(
  satellite: SatRec,
  observateur: Observateur,
  jours = 3
): Passage[] {
  const lieu = {
    latitude: degreesToRadians(observateur.latitude),
    longitude: degreesToRadians(observateur.longitude),
    height: 0,
  };

  const passages: Passage[] = [];
  let enCours: Passage | null = null;

  const depart = Date.now();
  const arrivee = depart + jours * 24 * 60 * 60 * 1000;

  for (let t = depart; t <= arrivee; t += PAS_SECONDES * 1000) {
    const date = new Date(t);
    const mesure = mesurer(satellite, date, lieu);
    if (!mesure) continue;

    if (mesure.hauteur >= HAUTEUR_MINIMUM) {
      if (!enCours) {
        enCours = {
          debut: date,
          fin: date,
          moment: date,
          hauteurMax: mesure.hauteur,
          azimutDebut: mesure.azimut,
          azimutFin: mesure.azimut,
          visible: mesure.visible,
        };
      } else {
        enCours.fin = date;
        enCours.azimutFin = mesure.azimut;
        if (mesure.visible) enCours.visible = true;
        if (mesure.hauteur > enCours.hauteurMax) {
          enCours.hauteurMax = mesure.hauteur;
          enCours.moment = date;
        }
      }
    } else if (enCours) {
      passages.push(enCours);
      enCours = null;
    }
  }

  if (enCours) passages.push(enCours);
  return passages;
}

const DIRECTIONS = [
  "nord",
  "nord-est",
  "est",
  "sud-est",
  "sud",
  "sud-ouest",
  "ouest",
  "nord-ouest",
];

// Transforme un azimut (0° = nord, 90° = est…) en direction lisible.
export function direction(azimut: number): string {
  const index = Math.round((((azimut % 360) + 360) % 360) / 45) % 8;
  return DIRECTIONS[index];
}
