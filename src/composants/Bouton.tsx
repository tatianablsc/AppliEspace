import { Pressable, StyleProp, Text, ViewStyle } from "react-native";
import { useModeNuit } from "../theme/ModeNuit";

type Props = {
  titre: string;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
};

export default function Bouton({ titre, onPress, style }: Props) {
  const { couleurs } = useModeNuit();

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        {
          backgroundColor: couleurs.accent,
          paddingVertical: 12,
          paddingHorizontal: 24,
          borderRadius: 8,
          opacity: pressed ? 0.7 : 1,
        },
        style,
      ]}
    >
      <Text style={{ color: couleurs.texteSurAccent, fontWeight: "bold" }}>
        {titre}
      </Text>
    </Pressable>
  );
}
