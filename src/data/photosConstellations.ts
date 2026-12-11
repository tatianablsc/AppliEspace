// Photos des 88 constellations du projet « 88 Constellations » du NOIRLab
// (observatoire américain), prises par l'astrophotographe allemand
// Eckhard Slawik. Licence Creative Commons BY 4.0 : on peut les utiliser
// librement à condition de citer l'auteur (voir CREDIT_PHOTO).
//
// Chaque photo a un identifiant sur le site du NOIRLab : le nom latin de la
// constellation, en minuscules, avec des tirets. On ajoute « -ann » pour la
// version annotée, avec les traits et les noms des étoiles sur la photo.

const ID_PHOTO: Record<string, string> = {
  And: "andromeda",
  Ant: "antlia",
  Aps: "apus",
  Aqr: "aquarius",
  Aql: "aquila",
  Ara: "ara",
  Ari: "aries",
  Aur: "auriga",
  Boo: "bootes",
  Cae: "caelum",
  Cam: "camelopardalis",
  Cnc: "cancer",
  CVn: "canes-venatici",
  CMa: "canis-major",
  CMi: "canis-minor",
  Cap: "capricornus",
  Car: "carina",
  Cas: "cassiopeia",
  Cen: "centaurus",
  Cep: "cepheus",
  Cet: "cetus",
  Cha: "chamaeleon",
  Cir: "circinus",
  Col: "columba",
  Com: "coma-berenices",
  CrA: "corona-australis",
  CrB: "corona-borealis",
  Crv: "corvus",
  Crt: "crater",
  Cru: "crux",
  Cyg: "cygnus",
  Del: "delphinus",
  Dor: "dorado",
  Dra: "draco",
  Equ: "equuleus",
  Eri: "eridanus",
  For: "fornax",
  Gem: "gemini",
  Gru: "grus",
  Her: "hercules",
  Hor: "horologium",
  Hya: "hydra",
  Hyi: "hydrus",
  Ind: "indus",
  Lac: "lacerta",
  Leo: "leo",
  LMi: "leo-minor",
  Lep: "lepus",
  Lib: "libra",
  Lup: "lupus",
  Lyn: "lynx",
  Lyr: "lyra",
  Men: "mensa",
  Mic: "microscopium",
  Mon: "monoceros",
  Mus: "musca",
  Nor: "norma",
  Oct: "octans",
  Oph: "ophiuchus",
  Ori: "orion",
  Pav: "pavo",
  Peg: "pegasus",
  Per: "perseus",
  Phe: "phoenix",
  Pic: "pictor",
  Psc: "pisces",
  PsA: "piscis-austrinus",
  Pup: "puppis",
  Pyx: "pyxis",
  Ret: "reticulum",
  Sge: "sagitta",
  Sgr: "sagittarius",
  Sco: "scorpius",
  Scl: "sculptor",
  Sct: "scutum",
  Ser: "serpens-caput",
  Sex: "sextans",
  Tau: "taurus",
  Tel: "telescopium",
  Tri: "triangulum",
  TrA: "triangulum-australe",
  Tuc: "tucana",
  UMa: "ursa-major",
  UMi: "ursa-minor",
  Vel: "vela",
  Vir: "virgo",
  Vol: "volans",
  Vul: "vulpecula",
};

export const CREDIT_PHOTO = "Photo : E. Slawik/NOIRLab/NSF/AURA/M. Zamani, licence CC BY 4.0";

// Adresse de la photo en taille écran (environ 600 Ko), ou null si on n'a
// pas de photo pour ce code.
export function urlPhotoConstellation(code: string): string | null {
  const id = ID_PHOTO[code];
  if (!id) return null;
  return `https://noirlab.edu/public/media/archives/images/screen/${id}-ann.jpg`;
}
