import { Ionicons } from "@expo/vector-icons";
import { useEffect } from "react";
import { Pressable, Text, View } from "react-native";
import { Visee } from "../api/messages";
import { Ciel, Direction, NomConstellation, ObjetCiel } from "../astro/ciel";
import { IssDansLeCiel, PointTrajet } from "../astro/issCiel";
import { direction as nomDirection } from "../astro/passages";
import { Repere } from "../capteurs/useOrientation";
import { ARRONDIS, ESPACES, POLICES, TAILLES } from "../theme/design";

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
  // L'ISS en temps réel et son chemin dans le ciel (null = pas encore calculée)
  iss?: IssDansLeCiel | null;
  trajetIss?: PointTrajet[];
  // appelée quand on touche l'encadré de la constellation visée
  onChoisirConstellation: (constellation: NomConstellation) => void;
  // appelée quand ce qu'on vise au centre de l'écran change
  // (pour les messages cachés dans une constellation et les regards croisés)
  onViser?: (visee: Visee) => void;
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

// Comme projeter(), mais renvoie juste la direction de l'objet dans les
// axes du téléphone, même s'il est derrière. Sert à la flèche qui
// indique où tourner le téléphone pour trouver l'ISS.
function versTelephone(d: Direction, repere: Repere, correction: number) {
  const c = Math.cos(correction * (Math.PI / 180));
  const s = Math.sin(correction * (Math.PI / 180));
  const e = d.e * c + d.n * s;
  const n = -d.e * s + d.n * c;
  return {
    x: e * repere.est.x + n * repere.nord.x + d.h * repere.haut.x,
    y: e * repere.est.y + n * repere.nord.y + d.h * repere.haut.y,
    z: e * repere.est.z + n * repere.nord.z + d.h * repere.haut.z,
  };
}

// Dessine un trait entre deux points de l'écran : une View très fine,
// tournée de l'angle qui va de p1 à p2.
function segment(
  cle: string,
  p1: Point,
  p2: Point,
  couleur: string,
  epaisseur = 1,
  opacite = 1
) {
  const longueur = Math.hypot(p2.x - p1.x, p2.y - p1.y);
  const angle = Math.atan2(p2.y - p1.y, p2.x - p1.x);
  return (
    <View
      key={cle}
      pointerEvents="none"
      style={{
        position: "absolute",
        left: (p1.x + p2.x) / 2 - longueur / 2,
        top: (p1.y + p2.y) / 2 - epaisseur / 2,
        width: longueur,
        height: epaisseur,
        backgroundColor: couleur,
        opacity: opacite,
        transform: [{ rotate: `${angle}rad` }],
      }}
    />
  );
}

// Les quatre points cardinaux, posés sur l'horizon (hauteur 0).
const CARDINAUX: { nom: string; direction: Direction }[] = [
  { nom: "N", direction: { e: 0, n: 1, h: 0 } },
  { nom: "E", direction: { e: 1, n: 0, h: 0 } },
  { nom: "S", direction: { e: 0, n: -1, h: 0 } },
  { nom: "O", direction: { e: -1, n: 0, h: 0 } },
];

