// Phase de la Lune calculée à partir d'une nouvelle lune connue
// (6 janvier 2000 à 18h14 UTC) et de la durée d'un cycle lunaire.
const CYCLE_LUNAIRE_JOURS = 29.530588853;
const NOUVELLE_LUNE_REFERENCE = Date.UTC(2000, 0, 6, 18, 14);

export type PhaseLune = {
  age: number; // jours depuis la dernière nouvelle lune
  eclairement: number; // 0 = nouvelle lune, 1 = pleine lune
  nom: string;
};

export function getPhaseLune(date = new Date()): PhaseLune {
  const jours = (date.getTime() - NOUVELLE_LUNE_REFERENCE) / 86400000;
  const age = ((jours % CYCLE_LUNAIRE_JOURS) + CYCLE_LUNAIRE_JOURS) % CYCLE_LUNAIRE_JOURS;
  const angle = (age / CYCLE_LUNAIRE_JOURS) * 2 * Math.PI;
  const eclairement = (1 - Math.cos(angle)) / 2;

  let nom: string;
  if (age < 1.85) nom = "Nouvelle lune";
  else if (age < 5.54) nom = "Premier croissant";
  else if (age < 9.23) nom = "Premier quartier";
  else if (age < 12.92) nom = "Lune gibbeuse croissante";
  else if (age < 16.61) nom = "Pleine lune";
  else if (age < 20.3) nom = "Lune gibbeuse décroissante";
  else if (age < 23.99) nom = "Dernier quartier";
  else if (age < 27.68) nom = "Dernier croissant";
  else nom = "Nouvelle lune";

  return { age, eclairement, nom };
}
