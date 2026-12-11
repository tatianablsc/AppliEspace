import { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, Text, View } from "react-native";
import { getLancements, Lancement } from "../api/lancements";
import Bouton from "../composants/Bouton";
import CompteARebours from "../composants/CompteARebours";
import FicheLancement, { formaterDateLancement } from "../composants/FicheLancement";
import ImageEspace from "../composants/ImageEspace";
import StatutLancement from "../composants/StatutLancement";
import { useModeNuit } from "../theme/ModeNuit";

export default function Lancements() {
  const { couleurs, modeNuit } = useModeNuit();
  const [lancements, setLancements] = useState<Lancement[]>([]);
  const [recupereLe, setRecupereLe] = useState<number | null>(null);
  const [chargement, setChargement] = useState(true);
  const [actualisation, setActualisation] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [choisi, setChoisi] = useState<Lancement | null>(null);

  function charger(forcer = false) {
    setErreur(null);
    if (forcer) setActualisation(true);
    getLancements(forcer)
      .then((resultat) => {
        // Du plus proche au plus lointain.
        setLancements(
          [...resultat.lancements].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
        );
        setRecupereLe(resultat.recupereLe);
      })
      .catch((e) => setErreur(e instanceof Error ? e.message : "Erreur de chargement."))
      .finally(() => {
        setChargement(false);
        setActualisation(false);
      });
  }

  useEffect(() => {
    charger();
  }, []);

  if (chargement) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color={couleurs.texte} />
      </View>
    );
  }

  if (erreur && lancements.length === 0) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", padding: 24, gap: 16 }}>
        <Text style={{ color: couleurs.texte, textAlign: "center" }}>{erreur}</Text>
        <Bouton titre="Réessayer" onPress={() => charger(true)} />
      </View>
    );
  }

  // Le prochain décollage : le premier lancement pas encore parti (ou parti
  // il y a moins de 30 minutes) qui n'est pas déjà terminé.
  const maintenant = Date.now();
  const termines = ["Success", "Failure", "Partial Failure"];
  const prochain = lancements.find(
    (l) => new Date(l.date).getTime() > maintenant - 30 * 60 * 1000 && !termines.includes(l.statut)
  );
  const autres = lancements.filter((l) => l !== prochain);
  const orange = modeNuit ? couleurs.texte : "#FF9500";

  return (
    <>
      <FlatList
        data={autres}
        keyExtractor={(l) => l.id}
        contentContainerStyle={{ padding: 16, gap: 10 }}
        onRefresh={() => charger(true)}
        refreshing={actualisation}
        ListHeaderComponent={
          <View style={{ gap: 12, marginBottom: 8 }}>
            {prochain && (
              // Grande carte du prochain décollage, avec le compte à rebours
              <Pressable
                onPress={() => setChoisi(prochain)}
                style={{ backgroundColor: couleurs.carte, borderRadius: 16, overflow: "hidden" }}
              >
                {prochain.image && (
                  <ImageEspace uri={prochain.image} style={{ width: "100%", aspectRatio: 16 / 9 }} resizeMode="cover" />
                )}
                <View style={{ padding: 14, gap: 6 }}>
                  <Text style={{ color: couleurs.texteSecondaire, fontSize: 12, fontWeight: "bold" }}>
                    PROCHAIN DÉCOLLAGE
                  </Text>
                  <CompteARebours
                    date={new Date(prochain.date)}
                    style={{ color: orange, fontSize: 32, fontWeight: "bold", fontVariant: ["tabular-nums"] }}
                  />
                  <Text style={{ color: couleurs.texte, fontSize: 18, fontWeight: "bold" }}>{prochain.nom}</Text>
                  <Text style={{ color: couleurs.texteSecondaire }}>
                    {formaterDateLancement(prochain.date)}
                    {prochain.agence ? ` · ${prochain.agence}` : ""}
                  </Text>
                  <StatutLancement statut={prochain.statut} />
                </View>
              </Pressable>
            )}
            <Text style={{ color: couleurs.texte, fontSize: 20, fontWeight: "bold", marginTop: 8 }}>
              Les lancements à venir
            </Text>
            {erreur && <Text style={{ color: couleurs.texteSecondaire }}>{erreur}</Text>}
          </View>
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() => setChoisi(item)}
            style={{ flexDirection: "row", gap: 12, backgroundColor: couleurs.carte, borderRadius: 12, padding: 10 }}
          >
            {item.miniature ? (
              <ImageEspace uri={item.miniature} style={{ width: 72, height: 72, borderRadius: 8 }} resizeMode="cover" />
            ) : (
              <View style={{ width: 72, height: 72, borderRadius: 8, backgroundColor: couleurs.bordure }} />
            )}
            <View style={{ flex: 1, gap: 3 }}>
              <Text style={{ color: couleurs.texte, fontWeight: "bold" }} numberOfLines={2}>
                {item.nom}
              </Text>
              <Text style={{ color: couleurs.texteSecondaire, fontSize: 12 }}>{formaterDateLancement(item.date)}</Text>
              {item.pays && (
                <Text style={{ color: couleurs.texteSecondaire, fontSize: 12 }} numberOfLines={1}>
                  {item.pays}
                  {item.agence ? ` · ${item.agence}` : ""}
                </Text>
              )}
              <StatutLancement statut={item.statut} />
            </View>
          </Pressable>
        )}
        ListFooterComponent={
          recupereLe ? (
            <Text style={{ color: couleurs.texteSecondaire, fontSize: 11, textAlign: "center", marginTop: 12 }}>
              Données : Launch Library 2 (The Space Devs), mises à jour à{" "}
              {new Date(recupereLe).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}. Tire
              la liste vers le bas pour actualiser.
            </Text>
          ) : undefined
        }
      />
      <FicheLancement lancement={choisi} onFermer={() => setChoisi(null)} />
    </>
  );
}
