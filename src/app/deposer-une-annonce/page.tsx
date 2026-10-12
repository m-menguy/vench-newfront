import { ContentPage } from "@/components/ContentPage";
import { pagesEditoriales } from "@/data/editorial";
import { construireMetadata } from "@/lib/seo";

const page = pagesEditoriales["deposer-une-annonce"];

export const metadata = construireMetadata({
  titre: "Déposer une annonce",
  description: "Déposez votre annonce de vente aux enchères immobilière sur Vench et bénéficiez d'une visibilité maximale auprès d'un large public d'enchérisseurs.",
  chemin: "/deposer-une-annonce",
});

export default function Page() {
  return <ContentPage titre="Déposer une annonce" sousTitre={page.accroche.length < 140 ? page.accroche : undefined} html={page.contenuHtml} />;
}
