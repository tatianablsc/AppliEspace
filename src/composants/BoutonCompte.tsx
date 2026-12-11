import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Modal, Platform, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useCompte } from "../compte/Compte";
import EcranCompte from "../compte/EcranCompte";
import { useModeNuit } from "../theme/ModeNuit";

// Icône en haut à gauche de chaque écran. Elle ouvre l'écran Mon compte
// dans une fenêtre (Modal) qui glisse depuis le bas, par-dessus l'onglet
// en cours. L'icône est pleine quand on est connecté, vide sinon.
export default function BoutonCompte() {
  const { couleurs, modeNuit } = useModeNuit();
  const { session } = useCompte();
  const [ouvert, setOuvert] = useState(false);
  const marges = useSafeAreaInsets();

  const couleurIcone = modeNuit ? couleurs.texte : couleurs.accent;

  return (
    <>
      <Pressable
        onPress={() => setOuvert(true)}
        hitSlop={10}
        style={{ paddingHorizontal: 16 }}
        accessibilityLabel="Mon compte"
      >
        <Ionicons
          name={session ? "person-circle" : "person-circle-outline"}
          size={26}
          color={couleurIcone}
        />
      </Pressable>

      <Modal
        visible={ouvert}
        animationType="slide"
        // Sur iPhone : une fenêtre qu'on peut aussi fermer en la tirant vers le bas.
        presentationStyle="pageSheet"
        // Sur Android : le bouton retour du téléphone ferme la fenêtre.
        onRequestClose={() => setOuvert(false)}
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
              Mon compte
            </Text>
            <Pressable onPress={() => setOuvert(false)} hitSlop={10} accessibilityLabel="Fermer">
              <Text style={{ color: couleurIcone, fontSize: 17 }}>Fermer</Text>
            </Pressable>
          </View>
          <EcranCompte />
        </View>
      </Modal>
    </>
  );
}
