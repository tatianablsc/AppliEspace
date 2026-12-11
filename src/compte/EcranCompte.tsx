import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import Bouton from "../composants/Bouton";
import { useCompte } from "../compte/Compte";
import Amis from "./Amis";
import Carnet from "./Carnet";
import Messagerie from "./Messagerie";
import { useModeNuit } from "../theme/ModeNuit";

// Supabase renvoie ses erreurs en anglais : on traduit les plus courantes.
function traduireErreur(e: unknown): string {
  const message = e instanceof Error ? e.message : "";
  if (message.includes("Invalid login credentials")) return "E-mail ou mot de passe incorrect.";
  if (message.includes("already registered")) return "Un compte existe déjà avec cet e-mail.";
  if (message.includes("Email not confirmed"))
    return "Confirme d'abord ton adresse e-mail avec le lien reçu.";
  // Le pseudo est « unique » dans la table profils : si un autre compte l'a
  // déjà, la création du profil échoue et Supabase renvoie cette erreur.
  if (message.includes("Database error saving new user")) return "Ce pseudo est déjà pris.";
  if (message.includes("valid email") || message.includes("invalid format"))
    return "Cette adresse e-mail n'est pas valide.";
  if (message.includes("Network request failed")) return "Pas de connexion internet.";
  if (message.includes("provider is not enabled"))
    return "La connexion avec ce service n'est pas encore activée dans Supabase.";
  return message || "Une erreur est survenue.";
}

type Onglet = "carnet" | "messages" | "amis";

