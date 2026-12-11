// Les valeurs de mise en forme utilisées partout dans l'appli.
// On ne met jamais une taille, une marge ou un arrondi « au hasard » dans
// un écran : on prend une valeur d'ici, pour que tout se ressemble.

// Noms des polices chargées dans src/app/_layout.tsx
export const POLICES = {
  titre: "CormorantGaramond_600SemiBold",
  texte: "Nunito_400Regular",
  texteMoyen: "Nunito_600SemiBold",
  texteGras: "Nunito_700Bold",
};

// Tailles agrandies (avant : 30, 22, 17, 15, 13, 12) : le texte était trop
// petit à lire sur le téléphone.
export const TAILLES = {
  chiffre: 52, // le gros chiffre de la note du soir
  grandTitre: 32,
  titre: 25,
  sousTitre: 19,
  texte: 17,
  petit: 15,
  etiquette: 13,
};

export const ESPACES = {
  xs: 4,
  s: 8,
  m: 16,
  l: 24,
};

export const ARRONDIS = {
  bouton: 12,
  carte: 16,
  rond: 999,
};
