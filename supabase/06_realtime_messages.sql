-- Active Supabase Realtime sur la table messages : l'appli est prévenue
-- à chaque nouveau message, pour afficher une notification.
-- Les règles RLS s'appliquent : chacun ne reçoit que ses propres messages.
-- À exécuter une fois dans Supabase : SQL Editor > New query > Run.

alter publication supabase_realtime add table public.messages;
