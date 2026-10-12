import { ContentPage } from "@/components/ContentPage";
import { pagesEditoriales } from "@/data/editorial";
import { construireMetadata } from "@/lib/seo";

const page = pagesEditoriales["informations-cookies"];

export const metadata = construireMetadata({
  titre: "Informations cookies",
  description: "Informations sur l'utilisation des cookies de mesure d'audience sur le site Vench.",
  chemin: "/informations-cookies",
});

export default function Page() {
  return <ContentPage titre="Informations cookies" sousTitre={page.accroche.length < 140 ? page.accroche : undefined} html={page.contenuHtml} />;
}
