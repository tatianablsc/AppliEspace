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
  Switch,
  View,
} from "react-native";
import { listerRelations } from "../api/amis";
import { DonneesMessage, envoyerMessage, TypeMessage, Utilisateur } from "../api/messages";
import { Bouton, Carte, Champ, EnteteFenetre, Texte } from "../composants/ui";
import { useCompte } from "../compte/Compte";
import { ARRONDIS, ESPACES } from "../theme/design";
import { useModeNuit } from "../theme/ModeNuit";

type Props = {
  type: TypeMessage;
  donnees: DonneesMessage;
  apercu: string; // ce qu'on envoie, en une ligne : « Constellation : Orion »
  // Construit le texte du message, avec le prénom de l'ami s'il est connu.
  texte: (prenom: string | null) => string;
  petit?: boolean; // true : seulement l'icône (pour les listes)
};

// Bouton « Envoyer à un ami » : ouvre une fenêtre pour choisir un de ses
// amis et lui envoyer un message. Seuls les amis (demande acceptée)
// peuvent recevoir un message : c'est une règle de la base Supabase.
export default function BoutonEnvoyer({ type, donnees, apercu, texte, petit }: Props) {
  const { couleurs } = useModeNuit();
  const { session } = useCompte();
  const [ouvert, setOuvert] = useState(false);

  const [recherche, setRecherche] = useState("");
  const [amis, setAmis] = useState<Utilisateur[]>([]);
  const [chargementAmis, setChargementAmis] = useState(false);
  const [destinataire, setDestinataire] = useState<Utilisateur | null>(null);
  const [prenom, setPrenom] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  // Option « Cacher sous l'ISS » : le message ne s'ouvrira que pendant un
  // passage de l'ISS au-dessus du destinataire.
  const [sousIss, setSousIss] = useState(false);
  // Option « Cacher dans la constellation » (seulement quand on envoie une
  // constellation) : le message ne s'ouvrira que quand le destinataire
  // visera cette constellation avec le Viseur.
  const [dansConstellation, setDansConstellation] = useState(false);
  const nomConstellation = type === "constellation" ? (donnees as { nom: string }).nom : null;
  const [envoi, setEnvoi] = useState(false);

  // À l'ouverture de la fenêtre, on charge la liste de ses amis.
  useEffect(() => {
    if (!ouvert || !session) return;
    setChargementAmis(true);
    listerRelations(session.user.id)
      .then((relations) =>
        setAmis(
          relations
            .filter((r) => r.etat === "ami")
            .map((r) => ({ id: r.autreId, pseudo: r.autrePseudo }))
        )
      )
      .catch(() => setAmis([]))
      .finally(() => setChargementAmis(false));
  }, [ouvert]);

  // Le champ de recherche filtre la liste des amis déjà chargée.
  const amisAffiches = amis.filter((a) =>
    a.pseudo.toLowerCase().includes(recherche.trim().toLowerCase())
  );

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
    setDestinataire(null);
    setPrenom(null);
    setSousIss(false);
    setDansConstellation(false);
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
      await envoyerMessage({
        destinataireId: destinataire.id,
        type,
        contenu: message.trim(),
        donnees,
        cacheSousIss: sousIss,
        cacheConstellation: dansConstellation,
      });
      setOuvert(false);
      Alert.alert(
        "Envoyé",
        sousIss
          ? `Ton message est caché sous l'ISS : ${destinataire.pseudo} pourra l'ouvrir au prochain passage de l'ISS au-dessus de chez lui.`
          : dansConstellation
            ? `Ton message est caché dans ${nomConstellation} : ${destinataire.pseudo} devra viser ${nomConstellation} avec le Viseur pour l'ouvrir.`
            : `Ton message est parti chez ${destinataire.pseudo}.`
      );
    } catch (e) {
      Alert.alert("Envoyer", e instanceof Error ? e.message : "Une erreur est survenue.");
    } finally {
      setEnvoi(false);
    }
  }

  // Le titre d'une étape : un rond avec le numéro, puis le texte.
  function etape(numero: number, titre: string) {
    return (
      <View style={{ flexDirection: "row", alignItems: "center", gap: ESPACES.s, marginTop: ESPACES.s }}>
        <View
          style={{
            width: 24,
            height: 24,
            borderRadius: ARRONDIS.rond,
            backgroundColor: couleurs.accent,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Texte variante="petit" couleur={couleurs.texteSurAccent} style={{ lineHeight: undefined }}>
            {numero}
          </Texte>
        </View>
        <Texte variante="sousTitre">{titre}</Texte>
      </View>
    );
  }

  return (
    <>
      {petit ? (
        <Pressable onPress={ouvrir} hitSlop={10} accessibilityLabel="Envoyer à un ami">
          <Ionicons name="paper-plane-outline" size={20} color={couleurs.accentTexte} />
        </Pressable>
      ) : (
        <Bouton titre="Envoyer à un ami" icone="paper-plane-outline" variante="secondaire" onPress={ouvrir} />
      )}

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
          <EnteteFenetre titre="Envoyer à un ami" onFermer={() => setOuvert(false)} />

          <View style={{ padding: ESPACES.m, gap: ESPACES.m, flex: 1 }}>
            <Carte couleurBord={couleurs.accentTexte}>
              <Texte variante="etiquette">Tu envoies</Texte>
              <Texte variante="gras">{apercu}</Texte>
            </Carte>

            {/* Étape 1 : choisir le destinataire par son pseudo */}
            {etape(1, "À qui ?")}
            {destinataire ? (
              <Carte style={{ flexDirection: "row", alignItems: "center", gap: ESPACES.s }}>
                <Ionicons name="person-circle" size={32} color={couleurs.accentTexte} />
                <Texte variante="gras" style={{ flex: 1 }}>
                  {destinataire.pseudo}
                </Texte>
                <Bouton titre="Changer" variante="discret" petit onPress={() => setDestinataire(null)} />
              </Carte>
            ) : (
              <>
                <Champ
                  value={recherche}
                  onChangeText={setRecherche}
                  placeholder="Chercher parmi tes amis"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
                {chargementAmis && <ActivityIndicator color={couleurs.accentTexte} />}
                <FlatList
                  data={amisAffiches}
                  keyExtractor={(u) => u.id}
                  keyboardShouldPersistTaps="handled"
                  style={{ maxHeight: 240 }}
                  contentContainerStyle={{ gap: ESPACES.s }}
                  ListEmptyComponent={
                    chargementAmis ? undefined : (
                      <Texte variante="petit">
                        {amis.length === 0
                          ? "Tu n'as pas encore d'ami. Ajoute-en dans Mon compte, onglet Amis."
                          : "Aucun ami ne correspond."}
                      </Texte>
                    )
                  }
                  renderItem={({ item }) => (
                    <Carte
                      onPress={() => setDestinataire(item)}
                      style={{ flexDirection: "row", alignItems: "center", gap: ESPACES.s, paddingVertical: 12 }}
                    >
                      <Ionicons name="person-circle-outline" size={26} color={couleurs.texteSecondaire} />
                      <Texte style={{ flex: 1 }}>{item.pseudo}</Texte>
                      <Ionicons name="chevron-forward" size={18} color={couleurs.texteDiscret} />
                    </Carte>
                  )}
                />
              </>
            )}

            {/* Étape 2 : personnaliser le message avec son prénom */}
            {destinataire && (
              <>
                {etape(2, "Ton message")}
                <Bouton
                  titre={prenom ? `Prénom : ${prenom} (changer)` : "Ajouter son prénom depuis mes contacts"}
                  icone="people-outline"
                  variante="secondaire"
                  petit
                  onPress={choisirDansContacts}
                />
                <Champ value={message} onChangeText={setMessage} multiline />
                {/* Option : cacher le message sous l'ISS */}
                <Carte style={{ flexDirection: "row", alignItems: "center", gap: ESPACES.m }}>
                  <Ionicons name="lock-closed-outline" size={22} color={couleurs.lavande} />
                  <View style={{ flex: 1, gap: 2 }}>
                    <Texte variante="gras">Cacher sous l'ISS</Texte>
                    <Texte variante="petit">
                      Ton ami ne pourra l'ouvrir que pendant un passage de l'ISS au-dessus de chez lui.
                    </Texte>
                  </View>
                  <Switch
                    value={sousIss}
                    onValueChange={(valeur) => {
                      setSousIss(valeur);
                      // Un message ne peut être caché qu'à un seul endroit.
                      if (valeur) setDansConstellation(false);
                    }}
                    trackColor={{ true: couleurs.accent, false: couleurs.bordure }}
                    thumbColor={couleurs.texte}
                  />
                </Carte>
                {/* Option : cacher le message dans la constellation envoyée */}
                {nomConstellation && (
                  <Carte style={{ flexDirection: "row", alignItems: "center", gap: ESPACES.m }}>
                    <Ionicons name="sparkles-outline" size={22} color={couleurs.lavande} />
                    <View style={{ flex: 1, gap: 2 }}>
                      <Texte variante="gras">Cacher dans {nomConstellation}</Texte>
                      <Texte variante="petit">
                        Ton ami devra viser {nomConstellation} avec le Viseur pour l'ouvrir.
                      </Texte>
                    </View>
                    <Switch
                      value={dansConstellation}
                      onValueChange={(valeur) => {
                        setDansConstellation(valeur);
                        if (valeur) setSousIss(false);
                      }}
                      trackColor={{ true: couleurs.accent, false: couleurs.bordure }}
                      thumbColor={couleurs.texte}
                    />
                  </Carte>
                )}
                <Bouton
                  titre={`Envoyer à ${destinataire.pseudo}`}
                  icone="paper-plane"
                  onPress={envoyer}
                  chargement={envoi}
                  large
                />
              </>
            )}
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </>
  );
}
