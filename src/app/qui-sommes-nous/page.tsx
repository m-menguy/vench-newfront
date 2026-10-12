import { ContentPage } from "@/components/ContentPage";
import { pagesEditoriales } from "@/data/editorial";
import { construireMetadata } from "@/lib/seo";

const page = pagesEditoriales["qui-sommes-nous"];

export const metadata = construireMetadata({
  titre: "Qui sommes-nous ?",
  description: "Vench est la plateforme de référence des ventes aux enchères immobilières judiciaires en France, réalisée par des acteurs de la presse judiciaire.",
  chemin: "/qui-sommes-nous",
});

export default function Page() {
  return <ContentPage titre="Qui sommes-nous ?" sousTitre={page.accroche.length < 140 ? page.accroche : undefined} html={page.contenuHtml} />;
}
