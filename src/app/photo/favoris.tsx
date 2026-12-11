import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, Text, View } from "react-native";
import { Favori, listerFavoris } from "../../api/favoris";
import Bouton from "../../composants/Bouton";
import ImageEspace from "../../composants/ImageEspace";
import { useCompte } from "../../compte/Compte";
import { useModeNuit } from "../../theme/ModeNuit";

export default function MesFavoris() {
  const { couleurs } = useModeNuit();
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
      <View style={{ flex: 1, justifyContent: "center", padding: 24 }}>
        <Text style={{ color: couleurs.texte, textAlign: "center" }}>
          Connecte-toi pour retrouver tes photos préférées sur tous tes appareils.
          Touche l'icône de profil en haut à gauche de la galerie.
        </Text>
      </View>
    );
  }

  if (chargement) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color={couleurs.texte} />
      </View>
    );
  }

  if (erreur) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", padding: 24, gap: 16 }}>
        <Text style={{ color: couleurs.texte, textAlign: "center" }}>{erreur}</Text>
        <Bouton titre="Réessayer" onPress={charger} />
      </View>
    );
  }

  return (
    <FlatList
      contentInsetAdjustmentBehavior="automatic"
      data={favoris}
      keyExtractor={(item) => String(item.id)}
      contentContainerStyle={{ padding: 16, gap: 20 }}
      ListEmptyComponent={
        <Text style={{ color: couleurs.texteSecondaire, textAlign: "center", marginTop: 32 }}>
          Pas encore de favori. Ouvre une photo et touche le cœur pour l'ajouter ici.
        </Text>
      }
      renderItem={({ item }) => (
        <Pressable
          onPress={() =>
            router.push({ pathname: "/photo/[date]", params: { date: item.date_photo } })
          }
        >
          <ImageEspace
            uri={item.url}
            style={{ width: "100%", aspectRatio: 1, borderRadius: 12 }}
          />
          <Text style={{ fontSize: 18, fontWeight: "bold", marginTop: 8, color: couleurs.texte }}>
            {item.titre}
          </Text>
          <Text style={{ color: couleurs.texteSecondaire }}>{item.date_photo}</Text>
        </Pressable>
      )}
    />
  );
}
