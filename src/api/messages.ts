import { supabase } from "./supabase";

export type TypeMessage = "texte" | "passage_iss" | "photo" | "constellation" | "lancement" | "regard";

// Ce qui accompagne le texte, selon le type de message.
export type DonneesMessage =
  | { date: string; titre: string; url: string } // photo NASA
  | { debut: string; fin: string; direction: string; ville: string | null } // passage de l'ISS
  | { id: string; nom: string } // constellation
  | { id: string; nom: string; date: string; agence: string | null } // lancement de fusée
  | { nom: string } // regard croisé : ce que les deux amis visaient
  | null;

export type Message = {
  id: number;
  type: TypeMessage;
  contenu: string;
  donnees: DonneesMessage;
  cache_sous_iss: boolean;
  cache_constellation: boolean; // caché dans la constellation du message
  ouvert_le: string | null;
  envoye_le: string;
  expediteur_id: string;
  destinataire_id: string;
  expediteur: { pseudo: string } | null;
  destinataire: { pseudo: string } | null;
};

export type Utilisateur = { id: string; pseudo: string };

// Cherche des utilisateurs dont le pseudo contient le texte tapé
// (ilike : sans tenir compte des majuscules). On s'exclut soi-même.
export async function chercherUtilisateurs(texte: string, monId: string): Promise<Utilisateur[]> {
  const recherche = texte.trim();
  if (recherche.length < 2) return [];
  const { data, error } = await supabase
    .from("profils")
    .select("id, pseudo")
    .ilike("pseudo", `%${recherche}%`)
    .neq("id", monId)
    .order("pseudo")
    .limit(10);
  if (error) throw new Error("Impossible de chercher les utilisateurs.");
  return data;
}

export async function envoyerMessage(message: {
  destinataireId: string;
  type: TypeMessage;
  contenu: string;
  donnees: DonneesMessage;
  cacheSousIss?: boolean;
  cacheConstellation?: boolean;
}): Promise<void> {
  const { error } = await supabase.from("messages").insert({
    destinataire_id: message.destinataireId,
    type: message.type,
    contenu: message.contenu,
    donnees: message.donnees,
    cache_sous_iss: message.cacheSousIss ?? false,
    cache_constellation: message.cacheConstellation ?? false,
  });
  if (error) throw new Error("Impossible d'envoyer le message.");
}

// Les messages envoyés et reçus, du plus récent au plus ancien.
// Les deux lignes « expediteur:profils!... » demandent à Supabase d'aller
// chercher le pseudo dans la table profils, grâce aux clés étrangères
// expediteur_id et destinataire_id (c'est une jointure).
export async function listerMessages(): Promise<Message[]> {
  const { data, error } = await supabase
    .from("messages")
    .select(
      "id, type, contenu, donnees, cache_sous_iss, cache_constellation, ouvert_le, envoye_le, expediteur_id, destinataire_id, " +
        "expediteur:profils!messages_expediteur_id_fkey(pseudo), " +
        "destinataire:profils!messages_destinataire_id_fkey(pseudo)"
    )
    .order("envoye_le", { ascending: false });
  if (error) throw new Error("Impossible de charger tes messages.");
  return data as unknown as Message[];
}

// Le destinataire note qu'il a ouvert le message (pour enlever le point « non lu »).
export async function marquerOuvert(id: number): Promise<void> {
  const { error } = await supabase
    .from("messages")
    .update({ ouvert_le: new Date().toISOString() })
    .eq("id", id);
  if (error) throw new Error("Impossible de mettre à jour le message.");
}

// Regards croisés : j'enregistre ce que je vise avec le Viseur. La fonction
// viser (dans Supabase) cherche les amis qui visent la même chose depuis
// moins d'une minute, leur envoie un message « regard » et me renvoie
// leurs pseudos.
export type Visee = {
  etoile: { id: string; nom: string } | null;
  constellation: { id: string; nom: string } | null;
};

export type RegardCroise = { pseudo: string; nom: string };

export async function viser(visee: Visee): Promise<RegardCroise[]> {
  const { data, error } = await supabase.rpc("viser", {
    p_etoile: visee.etoile?.id ?? null,
    p_nom_etoile: visee.etoile?.nom ?? null,
    p_constellation: visee.constellation?.id ?? null,
    p_nom_constellation: visee.constellation?.nom ?? null,
  });
  if (error) return [];
  return ((data ?? []) as { pseudo: string; nom: string }[]).map((r) => ({ pseudo: r.pseudo, nom: r.nom }));
}
