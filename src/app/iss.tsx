import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import { FlatList, Pressable, View } from "react-native";
import { getTleIss } from "../api/iss";
import { getMaPosition, Lieu } from "../api/localisation";
import {
  calculerPassages,
  creerSatellite,
  direction,
  getPositionIss,
  Passage,
  PositionIss,
} from "../astro/passages";
import { Carte, Chargement, EtatVide, Onglets, Pastille, Texte } from "../composants/ui";
import {
  formaterHeure,
  formaterJour,
  partagerPassage,
  texteDuPassage,
} from "../partage/partagerPassage";
import BoutonEnvoyer from "../partage/BoutonEnvoyer";
import { ESPACES } from "../theme/design";
import { useModeNuit } from "../theme/ModeNuit";
import { SatRec } from "satellite.js";

export default function Iss() {
  const { couleurs } = useModeNuit();
  const [satellite, setSatellite] = useState<SatRec | null>(null);
  const [lieu, setLieu] = useState<Lieu | null>(null);
  const [passages, setPassages] = useState<Passage[]>([]);
  const [positionIss, setPositionIss] = useState<PositionIss | null>(null);
  const [seulementVisibles, setSeulementVisibles] = useState(true);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState<string | null>(null);

  function charger() {
    setChargement(true);
    setErreur(null);

    Promise.all([getTleIss(), getMaPosition()])
      .then(([tle, maPosition]) => {
        const sat = creerSatellite(tle.ligne1, tle.ligne2);
        setSatellite(sat);
        setLieu(maPosition);
        setPassages(calculerPassages(sat, maPosition, 5));
      })
      .catch((e) => {
        setErreur(e instanceof Error ? e.message : "Erreur de chargement.");
      })
      .finally(() => setChargement(false));
  }

  useEffect(() => {
    charger();
  }, []);

  // Met à jour la position actuelle de l'ISS toutes les 2 secondes.
  useEffect(() => {
    if (!satellite) return;
    setPositionIss(getPositionIss(satellite));
    const minuteur = setInterval(() => {
      setPositionIss(getPositionIss(satellite));
    }, 2000);
    return () => clearInterval(minuteur);
  }, [satellite]);

  if (chargement) {
    return <Chargement texte="Calcul des passages de l'ISS…" />;
  }

  if (erreur) {
    return (
      <View style={{ flex: 1, justifyContent: "center", padding: ESPACES.l }}>
        <EtatVide
          icone="cloud-offline-outline"
          titre="Impossible de calculer les passages"
          texte={erreur}
          action={{ titre: "Réessayer", onPress: charger }}
        />
      </View>
    );
  }

  const liste = seulementVisibles
    ? passages.filter((passage) => passage.visible)
    : passages;

  return (
    <FlatList
      data={liste}
      keyExtractor={(passage) => passage.debut.toISOString()}
      contentContainerStyle={{ padding: ESPACES.m, gap: ESPACES.m, paddingBottom: ESPACES.l * 2 }}
      ListHeaderComponent={
        <View style={{ gap: ESPACES.m }}>
          {positionIss && (
            <Carte couleurBord={couleurs.positif}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: ESPACES.s }}>
                {/* Petit point vert : la position est mise à jour en direct */}
                <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: couleurs.positif }} />
                <Texte variante="etiquette" couleur={couleurs.positif}>
                  L'ISS en direct
                </Texte>
              </View>
              <View style={{ flexDirection: "row", gap: ESPACES.m }}>
                <Chiffre valeur={`${Math.round(positionIss.altitude)}`} unite="km d'altitude" />
                <Chiffre
                  valeur={Math.round(positionIss.vitesse).toLocaleString("fr-FR")}
                  unite="km/h"
                />
              </View>
              <Texte variante="petit">
                Latitude {positionIss.latitude.toFixed(2)}° · Longitude{" "}
                {positionIss.longitude.toFixed(2)}°
              </Texte>
            </Carte>
          )}

          <View style={{ marginTop: ESPACES.s }}>
            <Texte variante="titre">Prochains passages</Texte>
            <Texte variante="petit">{lieu?.nom ? `À ${lieu.nom}` : "Au-dessus de toi"}, sur 5 jours</Texte>
          </View>

          <Onglets
            options={[
              { valeur: "visibles", libelle: "Visibles à l'œil nu" },
              { valeur: "tous", libelle: "Tous" },
            ]}
            valeur={seulementVisibles ? "visibles" : "tous"}
            onChange={(v) => setSeulementVisibles(v === "visibles")}
          />
        </View>
      }
      ListEmptyComponent={
        <EtatVide
          icone="eye-off-outline"
          titre={seulementVisibles ? "Aucun passage visible" : "Aucun passage"}
          texte={
            seulementVisibles
              ? "Pas de passage visible à l'œil nu dans les 5 prochains jours. Choisis « Tous » pour voir tous les passages."
              : "Aucun passage dans les 5 prochains jours."
          }
        />
      }
      renderItem={({ item }) => (
        <Carte style={{ flexDirection: "row", gap: ESPACES.m, alignItems: "center" }}>
          {/* L'heure en grand, à gauche */}
          <View
            style={{
              alignItems: "center",
              paddingRight: ESPACES.m,
              borderRightWidth: 1,
              borderRightColor: couleurs.bordure,
            }}
          >
            <Texte variante="titre" couleur={item.visible ? couleurs.positif : couleurs.texteSecondaire}>
              {formaterHeure(item.debut)}
            </Texte>
            <Texte variante="petit">à {formaterHeure(item.fin)}</Texte>
          </View>

          <View style={{ flex: 1, gap: ESPACES.xs }}>
            <Texte variante="gras">{formaterJour(item.debut)}</Texte>
            <Texte variante="petit">
              {direction(item.azimutDebut)} → {direction(item.azimutFin)} · jusqu'à{" "}
              {Math.round(item.hauteurMax)}°
            </Texte>
            {item.visible && <Pastille libelle="Visible" icone="eye-outline" couleur={couleurs.positif} />}
          </View>

          <View style={{ gap: ESPACES.m, alignItems: "center" }}>
            <Pressable
              onPress={() => partagerPassage(item, lieu?.nom ?? null)}
              hitSlop={10}
              accessibilityLabel="Partager ce passage"
            >
              <Ionicons name="share-outline" size={20} color={couleurs.accentTexte} />
            </Pressable>
            <BoutonEnvoyer
              petit
              type="passage_iss"
              donnees={{
                debut: item.debut.toISOString(),
                fin: item.fin.toISOString(),
                direction: direction(item.azimutDebut),
                ville: lieu?.nom ?? null,
              }}
              apercu={`Passage de l'ISS ${formaterJour(item.debut)} à ${formaterHeure(item.debut)}`}
              texte={(prenom) => texteDuPassage(item, lieu?.nom ?? null, prenom)}
            />
          </View>
        </Carte>
      )}
    />
  );
}

// Un chiffre en grand avec son unité en dessous.
function Chiffre({ valeur, unite }: { valeur: string; unite: string }) {
  return (
    <View style={{ flex: 1 }}>
      <Texte variante="grandTitre">{valeur}</Texte>
      <Texte variante="petit">{unite}</Texte>
    </View>
  );
}
