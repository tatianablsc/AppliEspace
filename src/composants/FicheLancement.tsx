import { useEffect, useState } from "react";
import { Alert, Modal, ScrollView, View } from "react-native";
import { Lancement } from "../api/lancements";
import {
  annulerRappelLancement,
  autoriserNotifications,
  programmerRappelLancement,
  rappelsProgrammes,
} from "../notifications/notifications";
import { ARRONDIS, ESPACES, POLICES } from "../theme/design";
import { useModeNuit } from "../theme/ModeNuit";
import CompteARebours from "./CompteARebours";
import ImageEspace from "./ImageEspace";
import StatutLancement from "./StatutLancement";
import { Bouton, Carte, EnteteFenetre, Texte } from "./ui";

export function formaterDateLancement(iso: string): string {
  return new Date(iso).toLocaleString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  });
}

type Props = {
  lancement: Lancement | null; // null = fenêtre fermée
  onFermer: () => void;
};

// La fiche d'un lancement, ouverte en touchant une fusée dans la liste.
export default function FicheLancement({ lancement, onFermer }: Props) {
  const { couleurs } = useModeNuit();
  const [rappel, setRappel] = useState(false);

  // À l'ouverture, on regarde si un rappel est déjà programmé pour ce lancement.
  useEffect(() => {
    if (!lancement) return;
    rappelsProgrammes()
      .then((ids) => setRappel(ids.has(lancement.id)))
      .catch(() => setRappel(false));
  }, [lancement?.id]);

  async function basculerRappel() {
    if (!lancement) return;
    if (rappel) {
      await annulerRappelLancement(lancement.id);
      setRappel(false);
      return;
    }
    if (!(await autoriserNotifications())) {
      Alert.alert("Rappel", "Autorise les notifications dans les réglages du téléphone.");
      return;
    }
    const ok = await programmerRappelLancement(lancement.id, lancement.nom, new Date(lancement.date));
    if (ok) {
      setRappel(true);
    } else {
      Alert.alert("Rappel", "Ce lancement est trop proche ou déjà passé.");
    }
  }

  function rubrique(nom: string, valeur: string | null) {
    if (!valeur) return null;
    return (
      <Carte style={{ gap: ESPACES.xs }}>
        <Texte variante="etiquette" couleur={couleurs.attention}>
          {nom}
        </Texte>
        <Texte>{valeur}</Texte>
      </Carte>
    );
  }

  return (
    <Modal visible={lancement !== null} animationType="slide" presentationStyle="pageSheet" onRequestClose={onFermer}>
      <View style={{ flex: 1, backgroundColor: couleurs.fond }}>
        <EnteteFenetre titre="Lancement" onFermer={onFermer} />

        {lancement && (
          <ScrollView contentContainerStyle={{ padding: ESPACES.m, gap: ESPACES.m, paddingBottom: ESPACES.l * 2 }}>
            {lancement.image && (
              <ImageEspace
                uri={lancement.image}
                style={{ width: "100%", aspectRatio: 16 / 10, borderRadius: ARRONDIS.carte }}
                resizeMode="cover"
              />
            )}
            <View style={{ gap: ESPACES.s }}>
              <Texte variante="grandTitre">{lancement.nom}</Texte>
              <StatutLancement statut={lancement.statut} />
            </View>

            <Carte couleurBord={couleurs.attention} style={{ alignItems: "center" }}>
              <Texte variante="etiquette">Décollage dans</Texte>
              <CompteARebours
                date={new Date(lancement.date)}
                style={{
                  color: couleurs.attention,
                  fontSize: 30,
                  fontFamily: POLICES.texteGras,
                  fontVariant: ["tabular-nums"],
                }}
              />
              {/* Rappel par notification 10 minutes avant le décollage */}
              <Bouton
                titre={rappel ? "Rappel programmé (annuler)" : "Me prévenir 10 min avant"}
                icone={rappel ? "notifications" : "notifications-outline"}
                variante={rappel ? "secondaire" : "principal"}
                petit
                onPress={basculerRappel}
                style={{ alignSelf: "center", marginTop: ESPACES.xs }}
              />
            </Carte>

            {rubrique("Date prévue", formaterDateLancement(lancement.date))}
            {rubrique("Fusée", lancement.fusee)}
            {rubrique("Agence", lancement.agence)}
            {rubrique("Mission", [lancement.mission, lancement.orbite].filter(Boolean).join(" · ") || null)}
            {rubrique("Lieu", [lancement.pas, lancement.lieu].filter(Boolean).join(" · ") || null)}
            {rubrique("Description (en anglais)", lancement.description)}

            <Texte variante="petit">
              La date est une date « pas avant » : elle peut encore être repoussée selon la
              météo ou l'état de la fusée.
            </Texte>
            {lancement.creditImage && (
              <Texte variante="petit" couleur={couleurs.texteDiscret}>
                Image : {lancement.creditImage}
              </Texte>
            )}
          </ScrollView>
        )}
      </View>
    </Modal>
  );
}
