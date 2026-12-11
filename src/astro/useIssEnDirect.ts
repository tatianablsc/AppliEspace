import { useEffect, useMemo, useState } from "react";
import { SatRec } from "satellite.js";
import { getTleIss } from "../api/iss";
import { Lieu } from "../api/localisation";
import { creerSatellite } from "./passages";
import { IssDansLeCiel, issDansLeCiel, PointTrajet, trajetIss } from "./issCiel";

// Donne la position de l'ISS dans le ciel de l'utilisatrice, mise à jour
// chaque seconde (l'ISS bouge vite : jusqu'à 1° par seconde quand elle
// passe au-dessus de toi). Le calcul ne tourne que si « actif » est vrai,
// pour ne pas vider la batterie quand on n'est pas sur le Viseur.
export function useIssEnDirect(lieu: Lieu | null, actif: boolean) {
  const [satellite, setSatellite] = useState<SatRec | null>(null);
  const [iss, setIss] = useState<IssDansLeCiel | null>(null);
  const [trajet, setTrajet] = useState<PointTrajet[]>([]);

  // 1. On récupère l'orbite (les TLE, gardées 12 h en cache).
  useEffect(() => {
    getTleIss()
      .then((tle) => setSatellite(creerSatellite(tle.ligne1, tle.ligne2)))
      .catch(() => {
        // Sans Internet ni cache, on affiche simplement le ciel sans l'ISS.
      });
  }, []);

  // 2. Chaque seconde, on recalcule où elle est.
  useEffect(() => {
    if (!satellite || !lieu || !actif) return;
    const calculer = () => setIss(issDansLeCiel(satellite, lieu.latitude, lieu.longitude));
    calculer();
    const minuteur = setInterval(calculer, 1000);
    return () => clearInterval(minuteur);
  }, [satellite, lieu, actif]);

  // 3. Toutes les 10 secondes, on recalcule son chemin (plus long à calculer).
  useEffect(() => {
    if (!satellite || !lieu || !actif) return;
    const calculer = () => setTrajet(trajetIss(satellite, lieu.latitude, lieu.longitude));
    calculer();
    const minuteur = setInterval(calculer, 10 * 1000);
    return () => clearInterval(minuteur);
  }, [satellite, lieu, actif]);

  return useMemo(() => ({ iss, trajet }), [iss, trajet]);
}
