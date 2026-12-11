import { useEffect, useRef, useState } from "react";
import { RegardCroise, Visee, viser } from "../api/messages";
import { ajouterObservation } from "../api/observations";
import { NOTE_TRESOR, OBJET_REGARD } from "../compte/calculBadges";
import { useCompte } from "../compte/Compte";
import { MessageNonLu, useMessagesNonLus } from "../notifications/EcouteMessages";

// Temps pendant lequel il faut garder la même visée avant qu'elle compte :
// sinon, balayer le ciel ouvrirait des messages par hasard.
const VISEE_STABLE_MS = 1500;
// Tant qu'on garde la même visée, on la renvoie à Supabase toutes les 20 s,
// pour qu'un ami qui arrive plus tard sur la même étoile nous trouve.
const RAPPEL_MS = 20 * 1000;

// Ce que fait le Viseur avec ce qu'on vise :
// 1. si un message caché dans cette constellation attend, il s'ouvre ;
// 2. on prévient Supabase, qui cherche les amis qui visent la même chose
//    en ce moment (regards croisés).
// « visee » vaut null quand l'écran du Viseur n'est pas affiché.
export function useVisee(visee: Visee | null) {
  const { session } = useCompte();
  const { nonLus, marquerLu } = useMessagesNonLus();
  const [messageRevele, setMessageRevele] = useState<MessageNonLu | null>(null);
  const [regards, setRegards] = useState<RegardCroise[]>([]);

  // La liste des non lus change pendant qu'on vise : on la garde dans une
  // ref pour toujours lire la version à jour dans les minuteurs.
  const nonLusRef = useRef(nonLus);
  nonLusRef.current = nonLus;

  // Une « clé » qui change seulement quand la cible change.
  const cle = `${visee?.etoile?.id ?? ""}|${visee?.constellation?.id ?? ""}`;

  useEffect(() => {
    if (!session || !visee || (!visee.etoile && !visee.constellation)) return;
    let actif = true;
    let rappel: ReturnType<typeof setInterval> | undefined;

    function envoyerVisee() {
      viser(visee!).then((trouves) => {
        if (actif && trouves.length > 0) {
          setRegards(trouves);
          // Souvenir dans le carnet (et badge « Regards croisés »).
          trouves.forEach((r) =>
            ajouterObservation({ categorie: "autre", objet: OBJET_REGARD, note: `Avec ${r.pseudo} : ${r.nom}` }).catch(
              () => {}
            )
          );
        }
      });
    }

    const depart = setTimeout(() => {
      // 1. Un message caché dans la constellation visée ?
      const idConstellation = visee.constellation?.id;
      if (idConstellation) {
        const cache = nonLusRef.current.find(
          (m) => m.cacheConstellation && (m.donnees as { id?: string } | null)?.id === idConstellation
        );
        if (cache) {
          setMessageRevele(cache);
          marquerLu(cache.id);
          // La constellation entre dans le carnet, avec une note : ça compte
          // comme une observation, et pour le badge « Message dans les étoiles ».
          ajouterObservation({
            categorie: "constellation",
            objet: visee.constellation!.nom,
            note: `${NOTE_TRESOR} de ${cache.expediteur} trouvé ici`,
          }).catch(() => {});
        }
      }
      // 2. Regards croisés : tout de suite, puis toutes les 20 s.
      envoyerVisee();
      rappel = setInterval(envoyerVisee, RAPPEL_MS);
    }, VISEE_STABLE_MS);

    // Quand la cible change (ou qu'on quitte le Viseur), on arrête tout.
    return () => {
      actif = false;
      clearTimeout(depart);
      if (rappel) clearInterval(rappel);
    };
  }, [cle, session?.user.id]);

  return {
    messageRevele,
    fermerMessage: () => setMessageRevele(null),
    regards,
    fermerRegards: () => setRegards([]),
  };
}
