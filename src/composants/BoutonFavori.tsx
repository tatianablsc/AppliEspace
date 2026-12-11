import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, Pressable, Text } from "react-native";
import { ajouterFavori, estFavori, retirerFavori } from "../api/favoris";
import { PhotoDuJour } from "../api/nasa";
import { useCompte } from "../compte/Compte";
import { ARRONDIS, ESPACES, POLICES, TAILLES } from "../theme/design";
import { useModeNuit } from "../theme/ModeNuit";

// Cœur pour ajouter ou retirer une photo des favoris.
// Les favoris sont enregistrés sur le compte : il faut être connecté.
export default function BoutonFavori({ photo }: { photo: PhotoDuJour }) {
  const { couleurs } = useModeNuit();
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

  const couleur = couleurs.rose;

  return (
    <Pressable
      onPress={basculer}
      disabled={occupe}
      style={({ pressed }) => ({
        flexDirection: "row",
        alignItems: "center",
        gap: ESPACES.s,
        alignSelf: "flex-start",
        paddingVertical: 10,
        paddingHorizontal: ESPACES.m,
        borderRadius: ARRONDIS.bouton,
        borderWidth: 1.5,
        borderColor: couleur,
        backgroundColor: favori ? couleur : "transparent",
        opacity: pressed ? 0.7 : 1,
      })}
      accessibilityLabel={favori ? "Retirer des favoris" : "Ajouter aux favoris"}
    >
      {occupe ? (
        <ActivityIndicator color={favori ? couleurs.fond : couleur} />
      ) : (
        <Ionicons name={favori ? "heart" : "heart-outline"} size={20} color={favori ? couleurs.fond : couleur} />
      )}
      <Text style={{ color: favori ? couleurs.fond : couleur, fontFamily: POLICES.texteGras, fontSize: TAILLES.texte }}>
        {favori ? "Dans tes favoris" : "Ajouter aux favoris"}
      </Text>
    </Pressable>
  );
}
