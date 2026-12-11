import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, Text, TextInput, View } from "react-native";
import { getMaPosition } from "../api/localisation";
import { ajouterObservation, Categorie } from "../api/observations";
import { useCompte } from "../compte/Compte";
import { useModeNuit } from "../theme/ModeNuit";
import Bouton from "./Bouton";

type Props = {
  categorie: Categorie;
  objet: string; // le nom de ce qu'on a observé
};

// Bouton « Je l'ai observé » : ajoute une ligne dans le carnet
// d'observation, avec une note facultative et la position GPS.
export default function AjoutObservation({ categorie, objet }: Props) {
  const { couleurs, modeNuit } = useModeNuit();
  const { session } = useCompte();
  const [ouvert, setOuvert] = useState(false);
  const [note, setNote] = useState("");
  const [envoi, setEnvoi] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  // Si on passe à un autre objet, on repart d'un formulaire fermé et vide.
  useEffect(() => {
    setOuvert(false);
    setNote("");
    setMessage(null);
  }, [objet]);

  const couleur = modeNuit ? couleurs.texte : "#34C759";

  async function enregistrer() {
    setEnvoi(true);
    setMessage(null);
    // La position est un bonus : si on ne l'obtient pas (autorisation
    // refusée, pas de GPS), on enregistre quand même l'observation.
    let latitude: number | undefined;
    let longitude: number | undefined;
    try {
      const lieu = await getMaPosition();
      latitude = lieu.latitude;
      longitude = lieu.longitude;
    } catch {
      // on continue sans position
    }

    try {
      await ajouterObservation({ categorie, objet, note, latitude, longitude });
      setMessage("Ajouté à ton carnet d'observation.");
      setOuvert(false);
      setNote("");
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Une erreur est survenue.");
    } finally {
      setEnvoi(false);
    }
  }

  if (!session) {
    return (
      <Text style={{ color: couleurs.texteSecondaire }}>
        Connecte-toi pour noter tes observations dans ton carnet (icône de profil en haut à gauche).
      </Text>
    );
  }

  return (
    <View style={{ gap: 10 }}>
      {!ouvert ? (
        <Pressable
          onPress={() => setOuvert(true)}
          style={{ flexDirection: "row", alignItems: "center", gap: 8, alignSelf: "flex-start" }}
        >
          <Ionicons name="checkmark-circle-outline" size={26} color={couleur} />
          <Text style={{ color: couleur, fontWeight: "bold" }}>Je l'ai observée</Text>
        </Pressable>
      ) : (
        <View style={{ gap: 10, backgroundColor: couleurs.carte, borderRadius: 12, padding: 12 }}>
          <Text style={{ color: couleurs.texte, fontWeight: "bold" }}>
            Ajouter {objet} à ton carnet
          </Text>
          <TextInput
            value={note}
            onChangeText={setNote}
            placeholder="Une note ? (facultatif) : météo, avec qui, ce que tu as vu..."
            placeholderTextColor={couleurs.texteSecondaire}
            multiline
            style={{
              color: couleurs.texte,
              borderColor: couleurs.bordure,
              borderWidth: 1,
              borderRadius: 8,
              padding: 10,
              minHeight: 70,
              textAlignVertical: "top",
            }}
          />
          {envoi ? (
            <ActivityIndicator color={couleurs.texte} />
          ) : (
            <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
              <Bouton titre="Enregistrer" onPress={enregistrer} />
              <Pressable onPress={() => setOuvert(false)}>
                <Text style={{ color: couleurs.texteSecondaire }}>Annuler</Text>
              </Pressable>
            </View>
          )}
        </View>
      )}
      {message && <Text style={{ color: couleurs.texteSecondaire }}>{message}</Text>}
    </View>
  );
}
