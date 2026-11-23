import Link from "next/link";

import { JsonLd } from "@/components/JsonLd";
import { PageHeading } from "@/components/PageHeading";
import { faq } from "@/data/editorial";
import { construireMetadata, texteBrut } from "@/lib/seo";

export const metadata = construireMetadata({
  titre: "Foire aux questions sur les ventes aux enchères immobilières",
  description:
    "Avocat obligatoire, consignation, surenchère, visites, carence d'enchères : les réponses aux questions fréquentes sur les ventes aux enchères immobilières.",
  chemin: "/faq",
});

export default function FaqPage() {
  const donneesStructurees = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.questions.map((q) => ({
      "@type": "Question",
      name: q.question,
      acceptedAnswer: { "@type": "Answer", text: texteBrut(q.reponseHtml) },
    })),
  };

  return (
    <>
      <JsonLd donnees={donneesStructurees} />
      <PageHeading
        titre="Foire aux questions"
        sousTitre="Tout ce qu'il faut savoir avant d'acheter un bien aux enchères"
        miettes={[{ label: "FAQ" }]}
      />

      <div className="container-site max-w-4xl py-12">
        <section aria-labelledby="videos" className="mb-14">
          <h2 id="videos" className="mb-6 font-serif text-2xl font-bold">
            En vidéo
          </h2>
          <div className="grid gap-6 md:grid-cols-2">
            {faq.videos.map((v) => (
              <article key={v.youtubeId} className="overflow-hidden rounded-2xl border border-line/70 bg-white shadow-sm">
                <div className="aspect-video bg-ink">
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${v.youtubeId}`}
                    title={v.titre}
                    loading="lazy"
                    allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="size-full"
                  />
                </div>
                <div className="p-5">
                  <h3 className="font-serif text-lg leading-snug font-bold">{v.titre}</h3>
                  <div
                    className="prose-article mt-3 text-sm! [&_li]:text-sm [&_p]:text-sm"
                    dangerouslySetInnerHTML={{ __html: v.texteHtml }}
                  />
                </div>
              </article>
            ))}
          </div>
        </section>

        <section aria-labelledby="questions">
          <h2 id="questions" className="mb-6 font-serif text-2xl font-bold">
            Questions fréquentes
          </h2>
          <div className="divide-y divide-line rounded-2xl border border-line/70 bg-white">
            {faq.questions.map((q) => (
              <details key={q.question} className="group p-5 sm:px-6">
                <summary className="flex cursor-pointer list-none items-start justify-between gap-4 font-display font-semibold">
                  <h3 className="text-base font-bold">{q.question}</h3>
                  <span
                    aria-hidden
                    className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand transition-transform group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <div className="prose-article mt-4 text-[15px]" dangerouslySetInnerHTML={{ __html: q.reponseHtml }} />
              </details>
            ))}
          </div>
        </section>

        <p className="mt-10 rounded-2xl bg-brand-soft p-6 text-center">
          Vous ne trouvez pas de réponse à votre question ?{" "}
          <Link href="/contact" className="font-semibold text-brand underline">
            Contactez-nous
          </Link>{" "}
          ou consultez notre{" "}
          <Link href="/guide" className="font-semibold text-brand underline">
            guide des ventes aux enchères
          </Link>
          .
        </p>
      </div>
    </>
  );
}
