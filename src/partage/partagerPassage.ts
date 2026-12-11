import { Contact } from "expo-contacts";
import * as SMS from "expo-sms";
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

// On choisit d'abord la personne dans les contacts du téléphone pour
// mettre son prénom au début du message. Si elle a un numéro, on ouvre
// directement un SMS déjà rempli ; sinon la fenêtre de partage classique.
export async function partagerPassage(passage: Passage, ville: string | null) {
  let contact: Contact | null = null;
  try {
    contact = await Contact.presentPicker();
  } catch {
    contact = null; // pas d'accès aux contacts : partage sans prénom
  }

  if (!contact) {
    await Share.share({ message: texteDuPassage(passage, ville) });
    return;
  }

  const prenom = await contact.getGivenName();
  const message = texteDuPassage(passage, ville, prenom);
  const telephones = await contact.getPhones();

  const numero = telephones.find((t) => t.number)?.number;

  if (numero && (await SMS.isAvailableAsync())) {
    await SMS.sendSMSAsync([numero], message);
  } else {
    await Share.share({ message });
  }
}
