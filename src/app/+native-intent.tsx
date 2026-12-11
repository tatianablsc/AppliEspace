import { supabase } from "../api/supabase";

// Fichier spécial d'Expo Router : chaque adresse qui ouvre l'appli (un
// « lien profond ») passe d'abord par redirectSystemPath, qui peut la
// modifier avant qu'Expo Router cherche l'écran correspondant.
//
// Après une connexion Google ou GitHub, Supabase renvoie vers
// .../auth?code=XXXX. Il n'existe pas d'écran « auth » : sans ce fichier,
// Expo Router affiche « Unmatched Route ». Ici, on récupère le code, on
// l'échange contre la session, puis on reste sur l'écran où l'on était.
export async function redirectSystemPath({ path }: { path: string; initial: boolean }) {
  try {
    if (path.includes("auth") && path.includes("code=")) {
      // L'adresse peut être complète (appliespace:///auth?code=...) ou
      // seulement un chemin (/auth?code=...) : on ajoute une base au besoin.
      const adresse = new URL(path, "appliespace://app");
      const code = adresse.searchParams.get("code");
      if (code) {
        // Si la session existe déjà (l'échange a été fait ailleurs), Supabase
        // renvoie une erreur sans gravité : on l'ignore.
        await supabase.auth.exchangeCodeForSession(code).catch(() => {});
      }
      return null; // null : on ne change pas d'écran
    }
  } catch {
    // Une erreur ici ferait planter l'appli : on laisse l'adresse telle quelle.
  }
  return path;
}
