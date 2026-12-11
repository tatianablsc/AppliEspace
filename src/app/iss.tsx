import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  Switch,
  Text,
  View,
} from "react-native";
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
import Bouton from "../composants/Bouton";
import {
  formaterHeure,
  formaterJour,
  partagerPassage,
  texteDuPassage,
} from "../partage/partagerPassage";
import BoutonEnvoyer from "../partage/BoutonEnvoyer";
import { useModeNuit } from "../theme/ModeNuit";
import { SatRec } from "satellite.js";

export default function Iss() {
  const { modeNuit, couleurs } = useModeNuit();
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
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", gap: 12 }}>
        <ActivityIndicator size="large" color={couleurs.texte} />
        <Text style={{ color: couleurs.texteSecondaire }}>
          Calcul des passages de l'ISS…
        </Text>
      </View>
    );
  }

  if (erreur) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          padding: 24,
          gap: 16,
        }}
      >
        <Text style={{ textAlign: "center", color: couleurs.texte }}>{erreur}</Text>
        <Bouton titre="Réessayer" onPress={charger} />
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
      contentContainerStyle={{ padding: 16, gap: 12 }}
      ListHeaderComponent={
        <View style={{ gap: 12, marginBottom: 4 }}>
          {positionIss && (
            <View
              style={{
                backgroundColor: couleurs.carte,
                borderRadius: 12,
                padding: 16,
                gap: 4,
              }}
            >
              <Text style={{ color: couleurs.texte, fontWeight: "bold", fontSize: 16 }}>
                L'ISS en ce moment
              </Text>
              <Text style={{ color: couleurs.texte }}>
                Latitude {positionIss.latitude.toFixed(2)}° · Longitude{" "}
                {positionIss.longitude.toFixed(2)}°
              </Text>
              <Text style={{ color: couleurs.texteSecondaire }}>
                {Math.round(positionIss.altitude)} km d'altitude ·{" "}
                {Math.round(positionIss.vitesse).toLocaleString("fr-FR")} km/h
              </Text>
            </View>
          )}

          <Text style={{ color: couleurs.texte, fontSize: 18, fontWeight: "bold" }}>
            Prochains passages {lieu?.nom ? `à ${lieu.nom}` : "au-dessus de toi"}
          </Text>

          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Text style={{ color: couleurs.texte, flex: 1 }}>
              Seulement ceux visibles à l'œil nu
            </Text>
            <Switch
              value={seulementVisibles}
              onValueChange={setSeulementVisibles}
              trackColor={{ true: modeNuit ? couleurs.accent : undefined }}
            />
          </View>
        </View>
      }
      ListEmptyComponent={
        <Text style={{ color: couleurs.texteSecondaire, textAlign: "center", marginTop: 24 }}>
          {seulementVisibles
            ? "Aucun passage visible à l'œil nu dans les 5 prochains jours. Désactive le filtre pour voir tous les passages."
            : "Aucun passage dans les 5 prochains jours."}
        </Text>
      }
      renderItem={({ item }) => (
        <View
          style={{
            backgroundColor: couleurs.carte,
            borderRadius: 12,
            padding: 16,
            gap: 6,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Text style={{ color: couleurs.texte, fontWeight: "bold", fontSize: 16 }}>
              {formaterJour(item.debut)}
            </Text>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
              {item.visible && (
                <Text style={{ color: modeNuit ? couleurs.texte : "#34C759", fontWeight: "bold" }}>
                  Visible
                </Text>
              )}
              <Pressable
                onPress={() => partagerPassage(item, lieu?.nom ?? null)}
                hitSlop={10}
                accessibilityLabel="Partager ce passage"
              >
                <Ionicons
                  name="share-outline"
                  size={20}
                  color={modeNuit ? couleurs.texte : couleurs.accent}
                />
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
          </View>
          <Text style={{ color: couleurs.texte }}>
            De {formaterHeure(item.debut)} à {formaterHeure(item.fin)}
          </Text>
          <Text style={{ color: couleurs.texteSecondaire }}>
            {direction(item.azimutDebut)} → {direction(item.azimutFin)} · hauteur max{" "}
            {Math.round(item.hauteurMax)}°
          </Text>
        </View>
      )}
    />
  );
}
