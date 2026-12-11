import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { direction, Passage } from "../astro/passages";
import { formaterHeure, formaterJour } from "../partage/partagerPassage";
import { useModeNuit } from "../theme/ModeNuit";

type Props = {
  expediteur: string;
  enCours: Passage | null; // passage de l'ISS en ce moment, s'il y en a un
  prochain: Passage | null; // sinon, le prochain passage
  maintenant: number;
  pret: boolean; // les passages ont fini d'être calculés
  erreur: string | null;
  onOuvrir: () => void;
};

// Format « 3 min 05 s » pour le temps qui reste.
function duree(ms: number): string {
  const secondes = Math.max(0, Math.round(ms / 1000));
  const heures = Math.floor(secondes / 3600);
  const minutes = Math.floor((secondes % 3600) / 60);
  const reste = String(secondes % 60).padStart(2, "0");
  if (heures > 0) return `${heures} h ${String(minutes).padStart(2, "0")} min`;
  return `${minutes} min ${reste} s`;
}

// Un message caché sous l'ISS, pas encore ouvert : on ne montre pas son
// contenu, seulement quand il pourra être ouvert.
export default function MessageVerrouille({
  expediteur,
  enCours,
  prochain,
  maintenant,
  pret,
  erreur,
  onOuvrir,
}: Props) {
  const { couleurs, modeNuit } = useModeNuit();
  const bleu = modeNuit ? couleurs.texte : "#5E5CE6";
  const vert = modeNuit ? couleurs.texte : "#34C759";

  return (
    <View style={{ gap: 8 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <Ionicons name={enCours ? "lock-open" : "lock-closed"} size={20} color={bleu} />
        <Text style={{ color: bleu, fontWeight: "bold", flex: 1 }}>
          Message caché sous l'ISS par {expediteur}
        </Text>
      </View>

      {erreur && <Text style={{ color: couleurs.texteSecondaire }}>{erreur}</Text>}
      {!erreur && !pret && (
        <Text style={{ color: couleurs.texteSecondaire }}>Calcul du prochain passage de l'ISS…</Text>
      )}

      {/* L'ISS passe en ce moment : on peut ouvrir le message */}
      {enCours && (
        <Pressable
          onPress={onOuvrir}
          style={{ backgroundColor: vert, borderRadius: 10, padding: 12, alignItems: "center", gap: 2 }}
        >
          <Text style={{ color: couleurs.fond, fontWeight: "bold", fontSize: 16 }}>
            L'ISS passe au-dessus de toi : ouvre le message !
          </Text>
          <Text style={{ color: couleurs.fond }}>
            Encore {duree(enCours.fin.getTime() - maintenant)} · regarde côté{" "}
            {direction(enCours.azimutFin)}
          </Text>
        </Pressable>
      )}

      {/* Sinon : quand aura lieu le prochain passage */}
      {!enCours && prochain && (
        <View style={{ backgroundColor: couleurs.fond, borderRadius: 10, padding: 10, gap: 2 }}>
          <Text style={{ color: couleurs.texte }}>
            Il s'ouvrira pendant le prochain passage de l'ISS au-dessus de toi :{" "}
            <Text style={{ fontWeight: "bold" }}>
              {formaterJour(prochain.debut)} à {formaterHeure(prochain.debut)}
            </Text>
            , côté {direction(prochain.azimutDebut)}.
          </Text>
          <Text style={{ color: bleu, fontWeight: "bold" }}>
            Dans {duree(prochain.debut.getTime() - maintenant)}
          </Text>
        </View>
      )}
      {pret && !enCours && !prochain && (
        <Text style={{ color: couleurs.texteSecondaire }}>
          Pas de passage de l'ISS au-dessus de toi dans les 2 prochains jours.
        </Text>
      )}
    </View>
  );
}
