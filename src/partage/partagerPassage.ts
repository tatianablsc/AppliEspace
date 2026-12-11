import { Share } from "react-native";
import { direction, Passage } from "../astro/passages";

export function formaterJour(date: Date): string {
  return date.toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

export function formaterHeure(date: Date): string {
  return date.toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function texteDuPassage(
  passage: Passage,
  ville: string | null,
  prenom: string | null = null
): string {
  const lieu = ville ? `au-dessus de ${ville}` : "au-dessus de moi";
  const debut = prenom ? `${prenom}, l'ISS` : "L'ISS";
  return (
    `${debut} passe ${lieu} ${formaterJour(passage.debut)} à ` +
    `${formaterHeure(passage.debut)}, côté ${direction(passage.azimutDebut)}. ` +
    `On regarde ensemble ?`
  );
}

// Ouvre la fenêtre de partage du téléphone (Messages, WhatsApp, Mail,
// AirDrop, Notes...) avec le texte du passage déjà écrit. On choisit à qui
// l'envoyer directement dans cette fenêtre : les contacts récents y sont
// en haut.
export async function partagerPassage(passage: Passage, ville: string | null) {
  await Share.share({ message: texteDuPassage(passage, ville) });
}
