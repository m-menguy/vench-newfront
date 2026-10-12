import { inscrireNewsletter } from "@/app/actions";

export function Newsletter() {
  return (
    <section className="bg-brand text-white">
      <div className="container-site flex flex-col items-center gap-6 py-10 lg:flex-row lg:justify-between">
        <div className="max-w-xl text-center lg:text-left">
          <h2 className="text-2xl font-bold">S&apos;inscrire à la newsletter</h2>
          <p className="mt-1 text-white/90">
            Obtenez des conseils, informations exclusives et actus sur les ventes aux enchères en devenant membre de
            notre communauté.
          </p>
        </div>
        <form className="flex w-full max-w-md gap-2" action={inscrireNewsletter}>
          <label htmlFor="newsletter-email" className="sr-only">
            Votre email
          </label>
          <input
            id="newsletter-email"
            type="email"
            name="email"
            required
            placeholder="Votre adresse email"
            className="field border-transparent text-ink"
          />
          <button type="submit" className="btn shrink-0 bg-ink text-white hover:bg-black">
            S&apos;abonner
          </button>
        </form>
      </div>
    </section>
  );
}
