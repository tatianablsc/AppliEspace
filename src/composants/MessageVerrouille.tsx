import { Ionicons } from "@expo/vector-icons";
import { View } from "react-native";
import { direction, Passage } from "../astro/passages";
import { formaterHeure, formaterJour } from "../partage/partagerPassage";
import { ARRONDIS, ESPACES } from "../theme/design";
import { useModeNuit } from "../theme/ModeNuit";
import { Bouton, Texte } from "./ui";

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
  const { couleurs } = useModeNuit();

  return (
    <View style={{ gap: ESPACES.s }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: ESPACES.s }}>
        <Ionicons name={enCours ? "lock-open-outline" : "lock-closed-outline"} size={18} color={couleurs.lavande} />
        <Texte variante="gras" couleur={couleurs.lavande} style={{ flex: 1 }}>
          Message caché sous l'ISS par {expediteur}
        </Texte>
      </View>

      {erreur && <Texte variante="petit">{erreur}</Texte>}
      {!erreur && !pret && <Texte variante="petit">Calcul du prochain passage de l'ISS…</Texte>}

      {/* L'ISS passe en ce moment : on peut ouvrir le message */}
      {enCours && (
        <View style={{ gap: ESPACES.s }}>
          <Texte variante="gras" couleur={couleurs.positif}>
            L'ISS passe au-dessus de toi !
          </Texte>
          <Texte variante="petit">
            Encore {duree(enCours.fin.getTime() - maintenant)} · regarde côté {direction(enCours.azimutFin)}
          </Texte>
          <Bouton titre="Ouvrir le message" icone="lock-open-outline" onPress={onOuvrir} large />
        </View>
      )}

      {/* Sinon : quand aura lieu le prochain passage */}
      {!enCours && prochain && (
        <View
          style={{
            backgroundColor: couleurs.champ,
            borderRadius: ARRONDIS.bouton,
            padding: ESPACES.m,
            gap: ESPACES.xs,
          }}
        >
          <Texte variante="petit">
            Il s'ouvrira pendant le prochain passage de l'ISS au-dessus de toi :{" "}
            <Texte variante="petit" couleur={couleurs.texte}>
              {formaterJour(prochain.debut)} à {formaterHeure(prochain.debut)}
            </Texte>
            , côté {direction(prochain.azimutDebut)}.
          </Texte>
          <Texte variante="titre" couleur={couleurs.lavande}>
            Dans {duree(prochain.debut.getTime() - maintenant)}
          </Texte>
        </View>
      )}
      {pret && !enCours && !prochain && (
        <Texte variante="petit">Pas de passage de l'ISS au-dessus de toi dans les 2 prochains jours.</Texte>
      )}
    </View>
  );
}
