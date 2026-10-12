import Link from "next/link";

import { JsonLd } from "@/components/JsonLd";
import { PageHeading } from "@/components/PageHeading";
import { formulesAbonnement } from "@/data/editorial";
import { formatPrix } from "@/lib/format";
import { construireMetadata, ID_ORGANISATION } from "@/lib/seo";

export const metadata = construireMetadata({
  titre: "S'abonner aux ventes aux enchères immobilières",
  description:
    "Abonnements Vench sans engagement dès 40 €/an : détails des ventes, alertes, calcul des frais et résultats d'adjudication, sur un département ou toute la France.",
  chemin: "/abonnement",
});

export default function AbonnementPage() {
  const donneesStructurees = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "Abonnement Vench",
    provider: { "@id": ID_ORGANISATION },
    areaServed: { "@type": "Country", name: "France" },
    offers: formulesAbonnement.flatMap((f) =>
      f.offres.map((o) => ({
        "@type": "Offer",
        name: `${f.perimetre} – ${o.nom}`,
        price: o.prixAnnuel,
        priceCurrency: "EUR",
        priceSpecification: { "@type": "UnitPriceSpecification", price: o.prixAnnuel, priceCurrency: "EUR", unitText: "an" },
      })),
    ),
  };

  return (
    <>
      <JsonLd donnees={donneesStructurees} />
      <PageHeading
        titre="S'abonner aux ventes aux enchères"
        sousTitre="Des formules sans engagement, adaptées à vos besoins"
        miettes={[{ label: "Abonnement" }]}
      />

      <div className="container-site py-12">
        <p className="mx-auto mb-12 max-w-3xl text-center text-lg text-muted">
          Vench centralise l&apos;ensemble des ventes aux enchères immobilières judiciaires en France. Pensée pour les
          investisseurs particuliers et professionnels, la plateforme structure votre veille pour ne manquer aucune
          opportunité.
        </p>

        <div className="grid gap-10 lg:grid-cols-2">
          {formulesAbonnement.map((f) => (
            <section key={f.perimetre} aria-labelledby={`formule-${f.perimetre}`}>
              <h2 id={`formule-${f.perimetre}`} className="mb-5 text-center font-display text-lg font-bold tracking-wide uppercase">
                {f.perimetre.replace(/^ABONNEMENT /i, "Abonnement ").toLowerCase().replace(/^\w/, (c) => c.toUpperCase())}
              </h2>
              <div className="grid gap-5 sm:grid-cols-2">
                {f.offres.map((o, i) => {
                  const complete = i === f.offres.length - 1;
                  return (
                    <article
                      key={o.nom}
                      className={`flex flex-col rounded-2xl border bg-white p-6 ${
                        complete ? "border-brand shadow-[0_16px_40px_-16px_rgb(239_125_0/0.4)]" : "border-line/70 shadow-sm"
                      }`}
                    >
                      {complete && (
                        <span className="mb-3 self-start rounded-full bg-brand-soft px-3 py-1 font-display text-xs font-semibold text-brand">
                          Avec résultats d&apos;adjudication
                        </span>
                      )}
                      <p className="font-display text-4xl font-bold">
                        {formatPrix(o.prixAnnuel)}
                        <span className="text-base font-normal text-muted"> / an</span>
                      </p>
                      <h3 className="mt-2 mb-5 text-sm font-semibold">{o.nom}</h3>
                      <ul className="mb-6 space-y-2 text-sm">
                        {o.avantages.map((a) => (
                          <li key={a.texte} className={`flex gap-2 ${a.statut === "exclu" ? "text-muted line-through" : ""}`}>
                            {/* « autre » : ni coché ni barré sur l'ancien site → puce neutre */}
                            <span aria-hidden className={a.statut === "inclus" ? "text-brand" : "text-muted"}>
                              {a.statut === "inclus" ? "✓" : a.statut === "exclu" ? "✕" : "•"}
                            </span>
                            <span>
                              {a.texte}
                              {a.statut === "exclu" && <span className="sr-only"> (non inclus)</span>}
                            </span>
                          </li>
                        ))}
                      </ul>
                      <Link href="/mon-compte" className={`mt-auto rounded-full ${complete ? "btn-primary" : "btn-outline"}`}>
                        S&apos;abonner
                      </Link>
                    </article>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
