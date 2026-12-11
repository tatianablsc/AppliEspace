import { Ionicons } from "@expo/vector-icons";
import { ReactElement, useEffect, useState } from "react";
import { ActivityIndicator, Alert, FlatList, View } from "react-native";
import { getMaPosition } from "../api/localisation";
import {
  ajouterObservation,
  Categorie,
  listerObservations,
  NOMS_CATEGORIES,
  Observation,
  supprimerObservation,
} from "../api/observations";
import { Bouton, Carte, Champ, EtatVide, Pastille, Texte } from "../composants/ui";
import { ARRONDIS, ESPACES } from "../theme/design";
import { Couleurs, useModeNuit } from "../theme/ModeNuit";
import Badges from "./Badges";

// Une icône et une couleur par catégorie, pour repérer d'un coup d'œil.
const STYLE_CATEGORIE: Record<Categorie, { icone: keyof typeof Ionicons.glyphMap; couleur: keyof Couleurs }> = {
  iss: { icone: "globe-outline", couleur: "positif" },
  planete: { icone: "planet-outline", couleur: "attention" },
  etoile: { icone: "star-outline", couleur: "accentTexte" },
  constellation: { icone: "sparkles-outline", couleur: "lavande" },
  autre: { icone: "eye-outline", couleur: "rose" },
};

const CATEGORIES: Categorie[] = ["iss", "planete", "etoile", "constellation", "autre"];

