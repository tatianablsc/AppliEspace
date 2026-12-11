import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, Pressable, Text } from "react-native";
import { ajouterFavori, estFavori, retirerFavori } from "../api/favoris";
import { PhotoDuJour } from "../api/nasa";
import { useCompte } from "../compte/Compte";
import { useModeNuit } from "../theme/ModeNuit";

// Cœur pour ajouter ou retirer une photo des favoris.
// Les favoris sont enregistrés sur le compte : il faut être connecté.
export default function BoutonFavori({ photo }: { photo: PhotoDuJour }) {
  const { couleurs, modeNuit } = useModeNuit();
  const { session } = useCompte();
  const [favori, setFavori] = useState(false);
  const [occupe, setOccupe] = useState(false);

  // À l'ouverture (et à chaque connexion ou déconnexion), on regarde si
  // cette photo est déjà dans les favoris.
  useEffect(() => {
    if (!session) {
      setFavori(false);
      return;
    }
    estFavori(photo.date)
      .then(setFavori)
      .catch(() => setFavori(false));
  }, [session, photo.date]);

  async function basculer() {
    if (!session) {
      Alert.alert(
        "Favoris",
        "Connecte-toi pour garder tes photos préférées : touche l'icône de profil en haut à gauche de la galerie."
      );
      return;
    }
    setOccupe(true);
    try {
      if (favori) {
        await retirerFavori(photo.date);
        setFavori(false);
      } else {
        await ajouterFavori(photo);
        setFavori(true);
      }
    } catch (e) {
      Alert.alert("Favoris", e instanceof Error ? e.message : "Une erreur est survenue.");
    } finally {
      setOccupe(false);
    }
  }

  const couleur = modeNuit ? couleurs.texte : "#FF2D55";

  return (
    <Pressable
      onPress={basculer}
      disabled={occupe}
      style={{ flexDirection: "row", alignItems: "center", gap: 8, alignSelf: "flex-start" }}
      accessibilityLabel={favori ? "Retirer des favoris" : "Ajouter aux favoris"}
    >
      {occupe ? (
        <ActivityIndicator color={couleur} />
      ) : (
        <Ionicons name={favori ? "heart" : "heart-outline"} size={26} color={couleur} />
      )}
      <Text style={{ color: couleur, fontWeight: "bold" }}>
        {favori ? "Dans tes favoris" : "Ajouter aux favoris"}
      </Text>
    </Pressable>
  );
}
