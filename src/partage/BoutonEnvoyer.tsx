import { Contact } from "expo-contacts";
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  chercherUtilisateurs,
  DonneesMessage,
  envoyerMessage,
  TypeMessage,
  Utilisateur,
} from "../api/messages";
import Bouton from "../composants/Bouton";
import { useCompte } from "../compte/Compte";
import { useModeNuit } from "../theme/ModeNuit";

type Props = {
  type: TypeMessage;
  donnees: DonneesMessage;
  apercu: string; // ce qu'on envoie, en une ligne : « Constellation : Orion »
  // Construit le texte du message, avec le prénom de l'ami s'il est connu.
  texte: (prenom: string | null) => string;
  petit?: boolean; // true : seulement l'icône (pour les listes)
};

// Bouton « Envoyer à un ami » : ouvre une fenêtre pour choisir un autre
// utilisateur de l'appli et lui envoyer un message.
export default function BoutonEnvoyer({ type, donnees, apercu, texte, petit }: Props) {
  const { couleurs, modeNuit } = useModeNuit();
  const { session } = useCompte();
  const marges = useSafeAreaInsets();
  const [ouvert, setOuvert] = useState(false);

  const [recherche, setRecherche] = useState("");
  const [resultats, setResultats] = useState<Utilisateur[]>([]);
  const [destinataire, setDestinataire] = useState<Utilisateur | null>(null);
  const [prenom, setPrenom] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [envoi, setEnvoi] = useState(false);

  const couleurAccent = modeNuit ? couleurs.texte : "#AF52DE";

  // On cherche les pseudos pendant que l'utilisateur tape, mais 300 ms
  // après sa dernière touche, pour ne pas envoyer une requête par lettre.
  useEffect(() => {
    if (!session || destinataire) return;
    const minuteur = setTimeout(() => {
      chercherUtilisateurs(recherche, session.user.id)
        .then(setResultats)
        .catch(() => setResultats([]));
    }, 300);
    return () => clearTimeout(minuteur);
  }, [recherche, destinataire]);

  // Quand le prénom change, le texte proposé est recalculé.
  useEffect(() => {
    setMessage(texte(prenom));
  }, [prenom, ouvert]);

  function ouvrir() {
    if (!session) {
      Alert.alert(
        "Envoyer à un ami",
        "Connecte-toi pour envoyer des messages : touche l'icône de profil en haut à gauche."
      );
      return;
    }
    setRecherche("");
    setResultats([]);
    setDestinataire(null);
    setPrenom(null);
    setOuvert(true);
  }

  // Le prénom vient des contacts du téléphone, choisi au moment de l'envoi.
  async function choisirDansContacts() {
    try {
      const contact = await Contact.presentPicker();
      if (!contact) return; // l'utilisateur a annulé
      const prenomContact = await contact.getGivenName();
      if (prenomContact) setPrenom(prenomContact);
    } catch {
      Alert.alert("Contacts", "Impossible d'ouvrir tes contacts. Vérifie l'autorisation dans les réglages.");
    }
  }

  async function envoyer() {
    if (!destinataire) return;
    if (message.trim().length === 0) {
      Alert.alert("Envoyer", "Le message est vide.");
      return;
    }
    setEnvoi(true);
    try {
      await envoyerMessage({ destinataireId: destinataire.id, type, contenu: message.trim(), donnees });
      setOuvert(false);
      Alert.alert("Envoyé", `Ton message est parti chez ${destinataire.pseudo}.`);
    } catch (e) {
      Alert.alert("Envoyer", e instanceof Error ? e.message : "Une erreur est survenue.");
    } finally {
      setEnvoi(false);
    }
  }

  const styleChamp = {
    color: couleurs.texte,
    borderColor: couleurs.bordure,
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
  };

  return (
    <>
      <Pressable
        onPress={ouvrir}
        hitSlop={10}
        style={{ flexDirection: "row", alignItems: "center", gap: 8, alignSelf: "flex-start" }}
        accessibilityLabel="Envoyer à un ami"
      >
        <Ionicons name="paper-plane-outline" size={petit ? 20 : 24} color={couleurAccent} />
        {!petit && <Text style={{ color: couleurAccent, fontWeight: "bold" }}>Envoyer à un ami</Text>}
      </Pressable>

      <Modal
        visible={ouvert}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setOuvert(false)}
      >
        <KeyboardAvoidingView
          style={{ flex: 1, backgroundColor: couleurs.fond }}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              paddingHorizontal: 16,
              paddingTop: Platform.OS === "ios" ? 16 : marges.top + 8,
              paddingBottom: 8,
              borderBottomWidth: 1,
              borderBottomColor: couleurs.bordure,
            }}
          >
            <Text style={{ color: couleurs.texte, fontSize: 17, fontWeight: "bold" }}>
              Envoyer à un ami
            </Text>
            <Pressable onPress={() => setOuvert(false)} hitSlop={10}>
              <Text style={{ color: couleurAccent, fontSize: 17 }}>Fermer</Text>
            </Pressable>
          </View>

          <View style={{ padding: 16, gap: 12, flex: 1 }}>
            <View style={{ backgroundColor: couleurs.carte, borderRadius: 12, padding: 12 }}>
              <Text style={{ color: couleurs.texteSecondaire, fontSize: 12 }}>TU ENVOIES</Text>
              <Text style={{ color: couleurs.texte, fontWeight: "bold" }}>{apercu}</Text>
            </View>

            {/* Étape 1 : choisir le destinataire par son pseudo */}
            <Text style={{ color: couleurAccent, fontWeight: "bold" }}>1. À qui ?</Text>
            {destinataire ? (
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <Ionicons name="person-circle" size={28} color={couleurAccent} />
                <Text style={{ color: couleurs.texte, fontWeight: "bold", flex: 1 }}>
                  {destinataire.pseudo}
                </Text>
                <Pressable onPress={() => setDestinataire(null)}>
                  <Text style={{ color: couleurs.texteSecondaire }}>Changer</Text>
                </Pressable>
              </View>
            ) : (
              <>
                <TextInput
                  value={recherche}
                  onChangeText={setRecherche}
                  placeholder="Pseudo de ton ami (2 lettres minimum)"
                  placeholderTextColor={couleurs.texteSecondaire}
                  autoCapitalize="none"
                  autoCorrect={false}
                  style={styleChamp}
                />
                <FlatList
                  data={resultats}
                  keyExtractor={(u) => u.id}
                  keyboardShouldPersistTaps="handled"
                  style={{ maxHeight: 220 }}
                  ListEmptyComponent={
                    recherche.trim().length >= 2 ? (
                      <Text style={{ color: couleurs.texteSecondaire }}>Aucun utilisateur trouvé.</Text>
                    ) : undefined
                  }
                  renderItem={({ item }) => (
                    <Pressable
                      onPress={() => setDestinataire(item)}
                      style={{ flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 8 }}
                    >
                      <Ionicons name="person-circle-outline" size={24} color={couleurs.texteSecondaire} />
                      <Text style={{ color: couleurs.texte }}>{item.pseudo}</Text>
                    </Pressable>
                  )}
                />
              </>
            )}

            {/* Étape 2 : personnaliser le message avec son prénom */}
            {destinataire && (
              <>
                <Text style={{ color: couleurAccent, fontWeight: "bold" }}>2. Ton message</Text>
                <Pressable
                  onPress={choisirDansContacts}
                  style={{ flexDirection: "row", alignItems: "center", gap: 8, alignSelf: "flex-start" }}
                >
                  <Ionicons name="people-outline" size={20} color={couleurAccent} />
                  <Text style={{ color: couleurAccent }}>
                    {prenom ? `Prénom : ${prenom} (changer)` : "Ajouter son prénom depuis mes contacts"}
                  </Text>
                </Pressable>
                <TextInput
                  value={message}
                  onChangeText={setMessage}
                  multiline
                  style={[styleChamp, { minHeight: 90, textAlignVertical: "top" }]}
                />
                {envoi ? (
                  <ActivityIndicator color={couleurs.texte} />
                ) : (
                  <Bouton titre={`Envoyer à ${destinataire.pseudo}`} onPress={envoyer} />
                )}
              </>
            )}
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </>
  );
}
