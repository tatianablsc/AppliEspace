import { supabase } from "./supabase";

export type Amitie = {
  id: number;
  statut: "en_attente" | "acceptee";
  demandeur_id: string;
  destinataire_id: string;
  demandeur: { pseudo: string } | null;
  destinataire: { pseudo: string } | null;
};

// Une amitié vue depuis l'utilisateur connecté : qui est l'autre personne,
// et dans quel état est la relation.
export type Relation = {
  id: number;
  autreId: string;
  autrePseudo: string;
  etat: "ami" | "demande_recue" | "demande_envoyee";
};

function versRelation(a: Amitie, monId: string): Relation {
  const jeSuisDemandeur = a.demandeur_id === monId;
  return {
    id: a.id,
    autreId: jeSuisDemandeur ? a.destinataire_id : a.demandeur_id,
    autrePseudo: (jeSuisDemandeur ? a.destinataire?.pseudo : a.demandeur?.pseudo) ?? "?",
    etat:
      a.statut === "acceptee" ? "ami" : jeSuisDemandeur ? "demande_envoyee" : "demande_recue",
  };
}

// Toutes mes relations : amis, demandes reçues et demandes envoyées.
// La règle RLS « on voit ses demandes et ses amis » renvoie uniquement les
// lignes où je suis le demandeur ou le destinataire.
export async function listerRelations(monId: string): Promise<Relation[]> {
  const { data, error } = await supabase
    .from("amities")
    .select(
      "id, statut, demandeur_id, destinataire_id, " +
        "demandeur:profils!amities_demandeur_id_fkey(pseudo), " +
        "destinataire:profils!amities_destinataire_id_fkey(pseudo)"
    )
    .order("cree_le", { ascending: false });
  if (error) throw new Error("Impossible de charger tes amis.");
  return (data as unknown as Amitie[])
    .map((a) => versRelation(a, monId))
    .sort((x, y) => x.autrePseudo.localeCompare(y.autrePseudo));
}

export async function demanderEnAmi(destinataireId: string): Promise<void> {
  const { error } = await supabase.from("amities").insert({ destinataire_id: destinataireId });
  if (error) {
    // 23505 : il existe déjà une ligne pour cette paire (index unique).
    throw new Error(
      error.code === "23505"
        ? "Vous êtes déjà amis, ou une demande est déjà en cours."
        : "Impossible d'envoyer la demande."
    );
  }
}

export async function accepterDemande(id: number): Promise<void> {
  const { error } = await supabase.from("amities").update({ statut: "acceptee" }).eq("id", id);
  if (error) throw new Error("Impossible d'accepter la demande.");
}

// Sert à refuser une demande reçue, annuler une demande envoyée
// ou retirer un ami : dans les trois cas, on supprime la ligne.
export async function supprimerRelation(id: number): Promise<void> {
  const { error } = await supabase.from("amities").delete().eq("id", id);
  if (error) throw new Error("Impossible de mettre à jour la liste d'amis.");
}
