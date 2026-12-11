import { PhotoDuJour } from "./nasa";
import { supabase } from "./supabase";

// Une ligne de la table favoris sur Supabase.
export type Favori = {
  id: number;
  date_photo: string;
  titre: string;
  url: string;
  ajoute_le: string;
};

// Pas besoin de préciser quel utilisateur : la colonne utilisateur_id vaut
// auth.uid() par défaut, et la règle RLS « chacun gère ses favoris » fait que
// chaque requête ne voit et ne modifie que les favoris de la personne connectée.

export async function listerFavoris(): Promise<Favori[]> {
  const { data, error } = await supabase
    .from("favoris")
    .select("id, date_photo, titre, url, ajoute_le")
    .order("ajoute_le", { ascending: false });
  if (error) throw new Error("Impossible de charger tes favoris.");
  return data;
}

export async function estFavori(datePhoto: string): Promise<boolean> {
  const { data, error } = await supabase
    .from("favoris")
    .select("id")
    .eq("date_photo", datePhoto)
    .maybeSingle();
  if (error) throw new Error("Impossible de vérifier les favoris.");
  return data !== null;
}

export async function ajouterFavori(photo: PhotoDuJour): Promise<void> {
  const { error } = await supabase.from("favoris").insert({
    date_photo: photo.date,
    titre: photo.title,
    url: photo.url,
  });
  if (error) throw new Error("Impossible d'ajouter ce favori.");
}

export async function retirerFavori(datePhoto: string): Promise<void> {
  const { error } = await supabase.from("favoris").delete().eq("date_photo", datePhoto);
  if (error) throw new Error("Impossible de retirer ce favori.");
}
