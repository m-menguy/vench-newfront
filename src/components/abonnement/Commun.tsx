import { Icone } from "@/components/vente/Icone";

/* Gabarit commun aux onglets Particuliers et Professionnels de /abonnement : mêmes largeurs, mêmes titres. */

export const largeurOffres = "mx-auto max-w-4xl";
export const largeurBas = "mx-auto max-w-3xl";
export const titreSection = "text-2xl font-bold";

/** Titre centré + introduction */
export function EnTeteOnglet({ titre, children }: { titre: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <h2 className="text-3xl font-bold tracking-tight">{titre}</h2>
      <p className="mt-3 text-muted">{children}</p>
    </div>
  );
}

/** Petite ligne d'information centrée sous les offres */
export function NoteOffres({ children }: { children: React.ReactNode }) {
  return <p className="mt-4 text-center text-xs text-muted">{children}</p>;
}

export type Garantie = { titre: string; texte: string; icone: React.ReactNode };

/** Trois points de réassurance */
export function Garanties({ items }: { items: Garantie[] }) {
  return (
    <ul className={`${largeurOffres} mt-10 grid gap-4 sm:grid-cols-3`}>
      {items.map((g) => (
        <li key={g.titre} className="flex gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand">
            <Icone d={g.icone} />
          </span>
          <span>
            <span className="block text-sm font-semibold">{g.titre}</span>
            <span className="text-xs text-muted">{g.texte}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
