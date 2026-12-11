import { Stack } from "expo-router";
import BoutonCompte from "../../composants/BoutonCompte";
import BoutonModeNuit from "../../composants/BoutonModeNuit";
import { useModeNuit } from "../../theme/ModeNuit";

export default function PhotoLayout() {
  const { couleurs } = useModeNuit();

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: couleurs.fond },
        headerTintColor: couleurs.texte,
        headerRight: () => <BoutonModeNuit />,
        contentStyle: { backgroundColor: couleurs.fond },
      }}
    >
      <Stack.Screen
        name="index"
        options={{
          title: "Photos de la NASA",
          // L'onglet Photo a sa propre barre du haut : on y remet l'icône du compte.
          headerLeft: () => <BoutonCompte />,
        }}
      />
      <Stack.Screen name="favoris" options={{ title: "Mes favoris" }} />
      <Stack.Screen name="[date]" options={{ title: "Détail" }} />
    </Stack>
  );
}
