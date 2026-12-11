import DateTimePicker from "@react-native-community/datetimepicker";
import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, FlatList, Platform, View } from "react-native";
import { getPhotosRecentes, PhotoDuJour } from "../../api/nasa";
import CartePhoto from "../../composants/CartePhoto";
import { Bouton, EtatVide } from "../../composants/ui";
import { ESPACES } from "../../theme/design";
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
  const { sombre, couleurs } = useModeNuit();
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
      contentContainerStyle={{ padding: ESPACES.m, gap: ESPACES.m, paddingBottom: ESPACES.l * 2 }}
      ListHeaderComponent={
        <View style={{ gap: ESPACES.m }}>
          <View style={{ flexDirection: "row", gap: ESPACES.s }}>
            <Bouton
              titre={afficherCalendrier ? "Fermer" : "Aller à une date"}
              icone="calendar-outline"
              variante="secondaire"
              petit
              onPress={() => setAfficherCalendrier(!afficherCalendrier)}
            />
            <Bouton
              titre="Mes favoris"
              icone="heart-outline"
              variante="secondaire"
              petit
              onPress={() => router.push("/photo/favoris")}
            />
          </View>
          {afficherCalendrier && (
            <DateTimePicker
              value={new Date()}
              mode="date"
              display={Platform.OS === "ios" ? "inline" : "default"}
              minimumDate={PREMIER_JOUR}
              maximumDate={new Date()}
              themeVariant={sombre ? "dark" : "light"}
              accentColor={couleurs.accentTexte}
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
        <CartePhoto
          url={item.url}
          titre={item.title}
          date={item.date}
          onPress={() => ouvrirDetail(item.date)}
        />
      )}
      onEndReached={() => {
        if (!erreur) chargerPageSuivante();
      }}
      onEndReachedThreshold={0.5}
      ListFooterComponent={
        <View style={{ paddingVertical: ESPACES.m }}>
          {chargement && <ActivityIndicator size="large" color={couleurs.accentTexte} />}
          {erreur && (
            <EtatVide
              icone="cloud-offline-outline"
              titre="Impossible de charger les photos"
              texte={erreur}
              action={{ titre: "Réessayer", onPress: chargerPageSuivante }}
            />
          )}
        </View>
      }
    />
  );
}
