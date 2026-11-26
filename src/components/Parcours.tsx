import Link from "next/link";

/** Vidéo YouTube du parcours d'achat (domaine sans cookie tant que la lecture n'est pas lancée). */
const VIDEO = "EHFqYuH0MRo";

/** Parcours d'achat aux enchères : vidéo explicative. */
export function Parcours() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-white via-brand-soft/60 to-white py-20">
      <div className="container-site">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <p className="mb-2 font-display text-sm font-semibold tracking-widest text-brand uppercase">
            Le parcours d&apos;achat
          </p>
          <h2 className="section-title">
            Toutes les étapes pour acheter votre bien immobilier aux enchères
          </h2>
        </div>

        <div className="mx-auto max-w-4xl overflow-hidden rounded-2xl bg-ink shadow-[0_8px_24px_-16px_rgb(0_0_0/0.35)]">
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${VIDEO}?rel=0`}
            title="Le parcours d'achat d'un bien immobilier aux enchères"
            loading="lazy"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
            className="aspect-video w-full"
          />
        </div>

        <div className="mt-8 text-center">
          <Link href="/faq" className="btn-primary rounded-full">
            Foire aux questions
          </Link>
        </div>
      </div>
    </section>
  );
}
