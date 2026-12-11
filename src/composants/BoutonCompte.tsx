import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Modal, Platform, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useCompte } from "../compte/Compte";
import EcranCompte from "../compte/EcranCompte";
import { useMessagesNonLus } from "../notifications/EcouteMessages";
import { useModeNuit } from "../theme/ModeNuit";

// Icônes en haut à gauche de chaque écran :
// - le profil : ouvre Mon compte dans une fenêtre (Modal) qui glisse depuis
//   le bas. L'icône est pleine quand on est connecté, vide sinon ;
// - l'enveloppe (seulement si on est connecté) : ouvre directement les
//   messages, avec un rond rouge qui compte les messages non lus.
export default function BoutonCompte() {
  const { couleurs, modeNuit } = useModeNuit();
  const { session } = useCompte();
  const [ouvert, setOuvert] = useState(false);
  const [onglet, setOnglet] = useState<"carnet" | "messages">("carnet");
  const { nonLus } = useMessagesNonLus();
  const marges = useSafeAreaInsets();

  const couleurIcone = modeNuit ? couleurs.texte : couleurs.accent;

  return (
    <>
      <View style={{ flexDirection: "row", alignItems: "center", paddingLeft: 16, gap: 14 }}>
        <Pressable
          onPress={() => {
            setOnglet("carnet");
            setOuvert(true);
          }}
          hitSlop={8}
          accessibilityLabel="Mon compte"
        >
          <Ionicons
            name={session ? "person-circle" : "person-circle-outline"}
            size={26}
            color={couleurIcone}
          />
        </Pressable>

        {session && (
          <Pressable
            onPress={() => {
              setOnglet("messages");
              setOuvert(true);
            }}
            hitSlop={8}
            accessibilityLabel={`Messages, ${nonLus.length} non lus`}
          >
            <Ionicons name={nonLus.length > 0 ? "mail" : "mail-outline"} size={24} color={couleurIcone} />
            {/* Pastille rouge avec le nombre de messages non lus */}
            {nonLus.length > 0 && (
              <View
                style={{
                  position: "absolute",
                  top: -6,
                  right: -10,
                  minWidth: 18,
                  height: 18,
                  borderRadius: 9,
                  paddingHorizontal: 4,
                  backgroundColor: modeNuit ? couleurs.texte : "#FF3B30",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text style={{ color: couleurs.fond, fontSize: 11, fontWeight: "bold" }}>
                  {nonLus.length > 9 ? "9+" : nonLus.length}
                </Text>
              </View>
            )}
          </Pressable>
        )}
      </View>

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
          <EcranCompte ongletInitial={onglet} />
        </View>
      </Modal>
    </>
  );
}
