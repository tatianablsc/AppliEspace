import { Text, View } from "react-native";
import { Ciel, Direction, ObjetCiel } from "../astro/ciel";
import { Repere } from "../capteurs/useOrientation";

// Champ de vision vertical de la caméra en mode portrait (environ 60°).
const CHAMP_VERTICAL = 60;

type Point = { x: number; y: number };

type Props = {
  ciel: Ciel;
  repere: Repere;
  largeur: number;
  hauteur: number;
  correction: number; // degrés à ajouter à l'azimut (réglé en glissant le doigt)
  modeNuit: boolean;
};

// Projette une direction du ciel sur l'écran, comme le fait l'objectif
// de la caméra. Renvoie null si l'objet est derrière le téléphone.
function projeter(
  d: Direction,
  repere: Repere,
  correction: number,
  focale: number,
  cx: number,
  cy: number
): Point | null {
  const c = Math.cos(correction * (Math.PI / 180));
  const s = Math.sin(correction * (Math.PI / 180));
  const e = d.e * c + d.n * s;
  const n = -d.e * s + d.n * c;

  // Passage des axes du monde (est, nord, haut) aux axes du téléphone.
  const x = e * repere.est.x + n * repere.nord.x + d.h * repere.haut.x;
  const y = e * repere.est.y + n * repere.nord.y + d.h * repere.haut.y;
  const z = e * repere.est.z + n * repere.nord.z + d.h * repere.haut.z;

  // La caméra arrière regarde vers -z (vers le dos du téléphone).
  const profondeur = -z;
  if (profondeur < 0.1) return null;

  return {
    x: cx + (focale * x) / profondeur,
    y: cy - (focale * y) / profondeur,
  };
}

function taille(objet: ObjetCiel): number {
  if (objet.type === "planete") return 10;
  return Math.max(2, 8 - objet.magnitude * 1.3);
}

export default function CarteCiel({
  ciel,
  repere,
  largeur,
  hauteur,
  correction,
  modeNuit,
}: Props) {
  const cx = largeur / 2;
  const cy = hauteur / 2;
  const focale = cy / Math.tan(((CHAMP_VERTICAL / 2) * Math.PI) / 180);
  const marge = 40;
  const dansEcran = (p: Point) =>
    p.x > -marge && p.x < largeur + marge && p.y > -marge && p.y < hauteur + marge;

  const couleurLigne = modeNuit ? "rgba(255,60,60,0.5)" : "rgba(170,200,255,0.55)";
  const couleurTexte = modeNuit ? "#FF4D4D" : "#FFFFFF";

  const lignes = [];
  for (let i = 0; i < ciel.lignes.length; i++) {
    const ligne = ciel.lignes[i];
    const p1 = projeter(ligne.de, repere, correction, focale, cx, cy);
    const p2 = projeter(ligne.a, repere, correction, focale, cx, cy);
    if (!p1 || !p2 || (!dansEcran(p1) && !dansEcran(p2))) continue;

    const longueur = Math.hypot(p2.x - p1.x, p2.y - p1.y);
    if (longueur > largeur * 2) continue;
    const angle = Math.atan2(p2.y - p1.y, p2.x - p1.x);
    lignes.push(
      <View
        key={`l${i}`}
        style={{
          position: "absolute",
          left: (p1.x + p2.x) / 2 - longueur / 2,
          top: (p1.y + p2.y) / 2,
          width: longueur,
          height: 1,
          backgroundColor: couleurLigne,
          transform: [{ rotate: `${angle}rad` }],
        }}
      />
    );
  }

  let plusProche: ObjetCiel | null = null;
  let distanceMin = 45;

  const objets = [];
  for (const objet of ciel.objets) {
    const p = projeter(objet.direction, repere, correction, focale, cx, cy);
    if (!p || !dansEcran(p)) continue;

    const t = taille(objet);
    const distance = Math.hypot(p.x - cx, p.y - cy);
    if (distance < distanceMin && (objet.nom || objet.magnitude < 3)) {
      distanceMin = distance;
      plusProche = objet;
    }

    const afficherNom =
      objet.nom && (objet.type === "planete" || objet.magnitude < 1.6);

    objets.push(
      <View
        key={objet.id}
        pointerEvents="none"
        style={{ position: "absolute", left: p.x - t / 2, top: p.y - t / 2 }}
      >
        <View
          style={{
            width: t,
            height: t,
            borderRadius: t / 2,
            backgroundColor: modeNuit ? "#FF3030" : objet.couleur,
          }}
        />
        {afficherNom && (
          <Text
            style={{
              position: "absolute",
              left: t + 4,
              top: -4,
              width: 120,
              color: couleurTexte,
              fontSize: objet.type === "planete" ? 13 : 11,
              fontWeight: objet.type === "planete" ? "bold" : "normal",
            }}
          >
            {objet.nom}
          </Text>
        )}
      </View>
    );
  }

  let constellationCentre: string | null = null;
  let distanceConstellation = Infinity;
  const noms = [];
  for (const c of ciel.constellations) {
    const p = projeter(c.direction, repere, correction, focale, cx, cy);
    if (!p || !dansEcran(p)) continue;
    const distance = Math.hypot(p.x - cx, p.y - cy);
    if (distance < distanceConstellation) {
      distanceConstellation = distance;
      constellationCentre = c.nom;
    }
    noms.push(
      <Text
        key={`c${c.id}`}
        pointerEvents="none"
        style={{
          position: "absolute",
          left: p.x - 60,
          top: p.y - 8,
          width: 120,
          textAlign: "center",
          color: modeNuit ? "rgba(255,60,60,0.8)" : "rgba(170,200,255,0.9)",
          fontSize: 12,
          fontStyle: "italic",
          letterSpacing: 1,
        }}
      >
        {c.nom.toUpperCase()}
      </Text>
    );
  }

  const couleurViseur = modeNuit ? "#FF4D4D" : "rgba(255,255,255,0.8)";

  return (
    <View pointerEvents="none" style={{ position: "absolute", width: largeur, height: hauteur }}>
      {lignes}
      {noms}
      {objets}

      {/* Cercle de visée au centre de l'écran */}
      <View
        style={{
          position: "absolute",
          left: cx - 22,
          top: cy - 22,
          width: 44,
          height: 44,
          borderRadius: 22,
          borderWidth: 1.5,
          borderColor: couleurViseur,
        }}
      />

      {/* Ce qui se trouve au centre du viseur */}
      {(plusProche || constellationCentre) && (
        <View
          style={{
            position: "absolute",
            left: 16,
            right: 16,
            bottom: 24,
            backgroundColor: "rgba(0,0,0,0.65)",
            borderRadius: 12,
            padding: 12,
            gap: 2,
          }}
        >
          {plusProche && (
            <Text style={{ color: couleurTexte, fontSize: 18, fontWeight: "bold" }}>
              {plusProche.nom ?? "Étoile sans nom"}
            </Text>
          )}
          {plusProche && (
            <Text style={{ color: modeNuit ? "#A33030" : "#C8D2F0" }}>
              {plusProche.type === "planete"
                ? "Planète"
                : `Étoile · magnitude ${plusProche.magnitude.toFixed(1)}`}
              {" · "}
              {Math.round(plusProche.hauteur)}° au-dessus de l'horizon
            </Text>
          )}
          {constellationCentre && (
            <Text style={{ color: modeNuit ? "#A33030" : "#C8D2F0" }}>
              Constellation : {constellationCentre}
            </Text>
          )}
        </View>
      )}
    </View>
  );
}
