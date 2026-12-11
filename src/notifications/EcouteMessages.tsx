import { useEffect } from "react";
import { supabase } from "../api/supabase";
import { useCompte } from "../compte/Compte";
import {
  autoriserNotifications,
  notifierMessage,
  programmerNotificationIss,
} from "./notifications";

async function pseudoDe(id: string): Promise<string> {
  const { data } = await supabase.from("profils").select("pseudo").eq("id", id).single();
  return data?.pseudo ?? "un ami";
}

// Composant invisible (il n'affiche rien) : tant qu'on est connecté, il
// écoute les nouveaux messages et crée les notifications.
export default function EcouteMessages() {
  const { session } = useCompte();
  const monId = session?.user.id;

  useEffect(() => {
    if (!monId) return;

    autoriserNotifications().catch(() => {});

    // 1. Les messages cachés sous l'ISS reçus pendant que l'appli était
    //    fermée : on programme leur notification de passage.
    supabase
      .from("messages")
      .select("id, expediteur_id")
      .eq("destinataire_id", monId)
      .eq("cache_sous_iss", true)
      .is("ouvert_le", null)
      .then(async ({ data }) => {
        for (const m of data ?? []) {
          const expediteur = await pseudoDe(m.expediteur_id);
          await programmerNotificationIss(m.id, expediteur).catch(() => {});
        }
      });

    // 2. Supabase Realtime : Supabase prévient l'appli à chaque nouvelle ligne
    //    dans la table messages dont je suis le destinataire. Les règles RLS
    //    s'appliquent aussi ici : on ne reçoit que ses propres messages.
    const canal = supabase
      .channel(`messages-recus-${monId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `destinataire_id=eq.${monId}`,
        },
        async (evenement) => {
          const m = evenement.new as {
            id: number;
            expediteur_id: string;
            contenu: string;
            cache_sous_iss: boolean;
          };
          const expediteur = await pseudoDe(m.expediteur_id);
          await notifierMessage(expediteur, m.contenu, m.cache_sous_iss).catch(() => {});
          if (m.cache_sous_iss) {
            await programmerNotificationIss(m.id, expediteur).catch(() => {});
          }
        }
      )
      .subscribe();

    // Quand on se déconnecte (ou change de compte), on arrête d'écouter.
    return () => {
      supabase.removeChannel(canal);
    };
  }, [monId]);

  return null;
}
