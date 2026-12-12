import "react-native-url-polyfill/auto";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";
import { AppState } from "react-native";

// L'adresse du projet Supabase et sa clé publique sont dans le fichier .env.
// La clé publique peut être dans l'appli : ce sont les règles de sécurité
// (RLS) de la base qui décident ce que chaque utilisateur a le droit de lire
// ou de modifier.
const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const cle = process.env.EXPO_PUBLIC_SUPABASE_KEY;

// Sans fichier .env, l'appli démarre quand même : le ciel, l'ISS, les photos
// et les lancements marchent. Seules les fonctions du compte échouent, avec
// leur message d'erreur habituel.
export const supabaseConfigure = Boolean(url && cle);
if (!supabaseConfigure) {
  console.warn("Adresse ou clé Supabase manquante dans le fichier .env : le compte ne marchera pas.");
}

export const supabase = createClient(url || "https://non-configure.supabase.co", cle || "cle-manquante", {
  auth: {
    // La session (le fait d'être connecté) est enregistrée dans le
    // téléphone : on reste connecté même après avoir fermé l'appli.
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
    // PKCE : pour la connexion avec Google ou GitHub, Supabase renvoie un
    // « code » à usage unique, que l'appli échange ensuite contre la session.
    flowType: "pkce",
  },
});

// Le jeton de connexion expire au bout d'une heure. Supabase le renouvelle
// tout seul, mais seulement quand l'appli est ouverte à l'écran.
AppState.addEventListener("change", (etat) => {
  if (etat === "active") {
    supabase.auth.startAutoRefresh();
  } else {
    supabase.auth.stopAutoRefresh();
  }
});
