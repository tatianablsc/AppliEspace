import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { Observation } from "../api/observations";
import { useModeNuit } from "../theme/ModeNuit";
import { BADGES, calculerStatistiques } from "./calculBadges";

// Une case de statistique : un grand chiffre coloré et un petit texte.
function CaseStat({ valeur, texte, couleur }: { valeur: string; texte: string; couleur: string }) {
  const { couleurs } = useModeNuit();
  return (
    <View
      style={{
        width: "48%",
        backgroundColor: couleurs.carte,
        borderRadius: 12,
        padding: 12,
        borderTopWidth: 3,
        borderTopColor: couleur,
      }}
    >
      <Text style={{ color: couleur, fontSize: 26, fontWeight: "bold" }}>{valeur}</Text>
      <Text style={{ color: couleurs.texteSecondaire, fontSize: 12 }}>{texte}</Text>
    </View>
  );
}

// Statistiques et badges, calculés à partir des observations du carnet.
export default function Badges({ observations }: { observations: Observation[] }) {
  const { couleurs, modeNuit } = useModeNuit();
  const stats = calculerStatistiques(observations);
  // En vision nocturne, tout passe en rouge.
  const c = (couleur: string) => (modeNuit ? couleurs.texte : couleur);

  const obtenus = BADGES.filter((b) => b.progression(observations) >= b.objectif).length;

  return (
    <View style={{ gap: 12 }}>
      <Text style={{ color: couleurs.texte, fontSize: 22, fontWeight: "bold", marginTop: 8 }}>
        Mes statistiques
      </Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 10 }}>
        <CaseStat valeur={String(stats.total)} texte="observations" couleur={c("#FF2D55")} />
        <CaseStat valeur={String(stats.soirees)} texte="soirées d'observation" couleur={c("#34C759")} />
        <CaseStat valeur={`${stats.constellations} / 88`} texte="constellations vues" couleur={c("#AF52DE")} />
        <CaseStat valeur={`${stats.planetes} / 7`} texte="planètes vues" couleur={c("#FF9500")} />
      </View>

      <Text style={{ color: couleurs.texte, fontSize: 22, fontWeight: "bold", marginTop: 8 }}>
        Mes badges · {obtenus} / {BADGES.length}
      </Text>
      <View style={{ gap: 8 }}>
        {BADGES.map((badge) => {
          const actuel = Math.min(badge.progression(observations), badge.objectif);
          const obtenu = actuel >= badge.objectif;
          const couleur = obtenu ? c(badge.couleur) : couleurs.texteSecondaire;
          return (
            <View
              key={badge.id}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 12,
                backgroundColor: couleurs.carte,
                borderRadius: 12,
                padding: 10,
                // Un badge pas encore obtenu est affiché en grisé.
                opacity: obtenu ? 1 : 0.55,
              }}
            >
              <View
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 22,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: obtenu ? couleur : "transparent",
                  borderWidth: 2,
                  borderColor: couleur,
                }}
              >
                <Ionicons name={badge.icone} size={22} color={obtenu ? couleurs.fond : couleur} />
              </View>
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={{ color: couleurs.texte, fontWeight: "bold" }}>{badge.titre}</Text>
                <Text style={{ color: couleurs.texteSecondaire, fontSize: 12 }}>{badge.description}</Text>
                {/* Barre de progression : sa largeur est le pourcentage atteint */}
                {!obtenu && badge.objectif > 1 && (
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                    <View style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: couleurs.bordure }}>
                      <View
                        style={{
                          width: `${(actuel / badge.objectif) * 100}%`,
                          height: 6,
                          borderRadius: 3,
                          backgroundColor: c(badge.couleur),
                        }}
                      />
                    </View>
                    <Text style={{ color: couleurs.texteSecondaire, fontSize: 11 }}>
                      {actuel} / {badge.objectif}
                    </Text>
                  </View>
                )}
              </View>
              {obtenu && <Ionicons name="checkmark-circle" size={22} color={couleur} />}
            </View>
          );
        })}
      </View>
    </View>
  );
}
