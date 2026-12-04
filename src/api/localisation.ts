import * as Location from "expo-location";

export type Lieu = {
  latitude: number;
  longitude: number;
  nom: string | null; // nom de la ville, si on a pu le trouver
};

// Demande l'autorisation puis renvoie la position GPS du téléphone.
export async function getMaPosition(): Promise<Lieu> {
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== "granted") {
    throw new Error(
      "L'appli a besoin de ta position pour savoir quand l'ISS passe au-dessus de toi. Autorise la localisation dans les réglages du téléphone."
    );
  }

  const position = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.Balanced,
  });
  const { latitude, longitude } = position.coords;

  let nom: string | null = null;
  try {
    const adresses = await Location.reverseGeocodeAsync({ latitude, longitude });
    nom = adresses[0]?.city ?? adresses[0]?.region ?? null;
  } catch {
    // Le nom de la ville est un bonus : on continue sans.
  }

  return { latitude, longitude, nom };
}
