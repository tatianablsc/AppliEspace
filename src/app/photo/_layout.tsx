import { Stack } from "expo-router";
import BoutonModeNuit from "../../composants/BoutonModeNuit";
import { POLICES } from "../../theme/design";
import { useModeNuit } from "../../theme/ModeNuit";

export default function PhotoLayout() {
  const { couleurs } = useModeNuit();

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: couleurs.fond },
        headerShadowVisible: false,
        headerTintColor: couleurs.titre,
        headerTitleStyle: { fontFamily: POLICES.titre, fontSize: 24 },
        headerTitleAlign: "center",
        headerRight: () => <BoutonModeNuit />,
        contentStyle: { backgroundColor: couleurs.fond },
      }}
    >
      <Stack.Screen
        name="index"
        options={{
          title: "Photos de la NASA",
          // La barre du haut de cet écran est dessinée dans index.tsx
          // (composant EnteteOnglet), pour ressembler aux autres onglets.
          headerShown: false,
        }}
      />
      <Stack.Screen name="favoris" options={{ title: "Mes favoris" }} />
      <Stack.Screen name="[date]" options={{ title: "Détail" }} />
    </Stack>
  );
}
