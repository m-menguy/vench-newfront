"use client";

import { useActionState, useState } from "react";

import { enregistrerProfil, type EtatProfil } from "@/app/actions";
import { SectionWidget } from "@/components/backoffice/SectionWidget";
import {
  aideChamp,
  boutonPrincipal,
  boutonSecondaire,
  carte,
  date,
  Interrupteur,
  libelleChamp,
  Picto,
  pictos,
} from "@/components/backoffice/ui";
import {
  LONGUEUR_PRESENTATION,
  TITRES,
  TRIBUNAUX,
  type ProfilCabinet,
  type Visibilite,
} from "@/lib/espace-pro";

const section = `${carte} p-5 sm:p-6`;

function Champ({
  label,
  aide,
  className = "",
  children,
}: {
  label: string;
  aide?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <label className={`block ${className}`}>
      <span className={libelleChamp}>{label}</span>
      {aide && <span className={aideChamp}>{aide}</span>}
      {children}
    </label>
  );
}

/** Profil du cabinet : formulaire et aperçu, tel que le voit un visiteur sur la page d'une vente. */
export function FormulaireProfil({
  profil,
  nbAnnonces,
}: {
  profil: ProfilCabinet;
  nbAnnonces: number;
}) {
  const [etat, action, enCours] = useActionState<EtatProfil, FormData>(
    enregistrerProfil,
    { statut: "idle" },
  );
  const [p, setP] = useState(profil);
  const [logo, setLogo] = useState<string | null>(profil.logo);

  const maj =
    <K extends keyof ProfilCabinet>(cle: K) =>
    (
      e: React.ChangeEvent<
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
      >,
    ) =>
      setP((x) => ({ ...x, [cle]: e.target.value }));
  const voir = (cle: keyof Visibilite) => (actif: boolean) =>
    setP((x) => ({ ...x, visibilite: { ...x.visibilite, [cle]: actif } }));

  const nomComplet = `${p.titre} ${p.nomCabinet}`.trim();
  const modifie = new Date(p.modifieLe);
  const modifieLe = `${date(modifie.toLocaleDateString("en-CA", { timeZone: "Europe/Paris" }))} à ${modifie.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Paris" })}`;

  const coordonnee = (
    cle: "telephone" | "fax" | "email" | "site",
    label: string,
    type: string,
    aide?: string,
  ) => (
    <div>
      <label htmlFor={`profil-${cle}`} className={libelleChamp}>
        {label}
      </label>
      {aide && <span className={aideChamp}>{aide}</span>}
      <div className="flex items-center gap-3">
        <input
          id={`profil-${cle}`}
          name={cle}
          type={type}
          value={p[cle]}
          onChange={maj(cle)}
          className="field"
        />
        <span className="w-24 shrink-0">
          <Interrupteur
            actif={p.visibilite[cle]}
            onChange={voir(cle)}
            libelle={`${label} visible sur vos annonces`}
            name={`visible-${cle}`}
          />
        </span>
      </div>
    </div>
  );

  return (
    <form
      action={action}
      className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_19rem]"
    >
      <div className="min-w-0 space-y-6">
        {/* Logo et présentation */}
        <section className={section} aria-labelledby="logo-titre">
          <h2 id="logo-titre" className="text-lg font-bold">
            Logo et présentation
          </h2>
          <div className="mt-4 flex flex-wrap items-center gap-4">
            <span className="grid size-16 shrink-0 place-items-center rounded-lg bg-ink text-lg font-bold text-white">
              {logo ?? (
                <Picto d={pictos.image} className="size-6 text-white/50" />
              )}
            </span>
            <div>
              <p className="text-sm font-semibold">Logo du cabinet</p>
              <p className="text-xs text-muted">
                PNG, JPG ou SVG, carré de préférence, 2 Mo maximum. Il
                s&apos;affiche sur vos annonces et dans le widget.
              </p>
              <div className="mt-2 flex gap-2">
                <label
                  className={`${boutonSecondaire} cursor-pointer px-3! py-1.5!`}
                >
                  <Picto d={pictos.envoi} />
                  Changer le logo
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/svg+xml"
                    className="sr-only"
                    onChange={(e) =>
                      e.target.files?.length && setLogo(profil.logo)
                    }
                  />
                </label>
                <button
                  type="button"
                  onClick={() => setLogo(null)}
                  className={`${boutonSecondaire} px-3! py-1.5!`}
                >
                  Retirer le logo
                </button>
              </div>
            </div>
          </div>
          <Champ
            label="Présentation du cabinet"
            aide="Vos domaines, vos tribunaux, ce qui vous distingue. Visible sur toutes vos annonces."
            className="mt-5"
          >
            <textarea
              name="presentation"
              value={p.presentation}
              onChange={maj("presentation")}
              rows={6}
              maxLength={LONGUEUR_PRESENTATION}
              className="field"
            />
            <span className="mt-1 block text-right text-xs text-muted">
              {p.presentation.length} /{" "}
              {new Intl.NumberFormat("fr-FR").format(LONGUEUR_PRESENTATION)}{" "}
              caractères
            </span>
          </Champ>
        </section>

        {/* Identité */}
        <section className={section} aria-labelledby="identite-titre">
          <h2 id="identite-titre" className="text-lg font-bold">
            Identité
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <Champ label="Titre">
              <select
                name="titre"
                value={p.titre}
                onChange={maj("titre")}
                className="field"
              >
                {TITRES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </Champ>
            <Champ label="Qualité">
              <input
                value={p.qualite}
                disabled
                className="field bg-surface text-muted"
              />
              <span className="mt-1 block text-xs text-muted">
                Renseignée par Vench à l&apos;inscription.
              </span>
            </Champ>
            <Champ label="Prénom">
              <input
                name="prenom"
                value={p.prenom}
                onChange={maj("prenom")}
                className="field"
                autoComplete="given-name"
              />
            </Champ>
            <Champ label="Nom">
              <input
                name="nom"
                value={p.nom}
                onChange={maj("nom")}
                className="field"
                autoComplete="family-name"
              />
            </Champ>
            <Champ label="Nom du cabinet">
              <input
                name="nomCabinet"
                value={p.nomCabinet}
                onChange={maj("nomCabinet")}
                className="field"
                autoComplete="organization"
              />
            </Champ>
            <Champ label="Inscription au tribunal judiciaire de">
              <select
                name="tribunal"
                value={p.tribunal}
                onChange={maj("tribunal")}
                className="field"
              >
                {TRIBUNAUX.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </Champ>
          </div>
        </section>

        {/* Coordonnées */}
        <section className={section} aria-labelledby="coordonnees-titre">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="coordonnees-titre" className="text-lg font-bold">
              Coordonnées
            </h2>
            <span className="text-xs text-muted">
              Choisissez ce qui s&apos;affiche sur vos annonces
            </span>
          </div>
          <div className="mt-4 space-y-4">
            {coordonnee("telephone", "Téléphone", "tel")}
            {coordonnee("fax", "Fax", "tel")}
            {coordonnee(
              "email",
              "Email de contact",
              "email",
              "Les visiteurs l'utilisent pour vous écrire. Il peut être différent de votre email de connexion.",
            )}
            {coordonnee("site", "Site internet", "text")}
            <div>
              <label htmlFor="profil-adresse" className={libelleChamp}>
                Adresse du cabinet
              </label>
              <div className="flex items-center gap-3">
                <input
                  id="profil-adresse"
                  name="adresse"
                  value={p.adresse}
                  onChange={maj("adresse")}
                  className="field"
                  autoComplete="street-address"
                />
                <span className="w-24 shrink-0">
                  <Interrupteur
                    actif={p.visibilite.adresse}
                    onChange={voir("adresse")}
                    libelle="Adresse visible sur vos annonces"
                    name="visible-adresse"
                  />
                </span>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-[10rem_1fr] sm:pr-27">
              <Champ label="Code postal">
                <input
                  name="codePostal"
                  value={p.codePostal}
                  onChange={maj("codePostal")}
                  inputMode="numeric"
                  maxLength={5}
                  className="field"
                />
              </Champ>
              <Champ label="Ville">
                <input
                  name="ville"
                  value={p.ville}
                  onChange={maj("ville")}
                  className="field"
                />
              </Champ>
            </div>
            <div className="sm:pr-27">
              <Champ label="Département">
                <input
                  value={p.departement}
                  disabled
                  className="field bg-surface text-muted"
                />
                <span className="mt-1 block text-xs text-muted">
                  Déduit du code postal.
                </span>
              </Champ>
            </div>
          </div>
          <p className="mt-5 flex gap-2 rounded-lg bg-surface p-3 text-xs text-ink/75">
            <Picto d={pictos.info} className="mt-0.5 size-3.5" />
            Les informations masquées restent connues de Vench, mais
            n&apos;apparaissent ni sur vos annonces ni dans le widget. Les clics
            ne sont comptés que sur les informations visibles.
          </p>
        </section>

        {/* Connexion et sécurité */}
        <section className={section} aria-labelledby="securite-titre">
          <h2 id="securite-titre" className="text-lg font-bold">
            Connexion et sécurité
          </h2>
          <div className="mt-4 divide-y divide-line/70">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
              <div>
                <p className={libelleChamp}>Email de connexion</p>
                <p className="text-sm">{p.emailConnexion}</p>
                <p className="text-xs text-muted">
                  Sert à vous identifier et à recevoir les messages de Vench.
                </p>
              </div>
              {/* TODO : changement d'email avec confirmation */}
              <button type="button" className={boutonSecondaire}>
                Changer l&apos;email
              </button>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4">
              <div>
                <p className={libelleChamp}>Mot de passe</p>
                <p className="text-sm tracking-widest">••••••••••</p>
                <p className="text-xs text-muted">
                  Modifié le {date(p.motDePasseModifieLe)}
                </p>
              </div>
              <button type="button" className={boutonSecondaire}>
                <Picto d={pictos.cadenas} />
                Changer le mot de passe
              </button>
            </div>
          </div>
        </section>

        <SectionWidget
          couleur={p.widget.couleur}
          onCouleur={(couleur) =>
            setP((x) => ({ ...x, widget: { ...x.widget, couleur } }))
          }
          identifiant={p.widget.identifiant}
          actif={p.widget.actif}
        />

        {/* Barre d'enregistrement */}
        <div
          className={`${carte} flex flex-wrap items-center justify-between gap-3 p-4`}
        >
          <p className="text-xs text-muted" role="status">
            {etat.statut === "succes" ? (
              <span className="text-emerald-700">Profil enregistré.</span>
            ) : etat.statut === "erreur" ? (
              <span className="text-red-700">{etat.message}</span>
            ) : (
              <>Dernière modification le {modifieLe}</>
            )}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setP(profil);
                setLogo(profil.logo);
              }}
              className={boutonSecondaire}
            >
              Annuler les modifications
            </button>
            <button
              type="submit"
              disabled={enCours}
              className={boutonPrincipal}
            >
              {enCours ? "Enregistrement…" : "Enregistrer le profil"}
            </button>
          </div>
        </div>
      </div>

      {/* Aperçu */}
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <p className="text-sm font-semibold">Aperçu sur vos annonces</p>
        <p className="text-xs text-muted">
          Ce que voit un visiteur sur la page d&apos;une vente.
        </p>
        <div className={`${carte} mt-3 p-5`}>
          <p className="text-xs text-muted">Vente publiée par</p>
          <div className="mt-2 flex items-center gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-md bg-ink text-sm font-bold text-white">
              {logo ?? p.nomCabinet.charAt(0)}
            </span>
            <div className="min-w-0">
              <p className="font-bold">{nomComplet}</p>
              <p className="text-xs text-muted">
                Avocats au barreau de {p.tribunal}
              </p>
            </div>
          </div>
          {p.presentation && (
            <p className="mt-3 line-clamp-5 text-sm leading-relaxed text-ink/80">
              {p.presentation}
            </p>
          )}
          <div className="mt-4 grid gap-2">
            {p.visibilite.telephone && (
              <span className={`${boutonPrincipal} w-full`}>
                <Picto d={pictos.telephone} />
                Afficher le téléphone
              </span>
            )}
            {p.visibilite.email && (
              <span className={`${boutonSecondaire} w-full`}>
                <Picto d={pictos.mail} />
                Écrire au cabinet
              </span>
            )}
          </div>
          <ul className="mt-4 space-y-1.5 text-sm">
            {p.visibilite.site && (
              <li className="flex items-center gap-2 text-brand-dark">
                <Picto d={pictos.globe} className="size-3.5" />
                {p.site}
              </li>
            )}
            {p.visibilite.fax && (
              <li className="flex items-center gap-2 text-ink/80">
                <Picto d={pictos.document} className="size-3.5" />
                Fax {p.fax}
              </li>
            )}
            {p.visibilite.adresse && (
              <li className="flex items-start gap-2 text-ink/80">
                <Picto d={pictos.lieu} className="mt-0.5 size-3.5" />
                <span>
                  {p.adresse}, {p.codePostal} {p.ville}
                </span>
              </li>
            )}
          </ul>
          <p className="mt-4 border-t border-line/70 pt-3 text-sm font-semibold text-brand-dark">
            Voir les {nbAnnonces} ventes du cabinet
          </p>
        </div>
      </aside>
    </form>
  );
}
