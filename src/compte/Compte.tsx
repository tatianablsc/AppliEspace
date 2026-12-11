import { Provider, Session } from "@supabase/supabase-js";
import { getBundleOrigin } from "expo/internal/bundle-origin";
import * as Linking from "expo-linking";
import * as WebBrowser from "expo-web-browser";
import { createContext, ReactNode, useContext, useEffect, useState } from "react";
import { supabase } from "../api/supabase";

type ValeurCompte = {
  // null quand personne n'est connecté
  session: Session | null;
  pseudo: string | null;
  // true tant qu'on ne sait pas encore si une session est enregistrée
  chargement: boolean;
  // Renvoie true si l'utilisateur est connecté tout de suite, false s'il
  // doit d'abord confirmer son adresse e-mail.
  inscrire: (email: string, motDePasse: string, pseudo: string) => Promise<boolean>;
  connecter: (email: string, motDePasse: string) => Promise<void>;
  // Connexion (ou inscription) avec un compte Google ou GitHub.
  connecterAvec: (service: "google" | "github") => Promise<void>;
  changerPseudo: (nouveau: string) => Promise<void>;
  deconnecter: () => Promise<void>;
};

const ContexteCompte = createContext<ValeurCompte | null>(null);

// L'adresse de retour dans l'appli après une connexion Google ou GitHub.
// Dans Expo Go, elle ressemble à exps://xxxx.on.expo.app/--/auth ; dans
// l'appli installée, à appliespace://auth.
function adresseDeRetour(): string {
  const adresse = Linking.createURL("auth");
  // En développement (Expo Go), l'appli est chargée depuis le serveur
  // d'Expo (le tunnel). Sur les téléphones qui ne sont pas ceux du
  // développeur, createURL renvoie appliespace://auth, qu'Expo Go ne sait
  // pas ouvrir : la page de connexion reste alors bloquée. On reconstruit
  // donc l'adresse Expo Go à partir de l'adresse de ce serveur.
  if (__DEV__) {
    const origine = getBundleOrigin();
    if (origine && origine.startsWith("http")) {
      const serveur = new URL(origine);
      const schema = serveur.protocol === "https:" ? "exps" : "exp";
      return `${schema}://${serveur.host}/--/auth`;
    }
  }
  return adresse;
}

// Va chercher le pseudo de l'utilisateur dans la table profils.
async function lirePseudo(id: string): Promise<string | null> {
  const { data } = await supabase.from("profils").select("pseudo").eq("id", id).single();
  return data?.pseudo ?? null;
}

// Rend le compte (session et pseudo) disponible dans toute l'appli.
// Chaque écran y accède avec useCompte().
export function FournisseurCompte({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [pseudo, setPseudo] = useState<string | null>(null);
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    // 1. Au démarrage : y a-t-il une session enregistrée dans le téléphone ?
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setChargement(false);
    });

    // 2. Ensuite : on est prévenu à chaque connexion ou déconnexion.
    const { data } = supabase.auth.onAuthStateChange((_evenement, nouvelleSession) => {
      setSession(nouvelleSession);
    });

    return () => data.subscription.unsubscribe();
  }, []);

  // Dès que l'utilisateur connecté change, on recharge son pseudo.
  const idUtilisateur = session?.user.id;
  useEffect(() => {
    if (!idUtilisateur) {
      setPseudo(null);
      return;
    }
    lirePseudo(idUtilisateur).then(setPseudo);
  }, [idUtilisateur]);

  async function inscrire(email: string, motDePasse: string, pseudoChoisi: string) {
    // Le pseudo part dans les métadonnées du compte : la fonction
    // creer_profil du schéma SQL s'en sert pour créer la ligne dans profils.
    const { data, error } = await supabase.auth.signUp({
      email,
      password: motDePasse,
      options: { data: { pseudo: pseudoChoisi } },
    });
    if (error) throw error;
    return data.session !== null;
  }

  async function connecter(email: string, motDePasse: string) {
    const { error } = await supabase.auth.signInWithPassword({ email, password: motDePasse });
    if (error) throw error;
  }

  async function connecterAvec(service: "google" | "github") {
    // 1. L'adresse de retour dans l'appli (voir adresseDeRetour plus haut).
    const adresseRetour = adresseDeRetour();

    // 2. Supabase prépare l'adresse de la page de connexion du service.
    //    skipBrowserRedirect : on ouvre la page nous-mêmes, juste après.
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: service as Provider,
      options: { redirectTo: adresseRetour, skipBrowserRedirect: true },
    });
    if (error || !data.url) throw error ?? new Error("Connexion impossible.");

    // 3. On ouvre la page de Google ou GitHub dans une fenêtre de navigateur.
    //    Elle se ferme toute seule quand le service renvoie vers adresseRetour.
    const resultat = await WebBrowser.openAuthSessionAsync(data.url, adresseRetour);
    if (resultat.type !== "success") return; // fenêtre fermée par l'utilisateur

    // 4. L'adresse de retour contient un « code » : on l'échange contre la
    //    session. onAuthStateChange met ensuite l'appli à jour toute seule.
    const { queryParams } = Linking.parse(resultat.url);
    const code = queryParams?.code;
    if (typeof code !== "string") {
      throw new Error(String(queryParams?.error_description ?? "Connexion annulée."));
    }
    const echange = await supabase.auth.exchangeCodeForSession(code);
    if (echange.error) {
      // Sur Android, le lien de retour ouvre aussi l'appli, et le fichier
      // +native-intent.tsx a peut-être déjà échangé ce code. Si on est
      // connecté, tout va bien.
      const { data: actuelle } = await supabase.auth.getSession();
      if (!actuelle.session) throw echange.error;
    }
  }

  async function changerPseudo(nouveau: string) {
    if (!idUtilisateur) return;
    const { error } = await supabase
      .from("profils")
      .update({ pseudo: nouveau })
      .eq("id", idUtilisateur);
    if (error) {
      // 23505 : code PostgreSQL d'une valeur « unique » déjà utilisée.
      throw new Error(error.code === "23505" ? "Ce pseudo est déjà pris." : "Impossible de changer le pseudo.");
    }
    setPseudo(nouveau);
  }

  async function deconnecter() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  }

  return (
    <ContexteCompte.Provider
      value={{
        session,
        pseudo,
        chargement,
        inscrire,
        connecter,
        connecterAvec,
        changerPseudo,
        deconnecter,
      }}
    >
      {children}
    </ContexteCompte.Provider>
  );
}

export function useCompte(): ValeurCompte {
  const valeur = useContext(ContexteCompte);
  if (!valeur) {
    throw new Error("useCompte doit être utilisé à l'intérieur de FournisseurCompte.");
  }
  return valeur;
}
