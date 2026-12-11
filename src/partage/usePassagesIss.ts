import { useEffect, useState } from "react";
import { getTleIss } from "../api/iss";
import { getMaPosition } from "../api/localisation";
import { calculerPassages, creerSatellite, Passage } from "../astro/passages";

// Calcule les passages de l'ISS au-dessus de l'utilisateur pour les
// 2 prochains jours, seulement quand on en a besoin (actif = true), et
// fournit l'heure actuelle, mise à jour chaque seconde, pour savoir si un
// passage est en cours.
export function usePassagesIss(actif: boolean) {
  const [passages, setPassages] = useState<Passage[] | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [maintenant, setMaintenant] = useState(Date.now());

  useEffect(() => {
    if (!actif || passages) return;
    Promise.all([getTleIss(), getMaPosition()])
      .then(([tle, lieu]) => {
        const satellite = creerSatellite(tle.ligne1, tle.ligne2);
        setPassages(calculerPassages(satellite, lieu, 2));
      })
      .catch((e) => setErreur(e instanceof Error ? e.message : "Calcul des passages impossible."));
  }, [actif]);

  // L'horloge ne tourne que si on en a besoin, pour économiser la batterie.
  useEffect(() => {
    if (!actif) return;
    const minuteur = setInterval(() => setMaintenant(Date.now()), 1000);
    return () => clearInterval(minuteur);
  }, [actif]);

  // Le passage en cours (l'ISS est au-dessus de l'horizon en ce moment),
  // et sinon le prochain passage.
  const enCours =
    passages?.find((p) => p.debut.getTime() <= maintenant && maintenant <= p.fin.getTime()) ?? null;
  const prochain = passages?.find((p) => p.debut.getTime() > maintenant) ?? null;

  return { enCours, prochain, maintenant, erreur, pret: passages !== null };
}
