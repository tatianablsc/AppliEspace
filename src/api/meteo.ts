// Open-Meteo : API météo gratuite et sans clé.
// On récupère la couverture nuageuse (en %) heure par heure.
const URL_METEO = "https://api.open-meteo.com/v1/forecast";

export type Nuages = {
  heure: Date;
  couverture: number; // 0 = ciel dégagé, 100 = complètement couvert
};

type ReponseMeteo = {
  hourly: {
    time: string[];
    cloud_cover: (number | null)[];
  };
};

export async function getNuages(latitude: number, longitude: number): Promise<Nuages[]> {
  const adresse =
    `${URL_METEO}?latitude=${latitude.toFixed(3)}&longitude=${longitude.toFixed(3)}` +
    `&hourly=cloud_cover&forecast_days=2&timezone=GMT`;

  let reponse: Response;
  try {
    reponse = await fetch(adresse);
  } catch {
    throw new Error("Impossible de récupérer la météo. Vérifie ta connexion Internet.");
  }
  if (!reponse.ok) {
    throw new Error(`Le service météo a renvoyé une erreur (code ${reponse.status}).`);
  }

  const donnees: ReponseMeteo = await reponse.json();

  // Les heures arrivent en temps universel sans le « Z » final : on l'ajoute
  // pour que JavaScript ne les prenne pas pour l'heure française.
  return donnees.hourly.time
    .map((texte, i) => ({
      heure: new Date(`${texte}Z`),
      couverture: donnees.hourly.cloud_cover[i] ?? 100,
    }));
}
