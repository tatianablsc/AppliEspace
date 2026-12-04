// Position approximative des planètes, à partir des éléments orbitaux
// moyens publiés par le JPL (NASA) pour la période 1800-2050.
// Précision : quelques minutes d'arc, largement suffisant pour l'œil nu.

const DEG = Math.PI / 180;

type Elements = {
  a: [number, number]; // demi-grand axe (UA) et sa variation par siècle
  e: [number, number]; // excentricité
  i: [number, number]; // inclinaison (°)
  L: [number, number]; // longitude moyenne (°)
  w: [number, number]; // longitude du périhélie (°)
  O: [number, number]; // longitude du nœud ascendant (°)
};

const TERRE: Elements = {
  a: [1.00000261, 0.00000562],
  e: [0.01671123, -0.00004392],
  i: [-0.00001531, -0.01294668],
  L: [100.46457166, 35999.37244981],
  w: [102.93768193, 0.32327364],
  O: [0, 0],
};

export type Planete = {
  id: string;
  nom: string;
  couleur: string;
  elements: Elements;
};

export const PLANETES: Planete[] = [
  {
    id: "mercure",
    nom: "Mercure",
    couleur: "#B5B5B5",
    elements: {
      a: [0.38709927, 0.00000037],
      e: [0.20563593, 0.00001906],
      i: [7.00497902, -0.00594749],
      L: [252.2503235, 149472.67411175],
      w: [77.45779628, 0.16047689],
      O: [48.33076593, -0.12534081],
    },
  },
  {
    id: "venus",
    nom: "Vénus",
    couleur: "#F5E6B3",
    elements: {
      a: [0.72333566, 0.0000039],
      e: [0.00677672, -0.00004107],
      i: [3.39467605, -0.0007889],
      L: [181.9790995, 58517.81538729],
      w: [131.60246718, 0.00268329],
      O: [76.67984255, -0.27769418],
    },
  },
  {
    id: "mars",
    nom: "Mars",
    couleur: "#E2725B",
    elements: {
      a: [1.52371034, 0.00001847],
      e: [0.0933941, 0.00007882],
      i: [1.84969142, -0.00813131],
      L: [-4.55343205, 19140.30268499],
      w: [-23.94362959, 0.44441088],
      O: [49.55953891, -0.29257343],
    },
  },
  {
    id: "jupiter",
    nom: "Jupiter",
    couleur: "#E8C9A0",
    elements: {
      a: [5.202887, -0.00011607],
      e: [0.04838624, -0.00013253],
      i: [1.30439695, -0.00183714],
      L: [34.39644051, 3034.74612775],
      w: [14.72847983, 0.21252668],
      O: [100.47390909, 0.20469106],
    },
  },
  {
    id: "saturne",
    nom: "Saturne",
    couleur: "#E3D2A1",
    elements: {
      a: [9.53667594, -0.0012506],
      e: [0.05386179, -0.00050991],
      i: [2.48599187, 0.00193609],
      L: [49.95424423, 1222.49362201],
      w: [92.59887831, -0.41897216],
      O: [113.66242448, -0.28867794],
    },
  },
];

type Vecteur = { x: number; y: number; z: number };

// Position de la planète autour du Soleil (repère de l'écliptique, en UA).
function positionHeliocentrique(el: Elements, siecles: number): Vecteur {
  const val = (p: [number, number]) => p[0] + p[1] * siecles;
  const a = val(el.a);
  const e = val(el.e);
  const i = val(el.i) * DEG;
  const L = val(el.L);
  const w = val(el.w);
  const O = val(el.O);

  const argPerihelie = (w - O) * DEG;
  const noeud = O * DEG;
  let anomalieMoyenne = ((L - w) % 360) * DEG;

  // Équation de Kepler : on cherche l'anomalie excentrique E telle que
  // M = E - e·sin(E), par approximations successives.
  let E = anomalieMoyenne + e * Math.sin(anomalieMoyenne);
  for (let k = 0; k < 6; k++) {
    E = E - (E - e * Math.sin(E) - anomalieMoyenne) / (1 - e * Math.cos(E));
  }

  const xOrbite = a * (Math.cos(E) - e);
  const yOrbite = a * Math.sqrt(1 - e * e) * Math.sin(E);

  const cw = Math.cos(argPerihelie);
  const sw = Math.sin(argPerihelie);
  const cO = Math.cos(noeud);
  const sO = Math.sin(noeud);
  const ci = Math.cos(i);
  const si = Math.sin(i);

  return {
    x: (cw * cO - sw * sO * ci) * xOrbite + (-sw * cO - cw * sO * ci) * yOrbite,
    y: (cw * sO + sw * cO * ci) * xOrbite + (-sw * sO + cw * cO * ci) * yOrbite,
    z: sw * si * xOrbite + cw * si * yOrbite,
  };
}

export type PositionPlanete = {
  ascensionDroite: number; // degrés
  declinaison: number; // degrés
  distance: number; // UA, depuis la Terre
};

// Position de la planète vue depuis la Terre, en coordonnées équatoriales.
export function positionPlanete(planete: Planete, date: Date): PositionPlanete {
  const siecles = (date.getTime() / 86400000 + 2440587.5 - 2451545.0) / 36525;
  const p = positionHeliocentrique(planete.elements, siecles);
  const t = positionHeliocentrique(TERRE, siecles);

  const x = p.x - t.x;
  const y = p.y - t.y;
  const z = p.z - t.z;

  // Passage de l'écliptique à l'équateur céleste (inclinaison de l'axe
  // de la Terre : 23,44°).
  const obliquite = 23.43928 * DEG;
  const xEq = x;
  const yEq = y * Math.cos(obliquite) - z * Math.sin(obliquite);
  const zEq = y * Math.sin(obliquite) + z * Math.cos(obliquite);

  const distance = Math.sqrt(xEq * xEq + yEq * yEq + zEq * zEq);
  const ascensionDroite = ((Math.atan2(yEq, xEq) / DEG) % 360 + 360) % 360;
  const declinaison = Math.asin(zEq / distance) / DEG;

  return { ascensionDroite, declinaison, distance };
}
