import { departements, departementsParRegion, regions, tribunaux, type Departement } from "@/data/referentiel";
import type { Vente } from "@/lib/types";
import type { FiltresVentes } from "@/lib/ventes";

// Article à employer devant chaque nom de département (« dans l'Essonne », « dans les Yvelines », « à Paris »…)
const ELISION = new Set([
  "01",
  "02",
  "03",
  "07",
  "09",
  "10",
  "11",
  "12",
  "27",
  "28",
  "34",
  "35",
  "36",
  "37",
  "38",
  "60",
  "61",
  "89",
  "91",
]);
const PLURIEL = new Set(["04", "05", "06", "08", "13", "22", "40", "64", "65", "66", "78", "79", "88", "92"]);
const FEMININ = new Set([
  "16",
  "17",
  "19",
  "20",
  "21",
  "23",
  "24",
  "26",
  "31",
  "33",
  "42",
  "43",
  "44",
  "48",
  "50",
  "51",
  "52",
  "53",
  "54",
  "55",
  "57",
  "58",
  "70",
  "72",
  "73",
  "74",
  "76",
  "77",
  "80",
  "85",
  "86",
  "87",
  "93",
  "971",
  "972",
  "973",
]);
const VILLE_OU_ILE = new Set(["75", "974", "975", "976"]);

/** « dans l'Essonne », « dans la Gironde », « dans les Yvelines », « dans le Rhône », « à Paris » */
export function dansDepartement(d: Departement) {
  if (VILLE_OU_ILE.has(d.code)) return `à ${d.nom}`;
  if (ELISION.has(d.code)) return `dans l'${d.nom}`;
  if (PLURIEL.has(d.code)) return `dans les ${d.nom}`;
  if (FEMININ.has(d.code)) return `dans la ${d.nom}`;
  return `dans le ${d.nom}`;
}

