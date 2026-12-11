import { ReactNode } from "react";
import { View } from "react-native";
import { ESPACES } from "../theme/design";
import ImageEspace from "./ImageEspace";
import { Carte, Texte } from "./ui";

// « 2026-12-11 » devient « 11 décembre 2026 ».
// On ajoute midi pour que le fuseau horaire ne fasse pas changer de jour.
export function dateEnFrancais(date: string): string {
  return new Date(`${date}T12:00:00`).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

type Props = {
  url: string;
  titre: string;
  date: string; // au format 2026-12-11
  onPress: () => void;
  action?: ReactNode; // un bouton affiché à droite du titre (le cœur des favoris)
};

// Une photo de la NASA dans une liste : l'image en haut, le titre et la date
// en dessous. Utilisée dans la galerie et dans les favoris.
export default function CartePhoto({ url, titre, date, onPress, action }: Props) {
  return (
    <Carte onPress={onPress} style={{ padding: 0, gap: 0 }}>
      <ImageEspace uri={url} style={{ width: "100%", aspectRatio: 1 }} />
      <View style={{ padding: ESPACES.m, flexDirection: "row", alignItems: "center", gap: ESPACES.s }}>
        <View style={{ flex: 1, gap: ESPACES.xs }}>
          <Texte variante="titre" numberOfLines={2}>
            {titre}
          </Texte>
          <Texte variante="petit">{dateEnFrancais(date)}</Texte>
        </View>
        {action}
      </View>
    </Carte>
  );
}
