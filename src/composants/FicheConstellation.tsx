import { useEffect, useState } from "react";
import { Modal, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { NomConstellation } from "../astro/ciel";
import { direction } from "../astro/passages";
import { periodeObservation } from "../astro/saison";
import { TEXTES_CONSTELLATIONS } from "../data/constellations";
import { CREDIT_PHOTO, urlPhotoConstellation } from "../data/photosConstellations";
import { useModeNuit } from "../theme/ModeNuit";
import BoutonEnvoyer from "../partage/BoutonEnvoyer";
import AjoutObservation from "./AjoutObservation";
import ImageEspace from "./ImageEspace";

// Transforme la position actuelle en phrase :
// « 35° au-dessus de l'horizon, vers le sud-est ».
function decrirePosition(c: NomConstellation): string {
  // L'azimut est l'angle compté depuis le nord en tournant vers l'est.
  const azimut = ((Math.atan2(c.direction.e, c.direction.n) * 180) / Math.PI + 360) % 360;
  const cote = direction(azimut);
  const hauteur = Math.round(Math.abs(c.hauteur));

  if (c.hauteur >= 0) {
    return `${hauteur}° au-dessus de l'horizon, vers le ${cote}.`;
  }
  return `${hauteur}° sous l'horizon, vers le ${cote}. Elle n'est pas visible en ce moment.`;
}

type Props = {
  constellation: NomConstellation | null; // null = fenêtre fermée
  latitude: number; // latitude de l'observateur
  onFermer: () => void;
};

export default function FicheConstellation({ constellation, latitude, onFermer }: Props) {
  const { couleurs, modeNuit } = useModeNuit();
  const marges = useSafeAreaInsets();
  // Passe à true si la photo ne se charge pas (pas d'Internet, adresse
  // introuvable) : on cache alors la rubrique photo.
  const [photoIndisponible, setPhotoIndisponible] = useState(false);

  // À chaque nouvelle constellation, on retente le chargement de la photo.
  useEffect(() => {
    setPhotoIndisponible(false);
  }, [constellation?.id]);

  const texte = constellation ? TEXTES_CONSTELLATIONS[constellation.id] : undefined;
  // Le catalogue sépare parfois les mots avec des espaces spéciales :
  // on les remplace par des espaces normales.
  const nom = constellation?.nom.replace(/\s+/g, " ") ?? "";

  const couleurTitre = modeNuit ? couleurs.texte : "#AF52DE";
  const photo = constellation ? urlPhotoConstellation(constellation.id) : null;

  // Une rubrique de la fiche : un petit titre coloré et un paragraphe.
  function rubrique(titre: string, contenu: string) {
    return (
      <View style={{ gap: 4, backgroundColor: couleurs.carte, borderRadius: 12, padding: 12 }}>
        <Text style={{ color: couleurTitre, fontWeight: "bold", fontSize: 13, letterSpacing: 0.5 }}>
          {titre.toUpperCase()}
        </Text>
        <Text style={{ color: couleurs.texte, lineHeight: 22 }}>{contenu}</Text>
      </View>
    );
  }

  return (
    <Modal
      visible={constellation !== null}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onFermer}
    >
      <View style={{ flex: 1, backgroundColor: couleurs.fond }}>
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            paddingHorizontal: 16,
            paddingTop: Platform.OS === "ios" ? 16 : marges.top + 8,
            paddingBottom: 8,
            borderBottomWidth: 1,
            borderBottomColor: couleurs.bordure,
          }}
        >
          <Text style={{ color: couleurs.texte, fontSize: 17, fontWeight: "bold" }}>
            Constellation
          </Text>
          <Pressable onPress={onFermer} hitSlop={10} accessibilityLabel="Fermer">
            <Text style={{ color: modeNuit ? couleurs.texte : couleurs.accent, fontSize: 17 }}>
              Fermer
            </Text>
          </Pressable>
        </View>

        {constellation && (
          <ScrollView contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 40 }}>
            <Text style={{ color: couleurs.texte, fontSize: 28, fontWeight: "bold" }}>{nom}</Text>
            {texte && (
              <Text style={{ color: couleurs.texteSecondaire, fontSize: 16 }}>
                {texte.represente}
              </Text>
            )}

            <AjoutObservation categorie="constellation" objet={nom} />
            <BoutonEnvoyer
              type="constellation"
              donnees={{ id: constellation.id, nom }}
              apercu={`Constellation : ${nom}`}
              texte={(prenom) =>
                `Coucou${prenom ? ` ${prenom}` : ""} ! Ce soir, essaie de trouver la constellation ${nom} dans le ciel. Ouvre sa fiche dans l'appli pour savoir où regarder.`
              }
            />

            {rubrique("En ce moment", decrirePosition(constellation))}
            {rubrique(
              "Quand l'observer",
              periodeObservation(constellation.ascensionDroite, constellation.declinaison, latitude)
            )}

            {texte ? (
              <>
                {rubrique("Comment la repérer", texte.reperer)}
                {rubrique("Son étoile la plus brillante", texte.etoile)}
                {rubrique("Son origine", texte.origine)}
                {rubrique("Sa légende", texte.legende)}
              </>
            ) : (
              <Text style={{ color: couleurs.texteSecondaire }}>
                Pas encore de description pour cette constellation.
              </Text>
            )}

            {photo && !photoIndisponible && (
              <View style={{ gap: 8, backgroundColor: couleurs.carte, borderRadius: 12, padding: 12 }}>
                <Text style={{ color: couleurTitre, fontWeight: "bold", fontSize: 13, letterSpacing: 0.5 }}>
                  EN PHOTO
                </Text>
                <ImageEspace
                  uri={photo}
                  style={{ width: "100%", aspectRatio: 1, borderRadius: 8 }}
                  resizeMode="cover"
                  onError={() => setPhotoIndisponible(true)}
                />
                <Text style={{ color: couleurs.texteSecondaire, fontSize: 12 }}>
                  Les traits et les noms ont été ajoutés sur la photo pour reconnaître la
                  constellation.
                </Text>
                <Text style={{ color: couleurs.texteSecondaire, fontSize: 11 }}>{CREDIT_PHOTO}</Text>
              </View>
            )}

            <Text style={{ color: couleurs.texteSecondaire, fontSize: 12 }}>
              Code officiel : {constellation.id}. La liste des 88 constellations a été fixée
              en 1922 par l'Union astronomique internationale, et leurs frontières en 1930.
            </Text>
          </ScrollView>
        )}
      </View>
    </Modal>
  );
}
