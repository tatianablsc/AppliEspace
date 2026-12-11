import { useEffect, useState } from "react";
import { Modal, ScrollView, View } from "react-native";
import { NomConstellation } from "../astro/ciel";
import { direction } from "../astro/passages";
import { periodeObservation } from "../astro/saison";
import { TEXTES_CONSTELLATIONS } from "../data/constellations";
import { CREDIT_PHOTO, urlPhotoConstellation } from "../data/photosConstellations";
import { ARRONDIS, ESPACES } from "../theme/design";
import { useModeNuit } from "../theme/ModeNuit";
import BoutonEnvoyer from "../partage/BoutonEnvoyer";
import AjoutObservation from "./AjoutObservation";
import ImageEspace from "./ImageEspace";
import { Carte, EnteteFenetre, Texte } from "./ui";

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
  const { couleurs } = useModeNuit();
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

  const photo = constellation ? urlPhotoConstellation(constellation.id) : null;

  // Une rubrique de la fiche : une petite étiquette colorée et un paragraphe.
  function rubrique(titre: string, contenu: string) {
    return (
      <Carte style={{ gap: ESPACES.xs }}>
        <Texte variante="etiquette" couleur={couleurs.lavande}>
          {titre}
        </Texte>
        <Texte>{contenu}</Texte>
      </Carte>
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
        <EnteteFenetre titre="Constellation" onFermer={onFermer} />

        {constellation && (
          <ScrollView contentContainerStyle={{ padding: ESPACES.m, gap: ESPACES.m, paddingBottom: ESPACES.l * 2 }}>
            <View style={{ gap: ESPACES.xs }}>
              <Texte variante="grandTitre">{nom}</Texte>
              {texte && <Texte secondaire>{texte.represente}</Texte>}
            </View>

            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: ESPACES.s }}>
              <AjoutObservation categorie="constellation" objet={nom} />
            <BoutonEnvoyer
              type="constellation"
              donnees={{ id: constellation.id, nom }}
              apercu={`Constellation : ${nom}`}
              texte={(prenom) =>
                `Coucou${prenom ? ` ${prenom}` : ""} ! Ce soir, essaie de trouver la constellation ${nom} dans le ciel. Ouvre sa fiche dans l'appli pour savoir où regarder.`
              }
            />
            </View>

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
              <Texte secondaire>Pas encore de description pour cette constellation.</Texte>
            )}

            {photo && !photoIndisponible && (
              <Carte>
                <Texte variante="etiquette" couleur={couleurs.lavande}>
                  En photo
                </Texte>
                <ImageEspace
                  uri={photo}
                  style={{ width: "100%", aspectRatio: 1, borderRadius: ARRONDIS.bouton }}
                  resizeMode="cover"
                  onError={() => setPhotoIndisponible(true)}
                />
                <Texte variante="petit">
                  Les traits et les noms ont été ajoutés sur la photo pour reconnaître la
                  constellation.
                </Texte>
                <Texte variante="petit" couleur={couleurs.texteDiscret}>
                  {CREDIT_PHOTO}
                </Texte>
              </Carte>
            )}

            <Texte variante="petit" couleur={couleurs.texteDiscret}>
              Code officiel : {constellation.id}. La liste des 88 constellations a été fixée
              en 1922 par l'Union astronomique internationale, et leurs frontières en 1930.
            </Texte>
          </ScrollView>
        )}
      </View>
    </Modal>
  );
}