// Ce qui est sous l'horizon est caché par la Terre : on l'affiche
// quand même, mais très pâle, pour savoir ce qui va se lever.
const OPACITE_SOUS_HORIZON = 0.25;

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
  iss = null,
  trajetIss = [],
  onChoisirConstellation,
  onViser,
}: Props) {
  const cx = largeur / 2;
  const cy = hauteur / 2;
  const focale = cy / Math.tan(((CHAMP_VERTICAL / 2) * Math.PI) / 180);
  const marge = 40;
  const dansEcran = (p: Point) =>
    p.x > -marge && p.x < largeur + marge && p.y > -marge && p.y < hauteur + marge;

  // Traits des constellations en or pâle, noms en lavande, horizon en
  // vert menthe (en vision nocturne : tout en rouge).
  const couleurLigne = modeNuit ? "rgba(255,60,60,0.5)" : "rgba(217,185,110,0.6)";
  const couleurTexte = modeNuit ? "#FF4D4D" : "#ECE7DA";
  const couleurSecondaire = modeNuit ? "#A33030" : "#A9AECB";
  const couleurOr = modeNuit ? "#FF4D4D" : "#D9B96E";

  const lignes = [];
  for (let i = 0; i < ciel.lignes.length; i++) {
    const ligne = ciel.lignes[i];
    const p1 = projeter(ligne.de, repere, correction, focale, cx, cy);
    const p2 = projeter(ligne.a, repere, correction, focale, cx, cy);
    if (!p1 || !p2 || (!dansEcran(p1) && !dansEcran(p2))) continue;

    if (Math.hypot(p2.x - p1.x, p2.y - p1.y) > largeur * 2) continue;
    const sousHorizon = ligne.de.h < 0 || ligne.a.h < 0;
    lignes.push(
      segment(`l${i}`, p1, p2, couleurLigne, 1, sousHorizon ? OPACITE_SOUS_HORIZON : 1)
    );
  }

  // Ligne d'horizon : on prend un point tous les 5° tout autour de
  // l'observateur, à hauteur 0, et on relie les points voisins.
  const couleurHorizon = modeNuit ? "rgba(255,80,80,0.8)" : "rgba(143,211,193,0.85)";
  const horizon = [];
  for (let az = 0; az < 360; az += 5) {
    const a1 = az * (Math.PI / 180);
    const a2 = (az + 5) * (Math.PI / 180);
    const p1 = projeter({ e: Math.sin(a1), n: Math.cos(a1), h: 0 }, repere, correction, focale, cx, cy);
    const p2 = projeter({ e: Math.sin(a2), n: Math.cos(a2), h: 0 }, repere, correction, focale, cx, cy);
    if (!p1 || !p2 || (!dansEcran(p1) && !dansEcran(p2))) continue;
    if (Math.hypot(p2.x - p1.x, p2.y - p1.y) > largeur * 2) continue;
    horizon.push(segment(`h${az}`, p1, p2, couleurHorizon, 2));
  }

  const cardinaux = [];
  for (const c of CARDINAUX) {
    const p = projeter(c.direction, repere, correction, focale, cx, cy);
    if (!p || !dansEcran(p)) continue;
    cardinaux.push(
      <Text
        key={`k${c.nom}`}
        style={{
          position: "absolute",
          left: p.x - 15,
          top: p.y + 4,
          width: 30,
          textAlign: "center",
          color: couleurHorizon,
          fontSize: 18,
          fontFamily: POLICES.titre,
        }}
      >
        {c.nom}
      </Text>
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
        style={{
          position: "absolute",
          left: p.x - t / 2,
          top: p.y - t / 2,
          opacity: objet.hauteur < 0 ? OPACITE_SOUS_HORIZON : 1,
        }}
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
              color: objet.type === "planete" ? couleurOr : couleurTexte,
              fontSize: objet.type === "planete" ? TAILLES.petit : 11,
              fontFamily: objet.type === "planete" ? POLICES.texteGras : POLICES.texte,
            }}
          >
            {objet.nom}
          </Text>
        )}
      </View>
    );
  }

  let constellationCentre: NomConstellation | null = null;
  let distanceConstellation = Infinity;
  const noms = [];
  for (const c of ciel.constellations) {
    const p = projeter(c.direction, repere, correction, focale, cx, cy);
    if (!p || !dansEcran(p)) continue;
    const distance = Math.hypot(p.x - cx, p.y - cy);
    if (distance < distanceConstellation) {
      distanceConstellation = distance;
      constellationCentre = c;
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
          color: modeNuit ? "rgba(255,60,60,0.8)" : "rgba(185,174,232,0.95)",
          fontSize: 14,
          fontFamily: POLICES.titre,
          letterSpacing: 2,
          opacity: c.hauteur < 0 ? 0.4 : 1,
        }}
      >
        {c.nom.toUpperCase()}
        {c.hauteur < 0 ? "\n(sous l'horizon)" : ""}
      </Text>
    );
  }

  // ---------- L'ISS en temps réel ----------
  // Elle a sa propre couleur (rose) pour qu'on ne la confonde pas
  // avec une étoile ou une planète.
  const couleurIss = modeNuit ? "#FF6B6B" : "#F4A6C8";

  // Son chemin : trait plein pour là où elle va, très pâle pour là où
  // elle est déjà passée. Sous l'horizon, encore plus pâle.
  const traitsIss = [];
  for (let i = 0; i < trajetIss.length - 1; i++) {
    const a = trajetIss[i];
    const b = trajetIss[i + 1];
    const p1 = projeter(a.direction, repere, correction, focale, cx, cy);
    const p2 = projeter(b.direction, repere, correction, focale, cx, cy);
    if (!p1 || !p2 || (!dansEcran(p1) && !dansEcran(p2))) continue;
    if (Math.hypot(p2.x - p1.x, p2.y - p1.y) > largeur * 2) continue;
    let opacite = b.futur ? 0.9 : 0.3;
    if (a.hauteur < 0 || b.hauteur < 0) opacite *= OPACITE_SOUS_HORIZON;
    traitsIss.push(segment(`iss${i}`, p1, p2, couleurIss, 2, opacite));
  }

  const pointIss = iss ? projeter(iss.direction, repere, correction, focale, cx, cy) : null;
  const issALEcran = pointIss !== null && dansEcran(pointIss);
  // L'ISS compte comme « visée » si elle est à moins de 50 px du centre.
  const issVisee = !!(issALEcran && pointIss && Math.hypot(pointIss.x - cx, pointIss.y - cy) < 50);

  // Si l'ISS n'est pas à l'écran, une flèche collée au bord de l'écran
  // montre de quel côté tourner le téléphone. Elle est là même quand
  // l'ISS est sous l'horizon (comme les étoiles, on peut la viser à
  // travers le sol), mais plus pâle.
  let flecheIss = null;
  if (iss && !issALEcran) {
    const v = versTelephone(iss.direction, repere, correction);
    // Direction sur l'écran (y vers le bas, d'où le signe moins).
    let dx = v.x;
    let dy = -v.y;
    // Cas rare : l'ISS est pile dans ton dos. On met la flèche en bas
    // de l'écran pour dire « retourne-toi ».
    if (Math.hypot(dx, dy) < 0.01) {
      dx = 0;
      dy = 1;
    }
    const norme = Math.hypot(dx, dy);
    const ux = dx / norme;
    const uy = dy / norme;
    // On avance depuis le centre jusqu'au bord (avec une marge de 40 px).
    const t = Math.min(
      Math.abs(ux) > 0.001 ? (cx - 40) / Math.abs(ux) : Infinity,
      Math.abs(uy) > 0.001 ? (cy - 90) / Math.abs(uy) : Infinity
    );
    const angle = Math.atan2(uy, ux) + Math.PI / 2; // l'icône "arrow-up" pointe vers le haut
    flecheIss = (
      <View
        pointerEvents="none"
        style={{
          position: "absolute",
          left: cx + ux * t - 24,
          top: cy + uy * t - 24,
          width: 48,
          height: 48,
          alignItems: "center",
          justifyContent: "center",
          opacity: iss.hauteur > 0 ? 1 : 0.55,
        }}
      >
        <View style={{ transform: [{ rotate: `${angle}rad` }] }}>
          <Ionicons name="arrow-up-circle" size={34} color={couleurIss} />
        </View>
        <Text style={{ color: couleurIss, fontFamily: POLICES.texteGras, fontSize: 11 }}>ISS</Text>
      </View>
    );
  }

  const couleurViseur = couleurOr;

  // Ce qu'on vise : l'étoile nommée sous le cercle de visée, et la même
  // constellation que celle affichée dans le cadre en bas de l'écran
  // (la plus proche du centre). Comme ça, dès que le nom apparaît dans le
  // cadre, l'appli considère qu'on la vise.
  const etoileVisee = plusProche?.nom ? { id: plusProche.id, nom: plusProche.nom } : null;
  const constellationVisee = constellationCentre
    ? { id: constellationCentre.id, nom: constellationCentre.nom }
    : null;

  // On prévient le Viseur seulement quand la visée change (pas à chaque
  // mouvement du téléphone, sinon ce serait 20 fois par seconde).
  useEffect(() => {
    onViser?.({ etoile: etoileVisee, constellation: constellationVisee });
  }, [etoileVisee?.id, constellationVisee?.id]);

  return (
    // box-none : cette vue laisse passer les appuis (pour glisser le doigt),
    // mais ses enfants, comme l'encadré du bas, peuvent quand même être touchés.
    <View pointerEvents="box-none" style={{ position: "absolute", width: largeur, height: hauteur }}>
      {horizon}
      {cardinaux}
      {lignes}
      {noms}
      {objets}
      {traitsIss}

      {/* L'ISS : un point rose entouré d'un anneau, avec son nom */}
      {iss && pointIss && issALEcran && (
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            left: pointIss.x - 11,
            top: pointIss.y - 11,
            opacity: iss.hauteur < 0 ? OPACITE_SOUS_HORIZON + 0.15 : 1,
          }}
        >
          <View
            style={{
              width: 22,
              height: 22,
              borderRadius: 11,
              borderWidth: 2,
              borderColor: couleurIss,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: couleurIss }} />
          </View>
          <Text
            style={{
              position: "absolute",
              left: 28,
              top: 1,
              width: 120,
              color: couleurIss,
              fontFamily: POLICES.texteGras,
              fontSize: TAILLES.petit,
            }}
          >
            ISS
          </Text>
        </View>
      )}
      {flecheIss}

      {/* Petit bandeau en haut à gauche : où est l'ISS en ce moment */}
      {iss && (
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            top: 12,
            left: 12,
            maxWidth: largeur - 90,
            flexDirection: "row",
            alignItems: "center",
            gap: ESPACES.xs,
            backgroundColor: modeNuit ? "rgba(20,0,0,0.8)" : "rgba(20,24,51,0.75)",
            borderRadius: ARRONDIS.rond,
            borderWidth: 1,
            borderColor: couleurIss,
            paddingVertical: 6,
            paddingHorizontal: 12,
          }}
        >
          <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: couleurIss }} />
          <Text style={{ color: couleurTexte, fontFamily: POLICES.texteMoyen, fontSize: TAILLES.etiquette }}>
            {iss.hauteur > 0
              ? `ISS : ${Math.round(iss.hauteur)}° · direction ${nomDirection(iss.azimut)}`
              : `ISS sous l'horizon · direction ${nomDirection(iss.azimut)}`}
          </Text>
        </View>
      )}

      {/* Cercle de visée au centre de l'écran : un anneau en pointillés
          autour d'un anneau plein, avec un point au milieu. */}
      <View
        pointerEvents="none"
        style={{
          position: "absolute",
          left: cx - 34,
          top: cy - 34,
          width: 68,
          height: 68,
          borderRadius: 34,
          borderWidth: 1,
          borderStyle: "dashed",
          borderColor: couleurViseur,
          opacity: 0.7,
        }}
      />
      <View
        pointerEvents="none"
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
      <View
        pointerEvents="none"
        style={{
          position: "absolute",
          left: cx - 2,
          top: cy - 2,
          width: 4,
          height: 4,
          borderRadius: 2,
          backgroundColor: couleurViseur,
        }}
      />

      {/* Ce qui se trouve au centre du viseur */}
      {(issVisee || plusProche || constellationCentre) && (
        <Pressable
          disabled={!constellationCentre}
          onPress={() => constellationCentre && onChoisirConstellation(constellationCentre)}
          style={{
            position: "absolute",
            left: 16,
            right: 16,
            bottom: 24,
            backgroundColor: modeNuit ? "rgba(20,0,0,0.85)" : "rgba(20,24,51,0.88)",
            borderRadius: ARRONDIS.carte,
            borderWidth: 1,
            borderColor: modeNuit ? "#3A0000" : "rgba(217,185,110,0.5)",
            padding: ESPACES.m,
            gap: ESPACES.xs,
          }}
        >
          {issVisee && iss && (
            <>
              <Text style={{ color: couleurIss, fontSize: TAILLES.titre, fontFamily: POLICES.titre }}>
                Station spatiale internationale
              </Text>
              <Text style={{ color: couleurSecondaire, fontFamily: POLICES.texte, fontSize: TAILLES.petit }}>
                {iss.hauteur >= 0
                  ? `${Math.round(iss.hauteur)}° au-dessus de l'horizon`
                  : `${Math.round(-iss.hauteur)}° sous l'horizon`}
                {" · à "}
                {Math.round(iss.distance).toLocaleString("fr-FR")} km de toi
              </Text>
              <Text style={{ color: couleurSecondaire, fontFamily: POLICES.texte, fontSize: TAILLES.petit }}>
                Altitude {Math.round(iss.altitude)} km · {Math.round(iss.vitesse).toLocaleString("fr-FR")} km/h
              </Text>
              <Text style={{ color: couleurTexte, fontFamily: POLICES.texte, fontSize: TAILLES.petit }}>
                {iss.visible
                  ? "Visible à l'œil nu en ce moment !"
                  : iss.hauteur < 0
                  ? "Cachée par la Terre pour l'instant."
                  : "Pas visible à l'œil nu (ciel trop clair ou ISS dans l'ombre de la Terre)."}
              </Text>
            </>
          )}
          {!issVisee && plusProche && (
            <Text style={{ color: couleurOr, fontSize: TAILLES.titre, fontFamily: POLICES.titre }}>
              {plusProche.nom ?? "Étoile sans nom"}
            </Text>
          )}
          {!issVisee && plusProche && (
            <Text style={{ color: couleurSecondaire, fontFamily: POLICES.texte, fontSize: TAILLES.petit }}>
              {plusProche.type === "planete"
                ? "Planète"
                : `Étoile · magnitude ${plusProche.magnitude.toFixed(1)}`}
              {" · "}
              {plusProche.hauteur >= 0
                ? `${Math.round(plusProche.hauteur)}° au-dessus de l'horizon`
                : `${Math.round(-plusProche.hauteur)}° sous l'horizon (pas visible)`}
            </Text>
          )}
          {constellationCentre && (
            <Text style={{ color: couleurTexte, fontFamily: POLICES.texte, fontSize: TAILLES.texte }}>
              Constellation : {constellationCentre.nom}
            </Text>
          )}
          {constellationCentre && (
            <View style={{ flexDirection: "row", alignItems: "center", gap: ESPACES.xs, marginTop: ESPACES.xs }}>
              <Text style={{ color: couleurOr, fontFamily: POLICES.texteGras, fontSize: TAILLES.petit }}>
                Voir la fiche
              </Text>
              <Text style={{ color: couleurOr, fontFamily: POLICES.texteGras, fontSize: TAILLES.petit }}>›</Text>
            </View>
          )}
        </Pressable>
      )}
    </View>
  );
}
