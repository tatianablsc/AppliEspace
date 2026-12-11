import { CormorantGaramond_600SemiBold } from "@expo-google-fonts/cormorant-garamond/600SemiBold";
import { Nunito_400Regular } from "@expo-google-fonts/nunito/400Regular";
import { Nunito_600SemiBold } from "@expo-google-fonts/nunito/600SemiBold";
import { Nunito_700Bold } from "@expo-google-fonts/nunito/700Bold";
import { Ionicons } from "@expo/vector-icons";
import { useFonts } from "expo-font";
import { Tabs } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { FournisseurCompte } from "../compte/Compte";
import { FournisseurModeNuit, useModeNuit } from "../theme/ModeNuit";
import BoutonCompte from "../composants/BoutonCompte";
import BoutonModeNuit from "../composants/BoutonModeNuit";
import PopupMessageIss from "../composants/PopupMessageIss";
import PopupRegard from "../composants/PopupRegard";
import { FournisseurMessages } from "../notifications/EcouteMessages";
import { POLICES } from "../theme/design";

// L'écran de démarrage reste affiché tant que les polices ne sont pas chargées.
SplashScreen.preventAutoHideAsync();

function Onglets() {
  const { sombre, couleurs } = useModeNuit();

  return (
    <>
      <StatusBar style={sombre ? "light" : "dark"} />
      <Tabs
        screenOptions={{
          headerStyle: { backgroundColor: couleurs.fond },
          // Pas de trait sous la barre du haut : le titre se fond dans l'écran.
          headerShadowVisible: false,
          headerTintColor: couleurs.titre,
          headerTitleStyle: { fontFamily: POLICES.titre, fontSize: 24 },
          headerTitleAlign: "center",
          // Pas de titre en haut : le nom de l'onglet est déjà écrit dans la
          // barre du bas. (« title » sert encore pour ce texte du bas.)
          headerTitle: "",
          headerLeft: () => <BoutonCompte />,
          headerRight: () => <BoutonModeNuit />,
          tabBarStyle: {
            backgroundColor: couleurs.fond,
            borderTopColor: couleurs.bordure,
          },
          tabBarLabelStyle: { fontFamily: POLICES.texteMoyen },
          tabBarActiveTintColor: couleurs.accentTexte,
          tabBarInactiveTintColor: couleurs.texteDiscret,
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
      </Tabs>
    </>
  );
}

export default function Layout() {
  const [policesChargees, erreurPolices] = useFonts({
    CormorantGaramond_600SemiBold,
    Nunito_400Regular,
    Nunito_600SemiBold,
    Nunito_700Bold,
  });

  // On cache l'écran de démarrage quand les polices sont prêtes (ou si le
  // chargement a échoué : l'appli s'affiche alors avec la police du téléphone).
  useEffect(() => {
    if (policesChargees || erreurPolices) SplashScreen.hideAsync();
  }, [policesChargees, erreurPolices]);

  if (!policesChargees && !erreurPolices) return null;

  return (
    <FournisseurCompte>
      <FournisseurMessages>
        <FournisseurModeNuit>
          <Onglets />
          <PopupMessageIss />
          <PopupRegard />
        </FournisseurModeNuit>
      </FournisseurMessages>
    </FournisseurCompte>
  );
}
