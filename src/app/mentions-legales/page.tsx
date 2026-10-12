import { ContentPage } from "@/components/ContentPage";
import { pagesEditoriales } from "@/data/editorial";
import { construireMetadata } from "@/lib/seo";

const page = pagesEditoriales["mentions-legales"];

export const metadata = construireMetadata({
  titre: "Mentions légales",
  description: "Mentions légales du site Vench, plateforme de référencement des ventes aux enchères immobilières judiciaires en France.",
  chemin: "/mentions-legales",
});

export default function Page() {
  return <ContentPage titre="Mentions légales" sousTitre={page.accroche.length < 140 ? page.accroche : undefined} html={page.contenuHtml} />;
}
