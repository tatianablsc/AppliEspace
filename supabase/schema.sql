-- Schéma de la base Supabase de l'appli.
-- À exécuter une fois dans Supabase : SQL Editor > New query > Run.

-- =========================================================
-- PROFILS : une ligne par compte, avec un pseudo public
-- =========================================================
create table public.profils (
  id uuid primary key references auth.users (id) on delete cascade,
  pseudo text not null unique,
  cree_le timestamptz not null default now()
);

alter table public.profils enable row level security;

-- Tout utilisateur connecté peut voir les pseudos (pour trouver un ami).
create policy "profils visibles par les utilisateurs connectés"
  on public.profils for select
  to authenticated
  using (true);

create policy "chacun modifie son propre profil"
  on public.profils for update
  to authenticated
  using (id = auth.uid());

-- Crée le profil automatiquement à l'inscription, avec le pseudo
-- envoyé dans les métadonnées du compte, ou un pseudo inventé pour les
-- connexions avec Google ou GitHub.
create function public.creer_profil()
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

create trigger apres_inscription
  after insert on auth.users
  for each row execute function public.creer_profil();

-- =========================================================
-- FAVORIS : photos NASA mises de côté
-- =========================================================
create table public.favoris (
  id bigint generated always as identity primary key,
  utilisateur_id uuid not null default auth.uid()
    references public.profils (id) on delete cascade,
  date_photo text not null,
  titre text not null,
  url text not null,
  ajoute_le timestamptz not null default now(),
  unique (utilisateur_id, date_photo)
);

alter table public.favoris enable row level security;

create policy "chacun gère ses favoris"
  on public.favoris for all
  to authenticated
  using (utilisateur_id = auth.uid())
  with check (utilisateur_id = auth.uid());

-- =========================================================
-- OBSERVATIONS : le carnet d'observation
-- =========================================================
create table public.observations (
  id bigint generated always as identity primary key,
  utilisateur_id uuid not null default auth.uid()
    references public.profils (id) on delete cascade,
  categorie text not null check (categorie in ('iss', 'planete', 'etoile', 'constellation', 'autre')),
  objet text not null,
  note text,
  latitude double precision,
  longitude double precision,
  photo_url text,
  observe_le timestamptz not null default now()
);

alter table public.observations enable row level security;

create policy "chacun gère son carnet"
  on public.observations for all
  to authenticated
  using (utilisateur_id = auth.uid())
  with check (utilisateur_id = auth.uid());

-- =========================================================
-- MESSAGES : envoi entre utilisateurs
-- type 'texte'        : message simple
-- type 'passage_iss'  : un passage de l'ISS partagé (détails dans donnees)
-- type 'photo'        : une photo NASA partagée (détails dans donnees)
-- type 'constellation': une constellation partagée (détails dans donnees)
-- type 'lancement'    : un lancement de fusée partagé (détails dans donnees)
-- cache_sous_iss      : le message ne s'ouvre que pendant un passage de
--                       l'ISS au-dessus du destinataire
-- =========================================================
create table public.messages (
  id bigint generated always as identity primary key,
  expediteur_id uuid not null default auth.uid()
    references public.profils (id) on delete cascade,
  destinataire_id uuid not null
    references public.profils (id) on delete cascade,
  type text not null default 'texte'
    check (type in ('texte', 'passage_iss', 'photo', 'constellation', 'lancement', 'regard')),
  contenu text not null,
  donnees jsonb,
  cache_sous_iss boolean not null default false,
  -- caché dans la constellation du message (voir 08_regards_et_constellations.sql)
  cache_constellation boolean not null default false,
  ouvert_le timestamptz,
  envoye_le timestamptz not null default now()
);

alter table public.messages enable row level security;

create policy "on voit les messages envoyés et reçus"
  on public.messages for select
  to authenticated
  using (expediteur_id = auth.uid() or destinataire_id = auth.uid());

-- (règle remplacée dans la partie AMITIES : on n'écrit qu'à ses amis)

-- Le destinataire peut marquer le message comme ouvert.
create policy "le destinataire marque le message ouvert"
  on public.messages for update
  to authenticated
  using (destinataire_id = auth.uid());

-- =========================================================
-- AMITIES : une ligne par demande d'ami
-- statut 'en_attente' : la demande n'a pas encore été acceptée
-- statut 'acceptee'   : les deux utilisateurs sont amis
-- Refuser une demande ou retirer un ami = supprimer la ligne.
-- =========================================================
create table public.amities (
  id bigint generated always as identity primary key,
  demandeur_id uuid not null default auth.uid()
    references public.profils (id) on delete cascade,
  destinataire_id uuid not null
    references public.profils (id) on delete cascade,
  statut text not null default 'en_attente'
    check (statut in ('en_attente', 'acceptee')),
  cree_le timestamptz not null default now(),
  -- on ne peut pas s'ajouter soi-même
  check (demandeur_id <> destinataire_id)
);

-- Une seule ligne par paire d'utilisateurs, dans un sens comme dans l'autre :
-- si Léa a demandé Tom, Tom ne peut pas en plus demander Léa.
create unique index amities_une_par_paire on public.amities (
  least(demandeur_id, destinataire_id),
  greatest(demandeur_id, destinataire_id)
);

alter table public.amities enable row level security;

create policy "on voit ses demandes et ses amis"
  on public.amities for select
  to authenticated
  using (auth.uid() in (demandeur_id, destinataire_id));

create policy "on envoie une demande en son nom"
  on public.amities for insert
  to authenticated
  with check (demandeur_id = auth.uid() and statut = 'en_attente');

create policy "le destinataire accepte la demande"
  on public.amities for update
  to authenticated
  using (destinataire_id = auth.uid())
  with check (destinataire_id = auth.uid() and statut = 'acceptee');

create policy "chacun peut refuser, annuler ou retirer"
  on public.amities for delete
  to authenticated
  using (auth.uid() in (demandeur_id, destinataire_id));

-- Lors d'une modification, seule la colonne statut peut changer.
revoke update on public.amities from authenticated;
grant update (statut) on public.amities to authenticated;

-- Vrai si les deux utilisateurs sont amis (demande acceptée).
create function public.sont_amis(a uuid, b uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.amities
    where statut = 'acceptee'
      and least(demandeur_id, destinataire_id) = least(a, b)
      and greatest(demandeur_id, destinataire_id) = greatest(a, b)
  );
$$;

-- =========================================================
-- MESSAGES : on ne peut écrire qu'à ses amis
-- =========================================================
create policy "on envoie en son nom, seulement a ses amis"
  on public.messages for insert
  to authenticated
  with check (
    expediteur_id = auth.uid()
    and public.sont_amis(expediteur_id, destinataire_id)
  );

-- =========================================================
-- REALTIME : l'appli est prévenue des nouveaux messages
-- =========================================================
alter publication supabase_realtime add table public.messages;

-- =========================================================
-- REGARDS CROISÉS : table visees et fonction viser
-- (le code complet est dans 08_regards_et_constellations.sql)
-- =========================================================
