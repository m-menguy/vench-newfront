"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { CLE_RAPPELS, CLE_RAPPELS_VUS, cleAlerte, ecrireListe, lireListe } from "@/components/rappels/stockage";
import { Icone, icones } from "@/components/vente/Icone";
import { lienAgenda } from "@/lib/agenda";
import { formatDateLongue } from "@/lib/format";
import { aujourdhuiParis, cleRappel, etapeRappel, type Echeance, type EtapeRappel } from "@/lib/rappels";

type Rappel = Echeance & { etape: EtapeRappel; jours: number; motif: "favori" | "alerte" };

const heure = (h: string) => h.replace(":", " h ").replace(/ h 00$/, " h");

function quand(r: Rappel) {
  if (r.jours === 0) return "Aujourd'hui";
  if (r.jours === 1) return "Demain";
  return `Dans ${r.jours} jours`;
}

/**
 * Pop-up affichée à l'arrivée dans l'espace abonné : rappels à J-7 et J-1 des visites et audiences
 * des ventes en favori ou dont l'alerte est activée. Chaque rappel n'apparaît qu'une fois.
 */
export function PopupRappels({ echeances, favorisParDefaut }: { echeances: Echeance[]; favorisParDefaut: number[] }) {
  const dialogue = useRef<HTMLDialogElement>(null);
  const [rappels, setRappels] = useState<Rappel[]>([]);

  useEffect(() => {
    const ref = aujourdhuiParis();
    const favoris = lireListe<number>("vench:favoris") ?? favorisParDefaut;
    const alertes = lireListe<string>(CLE_RAPPELS) ?? [];
    const vus = new Set(lireListe<string>(CLE_RAPPELS_VUS) ?? []);

    const aAfficher = echeances
      .flatMap((e): Rappel[] => {
        const motif = alertes.includes(cleAlerte(e.venteId, e.type)) ? "alerte" : favoris.includes(e.venteId) ? "favori" : null;
        const etape = etapeRappel(e.date, ref);
        if (!motif || !etape || vus.has(cleRappel(e, etape))) return [];
        const jours = Math.round((Date.parse(e.date) - Date.parse(ref)) / 86_400_000);
        return [{ ...e, etape, jours, motif }];
      })
      .sort((a, b) => `${a.date}${a.heure}`.localeCompare(`${b.date}${b.heure}`));

    if (aAfficher.length) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- lecture du navigateur, après hydratation
      setRappels(aAfficher);
      dialogue.current?.showModal();
    }
  }, [echeances, favorisParDefaut]);

  const fermer = () => {
    const vus = lireListe<string>(CLE_RAPPELS_VUS) ?? [];
    ecrireListe(CLE_RAPPELS_VUS, [...new Set([...vus, ...rappels.map((r) => cleRappel(r, r.etape))])]);
    dialogue.current?.close();
  };

  return (
    <dialog
      ref={dialogue}
      onClose={fermer}
      aria-labelledby="rappels-titre"
      className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-2xl border border-line/70 bg-white p-0 text-ink shadow-xl backdrop:bg-ink/40"
    >
      <div className="p-6 sm:p-7">
        <div className="flex items-start gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-soft text-brand">
            <Icone d={icones.cloche} />
          </span>
          <div>
            <h2 id="rappels-titre" className="text-lg font-bold">
              {rappels.length > 1 ? "Vos rappels" : "Votre rappel"}
            </h2>
            <p className="mt-0.5 text-sm text-muted">Visites et audiences à venir de vos ventes suivies.</p>
          </div>
        </div>

        <ul className="mt-5 divide-y divide-line/70 border-y border-line/70">
          {rappels.map((r) => (
            <li key={cleRappel(r, r.etape)} className="py-4">
              <p className="text-xs font-semibold text-brand-dark">
                {quand(r)} · {r.type === "visite" ? "Visite" : "Audience d'adjudication"}
              </p>
              <p className="mt-1 text-sm font-semibold">
                <span className="first-letter:uppercase">{r.titre}</span> à {r.ville}
              </p>
              <p className="mt-0.5 text-sm text-ink/75 first-letter:uppercase">
                {formatDateLongue(r.date)} à {heure(r.heure)}
                {r.type === "vente" && ` · ${r.lieu}`}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                <Link href={`/ventes/${r.slug}`} className="font-semibold text-brand-dark hover:text-brand">
                  Voir la vente
                </Link>
                <a
                  href={lienAgenda({
                    uid: `${r.type}-${r.venteId}-${r.date}`,
                    titre: `${r.type === "visite" ? "Visite" : "Audience d'adjudication"} : ${r.titre} à ${r.ville}`,
                    date: r.date,
                    debut: r.heure,
                    fin: r.fin,
                    lieu: r.lieu,
                  })}
                  download={`${r.type}-vench.ics`}
                  className="inline-flex items-center gap-1.5 text-ink/70 hover:text-brand"
                >
                  <Icone d={icones.agenda} />
                  Ajouter à mon agenda
                </a>
                <span className="ml-auto text-xs text-muted">
                  {r.motif === "alerte" ? "Alerte activée" : "En favori"}
                </span>
              </div>
            </li>
          ))}
        </ul>

        <div className="mt-5 flex justify-end">
          <button type="button" onClick={fermer} className="btn-primary px-6" autoFocus>
            J&apos;ai compris
          </button>
        </div>
      </div>
    </dialog>
  );
}
