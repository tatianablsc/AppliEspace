import { Ionicons } from "@expo/vector-icons";
import { CameraView, useCameraPermissions } from "expo-camera";
import { useIsFocused } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, PanResponder, Pressable, Text, View } from "react-native";
import { Bouton, EtatVide, Texte } from "../composants/ui";
import { ARRONDIS, ESPACES, POLICES } from "../theme/design";
import { getCatalogue } from "../api/catalogue";
import { getMaPosition } from "../api/localisation";
import { calculerCiel, Ciel, NomConstellation } from "../astro/ciel";
import { useOrientation } from "../capteurs/useOrientation";
import CarteCiel from "../composants/CarteCiel";
import FicheConstellation from "../composants/FicheConstellation";
import { useModeNuit } from "../theme/ModeNuit";
import { Visee } from "../api/messages";
import FenetreSurprise from "../composants/FenetreSurprise";
import { useVisee } from "../partage/useVisee";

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
  // La constellation dont la fiche est ouverte (null = fiche fermée).
  const [constellationChoisie, setConstellationChoisie] = useState<NomConstellation | null>(null);
  // Ce qu'on vise au centre de l'écran (étoile et constellation).
  const [visee, setVisee] = useState<Visee | null>(null);
  // La visée ne compte que si l'écran du Viseur est affiché.
  const { messageRevele, fermerMessage, regards, fermerRegards } = useVisee(ecranVisible ? visee : null);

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
