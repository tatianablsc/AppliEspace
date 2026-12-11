import { createContext, ReactNode, useContext, useEffect, useState } from "react";
import { marquerOuvert } from "../api/messages";
import { supabase } from "../api/supabase";
import { useCompte } from "../compte/Compte";
import {
  annulerNotificationIss,
  autoriserNotifications,
  notifierMessage,
  programmerNotificationIss,
} from "./notifications";

// Un message reçu que je n'ai pas encore ouvert.
export type MessageNonLu = {
  id: number;
  expediteur: string; // pseudo
  contenu: string;
  cache: boolean; // caché sous l'ISS
};

type ValeurMessages = {
  nonLus: MessageNonLu[];
  // Marque un message comme ouvert (sur Supabase et dans la liste).
  marquerLu: (id: number) => void;
};

const ContexteMessages = createContext<ValeurMessages>({ nonLus: [], marquerLu: () => {} });

async function pseudoDe(id: string): Promise<string> {
  const { data } = await supabase.from("profils").select("pseudo").eq("id", id).single();
  return data?.pseudo ?? "un ami";
}

// Garde, pour toute l'appli, la liste des messages reçus pas encore ouverts
// (pour l'enveloppe avec le chiffre et la fenêtre du message caché sous
// l'ISS), et crée les notifications à l'arrivée d'un nouveau message.
export function FournisseurMessages({ children }: { children: ReactNode }) {
  const { session } = useCompte();
  const monId = session?.user.id;
  const [nonLus, setNonLus] = useState<MessageNonLu[]>([]);

  useEffect(() => {
    if (!monId) {
      setNonLus([]);
      return;
    }

    autoriserNotifications().catch(() => {});

    // 1. Les messages non lus au démarrage (reçus pendant que l'appli était
    //    fermée). Pour les messages cachés, on programme la notification
    //    du prochain passage de l'ISS.
    supabase
      .from("messages")
      .select("id, contenu, cache_sous_iss, expediteur:profils!messages_expediteur_id_fkey(pseudo)")
      .eq("destinataire_id", monId)
      .is("ouvert_le", null)
      .order("envoye_le", { ascending: false })
      .then(({ data }) => {
        const liste: MessageNonLu[] = ((data ?? []) as any[]).map((m) => ({
          id: m.id,
          expediteur: m.expediteur?.pseudo ?? "un ami",
          contenu: m.contenu,
          cache: m.cache_sous_iss,
        }));
        setNonLus(liste);
        liste
          .filter((m) => m.cache)
          .forEach((m) => programmerNotificationIss(m.id, m.expediteur).catch(() => {}));
      });

    // 2. Supabase Realtime : on est prévenu à chaque nouveau message (INSERT)
    //    et quand un message est marqué comme ouvert (UPDATE), même depuis
    //    un autre téléphone connecté au même compte.
    const canal = supabase
      .channel(`messages-recus-${monId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages", filter: `destinataire_id=eq.${monId}` },
        async (evenement) => {
          const m = evenement.new as { id: number; expediteur_id: string; contenu: string; cache_sous_iss: boolean };
          const expediteur = await pseudoDe(m.expediteur_id);
          setNonLus((liste) => [
            { id: m.id, expediteur, contenu: m.contenu, cache: m.cache_sous_iss },
            ...liste.filter((x) => x.id !== m.id),
          ]);
          await notifierMessage(expediteur, m.contenu, m.cache_sous_iss).catch(() => {});
          if (m.cache_sous_iss) {
            await programmerNotificationIss(m.id, expediteur).catch(() => {});
          }
        }
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "messages", filter: `destinataire_id=eq.${monId}` },
        (evenement) => {
          const m = evenement.new as { id: number; ouvert_le: string | null };
          if (m.ouvert_le) setNonLus((liste) => liste.filter((x) => x.id !== m.id));
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(canal);
    };
  }, [monId]);

  function marquerLu(id: number) {
    setNonLus((liste) => liste.filter((x) => x.id !== id));
    marquerOuvert(id).catch(() => {});
    annulerNotificationIss(id);
  }

  return <ContexteMessages.Provider value={{ nonLus, marquerLu }}>{children}</ContexteMessages.Provider>;
}

export function useMessagesNonLus() {
  return useContext(ContexteMessages);
}
