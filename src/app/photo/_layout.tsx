import { Stack } from "expo-router";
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
      <Stack.Screen name="index" options={{ title: "Photos de la NASA" }} />
      <Stack.Screen name="[date]" options={{ title: "Détail" }} />
    </Stack>
  );
}
