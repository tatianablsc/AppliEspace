import { Ionicons } from "@expo/vector-icons";
import { CameraView, useCameraPermissions } from "expo-camera";
import { useIsFocused } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, PanResponder, Pressable, Text, View } from "react-native";
import { getCatalogue } from "../api/catalogue";
import { getMaPosition } from "../api/localisation";
import { calculerCiel, Ciel, NomConstellation } from "../astro/ciel";
import { useOrientation } from "../capteurs/useOrientation";
import Bouton from "../composants/Bouton";
import CarteCiel from "../composants/CarteCiel";
import FicheConstellation from "../composants/FicheConstellation";
import { useModeNuit } from "../theme/ModeNuit";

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
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", padding: 24, gap: 16 }}>
        <Text style={{ color: couleurs.texte, textAlign: "center" }}>
          Le viseur utilise la caméra pour afficher le ciel, avec les étoiles et les
          constellations par-dessus.
        </Text>
        <Bouton titre="Autoriser la caméra" onPress={demanderPermission} />
        <Pressable onPress={() => setCameraActive(false)}>
          <Text style={{ color: couleurs.texteSecondaire }}>Continuer sans caméra</Text>
        </Pressable>
      </View>
    );
  }

  if (erreur) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", padding: 24, gap: 16 }}>
        <Text style={{ color: couleurs.texte, textAlign: "center" }}>{erreur}</Text>
        <Bouton titre="Réessayer" onPress={charger} />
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
          backgroundColor: modeNuit ? "rgba(40,0,0,0.55)" : "rgba(0,0,20,0.35)",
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
        />
      ) : (
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center", gap: 12 }}>
          <ActivityIndicator size="large" color="white" />
          <Text style={{ color: "white" }}>Chargement de la carte du ciel…</Text>
        </View>
      )}

      <View style={{ position: "absolute", top: 12, right: 12, gap: 10 }}>
        <Pressable
          onPress={() => setCameraActive(!cameraActive)}
          style={{ backgroundColor: "rgba(0,0,0,0.5)", borderRadius: 20, padding: 8 }}
          accessibilityLabel={cameraActive ? "Couper la caméra" : "Activer la caméra"}
        >
          <Ionicons
            name={cameraActive ? "videocam" : "videocam-off"}
            size={22}
            color={modeNuit ? "#FF4D4D" : "white"}
          />
        </Pressable>
        {correction !== 0 && (
          <Pressable
            onPress={() => {
              correctionRef.current = 0;
              setCorrection(0);
            }}
            style={{ backgroundColor: "rgba(0,0,0,0.5)", borderRadius: 20, padding: 8 }}
            accessibilityLabel="Annuler la correction de la boussole"
          >
            <Ionicons name="compass" size={22} color={modeNuit ? "#FF4D4D" : "white"} />
          </Pressable>
        )}
      </View>

      <FicheConstellation
        constellation={constellationChoisie}
        latitude={ciel?.latitude ?? 0}
        onFermer={() => setConstellationChoisie(null)}
      />
    </View>
  );
}
