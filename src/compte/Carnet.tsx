import { Ionicons } from "@expo/vector-icons";
import { ReactElement, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
import { getMaPosition } from "../api/localisation";
import {
  ajouterObservation,
  Categorie,
  listerObservations,
  NOMS_CATEGORIES,
  Observation,
  supprimerObservation,
} from "../api/observations";
import Bouton from "../composants/Bouton";
import { useModeNuit } from "../theme/ModeNuit";
import Badges from "./Badges";

// Une icône et une couleur par catégorie, pour repérer d'un coup d'œil.
const STYLE_CATEGORIE: Record<Categorie, { icone: keyof typeof Ionicons.glyphMap; couleur: string }> = {
  iss: { icone: "rocket-outline", couleur: "#FF9500" },
  planete: { icone: "planet-outline", couleur: "#AF52DE" },
  etoile: { icone: "star-outline", couleur: "#E6B800" },
  constellation: { icone: "sparkles-outline", couleur: "#FF2D55" },
  autre: { icone: "eye-outline", couleur: "#32ADE6" },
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
  const { couleurs, modeNuit } = useModeNuit();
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

  const styleChamp = {
    color: couleurs.texte,
    borderColor: couleurs.bordure,
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
  };

  const enteteComplet = (
    <View style={{ gap: 16, marginBottom: 8 }}>
      {entete}
      {!chargement && !erreur && <Badges observations={observations} />}
      <Text style={{ color: couleurs.texte, fontSize: 22, fontWeight: "bold", marginTop: 8 }}>
        Mon carnet d'observation
      </Text>
      <Text style={{ color: couleurs.texteSecondaire }}>
        {observations.length === 0
          ? "Tout ce que tu observes dans le ciel, noté avec la date et le lieu."
          : `${observations.length} observation${observations.length > 1 ? "s" : ""}. Appui long sur une ligne pour la supprimer.`}
      </Text>

      {!formulaire ? (
        <Bouton
          titre="Ajouter une observation"
          onPress={() => setFormulaire(true)}
          style={{ alignSelf: "flex-start" }}
        />
      ) : (
        <View style={{ gap: 10, backgroundColor: couleurs.carte, borderRadius: 12, padding: 12 }}>
          <Text style={{ color: couleurs.texte, fontWeight: "bold" }}>Qu'as-tu observé ?</Text>
          {/* Les catégories, sous forme de pastilles à toucher */}
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            {CATEGORIES.map((c) => {
              const choisie = c === categorie;
              const couleur = modeNuit ? couleurs.texte : STYLE_CATEGORIE[c].couleur;
              return (
                <Pressable
                  key={c}
                  onPress={() => setCategorie(c)}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 4,
                    paddingHorizontal: 10,
                    paddingVertical: 6,
                    borderRadius: 16,
                    borderWidth: 1,
                    borderColor: couleur,
                    backgroundColor: choisie ? couleur : "transparent",
                  }}
                >
                  <Ionicons
                    name={STYLE_CATEGORIE[c].icone}
                    size={16}
                    color={choisie ? couleurs.fond : couleur}
                  />
                  <Text style={{ color: choisie ? couleurs.fond : couleur, fontWeight: "bold" }}>
                    {NOMS_CATEGORIES[c]}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          <TextInput
            value={objet}
            onChangeText={setObjet}
            placeholder="Nom : Jupiter, la Lune, une étoile filante..."
            placeholderTextColor={couleurs.texteSecondaire}
            style={styleChamp}
          />
          <TextInput
            value={note}
            onChangeText={setNote}
            placeholder="Une note ? (facultatif)"
            placeholderTextColor={couleurs.texteSecondaire}
            multiline
            style={[styleChamp, { minHeight: 60, textAlignVertical: "top" }]}
          />
          {envoi ? (
            <ActivityIndicator color={couleurs.texte} />
          ) : (
            <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
              <Bouton titre="Enregistrer" onPress={ajouter} />
              <Pressable onPress={() => setFormulaire(false)}>
                <Text style={{ color: couleurs.texteSecondaire }}>Annuler</Text>
              </Pressable>
            </View>
          )}
        </View>
      )}

      {chargement && <ActivityIndicator color={couleurs.texte} />}
      {erreur && (
        <View style={{ gap: 8, alignItems: "flex-start" }}>
          <Text style={{ color: couleurs.texte }}>{erreur}</Text>
          <Bouton titre="Réessayer" onPress={charger} />
        </View>
      )}
    </View>
  );

  return (
    <FlatList
      data={observations}
      keyExtractor={(o) => String(o.id)}
      ListHeaderComponent={enteteComplet}
      contentContainerStyle={{ padding: 24, gap: 10, paddingBottom: 40 }}
      keyboardShouldPersistTaps="handled"
      renderItem={({ item }) => {
        const style = STYLE_CATEGORIE[item.categorie] ?? STYLE_CATEGORIE.autre;
        const couleur = modeNuit ? couleurs.texte : style.couleur;
        return (
          <Pressable
            onLongPress={() => demanderSuppression(item)}
            style={{
              flexDirection: "row",
              gap: 12,
              backgroundColor: couleurs.carte,
              borderRadius: 12,
              padding: 12,
              borderLeftWidth: 4,
              borderLeftColor: couleur,
            }}
          >
            <Ionicons name={style.icone} size={26} color={couleur} />
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={{ color: couleurs.texte, fontWeight: "bold", fontSize: 16 }}>
                {item.objet}
              </Text>
              <Text style={{ color: couleur, fontSize: 12, fontWeight: "bold" }}>
                {NOMS_CATEGORIES[item.categorie]}
              </Text>
              <Text style={{ color: couleurs.texteSecondaire, fontSize: 12 }}>
                {formaterDate(item.observe_le)}
              </Text>
              {item.note && <Text style={{ color: couleurs.texte, marginTop: 4 }}>{item.note}</Text>}
            </View>
          </Pressable>
        );
      }}
    />
  );
}
