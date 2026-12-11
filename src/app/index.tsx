import { useEffect, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { RefreshControl, ScrollView, View } from "react-native";
import { getCatalogue } from "../api/catalogue";
import { getTleIss } from "../api/iss";
import { getMaPosition, Lieu } from "../api/localisation";
import { getNuages } from "../api/meteo";
import { calculerCeSoir, CeSoir, ObjetAReperer } from "../astro/ceSoir";
import { calculerPassages, creerSatellite, direction, Passage } from "../astro/passages";
import { evaluerSoiree, Soiree } from "../astro/soiree";
import { Carte, Chargement, EtatVide, Texte } from "../composants/ui";
import { formaterHeure } from "../partage/partagerPassage";
import { ARRONDIS, ESPACES } from "../theme/design";
import { Couleurs, useModeNuit } from "../theme/ModeNuit";

// Couleur de la note : verte si c'est une bonne soirée, orange si c'est
// moyen, rouge si ce n'est pas la peine de sortir.
function couleurNote(note: number, couleurs: Couleurs): string {
  if (note >= 7) return couleurs.positif;
  if (note >= 4) return couleurs.attention;
  return couleurs.danger;
}

export default function Ciel() {
  const { couleurs } = useModeNuit();
  const [lieu, setLieu] = useState<Lieu | null>(null);
  const [soiree, setSoiree] = useState<Soiree | null>(null);
  const [passageCeSoir, setPassageCeSoir] = useState<Passage | null>(null);
  const [ceSoir, setCeSoir] = useState<CeSoir | null>(null);
  const [chargement, setChargement] = useState(true);
  const [actualisation, setActualisation] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  async function charger() {
    setErreur(null);
    try {
      const maPosition = await getMaPosition();
      setLieu(maPosition);

      const nuages = await getNuages(maPosition.latitude, maPosition.longitude);
      const evaluation = evaluerSoiree(nuages, maPosition.latitude, maPosition.longitude);
      setSoiree(evaluation);

      // Ce qu'on verra au meilleur moment de la nuit (ou maintenant s'il fait
      // déjà nuit noire).
      try {
        const catalogue = await getCatalogue();
        const heure =
          evaluation.meilleureHeure && evaluation.meilleureHeure.getTime() > Date.now()
            ? evaluation.meilleureHeure
            : new Date();
        setCeSoir(calculerCeSoir(catalogue, maPosition.latitude, maPosition.longitude, heure));
      } catch {
        setCeSoir(null);
      }

      // Le prochain passage visible de l'ISS dans les 24 h, s'il y en a un.
      try {
        const tle = await getTleIss();
        const satellite = creerSatellite(tle.ligne1, tle.ligne2);
        const passages = calculerPassages(satellite, maPosition, 1);
        setPassageCeSoir(passages.find((p) => p.visible) ?? null);
      } catch {
        setPassageCeSoir(null);
      }
    } catch (e) {
      setErreur(e instanceof Error ? e.message : "Erreur de chargement.");
    }
  }

  useEffect(() => {
    charger().finally(() => setChargement(false));
  }, []);

  function actualiser() {
    setActualisation(true);
    charger().finally(() => setActualisation(false));
  }

  if (chargement) {
    return <Chargement texte="Analyse du ciel de ce soir…" />;
  }

  if (erreur || !soiree) {
    return (
      <View style={{ flex: 1, justifyContent: "center", padding: ESPACES.l }}>
        <EtatVide
          icone="cloud-offline-outline"
          titre="Impossible d'analyser le ciel"
          texte={erreur ?? undefined}
          action={{
            titre: "Réessayer",
            onPress: () => {
              setChargement(true);
              charger().finally(() => setChargement(false));
            },
          }}
        />
      </View>
    );
  }

  const couleurDuScore = couleurNote(soiree.note, couleurs);

  return (
    <ScrollView
      contentContainerStyle={{ padding: ESPACES.m, gap: ESPACES.m, paddingBottom: ESPACES.l * 2 }}
      refreshControl={
        <RefreshControl
          refreshing={actualisation}
          onRefresh={actualiser}
          tintColor={couleurs.accentTexte}
        />
      }
    >
      {/* La note du soir */}
      <Carte style={{ alignItems: "center", gap: ESPACES.m, paddingVertical: ESPACES.l }}>
        <View style={{ alignItems: "center", gap: ESPACES.xs }}>
          <Texte variante="etiquette">Ce soir</Texte>
          <Texte variante="titre" centre>
            Je peux observer ?
          </Texte>
          {lieu?.nom && (
            <View style={{ flexDirection: "row", alignItems: "center", gap: ESPACES.xs }}>
              <Ionicons name="location-outline" size={14} color={couleurs.texteSecondaire} />
              <Texte variante="petit">{lieu.nom}</Texte>
            </View>
          )}
        </View>

        {/* Le cercle de la note : un anneau fin autour, un plus épais dedans */}
        <View
          style={{
            width: 156,
            height: 156,
            borderRadius: ARRONDIS.rond,
            borderWidth: 1,
            borderColor: couleurs.bordure,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <View
            style={{
              width: 136,
              height: 136,
              borderRadius: ARRONDIS.rond,
              borderWidth: 6,
              borderColor: couleurDuScore,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Texte variante="chiffre" couleur={couleurDuScore} style={{ lineHeight: 52 }}>
              {soiree.note}
            </Texte>
            <Texte variante="petit">sur 10</Texte>
          </View>
        </View>

        <Texte centre style={{ paddingHorizontal: ESPACES.s }}>
          {soiree.phrase}
        </Texte>
      </Carte>

      {/* Nuages et Lune côte à côte */}
      <View style={{ flexDirection: "row", gap: ESPACES.m }}>
        <Carte style={{ flex: 1 }}>
          <Ionicons name="cloud-outline" size={22} color={couleurs.lavande} />
          <Texte variante="etiquette">Nuages</Texte>
          <Texte variante="titre">{soiree.nuagesMoyens} %</Texte>
          <Texte variante="petit">du ciel couvert</Texte>
        </Carte>
        <Carte style={{ flex: 1 }}>
          <Ionicons name="moon-outline" size={22} color={couleurs.accentTexte} />
          <Texte variante="etiquette">Lune</Texte>
          <Texte variante="titre">{Math.round(soiree.lune.eclairement * 100)} %</Texte>
          <Texte variante="petit">{soiree.lune.nom}</Texte>
        </Carte>
      </View>

      {(soiree.debutNuit || soiree.meilleureHeure || soiree.lune.eclairement > 0.7) && (
        <Carte>
          {soiree.debutNuit && (
            <LigneInfo icone="time-outline" texte={`Nuit noire à partir de ${formaterHeure(soiree.debutNuit)}`} />
          )}
          {soiree.meilleureHeure && (
            <LigneInfo icone="star-outline" texte={`Meilleur moment : vers ${formaterHeure(soiree.meilleureHeure)}`} />
          )}
          {soiree.lune.eclairement > 0.7 && (
            <LigneInfo icone="alert-circle-outline" texte="La Lune va cacher les étoiles les plus faibles" />
          )}
        </Carte>
      )}

      {/* L'ISS */}
      <Carte couleurBord={couleurs.positif}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: ESPACES.s }}>
          <Ionicons name="globe-outline" size={20} color={couleurs.positif} />
          <Texte variante="sousTitre">Station spatiale</Texte>
        </View>
        {passageCeSoir ? (
          <>
            <Texte>
              Visible à <Texte variante="gras" couleur={couleurs.positif}>{formaterHeure(passageCeSoir.debut)}</Texte>
            </Texte>
            <Texte variante="petit">
              Elle arrive côté {direction(passageCeSoir.azimutDebut)} et monte à{" "}
              {Math.round(passageCeSoir.hauteurMax)}°
            </Texte>
          </>
        ) : (
          <Texte variante="petit">Pas de passage visible dans les 24 prochaines heures</Texte>
        )}
      </Carte>

      {ceSoir && (
        <>
          <View style={{ marginTop: ESPACES.s }}>
            <Texte variante="titre">Ce soir dans le ciel</Texte>
            <Texte variante="petit">Vers {formaterHeure(ceSoir.heure)}</Texte>
          </View>
          <ListeObjets
            titre="Planètes"
            icone="planet-outline"
            couleur={couleurs.attention}
            objets={ceSoir.planetes}
            vide="Aucune planète visible"
          />
          <ListeObjets
            titre="Constellations les plus hautes"
            icone="sparkles-outline"
            couleur={couleurs.lavande}
            objets={ceSoir.constellations}
          />
          <ListeObjets
            titre="Étoiles brillantes à repérer"
            icone="star-outline"
            couleur={couleurs.accentTexte}
            objets={ceSoir.etoiles}
          />
        </>
      )}
    </ScrollView>
  );
}

// Une ligne avec une petite icône devant.
function LigneInfo({ icone, texte }: { icone: keyof typeof Ionicons.glyphMap; texte: string }) {
  const { couleurs } = useModeNuit();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: ESPACES.s }}>
      <Ionicons name={icone} size={16} color={couleurs.texteSecondaire} />
      <Texte style={{ flex: 1 }}>{texte}</Texte>
    </View>
  );
}

function ListeObjets({
  titre,
  icone,
  couleur,
  objets,
  vide,
}: {
  titre: string;
  icone: keyof typeof Ionicons.glyphMap;
  couleur: string;
  objets: ObjetAReperer[];
  vide?: string;
}) {
  const { couleurs } = useModeNuit();
  if (objets.length === 0 && !vide) return null;

  return (
    <Carte>
      <View style={{ flexDirection: "row", alignItems: "center", gap: ESPACES.s }}>
        <Ionicons name={icone} size={18} color={couleur} />
        <Texte variante="sousTitre">{titre}</Texte>
      </View>
      {objets.length === 0 ? (
        <Texte variante="petit">{vide}</Texte>
      ) : (
        objets.map((objet, i) => (
          <View
            key={objet.nom}
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              paddingTop: ESPACES.s,
              // Un trait fin entre les lignes, sauf au-dessus de la première
              borderTopWidth: i === 0 ? 0 : 1,
              borderTopColor: couleurs.bordure,
            }}
          >
            <Texte>{objet.nom}</Texte>
            <Texte variante="petit">
              {objet.cote} · {objet.hauteur}°
            </Texte>
          </View>
        ))
      )}
    </Carte>
  );
}
