import { useEffect, useState } from "react";
import { Text, TextStyle } from "react-native";

// Affiche le temps restant avant une date, mis à jour chaque seconde :
// « J-2 · 05:12:33 », ou « Décollé il y a 12 min » si la date est passée.
export default function CompteARebours({ date, style }: { date: Date; style?: TextStyle }) {
  const [maintenant, setMaintenant] = useState(Date.now());

  useEffect(() => {
    const minuteur = setInterval(() => setMaintenant(Date.now()), 1000);
    return () => clearInterval(minuteur);
  }, []);

  const ecart = date.getTime() - maintenant;
  if (ecart <= 0) {
    const minutes = Math.round(-ecart / 60000);
    const texte =
      minutes < 60 ? `Décollé il y a ${minutes} min` : `Décollé il y a ${Math.round(minutes / 60)} h`;
    return <Text style={style}>{texte}</Text>;
  }

  const secondes = Math.floor(ecart / 1000);
  const jours = Math.floor(secondes / 86400);
  const deux = (n: number) => String(n).padStart(2, "0");
  const horloge = `${deux(Math.floor((secondes % 86400) / 3600))}:${deux(Math.floor((secondes % 3600) / 60))}:${deux(secondes % 60)}`;
  return <Text style={style}>{jours > 0 ? `J-${jours} · ${horloge}` : horloge}</Text>;
}
