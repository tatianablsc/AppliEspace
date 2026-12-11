import DateTimePicker from "@react-native-community/datetimepicker";
import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Platform,
  Pressable,
  Text,
  View,
} from "react-native";
import { getPhotosRecentes, PhotoDuJour } from "../../api/nasa";
import Bouton from "../../composants/Bouton";
import ImageEspace from "../../composants/ImageEspace";
import { useModeNuit } from "../../theme/ModeNuit";

const PREMIER_JOUR = new Date(1995, 5, 16);

function formaterDate(d: Date): string {
  const annee = d.getFullYear();
  const mois = String(d.getMonth() + 1).padStart(2, "0");
  const jour = String(d.getDate()).padStart(2, "0");
  return `${annee}-${mois}-${jour}`;
}

function ouvrirDetail(date: string) {
  router.push({ pathname: "/photo/[date]", params: { date } });
}

export default function Galerie() {
  const { modeNuit, couleurs } = useModeNuit();
  const [photos, setPhotos] = useState<PhotoDuJour[]>([]);
  const [page, setPage] = useState(0);
  const [chargement, setChargement] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [afficherCalendrier, setAfficherCalendrier] = useState(false);
  const enCours = useRef(false);

  function chargerPageSuivante() {
    if (enCours.current) return;
    enCours.current = true;
    setChargement(true);
    setErreur(null);

    const numero = page + 1;
    getPhotosRecentes(numero)
      .then((nouvelles) => {
        setPhotos((anciennes) => [...anciennes, ...nouvelles]);
        setPage(numero);
      })
      .catch((e) => {
        setErreur(e instanceof Error ? e.message : "Erreur de chargement.");
      })
      .finally(() => {
        enCours.current = false;
        setChargement(false);
      });
  }

  useEffect(() => {
    chargerPageSuivante();
  }, []);

  return (
    <FlatList
      contentInsetAdjustmentBehavior="automatic"
      data={photos}
      keyExtractor={(item) => item.date}
      contentContainerStyle={{ padding: 16, gap: 20 }}
      ListHeaderComponent={
        <View style={{ gap: 12 }}>
          <View style={{ flexDirection: "row", gap: 12, flexWrap: "wrap" }}>
            <Bouton
              titre={afficherCalendrier ? "Fermer le calendrier" : "Aller à une date"}
              onPress={() => setAfficherCalendrier(!afficherCalendrier)}
            />
            <Bouton titre="Mes favoris" onPress={() => router.push("/photo/favoris")} />
          </View>
          {afficherCalendrier && (
            <DateTimePicker
              value={new Date()}
              mode="date"
              display={Platform.OS === "ios" ? "inline" : "default"}
              minimumDate={PREMIER_JOUR}
              maximumDate={new Date()}
              themeVariant={modeNuit ? "dark" : undefined}
              onChange={(evenement, dateChoisie) => {
                setAfficherCalendrier(false);
                if (evenement.type === "set" && dateChoisie) {
                  ouvrirDetail(formaterDate(dateChoisie));
                }
              }}
            />
          )}
        </View>
      }
      renderItem={({ item }) => (
        <Pressable onPress={() => ouvrirDetail(item.date)}>
          <ImageEspace
            uri={item.url}
            style={{ width: "100%", aspectRatio: 1, borderRadius: 12 }}
          />
          <Text
            style={{
              fontSize: 18,
              fontWeight: "bold",
              marginTop: 8,
              color: couleurs.texte,
            }}
          >
            {item.title}
          </Text>
          <Text style={{ color: couleurs.texteSecondaire }}>{item.date}</Text>
        </Pressable>
      )}
      onEndReached={() => {
        if (!erreur) chargerPageSuivante();
      }}
      onEndReachedThreshold={0.5}
      ListFooterComponent={
        <View style={{ paddingVertical: 16, alignItems: "center", gap: 12 }}>
          {chargement && (
            <ActivityIndicator size="large" color={couleurs.texte} />
          )}
          {erreur && (
            <>
              <Text style={{ textAlign: "center", color: couleurs.texte }}>
                {erreur}
              </Text>
              <Bouton titre="Réessayer" onPress={chargerPageSuivante} />
            </>
          )}
        </View>
      }
    />
  );
}