// ongletInitial : l'onglet affiché à l'ouverture (« messages » quand on
// touche l'enveloppe).
export default function EcranCompte({ ongletInitial = "carnet" }: { ongletInitial?: Onglet }) {
  const { couleurs } = useModeNuit();
  const {
    session,
    pseudo,
    chargement,
    inscrire,
    connecter,
    connecterAvec,
    changerPseudo,
    deconnecter,
  } = useCompte();
  // Modification du pseudo (null = pas en train de le modifier)
  const [nouveauPseudo, setNouveauPseudo] = useState<string | null>(null);

  const [mode, setMode] = useState<"connexion" | "inscription">("connexion");
  const [pseudoSaisi, setPseudoSaisi] = useState("");
  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  // Quand on est connecté : quelle partie du compte est affichée.
  const [onglet, setOnglet] = useState<Onglet>(ongletInitial);

  const styleChamp = {
    backgroundColor: couleurs.carte,
    color: couleurs.texte,
    borderColor: couleurs.bordure,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
  };

  // Vérifications faites dans l'appli, avant d'envoyer quoi que ce soit.
  function verifier(): string | null {
    if (mode === "inscription" && pseudoSaisi.trim().length < 3)
      return "Le pseudo doit faire au moins 3 caractères.";
    if (!email.includes("@")) return "Entre une adresse e-mail.";
    if (motDePasse.length < 6) return "Le mot de passe doit faire au moins 6 caractères.";
    return null;
  }

  async function valider() {
    setErreur(null);
    setInfo(null);
    const probleme = verifier();
    if (probleme) {
      setErreur(probleme);
      return;
    }

    setEnvoi(true);
    try {
      if (mode === "inscription") {
        const connecte = await inscrire(email.trim(), motDePasse, pseudoSaisi.trim());
        if (!connecte) {
          setInfo("Compte créé. Ouvre le lien reçu par e-mail, puis connecte-toi.");
          setMode("connexion");
        }
      } else {
        await connecter(email.trim(), motDePasse);
      }
      setMotDePasse("");
    } catch (e) {
      setErreur(traduireErreur(e));
    } finally {
      setEnvoi(false);
    }
  }

  if (chargement) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color={couleurs.texte} />
      </View>
    );
  }

  // ----- Connecté : on affiche le compte -----
  if (session) {
    // Les infos du compte sont affichées en haut du carnet d'observation.
    const infosCompte = (
      <View style={{ gap: 8 }}>
        <Text style={{ color: couleurs.texteSecondaire }}>Connectée en tant que</Text>
        {nouveauPseudo === null ? (
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <Text style={{ color: couleurs.texte, fontSize: 28, fontWeight: "bold" }}>
              {pseudo ?? "…"}
            </Text>
            <Pressable
              onPress={() => setNouveauPseudo(pseudo ?? "")}
              hitSlop={10}
              accessibilityLabel="Changer de pseudo"
            >
              <Ionicons name="pencil" size={18} color={couleurs.texteSecondaire} />
            </Pressable>
          </View>
        ) : (
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <TextInput
              value={nouveauPseudo}
              onChangeText={setNouveauPseudo}
              autoCapitalize="none"
              autoCorrect={false}
              autoFocus
              style={[styleChamp, { flex: 1 }]}
            />
            <Pressable
              onPress={() => {
                const valeur = nouveauPseudo.trim();
                if (valeur.length < 3) {
                  setErreur("Le pseudo doit faire au moins 3 caractères.");
                  return;
                }
                changerPseudo(valeur)
                  .then(() => {
                    setNouveauPseudo(null);
                    setErreur(null);
                  })
                  .catch((e) => setErreur(traduireErreur(e)));
              }}
              hitSlop={10}
            >
              <Text style={{ color: couleurs.accent, fontWeight: "bold" }}>OK</Text>
            </Pressable>
            <Pressable onPress={() => setNouveauPseudo(null)} hitSlop={10}>
              <Text style={{ color: couleurs.texteSecondaire }}>Annuler</Text>
            </Pressable>
          </View>
        )}
        <Text style={{ color: couleurs.texteSecondaire }}>{session.user.email}</Text>
        <Bouton
          titre="Se déconnecter"
          onPress={() => deconnecter().catch((e) => setErreur(traduireErreur(e)))}
          style={{ alignSelf: "flex-start", marginTop: 8 }}
        />
        {erreur && <Text style={{ color: "#FF3B30" }}>{erreur}</Text>}

        {/* Deux onglets : le carnet (avec les badges) et les messages */}
        <View
          style={{
            flexDirection: "row",
            backgroundColor: couleurs.carte,
            borderRadius: 10,
            padding: 4,
            marginTop: 12,
          }}
        >
          {(["carnet", "messages", "amis"] as const).map((o) => {
            const actif = onglet === o;
            return (
              <Pressable
                key={o}
                onPress={() => setOnglet(o)}
                style={{
                  flex: 1,
                  paddingVertical: 8,
                  borderRadius: 8,
                  alignItems: "center",
                  backgroundColor: actif ? couleurs.accent : "transparent",
                }}
              >
                <Text
                  style={{
                    color: actif ? couleurs.texteSurAccent : couleurs.texte,
                    fontWeight: "bold",
                  }}
                >
                  {o === "carnet" ? "Carnet" : o === "messages" ? "Messages" : "Amis"}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    );

    return (
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {onglet === "carnet" && <Carnet entete={infosCompte} />}
        {onglet === "messages" && <Messagerie entete={infosCompte} />}
        {onglet === "amis" && <Amis entete={infosCompte} />}
      </KeyboardAvoidingView>
    );
  }

  // ----- Pas connecté : formulaire de connexion ou d'inscription -----
  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={{ padding: 24, gap: 14 }} keyboardShouldPersistTaps="handled">
        <Text style={{ color: couleurs.texte, fontSize: 24, fontWeight: "bold" }}>
          {mode === "connexion" ? "Connexion" : "Créer un compte"}
        </Text>
        <Text style={{ color: couleurs.texteSecondaire }}>
          Le compte est facultatif. Il sert à garder tes favoris et ton carnet
          d'observation, et à envoyer des messages à d'autres utilisateurs.
        </Text>

        {/* Connexion avec un compte existant : pas de mot de passe à créer */}
        {(
          [
            { service: "google", nom: "Google", icone: "logo-google" },
            { service: "github", nom: "GitHub", icone: "logo-github" },
          ] as const
        ).map((s) => (
          <Pressable
            key={s.service}
            disabled={envoi}
            onPress={async () => {
              setErreur(null);
              setEnvoi(true);
              try {
                await connecterAvec(s.service);
              } catch (e) {
                setErreur(traduireErreur(e));
              } finally {
                setEnvoi(false);
              }
            }}
            style={({ pressed }) => ({
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: 10,
              paddingVertical: 12,
              borderRadius: 8,
              borderWidth: 1,
              borderColor: couleurs.bordure,
              backgroundColor: couleurs.carte,
              opacity: pressed ? 0.7 : 1,
            })}
          >
            <Ionicons name={s.icone} size={20} color={couleurs.texte} />
            <Text style={{ color: couleurs.texte, fontWeight: "bold" }}>Continuer avec {s.nom}</Text>
          </Pressable>
        ))}

        {/* Séparateur « ou » entre les deux façons de se connecter */}
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10, marginVertical: 4 }}>
          <View style={{ flex: 1, height: 1, backgroundColor: couleurs.bordure }} />
          <Text style={{ color: couleurs.texteSecondaire }}>ou avec ton e-mail</Text>
          <View style={{ flex: 1, height: 1, backgroundColor: couleurs.bordure }} />
        </View>

        {mode === "inscription" && (
          <TextInput
            style={styleChamp}
            placeholder="Pseudo (visible par les autres)"
            placeholderTextColor={couleurs.texteSecondaire}
            value={pseudoSaisi}
            onChangeText={setPseudoSaisi}
            autoCapitalize="none"
            autoCorrect={false}
          />
        )}
        <TextInput
          style={styleChamp}
          placeholder="Adresse e-mail"
          placeholderTextColor={couleurs.texteSecondaire}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
          textContentType="emailAddress"
        />
        <TextInput
          style={styleChamp}
          placeholder="Mot de passe (6 caractères minimum)"
          placeholderTextColor={couleurs.texteSecondaire}
          value={motDePasse}
          onChangeText={setMotDePasse}
          secureTextEntry
          textContentType={mode === "inscription" ? "newPassword" : "password"}
        />

        {erreur && <Text style={{ color: "#FF3B30" }}>{erreur}</Text>}
        {info && <Text style={{ color: "#34C759" }}>{info}</Text>}

        {envoi ? (
          <ActivityIndicator color={couleurs.texte} />
        ) : (
          <Bouton
            titre={mode === "connexion" ? "Se connecter" : "Créer mon compte"}
            onPress={valider}
            style={{ alignItems: "center" }}
          />
        )}

        <Pressable
          onPress={() => {
            setMode(mode === "connexion" ? "inscription" : "connexion");
            setErreur(null);
            setInfo(null);
          }}
        >
          <Text style={{ color: couleurs.texteSecondaire, textAlign: "center" }}>
            {mode === "connexion"
              ? "Pas encore de compte ? Créer un compte"
              : "Déjà un compte ? Se connecter"}
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
