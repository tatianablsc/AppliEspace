import { ajouterObservation } from "../api/observations";
import { OBJET_REGARD } from "../compte/calculBadges";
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

  // En fermant la fenêtre : le message est marqué comme lu (la fenêtre ne
  // revient pas) et le moment est gardé dans le carnet (badge « Regards croisés »).
  function fermer() {
    if (!regard) return;
    marquerLu(regard.id);
    ajouterObservation({ categorie: "autre", objet: OBJET_REGARD, note: `Avec ${regard.expediteur} : ${nom}` }).catch(
      () => {}
    );
  }

  return (
    <FenetreSurprise
      visible={regard !== null}
      icone="eye-outline"
      couleur={couleurs.lavande}
      titre="Regards croisés !"
      texte={regard ? `${regard.expediteur} et toi regardiez ${nom} au même moment.` : undefined}
      onFermer={fermer}
    >
      <Bouton titre="Trop bien" onPress={fermer} large />
    </FenetreSurprise>
  );
}
