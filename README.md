# AppliEspace

Application mobile pour observer le ciel : savoir si la soirée est bonne pour observer, suivre la Station spatiale internationale (ISS), reconnaître les étoiles et les constellations avec la caméra, voir les photos de la NASA et les prochains lancements de fusées, et partager tout ça avec ses amis.

Projet de fin d'études, Bachelor informatique, ECE.

## Aperçu

<p align="center">
  <img src="captures/ciel.png" width="200" alt="Onglet Ciel" />
  <img src="captures/viseur.png" width="200" alt="Onglet Viseur" />
  <img src="captures/iss.png" width="200" alt="Onglet ISS" />
</p>
<p align="center">
  <img src="captures/photo.png" width="200" alt="Onglet Photo" />
  <img src="captures/lancements.png" width="200" alt="Onglet Lancements" />
  <img src="captures/compte.png" width="200" alt="Mon compte" />
</p>
<p align="center">
  <img src="captures/regards-croises.png" width="200" alt="Fenêtre Regards croisés" />
  <img src="captures/etoile-filante.png" width="200" alt="Étoile filante" />
  <img src="captures/badges.png" width="200" alt="Badges" />
</p>

## Les onglets

| Onglet | Ce qu'on y trouve |
|---|---|
| **Ciel** | « Je peux observer ce soir ? » : une note sur 10 calculée avec la météo (nuages) et la Lune, l'heure de la nuit noire, le meilleur moment, le prochain passage visible de l'ISS, et la liste des planètes, constellations et étoiles visibles. |
| **Viseur** | La caméra filme le ciel et l'appli dessine par-dessus les étoiles, les planètes et les constellations, là où le téléphone pointe. Une fiche par constellation (origine, position, meilleure saison). |
| **ISS** | Les prochains passages de l'ISS au-dessus de soi, calculés à partir de sa position GPS. Alerte quelques minutes avant un passage. |
| **Photo** | La photo du jour de la NASA, les jours précédents, une date au choix et les favoris. |
| **Lancements** | Les prochains lancements de fusées dans le monde, avec un compte à rebours, les liens vers les vidéos en direct et une alerte 10 minutes avant le décollage. |

## Le compte

Le compte est facultatif (« continuer sans compte »). On peut se connecter avec une adresse e-mail, Google ou GitHub. Avec un compte :

- **Amis** : demandes d'ami à accepter.
- **Messagerie** : envoyer à un ami une photo, un passage de l'ISS, une constellation ou un lancement, avec notification en direct.
- **Carnet d'observation** : noter ce qu'on a vu, avec la position GPS.
- **Statistiques et badges**, calculés à partir du carnet.
- **Favoris** pour les photos de la NASA.

## Les fonctionnalités cachées

- **Message caché sous l'ISS** : le message ne s'ouvre que pendant un passage de l'ISS au-dessus du destinataire.
- **Message caché dans une constellation** : le message ne s'ouvre que quand le destinataire vise cette constellation avec le Viseur.
- **Regards croisés** : quand deux amis visent la même étoile ou la même constellation au même moment, une fenêtre s'ouvre sur les deux téléphones.
- **Étoile filante** : secouer le téléphone dans le Viseur (ou toucher l'écran 3 fois) fait passer une étoile filante, et on peut faire un vœu.
- **Décollage secret** : un appui long sur le compte à rebours du prochain lancement fait décoller une fusée.

## Les fonctions du téléphone utilisées

| Fonction | Utilisation |
|---|---|
| GPS | Position pour la météo, les passages de l'ISS et le ciel affiché |
| Caméra | Le Viseur |
| Boussole (magnétomètre) et accéléromètre | Savoir vers où pointe le téléphone dans le Viseur |
| Accéléromètre | Détecter la secousse de l'étoile filante |
| Vibration | Étoile filante et décollage secret |
| Notifications | Messages reçus, passages de l'ISS, lancements |
| Fenêtre de partage du téléphone | Partager un passage de l'ISS (Messages, WhatsApp, Mail…) |
| Mode clair / sombre du téléphone | L'appli suit le réglage du téléphone, avec en plus un mode vision nocturne (rouge) |

## Les API et services utilisés

| Service | Données |
|---|---|
| [Open-Meteo](https://open-meteo.com) | Couverture nuageuse |
| [CelesTrak](https://celestrak.org) | Orbite de l'ISS (TLE), pour calculer ses passages |
| [NASA APOD](https://science.nasa.gov) | Photo astronomique du jour |
| [Launch Library 2](https://thespacedevs.com) | Lancements de fusées à venir |
| [d3-celestial](https://github.com/ofrohn/d3-celestial) | Catalogue des étoiles et des constellations |
| [Supabase](https://supabase.com) | Comptes, amis, messages (en direct avec Realtime), carnet et favoris |

## Technologies

React Native avec Expo (Expo Router pour la navigation), TypeScript, Supabase (base PostgreSQL avec règles de sécurité RLS), satellite.js pour les calculs d'orbite.

## Lancer le projet

1. Installer les dépendances :

   ```bash
   npm install
   ```

2. Créer un fichier `.env` à la racine avec les identifiants Supabase :

   ```
   EXPO_PUBLIC_SUPABASE_URL=...
   EXPO_PUBLIC_SUPABASE_KEY=...
   ```

3. Créer la base : dans l'éditeur SQL de Supabase, exécuter `supabase/schema.sql` (toute la base), puis `supabase/08_regards_et_constellations.sql` (regards croisés). Les autres fichiers numérotés sont les étapes déjà incluses dans `schema.sql`.

4. Démarrer l'appli, puis scanner le QR code avec Expo Go :

   ```bash
   npx expo start --tunnel
   ```
