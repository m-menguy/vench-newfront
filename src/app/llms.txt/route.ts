import { articles } from "@/data/articles";
import { faq, glossaire, guide } from "@/data/editorial";
import { resumer, texteBrut, urlAbsolue } from "@/lib/seo";
import { site } from "@/lib/site";

// llms.txt : résumé du site à destination des assistants IA (https://llmstxt.org).
export function GET() {
  const pagesGuide = new Map(guide.pages.map((p) => [p.slug, p]));
  const ligne = (titre: string, chemin: string, description?: string) =>
    `- [${titre}](${urlAbsolue(chemin)})${description ? `: ${resumer(description, 160)}` : ""}`;

  const contenu = [
    `# ${site.nom}`,
    "",
    `> ${site.description}`,
    "",
    "Vench est une plateforme réalisée par des acteurs de la presse judiciaire. Elle référence les ventes aux enchères immobilières judiciaires (saisies immobilières, licitations, liquidations) sur tout le territoire français, avec pour chaque vente : la mise à prix, la date et l'heure de l'audience, le tribunal judiciaire, les dates de visite, les documents (cahier des conditions de vente, procès-verbal descriptif) et les coordonnées de l'avocat poursuivant. Les résultats d'adjudication sont publiés après les ventes.",
    "",
    "Points clés pour acheter aux enchères judiciaires en France :",
    "- La représentation par un avocat inscrit au barreau du tribunal est obligatoire pour enchérir.",
    "- Une consignation (chèque de banque ou caution bancaire) de 10 % de la mise à prix, avec un minimum de 3 000 €, est remise à l'avocat.",
    "- Après l'adjudication, un délai de surenchère de 10 jours permet à toute personne de surenchérir d'au moins 10 % du prix principal.",
    "- Des frais (frais préalables, émoluments, droits d'enregistrement) s'ajoutent au prix d'adjudication.",
    "",
    "## Ventes",
    ligne("Prochaines ventes aux enchères immobilières", "/ventes", "Liste filtrable des ventes judiciaires à venir en France (ville, département, type de bien, budget, tribunal)."),
    ligne("Calendrier des audiences", "/calendrier", "Ventes groupées par date d'audience et par tribunal judiciaire."),
    ligne("Résultats des ventes", "/resultats", "Prix d'adjudication, mise à prix et écart des ventes passées."),
    ligne("Ventes par département", "/#departements", "Une page par département : /departements/<nom-du-departement> (ex. /departements/paris)."),
    ligne("Tribunaux judiciaires", "/tribunaux"),
    "",
    "## Guide des ventes aux enchères immobilières",
    ligne(guide.pilier.libelle, `/guide/${guide.pilier.slug}`, pagesGuide.get(guide.pilier.slug)?.description),
    ...guide.sommaire.flatMap((c) => [
      ligne(c.libelle, `/guide/${c.slug}`, pagesGuide.get(c.slug)?.description),
      ...c.pages.map((p) => ligne(p.libelle, `/guide/${p.slug}`, pagesGuide.get(p.slug)?.description)),
    ]),
    "",
    "## Questions fréquentes",
    ...faq.questions.map((q) => `- ${q.question} ${resumer(texteBrut(q.reponseHtml), 220)}`),
    `- Toutes les réponses : ${urlAbsolue("/faq")}`,
    "",
    "## Glossaire",
    `${glossaire.length} définitions du vocabulaire des ventes judiciaires : ${urlAbsolue("/glossaire")} (ancres par terme, ex. ${urlAbsolue("/glossaire#adjudication")}).`,
    "",
    "## Blog",
    ...articles.map((a) => ligne(a.titre, `/blog/${a.slug}`, a.description)),
    "",
    "## À propos",
    ligne("Qui sommes-nous", "/qui-sommes-nous"),
    ligne("Abonnements", "/abonnement", "Formules annuelles sans engagement, sur un département ou la France entière."),
    ligne("Services aux professionnels", "/services-professionnels"),
    ligne("Contact", "/contact"),
    "",
  ].join("\n");

  return new Response(contenu, { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
}
