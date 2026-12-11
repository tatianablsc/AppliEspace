import { Text, View } from "react-native";
import { useModeNuit } from "../theme/ModeNuit";

// Traduction et couleur de chaque statut de Launch Library.
const STATUTS: Record<string, { texte: string; couleur: string }> = {
  Go: { texte: "Confirmé", couleur: "#34C759" },
  TBC: { texte: "À confirmer", couleur: "#FF9500" },
  TBD: { texte: "Date incertaine", couleur: "#8E8E93" },
  Hold: { texte: "En pause", couleur: "#FF3B30" },
  "In Flight": { texte: "En vol", couleur: "#32ADE6" },
  Success: { texte: "Réussi", couleur: "#34C759" },
  Failure: { texte: "Échec", couleur: "#FF3B30" },
  "Partial Failure": { texte: "Échec partiel", couleur: "#FF9500" },
};

// Petite pastille colorée avec le statut du lancement.
export default function StatutLancement({ statut }: { statut: string }) {
  const { couleurs, modeNuit } = useModeNuit();
  const info = STATUTS[statut] ?? { texte: statut, couleur: "#8E8E93" };
  const couleur = modeNuit ? couleurs.texte : info.couleur;
  return (
    <View
      style={{
        alignSelf: "flex-start",
        borderRadius: 10,
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderWidth: 1,
        borderColor: couleur,
      }}
    >
      <Text style={{ color: couleur, fontSize: 12, fontWeight: "bold" }}>{info.texte}</Text>
    </View>
  );
}
