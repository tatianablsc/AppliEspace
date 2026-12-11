import { supabase } from "./supabase";

export type TypeMessage = "texte" | "passage_iss" | "photo" | "constellation";

// Ce qui accompagne le texte, selon le type de message.
export type DonneesMessage =
  | { date: string; titre: string; url: string } // photo NASA
  | { debut: string; fin: string; direction: string; ville: string | null } // passage de l'ISS
  | { id: string; nom: string } // constellation
  | null;

export type Message = {
  id: number;
  type: TypeMessage;
  contenu: string;
  donnees: DonneesMessage;
  cache_sous_iss: boolean;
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
}): Promise<void> {
  const { error } = await supabase.from("messages").insert({
    destinataire_id: message.destinataireId,
    type: message.type,
    contenu: message.contenu,
    donnees: message.donnees,
    cache_sous_iss: message.cacheSousIss ?? false,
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
      "id, type, contenu, donnees, cache_sous_iss, ouvert_le, envoye_le, expediteur_id, destinataire_id, " +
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