function formaterDate(iso: string): string {
  return new Date(iso).toLocaleString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// Le carnet d'observation : la liste de tout ce que l'utilisateur a
// observé, et un formulaire pour ajouter une observation à la main.
// « entete » est affiché tout en haut de la liste (les infos du compte).
export default function Carnet({ entete }: { entete: ReactElement }) {
  const { couleurs } = useModeNuit();
  const [observations, setObservations] = useState<Observation[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState<string | null>(null);

  // Formulaire d'ajout
  const [formulaire, setFormulaire] = useState(false);
  const [categorie, setCategorie] = useState<Categorie>("planete");
  const [objet, setObjet] = useState("");
  const [note, setNote] = useState("");
  const [envoi, setEnvoi] = useState(false);

  function charger() {
    setChargement(true);
    setErreur(null);
    listerObservations()
      .then(setObservations)
      .catch((e) => setErreur(e instanceof Error ? e.message : "Erreur de chargement."))
      .finally(() => setChargement(false));
  }

  useEffect(() => {
    charger();
  }, []);

  async function ajouter() {
    if (objet.trim().length === 0) {
      Alert.alert("Carnet", "Écris ce que tu as observé.");
      return;
    }
    setEnvoi(true);
    let latitude: number | undefined;
    let longitude: number | undefined;
    try {
      const lieu = await getMaPosition();
      latitude = lieu.latitude;
      longitude = lieu.longitude;
    } catch {
      // pas grave, on enregistre sans position
    }
    try {
      await ajouterObservation({ categorie, objet: objet.trim(), note, latitude, longitude });
      setObjet("");
      setNote("");
      setFormulaire(false);
      charger();
    } catch (e) {
      Alert.alert("Carnet", e instanceof Error ? e.message : "Une erreur est survenue.");
    } finally {
      setEnvoi(false);
    }
  }

  // Appui long sur une observation : on demande confirmation avant de supprimer.
  function demanderSuppression(observation: Observation) {
    Alert.alert("Supprimer cette observation ?", observation.objet, [
      { text: "Annuler", style: "cancel" },
      {
        text: "Supprimer",
        style: "destructive",
        onPress: () =>
          supprimerObservation(observation.id)
            .then(() => setObservations((liste) => liste.filter((o) => o.id !== observation.id)))
            .catch((e) => Alert.alert("Carnet", e instanceof Error ? e.message : "Erreur.")),
      },
    ]);
  }

  const enteteComplet = (
    <View style={{ gap: ESPACES.m, marginBottom: ESPACES.s }}>
      {entete}
      {!chargement && !erreur && <Badges observations={observations} />}
      <View style={{ marginTop: ESPACES.s, gap: ESPACES.xs }}>
        <Texte variante="titre">Mon carnet d'observation</Texte>
        <Texte variante="petit">
          {observations.length === 0
            ? "Tout ce que tu observes dans le ciel, noté avec la date et le lieu."
            : `${observations.length} observation${observations.length > 1 ? "s" : ""}. Appui long sur une ligne pour la supprimer.`}
        </Texte>
      </View>

      {!formulaire ? (
        <Bouton titre="Ajouter une observation" icone="add" onPress={() => setFormulaire(true)} large />
      ) : (
        <Carte couleurBord={couleurs.accentTexte}>
          <Texte variante="sousTitre">Qu'as-tu observé ?</Texte>
          {/* Les catégories, sous forme de pastilles à toucher */}
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: ESPACES.s }}>
            {CATEGORIES.map((c) => (
              <Pastille
                key={c}
                libelle={NOMS_CATEGORIES[c]}
                icone={STYLE_CATEGORIE[c].icone}
                couleur={couleurs[STYLE_CATEGORIE[c].couleur]}
                choisie={c === categorie}
                onPress={() => setCategorie(c)}
              />
            ))}
          </View>
          <Champ
            value={objet}
            onChangeText={setObjet}
            placeholder="Nom : Jupiter, la Lune, une étoile filante..."
          />
          <Champ value={note} onChangeText={setNote} placeholder="Une note ? (facultatif)" multiline />
          <View style={{ flexDirection: "row", gap: ESPACES.s, alignItems: "center" }}>
            <Bouton titre="Enregistrer" onPress={ajouter} chargement={envoi} />
            <Bouton titre="Annuler" variante="discret" onPress={() => setFormulaire(false)} />
          </View>
        </Carte>
      )}

      {chargement && <ActivityIndicator color={couleurs.accentTexte} />}
      {erreur && (
        <EtatVide
          icone="cloud-offline-outline"
          titre="Impossible de charger ton carnet"
          texte={erreur}
          action={{ titre: "Réessayer", onPress: charger }}
        />
      )}
    </View>
  );

  return (
    <FlatList
      data={observations}
      keyExtractor={(o) => String(o.id)}
      ListHeaderComponent={enteteComplet}
      contentContainerStyle={{ padding: ESPACES.m, gap: ESPACES.s, paddingBottom: ESPACES.l * 2 }}
      keyboardShouldPersistTaps="handled"
      ListEmptyComponent={
        !chargement && !erreur ? (
          <EtatVide
            icone="telescope-outline"
            titre="Ton carnet est vide"
            texte="Ajoute ta première observation, ou touche « Je l'ai observée » sur une fiche de constellation."
          />
        ) : undefined
      }
      renderItem={({ item }) => {
        const style = STYLE_CATEGORIE[item.categorie] ?? STYLE_CATEGORIE.autre;
        const couleur = couleurs[style.couleur];
        return (
          <Carte
            onLongPress={() => demanderSuppression(item)}
            style={{ flexDirection: "row", gap: ESPACES.m, alignItems: "flex-start" }}
          >
            {/* Icône de la catégorie dans un rond */}
            <View
              style={{
                width: 42,
                height: 42,
                borderRadius: ARRONDIS.rond,
                borderWidth: 1.5,
                borderColor: couleur,
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <Ionicons name={style.icone} size={20} color={couleur} />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Texte variante="gras">{item.objet}</Texte>
              <Texte variante="petit" couleur={couleur}>
                {NOMS_CATEGORIES[item.categorie]}
              </Texte>
              <Texte variante="petit">{formaterDate(item.observe_le)}</Texte>
              {item.note && <Texte style={{ marginTop: ESPACES.xs }}>{item.note}</Texte>}
            </View>
          </Carte>
        );
      }}
    />
  );
}
