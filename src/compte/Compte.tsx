import { Session } from "@supabase/supabase-js";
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
  deconnecter: () => Promise<void>;
};

const ContexteCompte = createContext<ValeurCompte | null>(null);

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

  async function deconnecter() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  }

  return (
    <ContexteCompte.Provider
      value={{ session, pseudo, chargement, inscrire, connecter, deconnecter }}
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
