-- Deux nouvelles fonctionnalités :
-- 1. Le message caché dans une constellation : il ne s'ouvre que quand le
--    destinataire vise cette constellation avec le Viseur.
-- 2. Les regards croisés : quand deux amis visent la même étoile ou la même
--    constellation au même moment, une fenêtre s'ouvre chez les deux.
-- À exécuter dans Supabase : SQL Editor > New query > Run.
-- On peut le relancer sans risque (« if not exists », « or replace »).

-- =========================================================
-- 1. MESSAGE CACHÉ DANS UNE CONSTELLATION
-- La constellation est celle du message (donnees->>'id').
-- =========================================================
alter table public.messages
  add column if not exists cache_constellation boolean not null default false;

-- Nouveau type de message « regard » (créé par la fonction viser plus bas).
alter table public.messages
  drop constraint if exists messages_type_check;
alter table public.messages
  add constraint messages_type_check
  check (type in ('texte', 'passage_iss', 'photo', 'constellation', 'lancement', 'regard'));

-- =========================================================
-- 2. REGARDS CROISÉS
-- VISEES : ce que chaque utilisateur vise en ce moment avec le Viseur.
-- Une seule ligne par utilisateur, remplacée à chaque nouvelle visée.
-- =========================================================
create table if not exists public.visees (
  utilisateur_id uuid primary key default auth.uid()
    references public.profils (id) on delete cascade,
  etoile text,               -- id de l'étoile ou de la planète visée (ou null)
  nom_etoile text,
  constellation text,        -- id de la constellation visée (ou null)
  nom_constellation text,
  le timestamptz not null default now()
);

-- RLS activé sans aucune règle : personne ne peut lire ou écrire cette
-- table directement. Seule la fonction viser (plus bas) y a accès.
-- Comme ça, personne ne peut espionner ce que visent les autres.
alter table public.visees enable row level security;

-- Enregistre ce que je vise, puis cherche les amis qui visent la même
-- chose depuis moins d'une minute. Pour chacun, un message « regard »
-- leur est envoyé (ils reçoivent la fenêtre grâce à Realtime), et la
-- fonction me renvoie leurs pseudos (j'affiche la fenêtre de mon côté).
-- security definer : la fonction a le droit de lire la table visees.
create or replace function public.viser(
  p_etoile text,
  p_nom_etoile text,
  p_constellation text,
  p_nom_constellation text
)
returns table (ami_id uuid, pseudo text, nom text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  moi uuid := auth.uid();
  r record;
begin
  if moi is null then
    return;
  end if;

  -- 1. On enregistre (ou remplace) ma visée.
  insert into public.visees (utilisateur_id, etoile, nom_etoile, constellation, nom_constellation, le)
  values (moi, p_etoile, p_nom_etoile, p_constellation, p_nom_constellation, now())
  on conflict (utilisateur_id) do update
    set etoile = excluded.etoile,
        nom_etoile = excluded.nom_etoile,
        constellation = excluded.constellation,
        nom_constellation = excluded.nom_constellation,
        le = excluded.le;

  -- 2. Les amis qui visent la même étoile ou la même constellation depuis
  --    moins de 60 secondes. Si c'est la même étoile, on donne son nom ;
  --    sinon celui de la constellation.
  for r in
    select v.utilisateur_id,
           p.pseudo,
           case when p_etoile is not null and v.etoile = p_etoile
                then v.nom_etoile else v.nom_constellation end as nom_vise
    from public.visees v
    join public.profils p on p.id = v.utilisateur_id
    where v.utilisateur_id <> moi
      and v.le > now() - interval '60 seconds'
      and (
        (p_etoile is not null and v.etoile = p_etoile)
        or (p_constellation is not null and v.constellation = p_constellation)
      )
      and public.sont_amis(moi, v.utilisateur_id)
      -- Pas deux fois en 10 minutes pour les mêmes amis.
      and not exists (
        select 1 from public.messages m
        where m.type = 'regard'
          and m.envoye_le > now() - interval '10 minutes'
          and least(m.expediteur_id, m.destinataire_id) = least(moi, v.utilisateur_id)
          and greatest(m.expediteur_id, m.destinataire_id) = greatest(moi, v.utilisateur_id)
      )
  loop
    insert into public.messages (expediteur_id, destinataire_id, type, contenu, donnees)
    values (
      moi,
      r.utilisateur_id,
      'regard',
      'Vous regardiez ' || r.nom_vise || ' en même temps !',
      jsonb_build_object('nom', r.nom_vise)
    );
    ami_id := r.utilisateur_id;
    pseudo := r.pseudo;
    nom := r.nom_vise;
    return next;
  end loop;
end;
$$;

grant execute on function public.viser(text, text, text, text) to authenticated;
