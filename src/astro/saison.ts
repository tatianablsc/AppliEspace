// Calcule à quelle période de l'année une constellation s'observe le mieux,
// selon l'endroit où se trouve l'observateur.

const MOIS = [
  "janvier",
  "février",
  "mars",
  "avril",
  "mai",
  "juin",
  "juillet",
  "août",
  "septembre",
  "octobre",
  "novembre",
  "décembre",
];

// Ascension droite et déclinaison en degrés, latitude de l'observateur en degrés.
export function periodeObservation(
  ascensionDroite: number,
  declinaison: number,
  latitude: number
): string {
  // 1. Hauteur maximale : quand la constellation passe au plus haut, elle est
  //    à 90° moins l'écart entre sa déclinaison et notre latitude.
  const hauteurMax = 90 - Math.abs(latitude - declinaison);
  if (hauteurMax < 0) {
    return "Jamais visible depuis chez toi : elle reste toujours sous l'horizon.";
  }

  // 2. Constellation « circumpolaire » : si elle est assez proche du pôle
  //    visible, elle tourne autour sans jamais passer sous l'horizon.
  const neSeCouchePas =
    latitude >= 0 ? declinaison > 90 - latitude : declinaison < -90 - latitude;
  if (neSeCouchePas) {
    return "Visible toute l'année : depuis chez toi, elle ne passe jamais sous l'horizon.";
  }

  // 3. Mois où elle est au plus haut vers 22 h.
  //    Une étoile passe au plus haut quand le « temps sidéral » vaut son
  //    ascension droite. Vers 22 h, le temps sidéral vaut à peu près
  //    l'ascension droite du Soleil + 10 h (soit + 150°). On cherche donc le
  //    moment de l'année où le Soleil est à l'ascension droite - 150°.
  const adSoleil = (((ascensionDroite - 150) % 360) + 360) % 360;
  //    Le Soleil avance d'environ 1° par jour et vaut 0° vers le 21 mars,
  //    c'est-à-dire le 80e jour de l'année.
  const jour = (80 + (adSoleil * 365.25) / 360) % 365.25;
  const mois = Math.floor(jour / 30.44) % 12;
  const avant = MOIS[(mois + 11) % 12];
  const apres = MOIS[(mois + 1) % 12];

  const cote = declinaison > latitude ? "le nord" : "le sud";
  let texte = `Le mieux : de ${avant} à ${apres}, en soirée vers 22 h, quand elle passe au plus haut vers ${cote}.`;

  if (hauteurMax < 15) {
    texte += ` Elle reste toujours très basse : ${Math.round(hauteurMax)}° au-dessus de l'horizon au maximum.`;
  }
  return texte;
}
