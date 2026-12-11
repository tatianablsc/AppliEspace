import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from "react-native";
import { Bouton, Carte, Champ, Chargement, Onglets, Texte } from "../composants/ui";
import { useCompte } from "../compte/Compte";
import Amis from "./Amis";
import Carnet from "./Carnet";
import Messagerie from "./Messagerie";
import { ARRONDIS, ESPACES, POLICES, TAILLES } from "../theme/design";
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
    return <Chargement />;
  }

  // ----- Connecté : on affiche le compte -----
  if (session) {
    // Les infos du compte sont affichées en haut de chaque onglet.
    const initiale = (pseudo ?? "?").charAt(0).toUpperCase();
    const infosCompte = (
      <View style={{ gap: ESPACES.m }}>
        <Carte style={{ flexDirection: "row", alignItems: "center", gap: ESPACES.m }}>
          {/* Rond avec la première lettre du pseudo */}
          <View
            style={{
              width: 56,
              height: 56,
              borderRadius: ARRONDIS.rond,
              backgroundColor: couleurs.accent,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Texte variante="grandTitre" couleur={couleurs.texteSurAccent}>
              {initiale}
            </Texte>
          </View>

          <View style={{ flex: 1, gap: 2 }}>
            {nouveauPseudo === null ? (
              <View style={{ flexDirection: "row", alignItems: "center", gap: ESPACES.s }}>
                <Texte variante="titre" numberOfLines={1} style={{ flexShrink: 1 }}>
                  {pseudo ?? "…"}
                </Texte>
                <Pressable
                  onPress={() => setNouveauPseudo(pseudo ?? "")}
                  hitSlop={10}
                  accessibilityLabel="Changer de pseudo"
                >
                  <Ionicons name="pencil" size={16} color={couleurs.texteSecondaire} />
                </Pressable>
              </View>
            ) : (
              <Champ
                value={nouveauPseudo}
                onChangeText={setNouveauPseudo}
                autoCapitalize="none"
                autoCorrect={false}
                autoFocus
              />
            )}
            <Texte variante="petit" numberOfLines={1}>
              {session.user.email}
            </Texte>
          </View>
        </Carte>

        {nouveauPseudo !== null && (
          <View style={{ flexDirection: "row", gap: ESPACES.s }}>
            <Bouton
              titre="Enregistrer le pseudo"
              petit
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
            />
            <Bouton titre="Annuler" variante="discret" petit onPress={() => setNouveauPseudo(null)} />
          </View>
        )}
        {erreur && <Texte variante="petit" couleur={couleurs.danger}>{erreur}</Texte>}

        {/* Trois onglets : le carnet (avec les badges), les messages et les amis */}
        <Onglets
          options={[
            { valeur: "carnet", libelle: "Carnet" },
            { valeur: "messages", libelle: "Messages" },
            { valeur: "amis", libelle: "Amis" },
          ]}
          valeur={onglet}
          onChange={setOnglet}
        />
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
        {/* Barre du bas, toujours visible : se déconnecter */}
        <View
          style={{
            borderTopWidth: 1,
            borderTopColor: couleurs.bordure,
            paddingHorizontal: ESPACES.m,
            paddingVertical: ESPACES.s,
          }}
        >
          <Bouton
            titre="Se déconnecter"
            icone="log-out-outline"
            variante="discret"
            petit
            large
            onPress={() => deconnecter().catch((e) => setErreur(traduireErreur(e)))}
          />
        </View>
      </KeyboardAvoidingView>
    );
  }

  // ----- Pas connecté : formulaire de connexion ou d'inscription -----
  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={{ padding: ESPACES.l, gap: ESPACES.m, paddingBottom: ESPACES.l * 2 }}
        keyboardShouldPersistTaps="handled"
      >
        <View style={{ alignItems: "center", gap: ESPACES.s, marginBottom: ESPACES.s }}>
          <Ionicons name="sparkles-outline" size={32} color={couleurs.accentTexte} />
          <Texte variante="grandTitre" centre>
            {mode === "connexion" ? "Bon retour parmi les étoiles" : "Créer un compte"}
          </Texte>
          <Texte variante="petit" centre>
            Le compte est facultatif. Il sert à garder tes favoris et ton carnet
            d'observation, et à envoyer des messages à tes amis.
          </Texte>
        </View>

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
              gap: ESPACES.s,
              paddingVertical: 13,
              borderRadius: ARRONDIS.bouton,
              borderWidth: 1,
              borderColor: couleurs.bordure,
              backgroundColor: couleurs.carte,
              opacity: pressed ? 0.7 : 1,
            })}
          >
            <Ionicons name={s.icone} size={20} color={couleurs.texte} />
            <Texte variante="gras">Continuer avec {s.nom}</Texte>
          </Pressable>
        ))}

        {/* Séparateur « ou » entre les deux façons de se connecter */}
        <View style={{ flexDirection: "row", alignItems: "center", gap: ESPACES.s, marginVertical: ESPACES.xs }}>
          <View style={{ flex: 1, height: 1, backgroundColor: couleurs.bordure }} />
          <Texte variante="petit">ou avec ton e-mail</Texte>
          <View style={{ flex: 1, height: 1, backgroundColor: couleurs.bordure }} />
        </View>

        {mode === "inscription" && (
          <Champ
            placeholder="Pseudo (visible par les autres)"
            value={pseudoSaisi}
            onChangeText={setPseudoSaisi}
            autoCapitalize="none"
            autoCorrect={false}
          />
        )}
        <Champ
          placeholder="Adresse e-mail"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
          textContentType="emailAddress"
        />
        <Champ
          placeholder="Mot de passe (6 caractères minimum)"
          value={motDePasse}
          onChangeText={setMotDePasse}
          secureTextEntry
          textContentType={mode === "inscription" ? "newPassword" : "password"}
        />

        {erreur && <Texte variante="petit" couleur={couleurs.danger}>{erreur}</Texte>}
        {info && <Texte variante="petit" couleur={couleurs.positif}>{info}</Texte>}

        <Bouton
          titre={mode === "connexion" ? "Se connecter" : "Créer mon compte"}
          onPress={valider}
          chargement={envoi}
          large
        />

        <Pressable
          onPress={() => {
            setMode(mode === "connexion" ? "inscription" : "connexion");
            setErreur(null);
            setInfo(null);
          }}
          hitSlop={8}
        >
          <Texte variante="petit" centre>
            {mode === "connexion" ? "Pas encore de compte ? " : "Déjà un compte ? "}
            <Texte
              variante="petit"
              couleur={couleurs.accentTexte}
              style={{ fontFamily: POLICES.texteGras, fontSize: TAILLES.petit }}
            >
              {mode === "connexion" ? "Créer un compte" : "Se connecter"}
            </Texte>
          </Texte>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
