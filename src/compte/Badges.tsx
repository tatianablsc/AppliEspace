import { Ionicons } from "@expo/vector-icons";
import { View } from "react-native";
import { Observation } from "../api/observations";
import { Carte, Texte } from "../composants/ui";
import { ARRONDIS, ESPACES } from "../theme/design";
import { useModeNuit } from "../theme/ModeNuit";
import { BADGES, calculerStatistiques } from "./calculBadges";

// Une case de statistique : un grand chiffre coloré et un petit texte.
function CaseStat({ valeur, texte, couleur }: { valeur: string; texte: string; couleur: string }) {
  return (
    <Carte couleurBord={couleur} style={{ width: "48%", gap: 0 }}>
      <Texte variante="grandTitre" couleur={couleur}>
        {valeur}
      </Texte>
      <Texte variante="petit">{texte}</Texte>
    </Carte>
  );
}

// Statistiques et badges, calculés à partir des observations du carnet.
export default function Badges({ observations }: { observations: Observation[] }) {
  const { couleurs } = useModeNuit();
  const stats = calculerStatistiques(observations);

  const obtenus = BADGES.filter((b) => b.progression(observations) >= b.objectif).length;

  return (
    <View style={{ gap: ESPACES.m }}>
      <Texte variante="titre" style={{ marginTop: ESPACES.s }}>
        Mes statistiques
      </Texte>
      <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: ESPACES.m }}>
        <CaseStat valeur={String(stats.total)} texte="observations" couleur={couleurs.rose} />
        <CaseStat valeur={String(stats.soirees)} texte="soirées d'observation" couleur={couleurs.positif} />
        <CaseStat valeur={`${stats.constellations} / 88`} texte="constellations vues" couleur={couleurs.lavande} />
        <CaseStat valeur={`${stats.planetes} / 7`} texte="planètes vues" couleur={couleurs.attention} />
      </View>

      <View style={{ flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", marginTop: ESPACES.s }}>
        <Texte variante="titre">Mes badges</Texte>
        <Texte variante="gras" couleur={couleurs.accentTexte}>
          {obtenus} / {BADGES.length}
        </Texte>
      </View>
      <View style={{ gap: ESPACES.s }}>
        {BADGES.map((badge) => {
          const actuel = Math.min(badge.progression(observations), badge.objectif);
          const obtenu = actuel >= badge.objectif;
          const couleurBadge = couleurs[badge.couleur];
          const couleur = obtenu ? couleurBadge : couleurs.texteDiscret;
          return (
            <Carte
              key={badge.id}
              style={{ flexDirection: "row", alignItems: "center", gap: ESPACES.m, paddingVertical: 12 }}
            >
              <View
                style={{
                  width: 46,
                  height: 46,
                  borderRadius: ARRONDIS.rond,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: obtenu ? couleur : "transparent",
                  borderWidth: 1.5,
                  borderColor: couleur,
                  // Un badge pas encore obtenu a un contour en pointillés.
                  borderStyle: obtenu ? "solid" : "dashed",
                }}
              >
                <Ionicons name={badge.icone} size={22} color={obtenu ? couleurs.fond : couleur} />
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Texte variante="gras" couleur={obtenu ? couleurs.texte : couleurs.texteSecondaire}>
                  {badge.titre}
                </Texte>
                <Texte variante="petit">{badge.description}</Texte>
                {/* Barre de progression : sa largeur est le pourcentage atteint */}
                {!obtenu && badge.objectif > 1 && (
                  <View style={{ flexDirection: "row", alignItems: "center", gap: ESPACES.s, marginTop: ESPACES.xs }}>
                    <View style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: couleurs.champ }}>
                      <View
                        style={{
                          width: `${(actuel / badge.objectif) * 100}%`,
                          height: 6,
                          borderRadius: 3,
                          backgroundColor: couleurBadge,
                        }}
                      />
                    </View>
                    <Texte variante="petit">
                      {actuel} / {badge.objectif}
                    </Texte>
                  </View>
                )}
              </View>
              {obtenu && <Ionicons name="checkmark-circle" size={22} color={couleur} />}
            </Carte>
          );
        })}
      </View>
    </View>
  );
}
