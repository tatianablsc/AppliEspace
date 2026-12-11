import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, Pressable, Text } from "react-native";
import { ajouterFavori, estFavori, retirerFavori } from "../api/favoris";
import { PhotoDuJour } from "../api/nasa";
import { useCompte } from "../compte/Compte";
import { ARRONDIS, ESPACES, POLICES, TAILLES } from "../theme/design";
import { useModeNuit } from "../theme/ModeNuit";

type Props = {
  photo: PhotoDuJour;
  // true : seulement le cœur, dans un rond (pour les cartes de la galerie)
  petit?: boolean;
  // Si la galerie sait déjà si la photo est en favori, elle le donne ici :
  // ça évite une demande à Supabase pour chaque carte.
  favoriConnu?: boolean;
  // Prévient la galerie quand la photo est ajoutée ou retirée.
  onChange?: (favori: boolean) => void;
};

// Cœur pour ajouter ou retirer une photo des favoris.
// Les favoris sont enregistrés sur le compte : il faut être connecté.
export default function BoutonFavori({ photo, petit, favoriConnu, onChange }: Props) {
  const { couleurs } = useModeNuit();
  const { session } = useCompte();
  const [favori, setFavori] = useState(favoriConnu ?? false);
  const [occupe, setOccupe] = useState(false);

  // À l'ouverture (et à chaque connexion ou déconnexion), on regarde si
  // cette photo est déjà dans les favoris.
  useEffect(() => {
    if (!session) {
      setFavori(false);
      return;
    }
    // La galerie a déjà la réponse : pas besoin de demander à Supabase.
    if (favoriConnu !== undefined) {
      setFavori(favoriConnu);
      return;
    }
    estFavori(photo.date)
      .then(setFavori)
      .catch(() => setFavori(false));
  }, [session, photo.date, favoriConnu]);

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
        onChange?.(false);
      } else {
        await ajouterFavori(photo);
        setFavori(true);
        onChange?.(true);
      }
    } catch (e) {
      Alert.alert("Favoris", e instanceof Error ? e.message : "Une erreur est survenue.");
    } finally {
      setOccupe(false);
    }
  }

  const couleur = couleurs.rose;

  // Version petite : un rond avec seulement le cœur.
  if (petit) {
    return (
      <Pressable
        onPress={basculer}
        disabled={occupe}
        hitSlop={8}
        style={({ pressed }) => ({
          width: 40,
          height: 40,
          borderRadius: ARRONDIS.rond,
          borderWidth: 1.5,
          borderColor: couleur,
          backgroundColor: favori ? couleur : "transparent",
          justifyContent: "center",
          alignItems: "center",
          opacity: pressed ? 0.7 : 1,
        })}
        accessibilityLabel={favori ? "Retirer des favoris" : "Ajouter aux favoris"}
      >
        {occupe ? (
          <ActivityIndicator size="small" color={favori ? couleurs.fond : couleur} />
        ) : (
          <Ionicons name={favori ? "heart" : "heart-outline"} size={20} color={favori ? couleurs.fond : couleur} />
        )}
      </Pressable>
    );
  }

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
