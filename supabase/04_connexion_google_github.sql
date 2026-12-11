-- Connexion avec Google ou GitHub : ces comptes arrivent sans pseudo.
-- On remplace la fonction qui crée le profil pour qu'elle en invente un.
-- À exécuter une fois dans Supabase : SQL Editor > New query > Run.

create or replace function public.creer_profil()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  choisi text := nullif(trim(new.raw_user_meta_data ->> 'pseudo'), '');
  base text;
  candidat text;
  numero int := 1;
begin
  -- Inscription avec e-mail : le pseudo a été choisi dans le formulaire.
  -- S'il est déjà pris, l'insertion échoue et l'appli affiche
  -- « Ce pseudo est déjà pris. », comme avant.
  if choisi is not null then
    insert into public.profils (id, pseudo) values (new.id, choisi);
    return new;
  end if;

  -- Google ou GitHub : on part du nom d'utilisateur GitHub, sinon du début
  -- de l'adresse e-mail (avant le @), sinon « astronome ».
  base := coalesce(
    nullif(new.raw_user_meta_data ->> 'user_name', ''),
    nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
    'astronome'
  );

  -- Si ce pseudo existe déjà, on ajoute un numéro : lea, lea2, lea3...
  candidat := base;
  while exists (select 1 from public.profils where pseudo = candidat) loop
    numero := numero + 1;
    candidat := base || numero;
  end loop;

  insert into public.profils (id, pseudo) values (new.id, candidat);
  return new;
end;
$$;
