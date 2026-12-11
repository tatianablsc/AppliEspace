import { Image, ImageResizeMode, ImageStyle, StyleProp, View } from "react-native";
import { useModeNuit } from "../theme/ModeNuit";

type Props = {
  uri: string;
  style?: StyleProp<ImageStyle>;
  resizeMode?: ImageResizeMode;
  onError?: () => void; // appelée si l'image ne peut pas être chargée
};

// En vision nocturne, on pose un calque rouge en mode "multiply" sur
// l'image : seule la composante rouge reste visible et l'image est
// assombrie, donc elle n'éblouit pas dans le noir.
export default function ImageEspace({ uri, style, resizeMode, onError }: Props) {
  const { modeNuit } = useModeNuit();

  return (
    <View style={[style, { overflow: "hidden" }]}>
      <Image
        source={{ uri }}
        style={{ width: "100%", height: "100%", opacity: modeNuit ? 0.6 : 1 }}
        resizeMode={resizeMode}
        onError={onError}
      />
      {modeNuit && (
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "#FF0000",
            mixBlendMode: "multiply",
          }}
        />
      )}
    </View>
  );
}
