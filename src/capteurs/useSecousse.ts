import { DeviceMotion } from "expo-sensors";
import { useEffect, useRef } from "react";

// Le téléphone est « secoué » quand la force mesurée dépasse 1,8 fois la
// gravité normale. Immobile, l'accéléromètre mesure seulement la gravité
// (1 fois) ; marcher ou tourner le téléphone reste en dessous de 1,5.
const RAPPORT_SEUIL = 1.8;
// Temps minimum entre deux secousses : une secousse dure environ une
// seconde et ferait sinon plusieurs déclenchements d'un coup.
const PAUSE_MS = 4000;

// Appelle « quandSecoue » quand on secoue le téléphone.
// actif = false : on n'écoute pas (par exemple quand l'écran est caché).
//
// On compare la force mesurée à la gravité mesurée par le même capteur, et
// pas à un nombre fixe : selon le téléphone, le capteur donne ses valeurs
// en m/s² (gravité = 9,8) ou en « g » (gravité = 1). Le rapport des deux
// est le même dans les deux cas.
export function useSecousse(quandSecoue: () => void, actif: boolean) {
  // On garde la dernière version de la fonction dans une ref, pour ne pas
  // relancer l'écoute du capteur à chaque affichage.
  const fonction = useRef(quandSecoue);
  fonction.current = quandSecoue;
  const derniere = useRef(0);
  // La gravité « au calme », moyenne lissée des mesures.
  const gravite = useRef<number | null>(null);

  useEffect(() => {
    if (!actif) return;
    const abonnement = DeviceMotion.addListener((mesure) => {
      const a = mesure.accelerationIncludingGravity;
      if (!a) return;
      const force = Math.hypot(a.x, a.y, a.z);
      if (force === 0) return;

      if (gravite.current === null) {
        gravite.current = force;
        return;
      }
      const maintenant = Date.now();
      if (force > RAPPORT_SEUIL * gravite.current && maintenant - derniere.current > PAUSE_MS) {
        derniere.current = maintenant;
        fonction.current();
        return;
      }
      // On n'apprend la gravité que sur les mesures calmes (moins de 1,3 fois
      // la gravité), pour que les secousses ne faussent pas la référence.
      if (force < 1.3 * gravite.current) {
        gravite.current = gravite.current * 0.95 + force * 0.05;
      }
    });
    return () => abonnement.remove();
  }, [actif]);
}
