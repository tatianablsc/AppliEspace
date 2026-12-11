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
import { Carte, Chargement, EtatVide, Losange, SeparateurOrne, Texte } from "../composants/ui";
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

// Réponse courte et directe à la question « Je peux observer ? ».
function reponseCourte(note: number): string {
  if (note >= 7) return "Oui !";
  if (note >= 4) return "Un peu";
  return "Pas ce soir";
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
      {/* Le bloc « Ce soir » : la réponse à « Je peux observer ? » en grand,
          la note dans un cercle à côté, puis les chiffres utiles en dessous. */}
      <Carte orne couleurBord={couleurDuScore} style={{ gap: ESPACES.m, padding: ESPACES.l }}>
        {/* Ligne du haut : « Ce soir » à gauche, la ville à droite */}
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <Texte variante="etiquette" couleur={couleurs.accentTexte}>
            Ce soir
          </Texte>
          {lieu?.nom && (
            <View style={{ flexDirection: "row", alignItems: "center", gap: ESPACES.xs, flexShrink: 1 }}>
              <Ionicons name="location-outline" size={16} color={couleurs.texteSecondaire} />
              <Texte variante="petit" numberOfLines={1}>
                {lieu.nom}
              </Texte>
            </View>
          )}
        </View>

        {/* Le cercle de la note à gauche, la réponse à droite */}
        <View style={{ flexDirection: "row", alignItems: "center", gap: ESPACES.l }}>
          {/* Anneau doré en pointillés autour du cercle de la note, avec un
              petit losange en haut, en bas, à gauche et à droite */}
          <View
            style={{
              width: 136,
              height: 136,
              borderRadius: ARRONDIS.rond,
              borderWidth: 1,
              borderStyle: "dashed",
              borderColor: couleurs.accentTexte,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            {[
              { top: -4, left: 64 },
              { bottom: -4, left: 64 },
              { left: -4, top: 64 },
              { right: -4, top: 64 },
            ].map((place, i) => (
              <View key={i} style={{ position: "absolute", ...place }}>
                <Losange taille={7} couleur={couleurs.accentTexte} />
              </View>
            ))}
            <View
              style={{
                width: 120,
                height: 120,
                borderRadius: ARRONDIS.rond,
                borderWidth: 6,
                borderColor: couleurDuScore,
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <Texte variante="chiffre" couleur={couleurDuScore} style={{ lineHeight: 56 }}>
                {soiree.note}
              </Texte>
              <Texte variante="petit">sur 10</Texte>
            </View>
          </View>
          <View style={{ flex: 1, gap: ESPACES.xs }}>
            <Texte variante="sousTitre">Je peux observer ?</Texte>
            <Texte variante="grandTitre" couleur={couleurDuScore}>
              {reponseCourte(soiree.note)}
            </Texte>
          </View>
        </View>

        <Texte>{soiree.phrase}</Texte>

        {/* Trait de séparation décoré */}
        <SeparateurOrne />

        {/* Trois chiffres côte à côte : nuages, Lune, début de la nuit noire */}
        <View style={{ flexDirection: "row", gap: ESPACES.s }}>
          <Chiffre
            icone="cloud-outline"
            couleur={couleurs.lavande}
            nom="Nuages"
            valeur={`${soiree.nuagesMoyens} %`}
          />
          <Chiffre
            icone="moon-outline"
            couleur={couleurs.accentTexte}
            nom="Lune"
            valeur={`${Math.round(soiree.lune.eclairement * 100)} %`}
            detail={soiree.lune.nom}
          />
          <Chiffre
            icone="time-outline"
            couleur={couleurs.texteSecondaire}
            nom="Nuit noire"
            valeur={soiree.debutNuit ? formaterHeure(soiree.debutNuit) : "—"}
          />
        </View>

        {/* Le meilleur moment, mis en avant dans un encadré */}
        {soiree.meilleureHeure && (
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: ESPACES.s,
              backgroundColor: couleurs.champ,
              borderRadius: ARRONDIS.bouton,
              padding: 12,
            }}
          >
            <Ionicons name="star" size={20} color={couleurs.attention} />
            <Texte style={{ flex: 1 }}>
              Meilleur moment : vers{" "}
              <Texte variante="gras" couleur={couleurs.attention}>
                {formaterHeure(soiree.meilleureHeure)}
              </Texte>
            </Texte>
          </View>
        )}
        {soiree.lune.eclairement > 0.7 && (
          <LigneInfo icone="alert-circle-outline" texte="La Lune va cacher les étoiles les plus faibles" />
        )}
      </Carte>

      {/* L'ISS */}
      <Carte orne couleurBord={couleurs.positif}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: ESPACES.s }}>
          <Ionicons name="globe-outline" size={22} color={couleurs.positif} />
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
          {/* Titre de la partie, centré entre deux séparateurs décorés */}
          <View style={{ marginTop: ESPACES.s, gap: ESPACES.xs, alignItems: "center" }}>
            <View style={{ alignSelf: "stretch" }}>
              <SeparateurOrne />
            </View>
            <Texte variante="titre" centre>
              Ce soir dans le ciel
            </Texte>
            <Texte variante="petit" centre>
              Vers {formaterHeure(ceSoir.heure)}
            </Texte>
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

// Un chiffre du bloc « Ce soir » : une icône, un nom, la valeur en grand.
function Chiffre({
  icone,
  couleur,
  nom,
  valeur,
  detail,
}: {
  icone: keyof typeof Ionicons.glyphMap;
  couleur: string;
  nom: string;
  valeur: string;
  detail?: string;
}) {
  return (
    <View style={{ flex: 1, alignItems: "center", gap: 2 }}>
      <Ionicons name={icone} size={24} color={couleur} />
      <Texte variante="etiquette" centre>
        {nom}
      </Texte>
      <Texte variante="titre" centre>
        {valeur}
      </Texte>
      {detail && (
        <Texte variante="petit" centre numberOfLines={2}>
          {detail}
        </Texte>
      )}
    </View>
  );
}

// Une ligne avec une petite icône devant.
function LigneInfo({ icone, texte }: { icone: keyof typeof Ionicons.glyphMap; texte: string }) {
  const { couleurs } = useModeNuit();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: ESPACES.s }}>
      <Ionicons name={icone} size={18} color={couleurs.texteSecondaire} />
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
    <Carte orne>
      <View style={{ flexDirection: "row", alignItems: "center", gap: ESPACES.s }}>
        <Ionicons name={icone} size={22} color={couleur} />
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
