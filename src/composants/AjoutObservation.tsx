import { useEffect, useState } from "react";
import { View } from "react-native";
import { getMaPosition } from "../api/localisation";
import { ajouterObservation, Categorie } from "../api/observations";
import { useCompte } from "../compte/Compte";
import { ESPACES } from "../theme/design";
import { useModeNuit } from "../theme/ModeNuit";
import { Bouton, Carte, Champ, Texte } from "./ui";

type Props = {
  categorie: Categorie;
  objet: string; // le nom de ce qu'on a observé
};

// Bouton « Je l'ai observé » : ajoute une ligne dans le carnet
// d'observation, avec une note facultative et la position GPS.
export default function AjoutObservation({ categorie, objet }: Props) {
  const { couleurs } = useModeNuit();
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
      <Texte variante="petit" style={{ width: "100%" }}>
        Connecte-toi pour noter tes observations dans ton carnet (icône de profil en haut à gauche).
      </Texte>
    );
  }

  return (
    // Quand le formulaire est ouvert, il prend toute la largeur.
    <View style={{ gap: ESPACES.s, width: ouvert || message ? "100%" : undefined }}>
      {!ouvert ? (
        <Bouton
          titre="Je l'ai observée"
          icone="checkmark-circle-outline"
          variante="secondaire"
          onPress={() => setOuvert(true)}
        />
      ) : (
        <Carte>
          <Texte variante="gras">Ajouter {objet} à ton carnet</Texte>
          <Champ
            value={note}
            onChangeText={setNote}
            placeholder="Une note ? (facultatif) : météo, avec qui, ce que tu as vu..."
            multiline
          />
          <View style={{ flexDirection: "row", gap: ESPACES.s, alignItems: "center" }}>
            <Bouton titre="Enregistrer" onPress={enregistrer} chargement={envoi} />
            <Bouton titre="Annuler" variante="discret" onPress={() => setOuvert(false)} />
          </View>
        </Carte>
      )}
      {message && (
        <Texte variante="petit" couleur={couleurs.positif}>
          {message}
        </Texte>
      )}
    </View>
  );
}
