import { Ionicons } from "@expo/vector-icons";
import { CameraView, useCameraPermissions } from "expo-camera";
import { useIsFocused } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Alert, PanResponder, Pressable, Text, Vibration, View } from "react-native";
import { Bouton, Champ, EtatVide, Texte } from "../composants/ui";
import { ARRONDIS, ESPACES, POLICES } from "../theme/design";
import { getCatalogue } from "../api/catalogue";
import { getMaPosition, Lieu } from "../api/localisation";
import { useIssEnDirect } from "../astro/useIssEnDirect";
import { calculerCiel, Ciel, NomConstellation } from "../astro/ciel";
import { useOrientation } from "../capteurs/useOrientation";
import CarteCiel from "../composants/CarteCiel";
import FicheConstellation from "../composants/FicheConstellation";
import { useModeNuit } from "../theme/ModeNuit";
import { Visee } from "../api/messages";
import FenetreSurprise from "../composants/FenetreSurprise";
import { useVisee } from "../partage/useVisee";
import { ajouterObservation } from "../api/observations";
import { useSecousse } from "../capteurs/useSecousse";
import EtoileFilante from "../composants/EtoileFilante";
import { useCompte } from "../compte/Compte";
import { OBJET_VOEU } from "../compte/calculBadges";

export default function Viseur() {
  const { modeNuit, couleurs } = useModeNuit();
  const [permission, demanderPermission] = useCameraPermissions();
  const ecranVisible = useIsFocused();
  const repere = useOrientation();

  const [ciel, setCiel] = useState<Ciel | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [taille, setTaille] = useState({ largeur: 0, hauteur: 0 });
  const [cameraActive, setCameraActive] = useState(true);
  const [correction, setCorrection] = useState(0);
  // Ta position GPS : il en faut une pour savoir où est l'ISS dans TON ciel.
  const [lieu, setLieu] = useState<Lieu | null>(null);
  // L'ISS en temps réel (recalculée chaque seconde quand l'écran est affiché).
  const { iss, trajet } = useIssEnDirect(lieu, ecranVisible);
  // La constellation dont la fiche est ouverte (null = fiche fermée).
  const [constellationChoisie, setConstellationChoisie] = useState<NomConstellation | null>(null);
  // Ce qu'on vise au centre de l'écran (étoile et constellation).
  const [visee, setVisee] = useState<Visee | null>(null);
  // La visée ne compte que si l'écran du Viseur est affiché.
  const { messageRevele, fermerMessage, regards, fermerRegards } = useVisee(ecranVisible ? visee : null);
  // Si la fiche d'une constellation est ouverte quand un message caché se
  // révèle, on la ferme : sur iPhone, deux fenêtres ne peuvent pas
  // s'afficher en même temps, et la fiche cacherait le message.
  useEffect(() => {
    if (messageRevele) setConstellationChoisie(null);
  }, [messageRevele]);

  // Étoile filante cachée : secouer le téléphone dans le Viseur en fait
  // passer une, puis une fenêtre propose de faire un vœu.
  const { session } = useCompte();
  const [etoileFilante, setEtoileFilante] = useState(false);
  const [fenetreVoeu, setFenetreVoeu] = useState(false);
  const [voeu, setVoeu] = useState("");
  const [enregistrement, setEnregistrement] = useState(false);
  const fenetreOuverte = messageRevele !== null || regards.length > 0 || constellationChoisie !== null;
  function lancerEtoileFilante() {
    if (etoileFilante || fenetreVoeu || fenetreOuverte) return;
    Vibration.vibrate(80); // petite vibration au départ de l'étoile
    setEtoileFilante(true);
  }
  // Deux façons de la déclencher : secouer le téléphone, ou toucher
  // l'écran 3 fois de suite rapidement (plus sûr pendant une démo).
  useSecousse(lancerEtoileFilante, ecranVisible);
  const touches = useRef<number[]>([]);
  function compterTouche() {
    const maintenant = Date.now();
    // On garde seulement les touches des 700 dernières millisecondes.
    touches.current = [...touches.current.filter((t) => maintenant - t < 700), maintenant];
    if (touches.current.length >= 3) {
      touches.current = [];
      lancerEtoileFilante();
    }
  }

  async function garderVoeu() {
    // Sans compte, le vœu reste secret : il n'est enregistré nulle part.
    if (session && voeu.trim().length > 0) {
      setEnregistrement(true);
      try {
        // Le vœu va dans le carnet d'observation, catégorie « Autre ».
        await ajouterObservation({ categorie: "autre", objet: OBJET_VOEU, note: `Mon vœu : ${voeu.trim()}` });
      } catch {
        Alert.alert("Vœu", "Impossible de l'enregistrer dans ton carnet.");
      } finally {
        setEnregistrement(false);
      }
    }
    setVoeu("");
    setFenetreVoeu(false);
  }

  // Glisser le doigt de gauche à droite tourne le ciel affiché, pour
  // corriger un petit décalage de la boussole.
  const correctionRef = useRef(0);
  const correctionDepart = useRef(0);
  const glisser = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 8,
      onPanResponderGrant: () => {
        correctionDepart.current = correctionRef.current;
      },
      onPanResponderMove: (_, g) => {
        const valeur = correctionDepart.current - g.dx / 8;
        correctionRef.current = valeur;
        setCorrection(valeur);
      },
    })
  ).current;

  function charger() {
    setErreur(null);
    Promise.all([getCatalogue(), getMaPosition()])
      .then(([catalogue, lieu]) => {
        setLieu(lieu);
        const recalculer = () =>
          setCiel(calculerCiel(catalogue, lieu.latitude, lieu.longitude));
        recalculer();
        // Le ciel tourne d'environ 1° toutes les 4 minutes :
        // on recalcule les positions chaque minute.
        const minuteur = setInterval(recalculer, 60 * 1000);
        nettoyage.current = () => clearInterval(minuteur);
      })
      .catch((e) => setErreur(e instanceof Error ? e.message : "Erreur de chargement."));
  }
  const nettoyage = useRef<() => void>(() => {});

  useEffect(() => {
    charger();
    return () => nettoyage.current();
  }, []);

  if (!permission) {
    return <View style={{ flex: 1, backgroundColor: "black" }} />;
  }

  if (!permission.granted && cameraActive) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", padding: ESPACES.l, gap: ESPACES.m }}>
        <View
          style={{
            width: 88,
            height: 88,
            borderRadius: ARRONDIS.rond,
            borderWidth: 1.5,
            borderColor: couleurs.accentTexte,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Ionicons name="scan-outline" size={40} color={couleurs.accentTexte} />
        </View>
        <Texte variante="titre" centre>
          Pointe ton téléphone vers le ciel
        </Texte>
        <Texte secondaire centre>
          Le viseur utilise la caméra pour afficher le ciel, avec les étoiles et les
          constellations par-dessus.
        </Texte>
        <Bouton titre="Autoriser la caméra" icone="camera-outline" onPress={demanderPermission} large />
        <Bouton titre="Continuer sans caméra" variante="discret" onPress={() => setCameraActive(false)} large />
      </View>
    );
  }

  if (erreur) {
    return (
      <View style={{ flex: 1, justifyContent: "center", padding: ESPACES.l }}>
        <EtatVide
          icone="cloud-offline-outline"
          titre="Impossible de charger le ciel"
          texte={erreur}
          action={{ titre: "Réessayer", onPress: charger }}
        />
      </View>
    );
  }

  return (
    <View
      style={{ flex: 1, backgroundColor: "black" }}
      onLayout={(e) =>
        setTaille({
          largeur: e.nativeEvent.layout.width,
          hauteur: e.nativeEvent.layout.height,
        })
      }
      {...glisser.panHandlers}
      // Chaque fois qu'un doigt quitte l'écran : on compte les touches.
      onTouchEnd={compterTouche}
    >
      {cameraActive && ecranVisible && (
        <CameraView style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }} facing="back" />
      )}

      {/* Voile sombre sur la caméra pour que les étoiles ressortent */}
      <View
        pointerEvents="none"
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: modeNuit ? "rgba(40,0,0,0.55)" : "rgba(20,24,51,0.45)",
        }}
      />

      {ciel && repere && taille.largeur > 0 ? (
        <CarteCiel
          ciel={ciel}
          repere={repere}
          largeur={taille.largeur}
          hauteur={taille.hauteur}
          correction={correction}
          modeNuit={modeNuit}
          iss={iss}
          trajetIss={trajet}
          onChoisirConstellation={setConstellationChoisie}
          onViser={setVisee}
        />
      ) : (
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center", gap: 12 }}>
          <ActivityIndicator size="large" color={couleurs.accentTexte} />
          <Text style={{ color: "#ECE7DA", fontFamily: POLICES.texte }}>Chargement de la carte du ciel…</Text>
        </View>
      )}

      <View style={{ position: "absolute", top: 12, right: 12, gap: 10 }}>
        <Pressable
          onPress={() => setCameraActive(!cameraActive)}
          style={{
            backgroundColor: modeNuit ? "rgba(20,0,0,0.8)" : "rgba(20,24,51,0.75)",
            borderRadius: ARRONDIS.rond,
            borderWidth: 1,
            borderColor: modeNuit ? "#3A0000" : "rgba(217,185,110,0.5)",
            padding: 10,
          }}
          accessibilityLabel={cameraActive ? "Couper la caméra" : "Activer la caméra"}
        >
          <Ionicons
            name={cameraActive ? "videocam" : "videocam-off"}
            size={22}
            color={couleurs.accentTexte}
          />
        </Pressable>
        {correction !== 0 && (
          <Pressable
            onPress={() => {
              correctionRef.current = 0;
              setCorrection(0);
            }}
            style={{
            backgroundColor: modeNuit ? "rgba(20,0,0,0.8)" : "rgba(20,24,51,0.75)",
            borderRadius: ARRONDIS.rond,
            borderWidth: 1,
            borderColor: modeNuit ? "#3A0000" : "rgba(217,185,110,0.5)",
            padding: 10,
          }}
            accessibilityLabel="Annuler la correction de la boussole"
          >
            <Ionicons name="compass" size={22} color={couleurs.accentTexte} />
          </Pressable>
        )}
      </View>

      {/* L'étoile filante qui traverse l'écran, puis la fenêtre du vœu */}
      {etoileFilante && taille.largeur > 0 && (
        <EtoileFilante
          largeur={taille.largeur}
          hauteur={taille.hauteur}
          couleur={modeNuit ? "#FF4D4D" : "#FFF3C4"}
          onFin={() => {
            setEtoileFilante(false);
            setFenetreVoeu(true);
          }}
        />
      )}
      <FenetreSurprise
        visible={fenetreVoeu}
        icone="sparkles"
        titre="Une étoile filante !"
        texte="Vite, fais un vœu."
        onFermer={() => setFenetreVoeu(false)}
      >
        <Champ value={voeu} onChangeText={setVoeu} placeholder="Mon vœu…" multiline />
        <Bouton
          titre={session ? "Garder mon vœu dans mon carnet" : "Faire mon vœu"}
          icone="sparkles-outline"
          onPress={garderVoeu}
          chargement={enregistrement}
          large
        />
        <Bouton
          titre="Le garder secret"
          variante="discret"
          onPress={() => {
            setVoeu("");
            setFenetreVoeu(false);
          }}
          large
        />
      </FenetreSurprise>

      {/* Un message caché dans la constellation visée vient de s'ouvrir */}
      <FenetreSurprise
        visible={messageRevele !== null}
        icone="sparkles-outline"
        couleur={couleurs.lavande}
        titre={messageRevele ? `Message de ${messageRevele.expediteur}` : ""}
        texte={messageRevele?.contenu}
        onFermer={fermerMessage}
      >
        <Texte variante="petit" centre>
          Il était caché dans {(messageRevele?.donnees as { nom?: string } | null)?.nom ?? "cette constellation"}.
          Tu l'as trouvé !
        </Texte>
        <Bouton titre="Fermer" onPress={fermerMessage} large />
      </FenetreSurprise>

      {/* Regards croisés : un ou plusieurs amis visent la même chose que moi */}
      <FenetreSurprise
        visible={regards.length > 0 && messageRevele === null}
        icone="eye-outline"
        couleur={couleurs.lavande}
        titre="Regards croisés !"
        texte={
          regards.length > 0
            ? `${regards.map((r) => r.pseudo).join(", ")} et toi regardiez ${regards[0].nom} au même moment.`
            : undefined
        }
        onFermer={fermerRegards}
      >
        <Bouton titre="Trop bien" onPress={fermerRegards} large />
      </FenetreSurprise>

      <FicheConstellation
        constellation={constellationChoisie}
        latitude={ciel?.latitude ?? 0}
        onFermer={() => setConstellationChoisie(null)}
      />
    </View>
  );
}
