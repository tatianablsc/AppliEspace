import { supabase } from "./supabase";

export type Categorie = "iss" | "planete" | "etoile" | "constellation" | "autre";

export const NOMS_CATEGORIES: Record<Categorie, string> = {
  iss: "ISS",
  planete: "Planète",
  etoile: "Étoile",
  constellation: "Constellation",
  autre: "Autre",
};

// Une ligne de la table observations sur Supabase.
export type Observation = {
  id: number;
  categorie: Categorie;
  objet: string; // ce qui a été observé : « Orion », « Jupiter »...
  note: string | null;
  latitude: number | null;
  longitude: number | null;
  observe_le: string; // date et heure, au format ISO
};

export type NouvelleObservation = {
  categorie: Categorie;
  objet: string;
  note?: string;
  latitude?: number;
  longitude?: number;
};

// Comme pour les favoris : utilisateur_id vaut auth.uid() par défaut, et la
// règle RLS « chacun gère son carnet » limite chaque requête au carnet de la
// personne connectée.

export async function listerObservations(): Promise<Observation[]> {
  const { data, error } = await supabase
    .from("observations")
    .select("id, categorie, objet, note, latitude, longitude, observe_le")
    .order("observe_le", { ascending: false });
  if (error) throw new Error("Impossible de charger ton carnet.");
  return data;
}

export async function ajouterObservation(observation: NouvelleObservation): Promise<void> {
  const { error } = await supabase.from("observations").insert({
    categorie: observation.categorie,
    objet: observation.objet,
    note: observation.note?.trim() || null,
    latitude: observation.latitude ?? null,
    longitude: observation.longitude ?? null,
  });
  if (error) throw new Error("Impossible d'enregistrer cette observation.");
}

export async function supprimerObservation(id: number): Promise<void> {
  const { error } = await supabase.from("observations").delete().eq("id", id);
  if (error) throw new Error("Impossible de supprimer cette observation.");
}
