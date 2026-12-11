import { Couleurs, useModeNuit } from "../theme/ModeNuit";
import { Pastille } from "./ui";

// Traduction et couleur de chaque statut de Launch Library.
const STATUTS: Record<string, { texte: string; couleur: keyof Couleurs }> = {
  Go: { texte: "Confirmé", couleur: "positif" },
  TBC: { texte: "À confirmer", couleur: "attention" },
  TBD: { texte: "Date incertaine", couleur: "texteSecondaire" },
  Hold: { texte: "En pause", couleur: "danger" },
  "In Flight": { texte: "En vol", couleur: "lavande" },
  Success: { texte: "Réussi", couleur: "positif" },
  Failure: { texte: "Échec", couleur: "danger" },
  "Partial Failure": { texte: "Échec partiel", couleur: "attention" },
};

// Petite pastille colorée avec le statut du lancement.
export default function StatutLancement({ statut }: { statut: string }) {
  const { couleurs } = useModeNuit();
  const info = STATUTS[statut] ?? { texte: statut, couleur: "texteSecondaire" };
  return <Pastille libelle={info.texte} couleur={couleurs[info.couleur]} />;
}
