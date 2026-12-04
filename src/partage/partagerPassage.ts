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

export function texteDuPassage(passage: Passage, ville: string | null): string {
  const lieu = ville ? `au-dessus de ${ville}` : "au-dessus de moi";
  const duree = Math.max(
    1,
    Math.round((passage.fin.getTime() - passage.debut.getTime()) / 60000)
  );

  return (
    `🛰️ La Station spatiale internationale passe ${lieu} ` +
    `${formaterJour(passage.debut)} à ${formaterHeure(passage.debut)} !\n` +
    `👀 Elle apparaît au ${direction(passage.azimutDebut)} et disparaît au ` +
    `${direction(passage.azimutFin)}, ` +
    `elle montera jusqu'à ${Math.round(passage.hauteurMax)}° au-dessus de l'horizon.\n` +
    `⏱️ Elle reste visible environ ${duree} min. On regarde ensemble ?`
  );
}

// Ouvre la fenêtre de partage du téléphone (WhatsApp, SMS, Insta…).
export async function partagerPassage(passage: Passage, ville: string | null) {
  await Share.share({ message: texteDuPassage(passage, ville) });
}
