import { Ionicons } from "@expo/vector-icons";
import { ReactElement, useEffect, useState } from "react";
import { ActivityIndicator, Alert, FlatList, View } from "react-native";
import {
  accepterDemande,
  demanderEnAmi,
  listerRelations,
  Relation,
  supprimerRelation,
} from "../api/amis";
import { chercherUtilisateurs, Utilisateur } from "../api/messages";
import { Bouton, Carte, Champ, EtatVide, Texte } from "../composants/ui";
import { ESPACES } from "../theme/design";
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
  const { couleurs } = useModeNuit();
  const { session } = useCompte();
  const monId = session?.user.id ?? "";

  const [relations, setRelations] = useState<Relation[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState<string | null>(null);
  const [recherche, setRecherche] = useState("");
  const [resultats, setResultats] = useState<Utilisateur[]>([]);
  const [occupe, setOccupe] = useState<string | null>(null); // id en cours de traitement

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
    <View style={{ gap: ESPACES.s, marginBottom: ESPACES.xs }}>
      {entete}
      <Texte variante="titre" style={{ marginTop: ESPACES.s }}>
        Mes amis
      </Texte>
      <Texte variante="petit">
        Tu ne peux envoyer des messages qu'à tes amis. Une demande d'ami doit être acceptée
        par l'autre personne.
      </Texte>
      <View style={{ justifyContent: "center" }}>
        <Champ
          value={recherche}
          onChangeText={setRecherche}
          placeholder="Ajouter un ami : tape son pseudo"
          autoCapitalize="none"
          autoCorrect={false}
          style={{ paddingLeft: 42 }}
        />
        {/* La loupe, posée par-dessus le champ à gauche */}
        <Ionicons
          name="search"
          size={18}
          color={couleurs.texteDiscret}
          style={{ position: "absolute", left: ESPACES.m }}
          pointerEvents="none"
        />
      </View>
      {chargement && <ActivityIndicator color={couleurs.accentTexte} />}
      {erreur && (
        <EtatVide
          icone="cloud-offline-outline"
          titre="Impossible de charger tes amis"
          texte={erreur}
          action={{ titre: "Réessayer", onPress: charger }}
        />
      )}
    </View>
  );

  return (
    <FlatList
      data={lignes}
      keyExtractor={(l) => l.cle}
      ListHeaderComponent={enteteComplet}
      contentContainerStyle={{ padding: ESPACES.m, gap: ESPACES.s, paddingBottom: ESPACES.l * 2 }}
      keyboardShouldPersistTaps="handled"
      onRefresh={charger}
      refreshing={false}
      renderItem={({ item }) => {
        if (item.type === "titre") {
          return (
            <Texte variante="etiquette" style={{ marginTop: ESPACES.m }}>
              {item.texte}
            </Texte>
          );
        }
        if (item.type === "vide") {
          return <Texte variante="petit">{item.texte}</Texte>;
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
            droite = <Texte variante="petit">{etiquette}</Texte>;
          } else {
            droite = (
              <Bouton
                titre="Ajouter"
                icone="person-add-outline"
                petit
                onPress={() => agir(item.cle, () => demanderEnAmi(item.utilisateur.id))}
              />
            );
          }
        } else {
          const r = item.relation;
          pseudo = r.autrePseudo;
          appuiLong = () => confirmerSuppression(r);
          if (r.etat === "demande_recue") {
            droite = (
              <View style={{ flexDirection: "row", gap: ESPACES.s }}>
                <Bouton titre="Accepter" petit onPress={() => agir(item.cle, () => accepterDemande(r.id))} />
                <Bouton titre="Refuser" variante="discret" petit onPress={() => confirmerSuppression(r)} />
              </View>
            );
          } else if (r.etat === "demande_envoyee") {
            droite = <Texte variante="petit">En attente</Texte>;
          }
        }

        const estAmi = item.type === "relation" && item.relation.etat === "ami";
        return (
          <Carte
            onLongPress={appuiLong}
            style={{ flexDirection: "row", alignItems: "center", gap: ESPACES.m, paddingVertical: 12 }}
          >
            <Ionicons
              name={estAmi ? "person-circle" : "person-circle-outline"}
              size={34}
              color={estAmi ? couleurs.accentTexte : couleurs.texteSecondaire}
            />
            <Texte variante="gras" style={{ flex: 1 }} numberOfLines={1}>
              {pseudo}
            </Texte>
            {occupe === item.cle ? <ActivityIndicator color={couleurs.accentTexte} /> : droite}
          </Carte>
        );
      }}
      ListFooterComponent={
        amis.length > 0 ? (
          <Texte variante="petit" couleur={couleurs.texteDiscret} style={{ marginTop: ESPACES.m }}>
            Appui long sur un ami pour le retirer de ta liste.
          </Texte>
        ) : undefined
      }
    />
  );
}
