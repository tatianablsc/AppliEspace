import { Ionicons } from "@expo/vector-icons";
import { ReactElement, useEffect, useState } from "react";
import { ActivityIndicator, FlatList, View } from "react-native";
import { listerMessages, Message } from "../api/messages";
import { formaterDateLancement } from "../composants/FicheLancement";
import ImageEspace from "../composants/ImageEspace";
import MessageVerrouille from "../composants/MessageVerrouille";
import { formaterHeure, formaterJour } from "../partage/partagerPassage";
import { useMessagesNonLus } from "../notifications/EcouteMessages";
import { usePassagesIss } from "../partage/usePassagesIss";
import { Carte, EtatVide, Texte } from "../composants/ui";
import { ARRONDIS, ESPACES } from "../theme/design";
import { useModeNuit } from "../theme/ModeNuit";
import { useCompte } from "./Compte";

function formaterDate(iso: string): string {
  return new Date(iso).toLocaleString("fr-FR", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// La boîte de réception : messages reçus et envoyés.
// « entete » est affiché tout en haut de la liste (les infos du compte).
export default function Messagerie({ entete }: { entete: ReactElement }) {
  const { couleurs } = useModeNuit();
  const { session } = useCompte();
  const { marquerLu } = useMessagesNonLus();
  const [messages, setMessages] = useState<Message[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState<string | null>(null);

  const monId = session?.user.id;

  function charger() {
    setChargement(true);
    setErreur(null);
    listerMessages()
      .then(setMessages)
      .catch((e) => setErreur(e instanceof Error ? e.message : "Erreur de chargement."))
      .finally(() => setChargement(false));
  }

  useEffect(() => {
    charger();
  }, []);

  // Un message reçu qu'on n'a jamais ouvert.
  const nonLu = (m: Message) => m.destinataire_id === monId && m.ouvert_le === null;
  const nombreNonLus = messages.filter(nonLu).length;

  // Un message reçu, caché sous l'ISS, et pas encore ouvert : il reste
  // verrouillé jusqu'au prochain passage de l'ISS au-dessus de nous.
  const verrouille = (m: Message) => m.cache_sous_iss && nonLu(m);
  const aDesVerrouilles = messages.some(verrouille);
  // Un message reçu, caché dans une constellation, pas encore ouvert : il
  // s'ouvre seulement en visant cette constellation avec le Viseur.
  const dansConstellation = (m: Message) => m.cache_constellation && nonLu(m);
  // Les passages ne sont calculés que s'il y a au moins un message verrouillé.
  const iss = usePassagesIss(aDesVerrouilles);

  // On marque le message comme ouvert sur Supabase, puis on met la liste à
  // jour sans tout recharger.
  function marquer(m: Message) {
    const maintenant = new Date().toISOString();
    setMessages((liste) => liste.map((x) => (x.id === m.id ? { ...x, ouvert_le: maintenant } : x)));
    // Met aussi à jour l'enveloppe et prévient Supabase.
    marquerLu(m.id);
  }

  // En touchant un message non lu, on le marque comme ouvert. Un message
  // caché sous l'ISS ne s'ouvre pas comme ça : il a son propre bouton.
  function ouvrir(m: Message) {
    if (!nonLu(m) || m.cache_sous_iss || m.cache_constellation) return;
    marquer(m);
  }

  // Bouton du message verrouillé : on vérifie une dernière fois que l'ISS
  // passe bien en ce moment avant d'ouvrir.
  function ouvrirSousIss(m: Message) {
    if (iss.enCours) marquer(m);
  }

  // Le petit encadré qui montre ce qui a été partagé, selon le type.
  function piecesJointe(m: Message) {
    const d = m.donnees as any;
    if (!d) return null;
    if (m.type === "photo") {
      return (
        <View style={{ gap: ESPACES.xs }}>
          <ImageEspace
            uri={d.url}
            style={{ width: "100%", height: 180, borderRadius: ARRONDIS.bouton }}
            resizeMode="cover"
          />
          <Texte variante="petit">
            {d.titre} · {d.date}
          </Texte>
        </View>
      );
    }
    let icone: keyof typeof Ionicons.glyphMap;
    let couleur: string;
    let texte: string;
    if (m.type === "passage_iss") {
      const debut = new Date(d.debut);
      icone = "globe-outline";
      couleur = couleurs.positif;
      texte = `Passage de l'ISS ${formaterJour(debut)} à ${formaterHeure(debut)}, côté ${d.direction}${
        d.ville ? ` (au-dessus de ${d.ville})` : ""
      }`;
    } else if (m.type === "constellation") {
      icone = "sparkles-outline";
      couleur = couleurs.lavande;
      texte = `Constellation : ${d.nom}`;
    } else if (m.type === "regard") {
      icone = "eye-outline";
      couleur = couleurs.lavande;
      texte = `Regards croisés : ${d.nom}`;
    } else if (m.type === "lancement") {
      icone = "rocket-outline";
      couleur = couleurs.attention;
      texte = `Lancement : ${d.nom}, ${formaterDateLancement(d.date)}${d.agence ? ` (${d.agence})` : ""}`;
    } else {
      return null;
    }
    return (
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: ESPACES.s,
          backgroundColor: couleurs.champ,
          borderRadius: ARRONDIS.bouton,
          padding: 12,
        }}
      >
        <Ionicons name={icone} size={18} color={couleur} />
        <Texte variante="petit" couleur={couleurs.texte} style={{ flex: 1 }}>
          {texte}
        </Texte>
      </View>
    );
  }

  const enteteComplet = (
    <View style={{ gap: ESPACES.s, marginBottom: ESPACES.s }}>
      {entete}
      <View style={{ flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", marginTop: ESPACES.s }}>
        <Texte variante="titre">Mes messages</Texte>
        {nombreNonLus > 0 && (
          <Texte variante="gras" couleur={couleurs.rose}>
            {nombreNonLus} non lu{nombreNonLus > 1 ? "s" : ""}
          </Texte>
        )}
      </View>
      <Texte variante="petit">
        Pour envoyer un message, utilise « Envoyer à un ami » sur une photo, un passage de l'ISS,
        une constellation ou un lancement. Tu ne peux écrire qu'à tes amis.
      </Texte>
      {chargement && <ActivityIndicator color={couleurs.accentTexte} />}
      {erreur && (
        <EtatVide
          icone="cloud-offline-outline"
          titre="Impossible de charger tes messages"
          texte={erreur}
          action={{ titre: "Réessayer", onPress: charger }}
        />
      )}
    </View>
  );

  return (
    <FlatList
      data={messages}
      keyExtractor={(m) => String(m.id)}
      ListHeaderComponent={enteteComplet}
      contentContainerStyle={{ padding: ESPACES.m, gap: ESPACES.s, paddingBottom: ESPACES.l * 2 }}
      onRefresh={charger}
      refreshing={false}
      ListEmptyComponent={
        !chargement && !erreur ? (
          <EtatVide
            icone="mail-outline"
            titre="Pas encore de message"
            texte="Envoie un passage de l'ISS à un ami pour commencer."
          />
        ) : undefined
      }
      renderItem={({ item }) => {
        const recu = item.destinataire_id === monId;
        const autre = recu ? item.expediteur?.pseudo : item.destinataire?.pseudo;
        const couleur = recu ? couleurs.rose : couleurs.lavande;
        return (
          <Carte
            onPress={() => ouvrir(item)}
            // Un message pas encore lu a un contour de couleur.
            style={nonLu(item) ? { borderColor: couleurs.rose } : undefined}
          >
            <View style={{ flexDirection: "row", alignItems: "center", gap: ESPACES.s }}>
              {/* Rond avec une flèche : vers le bas = reçu, vers le haut = envoyé */}
              <View
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: ARRONDIS.rond,
                  backgroundColor: couleurs.champ,
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <Ionicons name={recu ? "arrow-down" : "arrow-up"} size={18} color={couleur} />
              </View>
              <View style={{ flex: 1 }}>
                <Texte variante="gras">{recu ? `De ${autre ?? "?"}` : `À ${autre ?? "?"}`}</Texte>
                <Texte variante="petit">{formaterDate(item.envoye_le)}</Texte>
              </View>
              {/* Point de couleur : message reçu pas encore ouvert */}
              {nonLu(item) && (
                <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: couleurs.rose }} />
              )}
            </View>
            {dansConstellation(item) ? (
              // Message caché dans une constellation, pas encore trouvé :
              // on ne montre pas son contenu.
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: ESPACES.s,
                  backgroundColor: couleurs.champ,
                  borderRadius: ARRONDIS.bouton,
                  padding: ESPACES.m,
                }}
              >
                <Ionicons name="lock-closed-outline" size={20} color={couleurs.lavande} />
                <Texte variante="petit" style={{ flex: 1 }}>
                  {autre ?? "Ton ami"} t'a caché un message dans{" "}
                  <Texte variante="petit" couleur={couleurs.lavande}>
                    {(item.donnees as { nom?: string } | null)?.nom ?? "une constellation"}
                  </Texte>
                  . Va dans le Viseur et vise-la pour l'ouvrir.
                </Texte>
              </View>
            ) : verrouille(item) ? (
              <MessageVerrouille
                expediteur={autre ?? "?"}
                enCours={iss.enCours}
                prochain={iss.prochain}
                maintenant={iss.maintenant}
                pret={iss.pret}
                erreur={iss.erreur}
                onOuvrir={() => ouvrirSousIss(item)}
              />
            ) : (
              <>
                {item.cache_constellation && (
                  <View style={{ flexDirection: "row", alignItems: "center", gap: ESPACES.xs }}>
                    <Ionicons name="sparkles-outline" size={14} color={couleurs.lavande} />
                    <Texte variante="petit" couleur={couleurs.lavande}>
                      {recu
                        ? "Trouvé en visant la constellation"
                        : item.ouvert_le
                          ? "Caché dans la constellation · trouvé par ton ami"
                          : "Caché dans la constellation · pas encore trouvé"}
                    </Texte>
                  </View>
                )}
                {item.cache_sous_iss && (
                  <View style={{ flexDirection: "row", alignItems: "center", gap: ESPACES.xs }}>
                    <Ionicons name="lock-open-outline" size={14} color={couleurs.lavande} />
                    <Texte variante="petit" couleur={couleurs.lavande}>
                      {recu
                        ? "Ouvert pendant un passage de l'ISS"
                        : item.ouvert_le
                          ? "Caché sous l'ISS · ouvert par ton ami"
                          : "Caché sous l'ISS · pas encore ouvert"}
                    </Texte>
                  </View>
                )}
                <Texte>{item.contenu}</Texte>
                {piecesJointe(item)}
              </>
            )}
          </Carte>
        );
      }}
    />
  );
}
