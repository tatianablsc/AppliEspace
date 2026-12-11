-- Demandes d'ami entre utilisateurs, et messages réservés aux amis.
-- À exécuter une fois dans Supabase : SQL Editor > New query > Run.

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
drop policy "on envoie en son propre nom" on public.messages;

create policy "on envoie en son nom, seulement a ses amis"
  on public.messages for insert
  to authenticated
  with check (
    expediteur_id = auth.uid()
    and public.sont_amis(expediteur_id, destinataire_id)
  );
