import Link from "next/link";

/* Briques communes de l'espace professionnel. */

export const carte = "rounded-2xl border border-line/70 bg-white";
export const titreCarte = "text-lg font-bold";
export const libelleChamp = "mb-1.5 block text-xs font-semibold";
export const aideChamp = "mb-1.5 block text-xs text-muted";
export const boutonSecondaire =
  "inline-flex items-center justify-center gap-1.5 rounded-md border border-ink/20 bg-white px-3.5 py-2 text-sm font-semibold text-ink transition-colors hover:border-brand hover:text-brand";
export const boutonPrincipal =
  "inline-flex items-center justify-center gap-1.5 rounded-md bg-brand px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-50";
export const lienAction =
  "text-sm font-semibold text-brand-dark underline underline-offset-2 hover:text-brand";

export function Picto({
  d,
  className = "size-4",
}: {
  d: React.ReactNode;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`shrink-0 ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {d}
    </svg>
  );
}

export const pictos = {
  plus: <path d="M12 5v14M5 12h14" />,
  oeil: (
    <>
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  oeilBarre: (
    <path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2" />
  ),
  clic: <path d="M9 9l11 4-5 2-2 5zM4 4l2.5 2.5M9 2v3M2 9h3" />,
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
    </>
  ),
  marteau: <path d="M14 4l6 6M11 7l6 6M12.5 5.5l-4 4M17 11l-4 4M10 12l-7 7" />,
  document: (
    <>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
      <path d="M14 3v5h5M9 13h6M9 17h4" />
    </>
  ),
  etoile: (
    <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" />
  ),
  maison: <path d="M4 11l8-7 8 7M6 10v10h12V10M10 20v-5h4v5" />,
  coeur: (
    <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />
  ),
  retour: <path d="M19 12H5M11 6l-6 6 6 6" />,
  lieu: (
    <>
      <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </>
  ),
  envoi: <path d="M12 16V4M7 9l5-5 5 5M4 20h16" />,
  telecharger: <path d="M12 4v12M7 11l5 5 5-5M4 20h16" />,
  corbeille: <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />,
  image: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <circle cx="9" cy="10" r="2" />
      <path d="M21 16l-5-5-9 9" />
    </>
  ),
  coche: <path d="M5 12.5l4 4 10-10" />,
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5M12 8h.01" />
    </>
  ),
  cadenas: (
    <>
      <rect x="5" y="11" width="14" height="9" rx="1.5" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </>
  ),
  telephone: (
    <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />
  ),
  mail: <path d="M4 6h16v12H4zM4 7l8 6 8-6" />,
  copier: (
    <>
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15V5a2 2 0 0 1 2-2h8" />
    </>
  ),
  precedent: <path d="M15 6l-6 6 6 6" />,
  suivant: <path d="M9 6l6 6-6 6" />,
};

const tonsBadge = {
  bleu: "bg-sky-50 text-sky-800",
  gris: "bg-surface text-ink/70",
  vert: "bg-emerald-50 text-emerald-800",
  orange: "bg-brand-soft text-brand-dark",
  noir: "bg-ink text-white",
};

export function Badge({
  ton = "gris",
  children,
}: {
  ton?: keyof typeof tonsBadge;
  children: React.ReactNode;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-xs font-medium whitespace-nowrap ${tonsBadge[ton]}`}
    >
      {children}
    </span>
  );
}

/** Vignette de bien sans photo (hachures + maison). */
export function Vignette({ className = "size-12" }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={`grid shrink-0 place-items-center rounded-md bg-[repeating-linear-gradient(135deg,var(--color-surface)_0_6px,white_6px_12px)] text-ink/40 ${className}`}
    >
      <Picto d={pictos.maison} />
    </span>
  );
}

export function LienRetour({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-1.5 text-sm text-ink/70 hover:text-brand"
    >
      <Picto d={pictos.retour} />
      {children}
    </Link>
  );
}

/** Interrupteur (case à cocher stylée). */
export function Interrupteur({
  actif,
  onChange,
  libelle,
  name,
}: {
  actif: boolean;
  onChange: (actif: boolean) => void;
  libelle: string;
  name?: string;
}) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium">
      <input
        type="checkbox"
        name={name}
        checked={actif}
        onChange={(e) => onChange(e.target.checked)}
        className="peer sr-only"
        aria-label={libelle}
      />
      <span
        aria-hidden
        className="relative h-5 w-9 rounded-full bg-ink/25 transition-colors peer-checked:bg-brand peer-focus-visible:ring-2 peer-focus-visible:ring-brand/30 after:absolute after:top-0.5 after:left-0.5 after:size-4 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:after:translate-x-4"
      />
      <span className={actif ? "text-ink" : "text-muted"}>
        {actif ? "Visible" : "Masqué"}
      </span>
    </label>
  );
}

/** Zone de dépôt de fichiers (non branchée). */
export function ZoneDepot({
  texte,
  aide,
  accept,
}: {
  texte: string;
  aide: string;
  accept: string;
}) {
  return (
    <label className="mt-4 flex cursor-pointer flex-col items-center gap-1 rounded-xl border-2 border-dashed border-line px-4 py-5 text-center transition-colors hover:border-brand">
      <Picto d={pictos.envoi} className="size-5 text-ink/50" />
      <span className="text-sm">
        Glissez vos {texte} ici ou{" "}
        <span className="font-semibold text-brand-dark underline">
          parcourez vos fichiers
        </span>
        . <span className="text-muted">{aide}</span>
      </span>
      <input type="file" multiple accept={accept} className="sr-only" />
    </label>
  );
}

const nombre = new Intl.NumberFormat("fr-FR");
export const fmt = (n: number) => nombre.format(n);
export const euros = (n: number) => `${nombre.format(n)} €`;
/** « 2026-11-13 » -> « 13/11/2026 » */
export const date = (iso: string) => iso.split("-").reverse().join("/");
/** « 2026-11-13 » -> « 13/11 » */
export const dateCourte = (iso: string) =>
  iso.split("-").reverse().slice(0, 2).join("/");
export const heure = (h: string) =>
  h.replace(":", " h ").replace(/ h 00$/, " h");
