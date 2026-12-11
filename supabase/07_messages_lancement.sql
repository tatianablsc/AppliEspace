-- Ajout du type « lancement » pour les messages entre utilisateurs
-- (envoyer un lancement de fusée à un ami).
-- À exécuter une fois dans Supabase : SQL Editor > New query > Run.

alter table public.messages
  drop constraint if exists messages_type_check;

alter table public.messages
  add constraint messages_type_check
  check (type in ('texte', 'passage_iss', 'photo', 'constellation', 'lancement'));
