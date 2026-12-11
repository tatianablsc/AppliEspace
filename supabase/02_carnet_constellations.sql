-- Ajout de la catégorie « constellation » dans le carnet d'observation.
-- À exécuter une fois dans Supabase : SQL Editor > New query > Run.

alter table public.observations
  drop constraint observations_categorie_check;

alter table public.observations
  add constraint observations_categorie_check
  check (categorie in ('iss', 'planete', 'etoile', 'constellation', 'autre'));
