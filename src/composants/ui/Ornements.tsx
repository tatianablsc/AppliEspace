import { Ionicons } from "@expo/vector-icons";
import { View, ViewStyle } from "react-native";
import { ESPACES } from "../../theme/design";
import { useModeNuit } from "../../theme/ModeNuit";
import Texte from "./Texte";

// Décorations dorées des cartes, dessinées seulement avec des View :
// un cadre fin à l'intérieur de la carte, un coin plus épais dans chaque
// angle avec un petit losange, et une étoile au milieu du haut et du bas.

// Distance entre le bord de la carte et le cadre doré
const RETRAIT = 8;
// Longueur des coins épais
const COIN = 22;

// Un petit losange : un carré tourné de 45°.
export function Losange({ taille = 5, couleur }: { taille?: number; couleur: string }) {
  return (
    <View
      style={{
        width: taille,
        height: taille,
        backgroundColor: couleur,
        transform: [{ rotate: "45deg" }],
      }}
    />
  );
}

type Angle = "hautGauche" | "hautDroite" | "basGauche" | "basDroite";

// Pour chaque angle : où placer le coin, et quels côtés de la View sont
// dessinés (le haut et la gauche pour l'angle en haut à gauche, etc.).
const STYLES_COINS: Record<Angle, ViewStyle> = {
  hautGauche: { top: RETRAIT, left: RETRAIT, borderTopWidth: 2, borderLeftWidth: 2, borderTopLeftRadius: 10 },
  hautDroite: { top: RETRAIT, right: RETRAIT, borderTopWidth: 2, borderRightWidth: 2, borderTopRightRadius: 10 },
  basGauche: { bottom: RETRAIT, left: RETRAIT, borderBottomWidth: 2, borderLeftWidth: 2, borderBottomLeftRadius: 10 },
  basDroite: { bottom: RETRAIT, right: RETRAIT, borderBottomWidth: 2, borderRightWidth: 2, borderBottomRightRadius: 10 },
};

// Le petit losange se place 6 px plus à l'intérieur que le coin.
const PLACES_LOSANGES: Record<Angle, ViewStyle> = {
  hautGauche: { top: RETRAIT + 6, left: RETRAIT + 6 },
  hautDroite: { top: RETRAIT + 6, right: RETRAIT + 6 },
  basGauche: { bottom: RETRAIT + 6, left: RETRAIT + 6 },
  basDroite: { bottom: RETRAIT + 6, right: RETRAIT + 6 },
};

function Coin({ angle, couleur }: { angle: Angle; couleur: string }) {
  return (
    <>
      {/* Le coin en forme de L, arrondi comme la carte */}
      <View
        style={[{ position: "absolute", width: COIN, height: COIN, borderColor: couleur }, STYLES_COINS[angle]]}
      />
      {/* Le petit losange juste à l'intérieur du coin */}
      <View style={[{ position: "absolute" }, PLACES_LOSANGES[angle]]}>
        <Losange couleur={couleur} />
      </View>
    </>
  );
}

// Toutes les décorations d'une carte. À placer dans la carte (qui a
// overflow: "hidden"), par-dessus le contenu : pointerEvents="none"
// laisse passer les appuis.
// - couleur : couleur des ornements (par défaut, l'or de l'appli)
// - fond : couleur du fond du bloc décoré, pour que l'étoile du haut et
//   le losange du bas « coupent » proprement le cadre (par défaut, celle
//   des cartes)
export function OrnementsCarte({ couleur, fond }: { couleur?: string; fond?: string } = {}) {
  const { couleurs } = useModeNuit();
  const or = couleur ?? couleurs.accentTexte;
  const couleurFond = fond ?? couleurs.carte;

  return (
    <View pointerEvents="none" style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }}>
      {/* Cadre fin et transparent à l'intérieur de la carte */}
      <View
        style={{
          position: "absolute",
          top: RETRAIT,
          left: RETRAIT,
          right: RETRAIT,
          bottom: RETRAIT,
          borderWidth: 1,
          borderColor: or,
          borderRadius: 10,
          opacity: 0.35,
        }}
      />
      <Coin angle="hautGauche" couleur={or} />
      <Coin angle="hautDroite" couleur={or} />
      <Coin angle="basGauche" couleur={or} />
      <Coin angle="basDroite" couleur={or} />

      {/* Au milieu du haut : une petite étoile posée sur le cadre. Le fond
          de la même couleur que la carte « coupe » le trait du cadre. */}
      <View style={{ position: "absolute", top: RETRAIT - 8, left: 0, right: 0, alignItems: "center" }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 4,
            paddingHorizontal: 6,
            backgroundColor: couleurFond,
          }}
        >
          <Losange taille={4} couleur={or} />
          <Ionicons name="sparkles" size={13} color={or} />
          <Losange taille={4} couleur={or} />
        </View>
      </View>

      {/* Au milieu du bas : un losange */}
      <View style={{ position: "absolute", bottom: RETRAIT - 4, left: 0, right: 0, alignItems: "center" }}>
        <View style={{ paddingHorizontal: 6, backgroundColor: couleurFond }}>
          <Losange taille={7} couleur={or} />
        </View>
      </View>
    </View>
  );
}

// Trait de séparation décoré : ——— ◆ ✦ ◆ ———
// Les deux traits s'effacent vers l'extérieur.
export function SeparateurOrne() {
  const { couleurs } = useModeNuit();
  const or = couleurs.accentTexte;

  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: ESPACES.s }}>
      <View style={{ flex: 1, flexDirection: "row", alignItems: "center", gap: 3 }}>
        <View style={{ flex: 1, height: 1, backgroundColor: or, opacity: 0.25 }} />
        <View style={{ flex: 2, height: 1, backgroundColor: or, opacity: 0.6 }} />
      </View>
      <Losange taille={5} couleur={or} />
      <Ionicons name="sparkles" size={16} color={or} />
      <Losange taille={5} couleur={or} />
      <View style={{ flex: 1, flexDirection: "row", alignItems: "center", gap: 3 }}>
        <View style={{ flex: 2, height: 1, backgroundColor: or, opacity: 0.6 }} />
        <View style={{ flex: 1, height: 1, backgroundColor: or, opacity: 0.25 }} />
      </View>
    </View>
  );
}

// Titre de partie centré, avec le séparateur décoré au-dessus et un
// sous-titre facultatif en dessous. Utilisé dans les onglets Ciel, ISS
// et Lancements.
export function TitreOrne({ titre, sousTitre }: { titre: string; sousTitre?: string }) {
  return (
    <View style={{ marginTop: ESPACES.s, gap: ESPACES.xs, alignItems: "center" }}>
      <View style={{ alignSelf: "stretch" }}>
        <SeparateurOrne />
      </View>
      <Texte variante="titre" centre>
        {titre}
      </Texte>
      {sousTitre && (
        <Texte variante="petit" centre>
          {sousTitre}
        </Texte>
      )}
    </View>
  );
}
