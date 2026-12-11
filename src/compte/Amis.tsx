import { Ionicons } from "@expo/vector-icons";
import { ReactElement, useEffect, useState } from "react";
import { ActivityIndicator, Alert, FlatList, Pressable, Text, TextInput, View } from "react-native";
import {
  accepterDemande,
  demanderEnAmi,
  listerRelations,
  Relation,
  supprimerRelation,
} from "../api/amis";
import { chercherUtilisateurs, Utilisateur } from "../api/messages";
import Bouton from "../composants/Bouton";
import { useModeNuit } from "../theme/ModeNuit";
import { useCompte } from "./Compte";

// Une seule FlatList affiche tout : des titres de partie, les résultats de
// recherche et les relations. Chaque ligne a un « type » qui dit comment
// l'afficher.
type Ligne =
  | { type: "titre"; cle: string; texte: string }
  | { type: "resultat"; cle: string; utilisateur: Utilisateur }
  | { type: "relation"; cle: string; relation: Relation }
  | { type: "vide"; cle: string; texte: string };

// L'onglet Amis de Mon compte : demandes reçues, amis, demandes envoyées,
// et une recherche par pseudo pour ajouter quelqu'un.
export default function Amis({ entete }: { entete: ReactElement }) {
  const { couleurs, modeNuit } = useModeNuit();
  const { session } = useCompte();
  const monId = session?.user.id ?? "";

  const [relations, setRelations] = useState<Relation[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState<string | null>(null);
  const [recherche, setRecherche] = useState("");
  const [resultats, setResultats] = useState<Utilisateur[]>([]);
  const [occupe, setOccupe] = useState<string | null>(null); // id en cours de traitement

  const violet = modeNuit ? couleurs.texte : "#AF52DE";
  const vert = modeNuit ? couleurs.texte : "#34C759";
  const rose = modeNuit ? couleurs.texte : "#FF2D55";

  function charger() {
    setChargement(true);
    setErreur(null);
    listerRelations(monId)
      .then(setRelations)
      .catch((e) => setErreur(e instanceof Error ? e.message : "Erreur de chargement."))
      .finally(() => setChargement(false));
  }

  useEffect(() => {
    charger();
  }, []);

  // Recherche 300 ms après la dernière lettre tapée.
  useEffect(() => {
    const minuteur = setTimeout(() => {
      chercherUtilisateurs(recherche, monId)
        .then(setResultats)
        .catch(() => setResultats([]));
    }, 300);
    return () => clearTimeout(minuteur);
  }, [recherche]);

  // Lance une action (ajouter, accepter...), puis recharge la liste.
  async function agir(cle: string, action: () => Promise<void>) {
    setOccupe(cle);
    try {
      await action();
      charger();
    } catch (e) {
      Alert.alert("Amis", e instanceof Error ? e.message : "Une erreur est survenue.");
    } finally {
      setOccupe(null);
    }
  }

  function confirmerSuppression(r: Relation) {
    const texte =
      r.etat === "ami"
        ? `Retirer ${r.autrePseudo} de tes amis ?`
        : r.etat === "demande_recue"
          ? `Refuser la demande de ${r.autrePseudo} ?`
          : `Annuler ta demande à ${r.autrePseudo} ?`;
    Alert.alert("Amis", texte, [
      { text: "Non", style: "cancel" },
      { text: "Oui", style: "destructive", onPress: () => agir(`r${r.id}`, () => supprimerRelation(r.id)) },
    ]);
  }

  // Construction de la liste des lignes à afficher.
  const recues = relations.filter((r) => r.etat === "demande_recue");
  const amis = relations.filter((r) => r.etat === "ami");
  const envoyees = relations.filter((r) => r.etat === "demande_envoyee");
  const lignes: Ligne[] = [];
  if (recherche.trim().length >= 2) {
    lignes.push({ type: "titre", cle: "t-recherche", texte: "Résultats de la recherche" });
    if (resultats.length === 0) lignes.push({ type: "vide", cle: "v-recherche", texte: "Aucun utilisateur trouvé." });
    resultats.forEach((u) => lignes.push({ type: "resultat", cle: `u${u.id}`, utilisateur: u }));
  }
  if (recues.length > 0) {
    lignes.push({ type: "titre", cle: "t-recues", texte: `Demandes reçues (${recues.length})` });
    recues.forEach((r) => lignes.push({ type: "relation", cle: `r${r.id}`, relation: r }));
  }
  lignes.push({ type: "titre", cle: "t-amis", texte: `Mes amis (${amis.length})` });
  if (amis.length === 0 && !chargement) {
    lignes.push({ type: "vide", cle: "v-amis", texte: "Pas encore d'ami. Cherche un pseudo ci-dessus pour envoyer une demande." });
  }
  amis.forEach((r) => lignes.push({ type: "relation", cle: `r${r.id}`, relation: r }));
  if (envoyees.length > 0) {
    lignes.push({ type: "titre", cle: "t-envoyees", texte: "Demandes envoyées" });
    envoyees.forEach((r) => lignes.push({ type: "relation", cle: `r${r.id}`, relation: r }));
  }

  const enteteComplet = (
    <View style={{ gap: 12, marginBottom: 4 }}>
      {entete}
      <Text style={{ color: couleurs.texte, fontSize: 22, fontWeight: "bold", marginTop: 8 }}>
        Mes amis
      </Text>
      <Text style={{ color: couleurs.texteSecondaire }}>
        Tu ne peux envoyer des messages qu'à tes amis. Une demande d'ami doit être acceptée
        par l'autre personne.
      </Text>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          borderColor: couleurs.bordure,
          borderWidth: 1,
          borderRadius: 8,
          paddingHorizontal: 10,
        }}
      >
        <Ionicons name="search" size={18} color={couleurs.texteSecondaire} />
        <TextInput
          value={recherche}
          onChangeText={setRecherche}
          placeholder="Ajouter un ami : tape son pseudo"
          placeholderTextColor={couleurs.texteSecondaire}
          autoCapitalize="none"
          autoCorrect={false}
          style={{ flex: 1, color: couleurs.texte, paddingVertical: 10 }}
        />
      </View>
      {chargement && <ActivityIndicator color={couleurs.texte} />}
      {erreur && (
        <View style={{ gap: 8, alignItems: "flex-start" }}>
          <Text style={{ color: couleurs.texte }}>{erreur}</Text>
          <Bouton titre="Réessayer" onPress={charger} />
        </View>
      )}
    </View>
  );

  // Petit bouton arrondi coloré (Ajouter, Accepter...).
  function pastille(texte: string, couleur: string, onPress: () => void) {
    return (
      <Pressable
        onPress={onPress}
        style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 14, backgroundColor: couleur }}
      >
        <Text style={{ color: couleurs.fond, fontWeight: "bold" }}>{texte}</Text>
      </Pressable>
    );
  }

  return (
    <FlatList
      data={lignes}
      keyExtractor={(l) => l.cle}
      ListHeaderComponent={enteteComplet}
      contentContainerStyle={{ padding: 24, gap: 8, paddingBottom: 40 }}
      keyboardShouldPersistTaps="handled"
      onRefresh={charger}
      refreshing={false}
      renderItem={({ item }) => {
        if (item.type === "titre") {
          return (
            <Text style={{ color: violet, fontWeight: "bold", marginTop: 12 }}>
              {item.texte.toUpperCase()}
            </Text>
          );
        }
        if (item.type === "vide") {
          return <Text style={{ color: couleurs.texteSecondaire }}>{item.texte}</Text>;
        }

        // Ligne d'un utilisateur : icône, pseudo, et à droite l'action possible.
        let pseudo: string;
        let droite: ReactElement | null = null;
        let appuiLong: (() => void) | undefined;

        if (item.type === "resultat") {
          pseudo = item.utilisateur.pseudo;
          const existante = relations.find((r) => r.autreId === item.utilisateur.id);
          if (existante) {
            const etiquette =
              existante.etat === "ami" ? "Ami" : existante.etat === "demande_envoyee" ? "Demande envoyée" : "Te demande en ami";
            droite = <Text style={{ color: couleurs.texteSecondaire }}>{etiquette}</Text>;
          } else {
            droite = pastille("Ajouter", violet, () =>
              agir(item.cle, () => demanderEnAmi(item.utilisateur.id))
            );
          }
        } else {
          const r = item.relation;
          pseudo = r.autrePseudo;
          appuiLong = () => confirmerSuppression(r);
          if (r.etat === "demande_recue") {
            droite = (
              <View style={{ flexDirection: "row", gap: 8 }}>
                {pastille("Accepter", vert, () => agir(item.cle, () => accepterDemande(r.id)))}
                {pastille("Refuser", rose, () => confirmerSuppression(r))}
              </View>
            );
          } else if (r.etat === "demande_envoyee") {
            droite = <Text style={{ color: couleurs.texteSecondaire }}>En attente</Text>;
          }
        }

        return (
          <Pressable
            onLongPress={appuiLong}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 10,
              backgroundColor: couleurs.carte,
              borderRadius: 12,
              padding: 12,
            }}
          >
            <Ionicons
              name={item.type === "relation" && item.relation.etat === "ami" ? "person-circle" : "person-circle-outline"}
              size={30}
              color={violet}
            />
            <Text style={{ color: couleurs.texte, fontWeight: "bold", flex: 1 }}>{pseudo}</Text>
            {occupe === item.cle ? <ActivityIndicator color={couleurs.texte} /> : droite}
          </Pressable>
        );
      }}
      ListFooterComponent={
        amis.length > 0 ? (
          <Text style={{ color: couleurs.texteSecondaire, fontSize: 12, marginTop: 12 }}>
            Appui long sur un ami pour le retirer de ta liste.
          </Text>
        ) : undefined
      }
    />
  );
}
