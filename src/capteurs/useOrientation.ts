import { DeviceMotion, Magnetometer } from "expo-sensors";
import { useEffect, useRef, useState } from "react";

export type Vecteur3 = { x: number; y: number; z: number };

// Les 3 directions du monde réel (est, nord, haut), exprimées dans les axes
// du téléphone. Axes du téléphone tenu en portrait : x vers la droite de
// l'écran, y vers le haut de l'écran, z sort de l'écran vers toi.
export type Repere = {
  est: Vecteur3;
  nord: Vecteur3;
  haut: Vecteur3;
};

const INTERVALLE_MS = 50;
// Lissage : on garde 85 % de l'ancienne valeur à chaque mesure, sinon
// les étoiles tremblent à cause du bruit des capteurs.
const LISSAGE = 0.85;

function lisser(ancien: Vecteur3 | null, nouveau: Vecteur3): Vecteur3 {
  if (!ancien) return nouveau;
  return {
    x: ancien.x * LISSAGE + nouveau.x * (1 - LISSAGE),
    y: ancien.y * LISSAGE + nouveau.y * (1 - LISSAGE),
    z: ancien.z * LISSAGE + nouveau.z * (1 - LISSAGE),
  };
}

function produitVectoriel(a: Vecteur3, b: Vecteur3): Vecteur3 {
  return {
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x,
  };
}

function normaliser(v: Vecteur3): Vecteur3 {
  const n = Math.hypot(v.x, v.y, v.z) || 1;
  return { x: v.x / n, y: v.y / n, z: v.z / n };
}

// Combine 2 capteurs pour savoir comment le téléphone est tenu :
// - l'accéléromètre donne la direction du sol (la gravité) ;
// - le magnétomètre (la boussole) donne la direction du nord magnétique.
// Sur iPhone comme sur Android, expo-sensors renvoie une gravité qui
// pointe vers le sol (z = -9,8 quand le téléphone est posé écran en l'air).
export function useOrientation(): Repere | null {
  const [repere, setRepere] = useState<Repere | null>(null);
  const gravite = useRef<Vecteur3 | null>(null);
  const champ = useRef<Vecteur3 | null>(null);

  useEffect(() => {
    DeviceMotion.setUpdateInterval(INTERVALLE_MS);
    Magnetometer.setUpdateInterval(INTERVALLE_MS);

    const abonnementMouvement = DeviceMotion.addListener((mesure) => {
      const g = mesure.accelerationIncludingGravity;
      if (!g) return;
      gravite.current = lisser(gravite.current, { x: g.x, y: g.y, z: g.z });
    });

    const abonnementBoussole = Magnetometer.addListener((mesure) => {
      champ.current = lisser(champ.current, { x: mesure.x, y: mesure.y, z: mesure.z });

      if (!gravite.current) return;
      const haut = normaliser({
        x: -gravite.current.x,
        y: -gravite.current.y,
        z: -gravite.current.z,
      });
      // nord × haut = est, puis haut × est = nord (règle de la main droite)
      const est = normaliser(produitVectoriel(champ.current, haut));
      const nord = produitVectoriel(haut, est);
      setRepere({ est, nord, haut });
    });

    return () => {
      abonnementMouvement.remove();
      abonnementBoussole.remove();
    };
  }, []);

  return repere;
}
