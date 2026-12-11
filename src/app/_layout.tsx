import { Ionicons } from "@expo/vector-icons";
import { Tabs, useRouter } from "expo-router";
import { Pressable, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { FournisseurCompte } from "../compte/Compte";
import { FournisseurModeNuit, useModeNuit } from "../theme/ModeNuit";
import BoutonCompte from "../composants/BoutonCompte";
import BoutonModeNuit from "../composants/BoutonModeNuit";

function Onglets() {
  const { modeNuit, couleurs } = useModeNuit();
  const router = useRouter();

  return (
    <>
      <StatusBar style={modeNuit ? "light" : "auto"} />
      <Tabs
        // Le bouton retour ramène à l'onglet d'où on vient.
        backBehavior="history"
        screenOptions={{
          headerStyle: { backgroundColor: couleurs.fond },
          headerTintColor: couleurs.texte,
          headerRight: () => (
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <BoutonCompte />
              <BoutonModeNuit />
            </View>
          ),
          tabBarStyle: {
            backgroundColor: couleurs.fond,
            borderTopColor: couleurs.bordure,
          },
          tabBarActiveTintColor: modeNuit ? couleurs.texte : couleurs.accent,
          tabBarInactiveTintColor: couleurs.texteSecondaire,
          sceneStyle: { backgroundColor: couleurs.fond },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: "Ciel",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="planet-outline" size={size} color={color as string} />
            ),
          }}
        />
        <Tabs.Screen
          name="viseur"
          options={{
            title: "Viseur",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="compass-outline" size={size} color={color as string} />
            ),
          }}
        />
        <Tabs.Screen
          name="iss"
          options={{
            title: "ISS",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="globe-outline" size={size} color={color as string} />
            ),
          }}
        />
        <Tabs.Screen
          name="photo"
          options={{
            title: "Photo",
            headerShown: false,
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="image-outline" size={size} color={color as string} />
            ),
          }}
        />
        <Tabs.Screen
          name="lancements"
          options={{
            title: "Lancements",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="rocket-outline" size={size} color={color as string} />
            ),
          }}
        />
        <Tabs.Screen
          name="compte"
          options={{
            title: "Mon compte",
            // href: null cache cet écran de la barre d'onglets : on l'ouvre
            // seulement avec l'icône en haut à droite.
            href: null,
            headerLeft: () => (
              <Pressable
                onPress={() => router.back()}
                hitSlop={10}
                style={{ paddingHorizontal: 16 }}
                accessibilityLabel="Retour"
              >
                <Ionicons
                  name="chevron-back"
                  size={24}
                  color={modeNuit ? couleurs.texte : couleurs.accent}
                />
              </Pressable>
            ),
          }}
        />
      </Tabs>
    </>
  );
}

export default function Layout() {
  return (
    <FournisseurCompte>
      <FournisseurModeNuit>
        <Onglets />
      </FournisseurModeNuit>
    </FournisseurCompte>
  );
}
