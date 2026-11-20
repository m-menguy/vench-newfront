"use client";

/// <reference types="google.maps" />

import { useEffect, useRef, useState } from "react";

import type { Coordonnees } from "@/lib/geo";
import { tuileIGN, type Couche } from "@/lib/ign";

/** Clé de l'API Maps JavaScript (API « Maps JavaScript » activée, restreinte aux domaines du site). */
export const CLE_GOOGLE_MAPS = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

/** Couleurs de la carte, accordées à la charte (fond beige, routes blanches, accents orange, sans commerces). */
const STYLE_VENCH: google.maps.MapTypeStyle[] = [
  { elementType: "geometry", stylers: [{ color: "#f6f1ea" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#6b625a" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#faf8f6" }] },
  { elementType: "labels.icon", stylers: [{ visibility: "off" }] },
  {
    featureType: "administrative",
    elementType: "geometry.stroke",
    stylers: [{ color: "#e3d6c6" }],
  },
  {
    featureType: "administrative.locality",
    elementType: "labels.text.fill",
    stylers: [{ color: "#222222" }],
  },
  { featureType: "poi", stylers: [{ visibility: "off" }] },
  { featureType: "poi.park", stylers: [{ visibility: "on" }] },
  {
    featureType: "poi.park",
    elementType: "geometry",
    stylers: [{ color: "#e4ead8" }],
  },
  {
    featureType: "poi.park",
    elementType: "labels",
    stylers: [{ visibility: "off" }],
  },
  {
    featureType: "road",
    elementType: "geometry",
    stylers: [{ color: "#ffffff" }],
  },
  {
    featureType: "road",
    elementType: "geometry.stroke",
    stylers: [{ color: "#ece3d8" }],
  },
  {
    featureType: "road.highway",
    elementType: "geometry",
    stylers: [{ color: "#fde3c6" }],
  },
  {
    featureType: "road.highway",
    elementType: "geometry.stroke",
    stylers: [{ color: "#f5c99a" }],
  },
  {
    featureType: "road.local",
    elementType: "labels",
    stylers: [{ visibility: "off" }],
  },
  { featureType: "transit", stylers: [{ visibility: "off" }] },
  {
    featureType: "water",
    elementType: "geometry",
    stylers: [{ color: "#d5e3ea" }],
  },
  {
    featureType: "water",
    elementType: "labels.text.fill",
    stylers: [{ color: "#7c95a3" }],
  },
];

/** Repère orange de la marque. */
const REPERE = {
  path: "M12 2C8 2 5 5.1 5 9c0 5.2 7 13 7 13s7-7.8 7-13c0-3.9-3-7-7-7z",
  fillColor: "#ef7d00",
  fillOpacity: 1,
  strokeColor: "#ffffff",
  strokeWeight: 2,
  scale: 1.8,
  anchor: { x: 12, y: 22 },
};

declare global {
  interface Window {
    __venchGoogleMaps?: () => void;
  }
}

let chargement: Promise<void> | undefined;

/** Charge le script Google Maps une seule fois pour toute la session. */
function chargerGoogleMaps(cle: string) {
  if ("google" in window && typeof google.maps?.importLibrary === "function")
    return Promise.resolve();
  chargement ??= new Promise<void>((ok, echec) => {
    window.__venchGoogleMaps = ok;
    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${cle}&v=weekly&loading=async&language=fr&region=FR&callback=__venchGoogleMaps`;
    script.async = true;
    script.onerror = () => {
      chargement = undefined;
      echec(new Error("Google Maps indisponible"));
    };
    document.head.append(script);
  });
  return chargement;
}

const ZOOM: Record<Couche | "situation", number> = {
  situation: 13,
  cadastre: 17,
  plu: 15,
};

/** Carte Google Maps aux couleurs de Vench, centrée sur la commune ; parcelles ou zonage PLU de l'IGN en surimpression. */
export function CarteGoogle({
  centre,
  lieu,
  couche,
  satellite,
  className = "",
}: {
  centre: Coordonnees;
  lieu: string;
  couche?: Couche;
  satellite: boolean;
  className?: string;
}) {
  const conteneur = useRef<HTMLDivElement>(null);
  const carte = useRef<google.maps.Map | null>(null);
  const [erreur, setErreur] = useState(false);
  const vueSatellite = useRef(satellite);
  const { lat, lng } = centre;

  useEffect(() => {
    if (!CLE_GOOGLE_MAPS) return;
    let annule = false;
    (async () => {
      try {
        await chargerGoogleMaps(CLE_GOOGLE_MAPS);
        const [{ Map, ImageMapType }, { Marker }] = await Promise.all([
          google.maps.importLibrary("maps") as Promise<google.maps.MapsLibrary>,
          google.maps.importLibrary(
            "marker",
          ) as Promise<google.maps.MarkerLibrary>,
        ]);
        if (annule || !conteneur.current) return;

        const position = { lat, lng };
        carte.current = new Map(conteneur.current, {
          center: position,
          zoom: ZOOM[couche ?? "situation"],
          mapTypeId: vueSatellite.current ? "hybrid" : "roadmap",
          styles: STYLE_VENCH,
          disableDefaultUI: true,
          zoomControl: true,
          gestureHandling: "cooperative",
          clickableIcons: false,
        });
        if (couche) {
          carte.current.overlayMapTypes.push(
            new ImageMapType({
              getTileUrl: ({ x, y }, zoom) => tuileIGN(couche, x, y, zoom),
              tileSize: new google.maps.Size(256, 256),
              minZoom: couche === "cadastre" ? 14 : 11,
              maxZoom: 20,
              name: couche,
            }),
          );
        }
        new Marker({
          map: carte.current,
          position,
          title: lieu,
          icon: {
            ...REPERE,
            anchor: new google.maps.Point(REPERE.anchor.x, REPERE.anchor.y),
          },
        });
      } catch {
        if (!annule) setErreur(true);
      }
    })();
    return () => {
      annule = true;
    };
  }, [lat, lng, lieu, couche]);
  // Plan stylé ou vue satellite (les couleurs personnalisées ne s'appliquent qu'au plan)
  useEffect(() => {
    vueSatellite.current = satellite;
    carte.current?.setMapTypeId(satellite ? "hybrid" : "roadmap");
  }, [satellite]);

  if (erreur) {
    return (
      <div
        className={`flex items-center justify-center bg-surface p-6 text-center text-sm text-muted ${className}`}
      >
        La carte n&apos;a pas pu être chargée.
      </div>
    );
  }
  return (
    <div
      ref={conteneur}
      className={`bg-[#f6f1ea] ${className}`}
      role="region"
      aria-label={`Carte : ${lieu}`}
    />
  );
}
