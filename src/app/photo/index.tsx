import DateTimePicker from "@react-native-community/datetimepicker";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, FlatList, Platform, View } from "react-native";
import { listerFavoris } from "../../api/favoris";
import { getPhotosRecentes, PhotoDuJour } from "../../api/nasa";
import BoutonFavori from "../../composants/BoutonFavori";
import CartePhoto from "../../composants/CartePhoto";
import EnteteOnglet from "../../composants/EnteteOnglet";
import { Bouton, EtatVide } from "../../composants/ui";
import { useCompte } from "../../compte/Compte";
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
  // La date sélectionnée dans le calendrier, en attendant qu'on touche « OK ».
  const [dateChoisie, setDateChoisie] = useState(new Date());
  const enCours = useRef(false);
  const { session } = useCompte();
  // Les dates des photos en favori. Un Set permet de vérifier très vite
  // si une date est dedans, avec favoris.has(date).
  const [favoris, setFavoris] = useState<Set<string>>(new Set());

  // On recharge les favoris à chaque fois qu'on revient sur la galerie
  // (par exemple après avoir retiré un favori dans la page Détail).
  useFocusEffect(
    useCallback(() => {
      if (!session) {
        setFavoris(new Set());
        return;
      }
      listerFavoris()
        .then((liste) => setFavoris(new Set(liste.map((f) => f.date_photo))))
        .catch(() => {});
    }, [session])
  );

  // Quand on touche un cœur, on met la liste à jour sans tout recharger.
  function changerFavori(date: string, favori: boolean) {
    setFavoris((ancien) => {
      const nouveau = new Set(ancien);
      if (favori) nouveau.add(date);
      else nouveau.delete(date);
      return nouveau;
    });
  }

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
    <View style={{ flex: 1, backgroundColor: couleurs.fond }}>
      <EnteteOnglet />
      <FlatList
        data={photos}
        // Sans ça, la FlatList ne redessine pas les cœurs quand les favoris changent.
        extraData={favoris}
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
                onPress={() => {
                  setDateChoisie(new Date());
                  setAfficherCalendrier(!afficherCalendrier);
                }}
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
              <View style={{ gap: ESPACES.s }}>
                <DateTimePicker
                  value={dateChoisie}
                  mode="date"
                  display={Platform.OS === "ios" ? "inline" : "default"}
                  minimumDate={PREMIER_JOUR}
                  maximumDate={new Date()}
                  themeVariant={sombre ? "dark" : "light"}
                  accentColor={couleurs.accentTexte}
                  onChange={(evenement, date) => {
                    if (Platform.OS === "ios") {
                      // Sur iPhone, le calendrier est affiché dans la page et
                      // prévient à chaque changement (même juste le mois ou
                      // l'année). On garde seulement la date : la photo
                      // s'ouvre quand on touche « OK », en dessous.
                      if (date) setDateChoisie(date);
                      return;
                    }
                    // Sur Android, c'est une fenêtre avec ses propres boutons
                    // OK et Annuler : « set » veut dire qu'on a touché OK.
                    setAfficherCalendrier(false);
                    if (evenement.type === "set" && date) {
                      ouvrirDetail(formaterDate(date));
                    }
                  }}
                />
                {Platform.OS === "ios" && (
                  <Bouton
                    titre="OK"
                    icone="checkmark"
                    large
                    onPress={() => {
                      setAfficherCalendrier(false);
                      ouvrirDetail(formaterDate(dateChoisie));
                    }}
                  />
                )}
              </View>
            )}
          </View>
        }
        renderItem={({ item }) => (
          <CartePhoto
            url={item.url}
            titre={item.title}
            date={item.date}
            onPress={() => ouvrirDetail(item.date)}
            action={
              <BoutonFavori
                photo={item}
                petit
                favoriConnu={favoris.has(item.date)}
                onChange={(favori) => changerFavori(item.date, favori)}
              />
            }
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
    </View>
  );
}
