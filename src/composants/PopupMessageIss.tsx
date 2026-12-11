import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import { Modal, Pressable, Text, View } from "react-native";
import { direction } from "../astro/passages";
import { MessageNonLu, useMessagesNonLus } from "../notifications/EcouteMessages";
import { usePassagesIss } from "../partage/usePassagesIss";
import { useModeNuit } from "../theme/ModeNuit";

// Fenêtre qui s'affiche par-dessus l'appli, sur n'importe quel onglet,
// quand l'ISS passe au-dessus de nous et qu'un message caché attend.
export default function PopupMessageIss() {
  const { couleurs, modeNuit } = useModeNuit();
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

  const bleu = modeNuit ? couleurs.texte : "#5E5CE6";
  const vert = modeNuit ? couleurs.texte : "#34C759";

  function ouvrir() {
    if (!enAttente) return;
    setRevele(enAttente);
    marquerLu(enAttente.id);
  }

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={() => setRevele(null)}>
      {/* Fond sombre transparent derrière la fenêtre */}
      <View style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.6)", justifyContent: "center", padding: 24 }}>
        <View style={{ backgroundColor: couleurs.fond, borderRadius: 20, padding: 20, gap: 14, borderWidth: 2, borderColor: bleu }}>
          <View style={{ alignItems: "center", gap: 6 }}>
            <Ionicons name={revele ? "mail-open" : "planet"} size={44} color={bleu} />
            <Text style={{ color: couleurs.texte, fontSize: 20, fontWeight: "bold", textAlign: "center" }}>
              {revele ? `Message de ${revele.expediteur}` : "L'ISS passe au-dessus de toi !"}
            </Text>
          </View>

          {revele ? (
            <>
              <Text style={{ color: couleurs.texte, fontSize: 16, lineHeight: 24, textAlign: "center" }}>
                {revele.contenu}
              </Text>
              <Pressable
                onPress={() => setRevele(null)}
                style={{ backgroundColor: bleu, borderRadius: 12, padding: 12, alignItems: "center" }}
              >
                <Text style={{ color: couleurs.fond, fontWeight: "bold" }}>
                  {caches.length > 0 ? "Message suivant" : "Fermer"}
                </Text>
              </Pressable>
            </>
          ) : (
            enAttente &&
            iss.enCours && (
              <>
                <Text style={{ color: couleurs.texte, textAlign: "center", lineHeight: 22 }}>
                  {enAttente.expediteur} t'a caché un message sous l'ISS. Il ne peut s'ouvrir que
                  maintenant, pendant son passage. Regarde le ciel côté {direction(iss.enCours.azimutFin)} !
                </Text>
                <Pressable
                  onPress={ouvrir}
                  style={{ backgroundColor: vert, borderRadius: 12, padding: 14, alignItems: "center" }}
                >
                  <Text style={{ color: couleurs.fond, fontWeight: "bold", fontSize: 16 }}>Ouvrir le message</Text>
                </Pressable>
                <Pressable onPress={() => setIgnore(debutPassage)} style={{ alignItems: "center" }}>
                  <Text style={{ color: couleurs.texteSecondaire }}>Plus tard</Text>
                </Pressable>
              </>
            )
          )}
        </View>
      </View>
    </Modal>
  );
}
