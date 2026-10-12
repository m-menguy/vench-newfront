import { ContentPage } from "@/components/ContentPage";
import { pagesEditoriales } from "@/data/editorial";
import { construireMetadata } from "@/lib/seo";

const page = pagesEditoriales["services-professionnels"];

export const metadata = construireMetadata({
  titre: "Services aux professionnels",
  description: "Avocats et professionnels de l'immobilier judiciaire : publiez vos ventes aux enchères sur Vench et bénéficiez d'une visibilité nationale.",
  chemin: "/services-professionnels",
});

export default function Page() {
  return <ContentPage titre="Services aux professionnels" sousTitre={page.accroche.length < 140 ? page.accroche : undefined} html={page.contenuHtml} />;
}
