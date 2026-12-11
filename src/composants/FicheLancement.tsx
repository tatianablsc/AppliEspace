import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import { Alert, Modal, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Lancement } from "../api/lancements";
import {
  annulerRappelLancement,
  autoriserNotifications,
  programmerRappelLancement,
  rappelsProgrammes,
} from "../notifications/notifications";
import { useModeNuit } from "../theme/ModeNuit";
import CompteARebours from "./CompteARebours";
import ImageEspace from "./ImageEspace";
import StatutLancement from "./StatutLancement";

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
  const { couleurs, modeNuit } = useModeNuit();
  const marges = useSafeAreaInsets();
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

  const titre = modeNuit ? couleurs.texte : "#AF52DE";
  const orange = modeNuit ? couleurs.texte : "#FF9500";

  function rubrique(nom: string, valeur: string | null) {
    if (!valeur) return null;
    return (
      <View style={{ gap: 4, backgroundColor: couleurs.carte, borderRadius: 12, padding: 12 }}>
        <Text style={{ color: titre, fontWeight: "bold", fontSize: 13 }}>{nom.toUpperCase()}</Text>
        <Text style={{ color: couleurs.texte, lineHeight: 22 }}>{valeur}</Text>
      </View>
    );
  }

  return (
    <Modal visible={lancement !== null} animationType="slide" presentationStyle="pageSheet" onRequestClose={onFermer}>
      <View style={{ flex: 1, backgroundColor: couleurs.fond }}>
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            paddingHorizontal: 16,
            paddingTop: Platform.OS === "ios" ? 16 : marges.top + 8,
            paddingBottom: 8,
            borderBottomWidth: 1,
            borderBottomColor: couleurs.bordure,
          }}
        >
          <Text style={{ color: couleurs.texte, fontSize: 17, fontWeight: "bold" }}>Lancement</Text>
          <Pressable onPress={onFermer} hitSlop={10}>
            <Text style={{ color: modeNuit ? couleurs.texte : couleurs.accent, fontSize: 17 }}>Fermer</Text>
          </Pressable>
        </View>

        {lancement && (
          <ScrollView contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 40 }}>
            {lancement.image && (
              <ImageEspace
                uri={lancement.image}
                style={{ width: "100%", aspectRatio: 16 / 10, borderRadius: 12 }}
                resizeMode="cover"
              />
            )}
            <Text style={{ color: couleurs.texte, fontSize: 22, fontWeight: "bold" }}>{lancement.nom}</Text>
            <StatutLancement statut={lancement.statut} />
            <CompteARebours
              date={new Date(lancement.date)}
              style={{ color: orange, fontSize: 28, fontWeight: "bold", fontVariant: ["tabular-nums"] }}
            />

            {/* Rappel par notification 10 minutes avant le décollage */}
            <Pressable
              onPress={basculerRappel}
              style={{ flexDirection: "row", alignItems: "center", gap: 8, alignSelf: "flex-start" }}
            >
              <Ionicons name={rappel ? "notifications" : "notifications-outline"} size={22} color={orange} />
              <Text style={{ color: orange, fontWeight: "bold" }}>
                {rappel ? "Rappel programmé (touche pour annuler)" : "Me prévenir 10 min avant"}
              </Text>
            </Pressable>

            {rubrique("Date prévue", formaterDateLancement(lancement.date))}
            {rubrique("Fusée", lancement.fusee)}
            {rubrique("Agence", lancement.agence)}
            {rubrique("Mission", [lancement.mission, lancement.orbite].filter(Boolean).join(" · ") || null)}
            {rubrique("Lieu", [lancement.pas, lancement.lieu].filter(Boolean).join(" · ") || null)}
            {rubrique("Description (en anglais)", lancement.description)}

            <Text style={{ color: couleurs.texteSecondaire, fontSize: 12 }}>
              La date est une date « pas avant » : elle peut encore être repoussée selon la
              météo ou l'état de la fusée.
            </Text>
            {lancement.creditImage && (
              <Text style={{ color: couleurs.texteSecondaire, fontSize: 11 }}>Image : {lancement.creditImage}</Text>
            )}
          </ScrollView>
        )}
      </View>
    </Modal>
  );
}
