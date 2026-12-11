import { Ionicons } from "@expo/vector-icons";
import { ReactNode } from "react";
import { KeyboardAvoidingView, Modal, Platform, View } from "react-native";
import { ARRONDIS, ESPACES } from "../theme/design";
import { useModeNuit } from "../theme/ModeNuit";
import { OrnementsCarte, Texte } from "./ui";

type Props = {
  visible: boolean;
  icone: keyof typeof Ionicons.glyphMap;
  // Couleur de l'icône et du contour (par défaut : l'or de l'appli)
  couleur?: string;
  titre: string;
  texte?: string;
  children?: ReactNode; // les boutons, en bas de la fenêtre
  onFermer: () => void; // bouton retour d'Android
};

// Petite fenêtre qui s'ouvre par-dessus l'appli, dans le même style que
// celle du message caché sous l'ISS : une icône dans deux cercles, un
// titre, un texte, puis des boutons.
export default function FenetreSurprise({ visible, icone, couleur, titre, texte, children, onFermer }: Props) {
  const { couleurs } = useModeNuit();
  const teinte = couleur ?? couleurs.accentTexte;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onFermer}>
      {/* Fond sombre transparent derrière la fenêtre. KeyboardAvoidingView
          remonte la fenêtre quand le clavier s'ouvre (pour le vœu). */}
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.65)", justifyContent: "center", padding: ESPACES.l }}
      >
        <View
          style={{
            backgroundColor: couleurs.fond,
            borderRadius: ARRONDIS.carte + 4,
            padding: ESPACES.l,
            gap: ESPACES.m,
            borderWidth: 1,
            borderColor: teinte,
            overflow: "hidden",
          }}
        >
          {/* Cadre décoré, de la même couleur que le contour de la fenêtre */}
          <OrnementsCarte couleur={teinte} fond={couleurs.fond} />
          <View style={{ alignItems: "center", gap: ESPACES.s }}>
            {/* Icône dans deux cercles, un en pointillés et un plein */}
            <View
              style={{
                width: 84,
                height: 84,
                borderRadius: ARRONDIS.rond,
                borderWidth: 1,
                borderStyle: "dashed",
                borderColor: teinte,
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
                  borderColor: teinte,
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <Ionicons name={icone} size={32} color={teinte} />
              </View>
            </View>
            <Texte variante="titre" centre>
              {titre}
            </Texte>
          </View>
          {texte && <Texte centre>{texte}</Texte>}
          {children}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
