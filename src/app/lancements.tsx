import { Text, View } from "react-native";
import { useModeNuit } from "../theme/ModeNuit";

export default function Lancements() {
  const { couleurs } = useModeNuit();

  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <Text style={{ color: couleurs.texte }}>Lancements</Text>
    </View>
  );
}
