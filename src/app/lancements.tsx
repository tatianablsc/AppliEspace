import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import { FlatList, View } from "react-native";
import { getLancements, Lancement } from "../api/lancements";
import CompteARebours from "../composants/CompteARebours";
import FicheLancement, { formaterDateLancement } from "../composants/FicheLancement";
import FuseeSecrete from "../composants/FuseeSecrete";
import ImageEspace from "../composants/ImageEspace";
import StatutLancement from "../composants/StatutLancement";
import { Carte, Chargement, EtatVide, Texte } from "../composants/ui";
import { ARRONDIS, ESPACES, POLICES } from "../theme/design";
import { useModeNuit } from "../theme/ModeNuit";

export default function Lancements() {
  const { couleurs } = useModeNuit();
  const [lancements, setLancements] = useState<Lancement[]>([]);
  const [recupereLe, setRecupereLe] = useState<number | null>(null);
  const [chargement, setChargement] = useState(true);
  const [actualisation, setActualisation] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [choisi, setChoisi] = useState<Lancement | null>(null);
  // Décollage secret : un appui long sur la grande carte lance une fusée.
  const [decollage, setDecollage] = useState(false);
  // Heure actuelle, mise à jour chaque minute : comme ça, un lancement
  // disparaît de la liste dès qu'il est passé, même si l'écran reste ouvert.
  const [maintenant, setMaintenant] = useState(Date.now());

  useEffect(() => {
    const minuteur = setInterval(() => setMaintenant(Date.now()), 60 * 1000);
    return () => clearInterval(minuteur);
  }, []);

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
    return <Chargement texte="Recherche des prochains lancements…" />;
  }

  if (erreur && lancements.length === 0) {
    return (
      <View style={{ flex: 1, justifyContent: "center", padding: ESPACES.l }}>
        <EtatVide
          icone="cloud-offline-outline"
          titre="Impossible de charger les lancements"
          texte={erreur}
          action={{ titre: "Réessayer", onPress: () => charger(true) }}
        />
      </View>
    );
  }

  // Launch Library garde dans « upcoming » des lancements partis depuis
  // quelques heures. On ne garde que ceux qui ne sont pas encore partis
  // (ou partis il y a moins de 30 minutes) et qui ne sont pas terminés.
  const termines = ["Success", "Failure", "Partial Failure"];
  const aVenir = lancements.filter(
    (l) => new Date(l.date).getTime() > maintenant - 30 * 60 * 1000 && !termines.includes(l.statut)
  );
  // Le prochain décollage : le premier de cette liste (elle est déjà triée).
  const prochain = aVenir[0];
  const autres = aVenir.slice(1);

  return (
    <>
      <FlatList
        data={autres}
        keyExtractor={(l) => l.id}
        contentContainerStyle={{ padding: ESPACES.m, gap: ESPACES.s, paddingBottom: ESPACES.l * 2 }}
        onRefresh={() => charger(true)}
        refreshing={actualisation}
        ListHeaderComponent={
          <View style={{ gap: ESPACES.m, marginBottom: ESPACES.s }}>
            {prochain && (
              // Grande carte du prochain décollage, avec le compte à rebours
              <Carte
                onPress={() => setChoisi(prochain)}
                onLongPress={() => setDecollage(true)}
                couleurBord={couleurs.attention}
                style={{ padding: 0, gap: 0 }}
              >
                {prochain.image && (
                  <ImageEspace uri={prochain.image} style={{ width: "100%", aspectRatio: 16 / 9 }} resizeMode="cover" />
                )}
                <View style={{ padding: ESPACES.m, gap: ESPACES.s }}>
                  <Texte variante="etiquette" couleur={couleurs.attention}>
                    Prochain décollage
                  </Texte>
                  <CompteARebours
                    date={new Date(prochain.date)}
                    style={{
                      color: couleurs.attention,
                      fontSize: 32,
                      fontFamily: POLICES.texteGras,
                      fontVariant: ["tabular-nums"],
                    }}
                  />
                  <Texte variante="titre">{prochain.nom}</Texte>
                  <Texte variante="petit">
                    {formaterDateLancement(prochain.date)}
                    {prochain.agence ? ` · ${prochain.agence}` : ""}
                  </Texte>
                  <StatutLancement statut={prochain.statut} />
                </View>
              </Carte>
            )}
            <Texte variante="titre" style={{ marginTop: ESPACES.s }}>
              Les lancements à venir
            </Texte>
            {erreur && <Texte variante="petit">{erreur}</Texte>}
          </View>
        }
        renderItem={({ item }) => (
          <Carte
            onPress={() => setChoisi(item)}
            style={{ flexDirection: "row", gap: ESPACES.m, padding: ESPACES.s + 2, alignItems: "center" }}
          >
            {item.miniature ? (
              <ImageEspace
                uri={item.miniature}
                style={{ width: 72, height: 72, borderRadius: ARRONDIS.bouton }}
                resizeMode="cover"
              />
            ) : (
              <View
                style={{
                  width: 72,
                  height: 72,
                  borderRadius: ARRONDIS.bouton,
                  backgroundColor: couleurs.champ,
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <Ionicons name="rocket-outline" size={28} color={couleurs.texteDiscret} />
              </View>
            )}
            <View style={{ flex: 1, gap: 2 }}>
              <Texte variante="gras" numberOfLines={2}>
                {item.nom}
              </Texte>
              <Texte variante="petit">{formaterDateLancement(item.date)}</Texte>
              {item.pays && (
                <Texte variante="petit" numberOfLines={1}>
                  {item.pays}
                  {item.agence ? ` · ${item.agence}` : ""}
                </Texte>
              )}
              <View style={{ marginTop: ESPACES.xs }}>
                <StatutLancement statut={item.statut} />
              </View>
            </View>
            <Ionicons name="chevron-forward" size={18} color={couleurs.texteDiscret} />
          </Carte>
        )}
        ListEmptyComponent={
          <Texte variante="petit" couleur={couleurs.texteDiscret} centre>
            Aucun autre lancement prévu pour le moment.
          </Texte>
        }
        ListFooterComponent={
          recupereLe ? (
            <Texte variante="petit" couleur={couleurs.texteDiscret} centre style={{ marginTop: ESPACES.m }}>
              Données : Launch Library 2 (The Space Devs), mises à jour à{" "}
              {new Date(recupereLe).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}. Tire
              la liste vers le bas pour actualiser.
            </Texte>
          ) : undefined
        }
      />
      <FuseeSecrete visible={decollage} onFin={() => setDecollage(false)} />
      <FicheLancement lancement={choisi} onFermer={() => setChoisi(null)} />
    </>
  );
}