/** « de l'Essonne », « de la Gironde », « des Yvelines », « du Rhône », « de Paris » */
export function deDepartement(d: Departement) {
  return dansDepartement(d)
    .replace(/^à /, "de ")
    .replace(/^dans l'/, "de l'")
    .replace(/^dans les /, "des ")
    .replace(/^dans la /, "de la ")
    .replace(/^dans le /, "du ");
}

const REGIONS_MASCULINES: Record<string, string> = {
  "Grand Est": "dans le Grand Est",
  "Centre-Val de Loire": "dans le Centre-Val de Loire",
  "Hauts-de-France": "dans les Hauts-de-France",
  "Pays de la Loire": "dans les Pays de la Loire",
  "Outre Mer": "en Outre-mer",
  "Ile-de-France": "en Île-de-France",
};

/** « en Normandie », « dans les Hauts-de-France »… */
export function dansRegion(region: string) {
  return REGIONS_MASCULINES[region] ?? `en ${region}`;
}

/** « à Lyon » ; « au Havre », « aux Pavillons-sous-Bois » pour les communes à article. */
export function aCommune(nom: string) {
  return nom
    .replace(/^/, "à ")
    .replace(/^à Le /, "au ")
    .replace(/^à Les /, "aux ");
}

/* -------------------------------------------------------------------------- */
/* Contexte territorial d'une recherche (/ventes et /departements/[slug])     */
/* -------------------------------------------------------------------------- */

export type Compteur = {
  label: string;
  n: number;
  href: string;
  /** Valeur du filtre (commune, code département) */ valeur?: string;
};

export type Zone = {
  type: "region" | "departement" | "commune";
  /** « dans l'Essonne (91) », « en Île-de-France », « à Lyon (69) » */
  complement: string;
  miettes: { label: string; href?: string }[];
  /** Ventes à venir dans la zone, tous autres critères confondus */
  ventesZone: Vente[];
  tribunaux: { titre: string; liste: Compteur[] };
  /** Liste de la barre d'outils pour affiner (communes d'un département, départements d'une région) */
  sousZones?: { label: string; cible: "commune" | "departement"; valeur: string; options: Compteur[] };
  colonnes: { titre: string; liste: Compteur[]; pastilles?: boolean }[];
};

/** « Ile-de-France » (référentiel) -> « Île-de-France » pour l'affichage */
export const nomRegion = (r: string) => (r === "Ile-de-France" ? "Île-de-France" : r);

const sansAccents = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

/** Regroupe et compte, du plus fréquent au moins fréquent (puis par ordre alphabétique). */
function compter<T>(ventes: Vente[], cle: (v: Vente) => T, vers: (k: T, n: number) => Compteur | undefined) {
  const n = new Map<T, number>();
  for (const v of ventes) n.set(cle(v), (n.get(cle(v)) ?? 0) + 1);
  return [...n]
    .map(([k, c]) => vers(k, c))
    .filter((c): c is Compteur => c !== undefined)
    .sort((a, b) => b.n - a.n || a.label.localeCompare(b.label, "fr"));
}

const urlCommune = (dep: string, ville: string) => `/ventes?departement=${dep}&commune=${encodeURIComponent(ville)}`;

export function contexteTerritorial(filtres: FiltresVentes, toutes: Vente[]): Zone | undefined {
  const parTribunal = (ventes: Vente[]) =>
    compter(
      ventes,
      (v) => v.tribunalCode,
      (code, n) => {
        const t = tribunaux.find((x) => x.code === code);
        return t && { label: `TJ de ${t.nom}`, n, href: `/tribunaux/${t.slug}` };
      },
    );
  const parCommune = (ventes: Vente[]) =>
    compter(
      ventes,
      (v) => `${v.departementCode}|${v.ville}`,
      (k, n) => {
        const [dep, ville] = k.split("|");
        return { label: ville, n, href: urlCommune(dep, ville), valeur: ville };
      },
    );
  const parDepartement = (codes: string[]) =>
    codes
      .map((code) => departements.find((d) => d.code === code))
      .filter((d): d is Departement => d !== undefined)
      .map((d) => ({
        label: `${d.nom} (${d.code})`,
        n: toutes.filter((v) => v.departementCode === d.code).length,
        href: `/departements/${d.slug}`,
        valeur: d.code,
      }))
      .sort((a, b) => b.n - a.n || a.label.localeCompare(b.label, "fr"));
  const regionDe = (code: string) => departementsParRegion.find((g) => g.departements.some((d) => d.code === code));
  const titreTribunaux = (liste: Compteur[], de: string) =>
    liste.length === 1 ? `Le tribunal ${de}` : `Les tribunaux ${de}`;

  // Commune (avec ou sans département)
  if (filtres.commune) {
    const q = sansAccents(filtres.commune);
    const ventesZone = toutes.filter(
      (v) =>
        sansAccents(`${v.ville} ${v.codePostal}`).includes(q) &&
        (!filtres.departement || v.departementCode === filtres.departement),
    );
    const villes = [...new Set(ventesZone.map((v) => v.ville))];
    const nom = villes.length === 1 ? villes[0] : filtres.commune.charAt(0).toUpperCase() + filtres.commune.slice(1);
    const codeDep =
      filtres.departement ??
      (new Set(ventesZone.map((v) => v.departementCode)).size === 1 ? ventesZone[0].departementCode : undefined);
    const dep = departements.find((d) => d.code === codeDep);
    const region = dep && regionDe(dep.code);
    const duDepartement = dep ? toutes.filter((v) => v.departementCode === dep.code) : [];
    const tribunauxZone = parTribunal(ventesZone);
    return {
      type: "commune",
      complement: `${aCommune(nom)}${dep ? ` (${dep.code})` : ""}`,
      miettes: [
        { label: "Ventes à venir", href: "/ventes" },
        ...(region
          ? [{ label: nomRegion(region.region), href: `/ventes?region=${encodeURIComponent(region.region)}` }]
          : []),
        ...(dep ? [{ label: `${dep.nom} (${dep.code})`, href: `/departements/${dep.slug}` }] : []),
        { label: nom },
      ],
      ventesZone,
      tribunaux: { titre: titreTribunaux(tribunauxZone, `de ${nom}`), liste: tribunauxZone },
      sousZones: dep && {
        label: "Commune",
        cible: "commune",
        valeur: villes.length === 1 ? villes[0] : "",
        options: parCommune(duDepartement),
      },
      colonnes: [
        ...(dep
          ? [
              {
                titre: `Communes ${deDepartement(dep)} avec une vente à venir`,
                liste: parCommune(duDepartement),
                pastilles: true,
              },
            ]
          : []),
        ...(region && dep
          ? [
              {
                titre: "Départements voisins",
                liste: parDepartement(region.departements.map((d) => d.code).filter((c) => c !== dep.code)),
              },
            ]
          : []),
      ],
    };
  }

  // Département
  if (filtres.departement) {
    const dep = departements.find((d) => d.code === filtres.departement);
    if (!dep) return undefined;
    const region = regionDe(dep.code);
    const ventesZone = toutes.filter((v) => v.departementCode === dep.code);
    const tribunauxZone = parTribunal(ventesZone);
    return {
      type: "departement",
      complement: `${dansDepartement(dep)} (${dep.code})`,
      miettes: [
        { label: "Ventes à venir", href: "/ventes" },
        ...(region
          ? [{ label: nomRegion(region.region), href: `/ventes?region=${encodeURIComponent(region.region)}` }]
          : []),
        { label: `${dep.nom} (${dep.code})` },
      ],
      ventesZone,
      tribunaux: { titre: titreTribunaux(tribunauxZone, deDepartement(dep)), liste: tribunauxZone },
      sousZones: { label: "Commune", cible: "commune", valeur: "", options: parCommune(ventesZone) },
      colonnes: [
        { titre: "Communes avec une vente à venir", liste: parCommune(ventesZone), pastilles: true },
        ...(region
          ? [
              {
                titre: "Départements voisins",
                liste: parDepartement(region.departements.map((d) => d.code).filter((c) => c !== dep.code)),
              },
            ]
          : []),
      ],
    };
  }

  // Région
  if (filtres.region) {
    const groupe = departementsParRegion.find((g) => g.region === filtres.region);
    if (!groupe) return undefined;
    const ventesZone = toutes.filter((v) => v.region === filtres.region);
    const codes = groupe.departements.map((d) => d.code);
    const tribunauxZone = parTribunal(ventesZone);
    return {
      type: "region",
      complement: dansRegion(groupe.region),
      miettes: [{ label: "Ventes à venir", href: "/ventes" }, { label: nomRegion(groupe.region) }],
      ventesZone,
      tribunaux: { titre: titreTribunaux(tribunauxZone, "de la région"), liste: tribunauxZone },
      sousZones: {
        label: "Département",
        cible: "departement",
        valeur: "",
        options: parDepartement(codes).filter((o) => o.n > 0),
      },
      colonnes: [
        { titre: "Départements de la région", liste: parDepartement(codes) },
        {
          titre: "Autres régions",
          liste: regions
            .filter((r) => r !== groupe.region)
            .map((r) => ({
              label: nomRegion(r),
              n: toutes.filter((v) => v.region === r).length,
              href: `/ventes?region=${encodeURIComponent(r)}`,
            }))
            .sort((a, b) => b.n - a.n || a.label.localeCompare(b.label, "fr")),
        },
      ],
    };
  }

  return undefined;
}
