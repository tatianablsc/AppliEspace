import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { FlatList, View } from "react-native";
import { Favori, listerFavoris } from "../../api/favoris";
import CartePhoto from "../../composants/CartePhoto";
import { Chargement, EtatVide } from "../../composants/ui";
import { useCompte } from "../../compte/Compte";
import { ESPACES } from "../../theme/design";

export default function MesFavoris() {
  const { session } = useCompte();
  const [favoris, setFavoris] = useState<Favori[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState<string | null>(null);

  function charger() {
    if (!session) {
      setFavoris([]);
      setChargement(false);
      return;
    }
    setChargement(true);
    setErreur(null);
    listerFavoris()
      .then(setFavoris)
      .catch((e) => setErreur(e instanceof Error ? e.message : "Erreur de chargement."))
      .finally(() => setChargement(false));
  }

  // useFocusEffect relance le chargement chaque fois qu'on revient sur cet
  // écran : si on a retiré un favori depuis la page de détail, la liste
  // est à jour en revenant.
  useFocusEffect(
    useCallback(() => {
      charger();
    }, [session])
  );

  if (!session) {
    return (
      <View style={{ flex: 1, justifyContent: "center", padding: ESPACES.l }}>
        <EtatVide
          icone="heart-outline"
          titre="Garde tes photos préférées"
          texte="Connecte-toi pour retrouver tes favoris sur tous tes appareils. Touche l'icône de profil en haut à gauche de la galerie."
        />
      </View>
    );
  }

  if (chargement) {
    return <Chargement />;
  }

  if (erreur) {
    return (
      <View style={{ flex: 1, justifyContent: "center", padding: ESPACES.l }}>
        <EtatVide
          icone="cloud-offline-outline"
          titre="Impossible de charger tes favoris"
          texte={erreur}
          action={{ titre: "Réessayer", onPress: charger }}
        />
      </View>
    );
  }

  return (
    <FlatList
      contentInsetAdjustmentBehavior="automatic"
      data={favoris}
      keyExtractor={(item) => String(item.id)}
      contentContainerStyle={{ padding: ESPACES.m, gap: ESPACES.m, paddingBottom: ESPACES.l * 2 }}
      ListEmptyComponent={
        <EtatVide
          icone="heart-outline"
          titre="Pas encore de favori"
          texte="Ouvre une photo et touche « Ajouter aux favoris » pour la retrouver ici."
        />
      }
      renderItem={({ item }) => (
        <CartePhoto
          url={item.url}
          titre={item.titre}
          date={item.date_photo}
          onPress={() =>
            router.push({ pathname: "/photo/[date]", params: { date: item.date_photo } })
          }
        />
      )}
    />
  );
}
