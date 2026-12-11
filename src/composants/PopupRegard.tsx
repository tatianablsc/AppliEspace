import { useMessagesNonLus } from "../notifications/EcouteMessages";
import { useModeNuit } from "../theme/ModeNuit";
import FenetreSurprise from "./FenetreSurprise";
import { Bouton } from "./ui";

// Regards croisés, côté de l'ami : quand un message « regard » arrive (un
// ami vient de viser la même chose que moi), une fenêtre s'ouvre tout de
// suite, sur n'importe quel onglet.
// (Côté de celui qui a visé en dernier, c'est le Viseur qui ouvre la fenêtre.)
export default function PopupRegard() {
  const { couleurs } = useModeNuit();
  const { nonLus, marquerLu } = useMessagesNonLus();
  const regard = nonLus.find((m) => m.type === "regard") ?? null;
  const nom = (regard?.donnees as { nom?: string } | null)?.nom ?? "la même chose";

  return (
    <FenetreSurprise
      visible={regard !== null}
      icone="eye-outline"
      couleur={couleurs.lavande}
      titre="Regards croisés !"
      texte={regard ? `${regard.expediteur} et toi regardiez ${nom} au même moment.` : undefined}
      // Fermer la fenêtre marque le message comme lu : elle ne revient pas.
      onFermer={() => regard && marquerLu(regard.id)}
    >
      <Bouton titre="Trop bien" onPress={() => regard && marquerLu(regard.id)} large />
    </FenetreSurprise>
  );
}
