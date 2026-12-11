import { Ionicons } from "@expo/vector-icons";
import { ReactElement, useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, Text, View } from "react-native";
import { listerMessages, marquerOuvert, Message } from "../api/messages";
import Bouton from "../composants/Bouton";
import ImageEspace from "../composants/ImageEspace";
import { formaterHeure, formaterJour } from "../partage/partagerPassage";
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
  const { couleurs, modeNuit } = useModeNuit();
  const { session } = useCompte();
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

  // En touchant un message non lu, on le marque comme ouvert sur Supabase,
  // puis on met la liste à jour sans tout recharger.
  function ouvrir(m: Message) {
    if (!nonLu(m)) return;
    const maintenant = new Date().toISOString();
    setMessages((liste) => liste.map((x) => (x.id === m.id ? { ...x, ouvert_le: maintenant } : x)));
    marquerOuvert(m.id).catch(() => {});
  }

  const rose = modeNuit ? couleurs.texte : "#FF2D55";
  const violet = modeNuit ? couleurs.texte : "#AF52DE";

  // Le petit encadré qui montre ce qui a été partagé, selon le type.
  function piecesJointe(m: Message) {
    const d = m.donnees as any;
    if (!d) return null;
    if (m.type === "photo") {
      return (
        <View style={{ gap: 4 }}>
          <ImageEspace uri={d.url} style={{ width: "100%", height: 180, borderRadius: 8 }} resizeMode="cover" />
          <Text style={{ color: couleurs.texteSecondaire, fontSize: 12 }}>
            {d.titre} · {d.date}
          </Text>
        </View>
      );
    }
    if (m.type === "passage_iss") {
      const debut = new Date(d.debut);
      return (
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <Ionicons name="rocket-outline" size={18} color={modeNuit ? couleurs.texte : "#FF9500"} />
          <Text style={{ color: couleurs.texte, flex: 1 }}>
            Passage de l'ISS {formaterJour(debut)} à {formaterHeure(debut)}, côté {d.direction}
            {d.ville ? ` (au-dessus de ${d.ville})` : ""}
          </Text>
        </View>
      );
    }
    if (m.type === "constellation") {
      return (
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <Ionicons name="sparkles-outline" size={18} color={rose} />
          <Text style={{ color: couleurs.texte }}>Constellation : {d.nom}</Text>
        </View>
      );
    }
    return null;
  }

  const enteteComplet = (
    <View style={{ gap: 12, marginBottom: 8 }}>
      {entete}
      <Text style={{ color: couleurs.texte, fontSize: 22, fontWeight: "bold", marginTop: 8 }}>
        Mes messages
        {nombreNonLus > 0 ? ` · ${nombreNonLus} non lu${nombreNonLus > 1 ? "s" : ""}` : ""}
      </Text>
      <Text style={{ color: couleurs.texteSecondaire }}>
        Pour envoyer un message, utilise le bouton « Envoyer à un ami » sur une photo, un
        passage de l'ISS ou une constellation. Tu ne peux écrire qu'à tes amis (onglet Amis).
      </Text>
      {chargement && <ActivityIndicator color={couleurs.texte} />}
      {erreur && (
        <View style={{ gap: 8, alignItems: "flex-start" }}>
          <Text style={{ color: couleurs.texte }}>{erreur}</Text>
          <Bouton titre="Réessayer" onPress={charger} />
        </View>
      )}
    </View>
  );

  return (
    <FlatList
      data={messages}
      keyExtractor={(m) => String(m.id)}
      ListHeaderComponent={enteteComplet}
      contentContainerStyle={{ padding: 24, gap: 10, paddingBottom: 40 }}
      onRefresh={charger}
      refreshing={false}
      ListEmptyComponent={
        !chargement && !erreur ? (
          <Text style={{ color: couleurs.texteSecondaire, textAlign: "center", marginTop: 16 }}>
            Pas encore de message.
          </Text>
        ) : undefined
      }
      renderItem={({ item }) => {
        const recu = item.destinataire_id === monId;
        const autre = recu ? item.expediteur?.pseudo : item.destinataire?.pseudo;
        return (
          <Pressable
            onPress={() => ouvrir(item)}
            style={{
              backgroundColor: couleurs.carte,
              borderRadius: 12,
              padding: 12,
              gap: 8,
              borderLeftWidth: 4,
              borderLeftColor: recu ? rose : violet,
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Ionicons
                name={recu ? "arrow-down-circle" : "arrow-up-circle"}
                size={20}
                color={recu ? rose : violet}
              />
              <Text style={{ color: couleurs.texte, fontWeight: "bold", flex: 1 }}>
                {recu ? `De ${autre ?? "?"}` : `À ${autre ?? "?"}`}
              </Text>
              <Text style={{ color: couleurs.texteSecondaire, fontSize: 12 }}>
                {formaterDate(item.envoye_le)}
              </Text>
              {/* Point de couleur : message reçu pas encore ouvert */}
              {nonLu(item) && (
                <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: rose }} />
              )}
            </View>
            <Text style={{ color: couleurs.texte, lineHeight: 20 }}>{item.contenu}</Text>
            {piecesJointe(item)}
          </Pressable>
        );
      }}
    />
  );
}
