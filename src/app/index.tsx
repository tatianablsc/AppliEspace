import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from "react-native";
import { getTleIss } from "../api/iss";
import { getMaPosition, Lieu } from "../api/localisation";
import { getNuages } from "../api/meteo";
import { calculerPassages, creerSatellite, direction, Passage } from "../astro/passages";
import { evaluerSoiree, Soiree } from "../astro/soiree";
import Bouton from "../composants/Bouton";
import { formaterHeure } from "../partage/partagerPassage";
import { useModeNuit } from "../theme/ModeNuit";

function couleurNote(note: number): string {
  if (note >= 7) return "#34C759";
  if (note >= 4) return "#FF9500";
  return "#FF3B30";
}

export default function Ciel() {
  const { modeNuit, couleurs } = useModeNuit();
  const [lieu, setLieu] = useState<Lieu | null>(null);
  const [soiree, setSoiree] = useState<Soiree | null>(null);
  const [passageCeSoir, setPassageCeSoir] = useState<Passage | null>(null);
  const [chargement, setChargement] = useState(true);
  const [actualisation, setActualisation] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  async function charger() {
    setErreur(null);
    try {
      const maPosition = await getMaPosition();
      setLieu(maPosition);

      const nuages = await getNuages(maPosition.latitude, maPosition.longitude);
      setSoiree(evaluerSoiree(nuages, maPosition.latitude, maPosition.longitude));

      // Le prochain passage visible de l'ISS dans les 24 h, s'il y en a un.
      try {
        const tle = await getTleIss();
        const satellite = creerSatellite(tle.ligne1, tle.ligne2);
        const passages = calculerPassages(satellite, maPosition, 1);
        setPassageCeSoir(passages.find((p) => p.visible) ?? null);
      } catch {
        setPassageCeSoir(null);
      }
    } catch (e) {
      setErreur(e instanceof Error ? e.message : "Erreur de chargement.");
    }
  }

  useEffect(() => {
    charger().finally(() => setChargement(false));
  }, []);

  function actualiser() {
    setActualisation(true);
    charger().finally(() => setActualisation(false));
  }

  if (chargement) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", gap: 12 }}>
        <ActivityIndicator size="large" color={couleurs.texte} />
        <Text style={{ color: couleurs.texteSecondaire }}>Analyse du ciel de ce soir…</Text>
      </View>
    );
  }

  if (erreur || !soiree) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", padding: 24, gap: 16 }}>
        <Text style={{ textAlign: "center", color: couleurs.texte }}>{erreur}</Text>
        <Bouton titre="Réessayer" onPress={() => {
          setChargement(true);
          charger().finally(() => setChargement(false));
        }} />
      </View>
    );
  }

  const couleurDuScore = modeNuit ? couleurs.texte : couleurNote(soiree.note);

  const carte = {
    backgroundColor: couleurs.carte,
    borderRadius: 12,
    padding: 16,
    gap: 4,
  };

  return (
    <ScrollView
      contentContainerStyle={{ padding: 16, gap: 12 }}
      refreshControl={
        <RefreshControl
          refreshing={actualisation}
          onRefresh={actualiser}
          tintColor={couleurs.texte}
        />
      }
    >
      <Text style={{ color: couleurs.texte, fontSize: 22, fontWeight: "bold" }}>
        Ce soir, je peux observer ?
      </Text>
      {lieu?.nom && (
        <Text style={{ color: couleurs.texteSecondaire }}>À {lieu.nom}</Text>
      )}

      <View style={{ alignItems: "center", gap: 8, marginVertical: 8 }}>
        <View
          style={{
            width: 140,
            height: 140,
            borderRadius: 70,
            borderWidth: 8,
            borderColor: couleurDuScore,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Text style={{ color: couleurDuScore, fontSize: 48, fontWeight: "bold" }}>
            {soiree.note}
          </Text>
          <Text style={{ color: couleurs.texteSecondaire }}>sur 10</Text>
        </View>
        <Text style={{ color: couleurs.texte, fontSize: 16, textAlign: "center" }}>
          {soiree.phrase}
        </Text>
      </View>

      <View style={carte}>
        <Text style={{ color: couleurs.texte, fontWeight: "bold" }}>Nuages</Text>
        <Text style={{ color: couleurs.texte }}>
          {soiree.nuagesMoyens} % du ciel couvert en moyenne
        </Text>
        {soiree.debutNuit && (
          <Text style={{ color: couleurs.texteSecondaire }}>
            Nuit noire à partir de {formaterHeure(soiree.debutNuit)}
          </Text>
        )}
        {soiree.meilleureHeure && (
          <Text style={{ color: couleurs.texteSecondaire }}>
            Meilleur moment : vers {formaterHeure(soiree.meilleureHeure)}
          </Text>
        )}
      </View>

      <View style={carte}>
        <Text style={{ color: couleurs.texte, fontWeight: "bold" }}>Lune</Text>
        <Text style={{ color: couleurs.texte }}>{soiree.lune.nom}</Text>
        <Text style={{ color: couleurs.texteSecondaire }}>
          Éclairée à {Math.round(soiree.lune.eclairement * 100)} %
          {soiree.lune.eclairement > 0.7
            ? " : elle va cacher les étoiles les plus faibles"
            : ""}
        </Text>
      </View>

      <View style={carte}>
        <Text style={{ color: couleurs.texte, fontWeight: "bold" }}>ISS</Text>
        {passageCeSoir ? (
          <>
            <Text style={{ color: couleurs.texte }}>
              Visible à {formaterHeure(passageCeSoir.debut)}
            </Text>
            <Text style={{ color: couleurs.texteSecondaire }}>
              Elle arrive côté {direction(passageCeSoir.azimutDebut)} et monte à{" "}
              {Math.round(passageCeSoir.hauteurMax)}°
            </Text>
          </>
        ) : (
          <Text style={{ color: couleurs.texteSecondaire }}>
            Pas de passage visible dans les 24 prochaines heures
          </Text>
        )}
      </View>
    </ScrollView>
  );
}
