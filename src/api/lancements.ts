import AsyncStorage from "@react-native-async-storage/async-storage";

// Launch Library 2 (The Space Devs) : la base de données des lancements de
// fusées du monde entier. Gratuite et sans clé, mais limitée à environ
// 15 requêtes par heure : on garde donc la liste en cache.
// « mode=detailed » : sans ça, l'API ne donne pas les liens des vidéos en direct.
const URL_LANCEMENTS = "https://ll.thespacedevs.com/2.3.0/launches/upcoming/?limit=25&format=json&mode=detailed";

// « v2 » : l'ancien cache n'avait pas les vidéos, on repart d'une liste neuve.
const CLE_CACHE = "lancements-a-venir-v2";
const DUREE_CACHE_MS = 60 * 60 * 1000; // 1 heure

// Une diffusion vidéo du lancement (YouTube, X...).
export type Video = {
  url: string;
  auteur: string; // qui diffuse : SpaceX, Spaceflight Now...
  officielle: boolean; // diffusée par l'agence elle-même
};

export type Lancement = {
  id: string;
  nom: string; // ex. « Falcon 9 Block 5 | Starlink Group 10-5 »
  date: string; // date et heure prévues (NET : « pas avant »), format ISO
  statut: string; // abréviation : Go, TBD, TBC, Success, Hold...
  statutComplet: string; // ex. « Go for Launch »
  agence: string | null; // ex. SpaceX, Arianespace
  fusee: string | null;
  mission: string | null;
  description: string | null; // en anglais
  orbite: string | null;
  pas: string | null; // le pas de tir
  lieu: string | null;
  pays: string | null;
  image: string | null;
  miniature: string | null;
  creditImage: string | null;
  videos: Video[]; // la vidéo officielle en premier ; vide s'il n'y en a pas encore
};

type Cache = { lancements: Lancement[]; recupereLe: number };

// Ce que renvoie l'API : seulement les champs dont on se sert. Presque tout
// peut manquer, d'où les « ? ».
type VideoApi = { url?: string; publisher?: string; source?: string; type?: { name?: string } };

type LancementApi = {
  id: string;
  name: string;
  net: string;
  status?: { abbrev?: string; name?: string };
  launch_service_provider?: { name?: string } | null;
  rocket?: { configuration?: { full_name?: string; name?: string } };
  mission?: { name?: string; description?: string; orbit?: { name?: string } } | null;
  pad?: { name?: string; location?: { name?: string }; country?: { name?: string } };
  image?: { image_url?: string; thumbnail_url?: string; credit?: string } | null;
  vid_urls?: VideoApi[];
};

// Les liens vidéo du lancement. On met les diffusions officielles en premier
// (le type vaut alors « Official Webcast »), et on en garde 3 au maximum.
function convertirVideos(liste: VideoApi[] | undefined): Video[] {
  const videos: Video[] = (liste ?? [])
    .filter((v): v is VideoApi & { url: string } => typeof v?.url === "string")
    .map((v) => ({
      url: v.url,
      auteur: v.publisher ?? v.source ?? "Vidéo",
      officielle: (v.type?.name ?? "").startsWith("Official"),
    }));
  // sort : -1 place a avant b. Les vidéos officielles passent donc devant.
  videos.sort((a, b) => Number(b.officielle) - Number(a.officielle));
  return videos.slice(0, 3);
}

// On ne garde que les informations utiles, avec des noms en français.
// Le « ?. » évite une erreur quand une partie manque dans la réponse.
function convertir(l: LancementApi): Lancement {
  return {
    id: l.id,
    nom: l.name,
    date: l.net,
    statut: l.status?.abbrev ?? "?",
    statutComplet: l.status?.name ?? "",
    agence: l.launch_service_provider?.name ?? null,
    fusee: l.rocket?.configuration?.full_name ?? l.rocket?.configuration?.name ?? null,
    mission: l.mission?.name ?? null,
    description: l.mission?.description ?? null,
    orbite: l.mission?.orbit?.name ?? null,
    pas: l.pad?.name ?? null,
    lieu: l.pad?.location?.name ?? null,
    pays: l.pad?.country?.name ?? null,
    image: l.image?.image_url ?? null,
    miniature: l.image?.thumbnail_url ?? l.image?.image_url ?? null,
    creditImage: l.image?.credit ?? null,
    videos: convertirVideos(l.vid_urls),
  };
}

async function lireCache(): Promise<Cache | null> {
  try {
    const texte = await AsyncStorage.getItem(CLE_CACHE);
    return texte ? (JSON.parse(texte) as Cache) : null;
  } catch {
    return null;
  }
}

async function telecharger(): Promise<Lancement[]> {
  let reponse: Response;
  try {
    reponse = await fetch(URL_LANCEMENTS);
  } catch {
    throw new Error("Impossible de récupérer les lancements. Vérifie ta connexion Internet.");
  }
  if (reponse.status === 429) {
    throw new Error("Trop de demandes envoyées à Launch Library. Réessaie dans un moment.");
  }
  if (!reponse.ok) {
    throw new Error(`Launch Library a renvoyé une erreur (code ${reponse.status}).`);
  }
  const json = (await reponse.json()) as { results?: LancementApi[] };
  return (json.results ?? []).map(convertir);
}

// forcer : true quand l'utilisateur tire la liste vers le bas pour actualiser.
export async function getLancements(forcer = false): Promise<{ lancements: Lancement[]; recupereLe: number }> {
  const cache = await lireCache();
  if (!forcer && cache && Date.now() - cache.recupereLe < DUREE_CACHE_MS) {
    return cache;
  }
  try {
    const nouveau: Cache = { lancements: await telecharger(), recupereLe: Date.now() };
    await AsyncStorage.setItem(CLE_CACHE, JSON.stringify(nouveau)).catch(() => {});
    return nouveau;
  } catch (erreur) {
    // Pas de réseau ou trop de demandes : on montre la dernière liste connue.
    if (cache) return cache;
    throw erreur;
  }
}
