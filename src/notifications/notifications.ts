import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { getTleIss } from "../api/iss";
import { getMaPosition } from "../api/localisation";
import { calculerPassages, creerSatellite, direction } from "../astro/passages";
import { formaterHeure } from "../partage/partagerPassage";

// Ce sont des notifications LOCALES : c'est l'appli elle-même qui les crée
// sur le téléphone (les notifications « push », envoyées par un serveur,
// ne marchent plus dans Expo Go).

// Quand une notification arrive pendant que l'appli est ouverte, on
// l'affiche quand même en bannière, avec un son.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

const CANAL = "messages";

// Demande l'autorisation d'afficher des notifications (une seule fois : le
// téléphone retient la réponse). Renvoie true si c'est autorisé.
export async function autoriserNotifications(): Promise<boolean> {
  // Sur Android, chaque notification appartient à un « canal », que
  // l'utilisateur peut régler dans les paramètres du téléphone.
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync(CANAL, {
      name: "Messages",
      importance: Notifications.AndroidImportance.HIGH,
    });
  }
  const actuel = await Notifications.getPermissionsAsync();
  if (actuel.granted) return true;
  const reponse = await Notifications.requestPermissionsAsync();
  return reponse.granted;
}

// Notification immédiate pour un nouveau message.
// « autre » : un titre et un texte précis, pour les messages cachés dans
// une constellation et les regards croisés.
export async function notifierMessage(
  expediteur: string,
  texte: string,
  cache: boolean,
  autre?: { titre: string; texte: string }
) {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: autre?.titre ?? (cache ? `Message caché sous l'ISS de ${expediteur}` : `Nouveau message de ${expediteur}`),
      body: autre?.texte ?? (cache ? "Il s'ouvrira pendant le prochain passage de l'ISS au-dessus de toi." : texte),
    },
    trigger: Platform.OS === "android" ? { channelId: CANAL } : null, // null : tout de suite
  });
}

// Programme une notification 2 minutes avant le prochain passage de l'ISS,
// pour un message caché. L'identifiant « iss-<id du message> » évite de
// programmer deux fois la même notification : la nouvelle remplace l'ancienne.
export async function programmerNotificationIss(idMessage: number, expediteur: string) {
  const [tle, lieu] = await Promise.all([getTleIss(), getMaPosition()]);
  const satellite = creerSatellite(tle.ligne1, tle.ligne2);
  const prochain = calculerPassages(satellite, lieu, 2).find((p) => p.debut.getTime() > Date.now());
  if (!prochain) return;

  const deuxMinutesAvant = prochain.debut.getTime() - 2 * 60 * 1000;
  const quand = Math.max(deuxMinutesAvant, Date.now() + 5 * 1000);

  await Notifications.scheduleNotificationAsync({
    identifier: `iss-${idMessage}`,
    content: {
      title: "L'ISS arrive au-dessus de toi !",
      body: `Le message caché de ${expediteur} s'ouvre à ${formaterHeure(prochain.debut)}. Regarde côté ${direction(prochain.azimutDebut)}.`,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: quand,
      ...(Platform.OS === "android" ? { channelId: CANAL } : {}),
    },
  });
}

// Quand le message a été ouvert, la notification programmée ne sert plus.
export async function annulerNotificationIss(idMessage: number) {
  await Notifications.cancelScheduledNotificationAsync(`iss-${idMessage}`).catch(() => {});
}

// Rappel 10 minutes avant un lancement de fusée. Renvoie false si le
// lancement est trop proche ou déjà passé.
export async function programmerRappelLancement(id: string, nom: string, date: Date): Promise<boolean> {
  const quand = date.getTime() - 10 * 60 * 1000;
  if (quand < Date.now() + 10 * 1000) return false;
  await Notifications.scheduleNotificationAsync({
    identifier: `lancement-${id}`,
    content: {
      title: "Décollage dans 10 minutes !",
      body: nom,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: quand,
      ...(Platform.OS === "android" ? { channelId: CANAL } : {}),
    },
  });
  return true;
}

export async function annulerRappelLancement(id: string) {
  await Notifications.cancelScheduledNotificationAsync(`lancement-${id}`).catch(() => {});
}

// Les identifiants des lancements pour lesquels un rappel est programmé.
export async function rappelsProgrammes(): Promise<Set<string>> {
  const liste = await Notifications.getAllScheduledNotificationsAsync();
  return new Set(
    liste
      .map((n) => n.identifier)
      .filter((id) => id.startsWith("lancement-"))
      .map((id) => id.slice("lancement-".length))
  );
}
