import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import { Modal, View } from "react-native";
import { direction } from "../astro/passages";
import { MessageNonLu, useMessagesNonLus } from "../notifications/EcouteMessages";
import { usePassagesIss } from "../partage/usePassagesIss";
import { ARRONDIS, ESPACES } from "../theme/design";
import { useModeNuit } from "../theme/ModeNuit";
import { Bouton, Texte } from "./ui";

// Fenêtre qui s'affiche par-dessus l'appli, sur n'importe quel onglet,
// quand l'ISS passe au-dessus de nous et qu'un message caché attend.
export default function PopupMessageIss() {
  const { couleurs } = useModeNuit();
  const { nonLus, marquerLu } = useMessagesNonLus();
  const caches = nonLus.filter((m) => m.cache);
  const iss = usePassagesIss(caches.length > 0);

  // Le message affiché dans la fenêtre, une fois révélé (il n'est alors
  // plus dans la liste des non lus, d'où ce state à part).
  const [revele, setRevele] = useState<MessageNonLu | null>(null);
  // Début du passage pour lequel on a touché « Plus tard » : on ne
  // rouvre pas la fenêtre pendant ce même passage.
  const [ignore, setIgnore] = useState<number | null>(null);

  const debutPassage = iss.enCours?.debut.getTime() ?? null;
  // Nouveau passage : on oublie le « Plus tard » du passage précédent.
  useEffect(() => {
    if (debutPassage !== ignore) setIgnore(null);
  }, [debutPassage]);

  const enAttente = caches[0] ?? null;
  const visible = revele !== null || (iss.enCours !== null && enAttente !== null && ignore !== debutPassage);


  function ouvrir() {
    if (!enAttente) return;
    setRevele(enAttente);
    marquerLu(enAttente.id);
  }

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={() => setRevele(null)}>
      {/* Fond sombre transparent derrière la fenêtre */}
      <View style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.65)", justifyContent: "center", padding: ESPACES.l }}>
        <View
          style={{
            backgroundColor: couleurs.fond,
            borderRadius: ARRONDIS.carte + 4,
            padding: ESPACES.l,
            gap: ESPACES.m,
            borderWidth: 1,
            borderColor: couleurs.accentTexte,
          }}
        >
          <View style={{ alignItems: "center", gap: ESPACES.s }}>
            {/* Icône dans deux cercles, un plein et un en pointillés */}
            <View
              style={{
                width: 84,
                height: 84,
                borderRadius: ARRONDIS.rond,
                borderWidth: 1,
                borderStyle: "dashed",
                borderColor: couleurs.accentTexte,
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <View
                style={{
                  width: 66,
                  height: 66,
                  borderRadius: ARRONDIS.rond,
                  borderWidth: 1.5,
                  borderColor: couleurs.accentTexte,
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <Ionicons name={revele ? "mail-open-outline" : "planet-outline"} size={32} color={couleurs.accentTexte} />
              </View>
            </View>
            <Texte variante="titre" centre>
              {revele ? `Message de ${revele.expediteur}` : "L'ISS passe au-dessus de toi !"}
            </Texte>
          </View>

          {revele ? (
            <>
              <Texte centre style={{ fontSize: 16, lineHeight: 24 }}>
                {revele.contenu}
              </Texte>
              <Bouton
                titre={caches.length > 0 ? "Message suivant" : "Fermer"}
                onPress={() => setRevele(null)}
                large
              />
            </>
          ) : (
            enAttente &&
            iss.enCours && (
              <>
                <Texte centre secondaire>
                  {enAttente.expediteur} t'a caché un message sous l'ISS. Il ne peut s'ouvrir que
                  maintenant, pendant son passage. Regarde le ciel côté {direction(iss.enCours.azimutFin)} !
                </Texte>
                <Bouton titre="Ouvrir le message" icone="lock-open-outline" onPress={ouvrir} large />
                <Bouton titre="Plus tard" variante="discret" onPress={() => setIgnore(debutPassage)} large />
              </>
            )
          )}
        </View>
      </View>
    </Modal>
  );
}
