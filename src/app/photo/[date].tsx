import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Linking,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { getPhotoDuJour, PhotoDuJour } from "../../api/nasa";
import Bouton from "../../composants/Bouton";
import BoutonFavori from "../../composants/BoutonFavori";
import BoutonEnvoyer from "../../partage/BoutonEnvoyer";
import ImageEspace from "../../composants/ImageEspace";
import { useModeNuit } from "../../theme/ModeNuit";

export default function Detail() {
  const { date } = useLocalSearchParams<{ date: string }>();
  const { modeNuit, couleurs } = useModeNuit();
  const [photo, setPhoto] = useState<PhotoDuJour | null>(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState<string | null>(null);

  function charger() {
    setChargement(true);
    setErreur(null);
    getPhotoDuJour(date)
      .then((donnees) => setPhoto(donnees))
      .catch((e) => {
        setErreur(
          e instanceof Error ? e.message : "Impossible de charger la photo."
        );
      })
      .finally(() => setChargement(false));
  }

  useEffect(() => {
    charger();
  }, [date]);

  if (chargement) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color={couleurs.texte} />
      </View>
    );
  }

  if (erreur || !photo) {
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
        <Text style={{ textAlign: "center", color: couleurs.texte }}>
          {erreur}
        </Text>
        <Bouton titre="Réessayer" onPress={charger} />
      </View>
    );
  }

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ padding: 16, gap: 12 }}
    >
      <ImageEspace
        uri={photo.url}
        style={{ width: "100%", aspectRatio: 1, borderRadius: 12 }}
        resizeMode="contain"
      />
      {photo.media_type === "video" && (
        <Text style={{ color: couleurs.texteSecondaire }}>
          Ce jour-là, la NASA a publié une vidéo. L'image ci-dessus en est un
          extrait.
        </Text>
      )}
      <Text style={{ fontSize: 22, fontWeight: "bold", color: couleurs.texte }}>
        {photo.title}
      </Text>
      <Text style={{ color: couleurs.texteSecondaire }}>{photo.date}</Text>
      <BoutonFavori photo={photo} />
      <BoutonEnvoyer
        type="photo"
        donnees={{ date: photo.date, titre: photo.title, url: photo.url }}
        apercu={`Photo de la NASA : ${photo.title}`}
        texte={(prenom) =>
          `Coucou${prenom ? ` ${prenom}` : ""} ! Regarde cette photo de la NASA : « ${photo.title} » (${photo.date}).`
        }
      />
      <Text style={{ lineHeight: 22, color: couleurs.texte }}>
        {photo.explanation}
      </Text>
      <Pressable onPress={() => Linking.openURL(photo.lien)}>
        <Text
          style={{
            color: modeNuit ? couleurs.texte : couleurs.accent,
            fontWeight: "bold",
          }}
        >
          Voir l'article sur le site de la NASA
        </Text>
      </Pressable>
    </ScrollView>
  );
}
