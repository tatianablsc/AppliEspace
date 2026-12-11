import { useEffect, useState } from "react";
import { Text, TextStyle } from "react-native";

// Affiche le temps restant avant une date, mis à jour chaque seconde :
// « J-2 · 05:12:33 ». Une fois l'heure passée, il compte le temps écoulé
// depuis le décollage, comme dans les vraies retransmissions : « T+ 00:12:33 »
// (T+ = temps écoulé depuis l'heure du décollage).
export default function CompteARebours({ date, style }: { date: Date; style?: TextStyle }) {
  const [maintenant, setMaintenant] = useState(Date.now());

  useEffect(() => {
    const minuteur = setInterval(() => setMaintenant(Date.now()), 1000);
    return () => clearInterval(minuteur);
  }, []);

  const deux = (n: number) => String(n).padStart(2, "0");
  // Transforme un nombre de secondes en « hh:mm:ss ».
  const enHorloge = (s: number) =>
    `${deux(Math.floor((s % 86400) / 3600))}:${deux(Math.floor((s % 3600) / 60))}:${deux(s % 60)}`;

  const ecart = date.getTime() - maintenant;
  if (ecart <= 0) {
    const ecoule = Math.floor(-ecart / 1000);
    // Pendant la première minute : « Décollage ! » ; ensuite le temps écoulé.
    const texte = ecoule < 60 ? "Décollage !" : `T+ ${enHorloge(ecoule)}`;
    return <Text style={style}>{texte}</Text>;
  }

  const secondes = Math.floor(ecart / 1000);
  const jours = Math.floor(secondes / 86400);
  const horloge = enHorloge(secondes);
  return <Text style={style}>{jours > 0 ? `J-${jours} · ${horloge}` : horloge}</Text>;
}
