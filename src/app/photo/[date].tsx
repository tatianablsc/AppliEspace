import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Linking, ScrollView, View } from "react-native";
import { getPhotoDuJour, PhotoDuJour } from "../../api/nasa";
import { dateEnFrancais } from "../../composants/CartePhoto";
import { Bouton, Chargement, EtatVide, Texte } from "../../composants/ui";
import BoutonFavori from "../../composants/BoutonFavori";
import BoutonEnvoyer from "../../partage/BoutonEnvoyer";
import ImageEspace from "../../composants/ImageEspace";
import { ARRONDIS, ESPACES } from "../../theme/design";

export default function Detail() {
  const { date } = useLocalSearchParams<{ date: string }>();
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
    return <Chargement />;
  }

  if (erreur || !photo) {
    return (
      <View style={{ flex: 1, justifyContent: "center", padding: ESPACES.l }}>
        <EtatVide
          icone="cloud-offline-outline"
          titre="Impossible de charger la photo"
          texte={erreur ?? undefined}
          action={{ titre: "Réessayer", onPress: charger }}
        />
      </View>
    );
  }

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ padding: ESPACES.m, gap: ESPACES.m, paddingBottom: ESPACES.l * 2 }}
    >
      <ImageEspace
        uri={photo.url}
        style={{ width: "100%", aspectRatio: 1, borderRadius: ARRONDIS.carte }}
        resizeMode="contain"
      />
      {photo.media_type === "video" && (
        <Texte variante="petit">
          Ce jour-là, la NASA a publié une vidéo. L'image ci-dessus en est un extrait.
        </Texte>
      )}

      <View style={{ gap: ESPACES.xs }}>
        <Texte variante="etiquette">{dateEnFrancais(photo.date)}</Texte>
        <Texte variante="grandTitre">{photo.title}</Texte>
      </View>

      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: ESPACES.s }}>
        <BoutonFavori photo={photo} />
        <BoutonEnvoyer
          type="photo"
          donnees={{ date: photo.date, titre: photo.title, url: photo.url }}
          apercu={`Photo de la NASA : ${photo.title}`}
          texte={(prenom) =>
            `Coucou${prenom ? ` ${prenom}` : ""} ! Regarde cette photo de la NASA : « ${photo.title} » (${photo.date}).`
          }
        />
      </View>

      <Texte style={{ lineHeight: 23 }}>{photo.explanation}</Texte>

      <Bouton
        titre="Voir l'article sur le site de la NASA"
        icone="open-outline"
        variante="discret"
        onPress={() => Linking.openURL(photo.lien)}
        style={{ paddingHorizontal: 0 }}
      />
    </ScrollView>
  );
}
