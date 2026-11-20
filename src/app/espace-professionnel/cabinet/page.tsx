import type { Metadata } from "next";

import { FormulaireCabinet } from "@/components/backoffice/FormulaireCabinet";
import { getCabinet } from "@/lib/cabinet";

export const metadata: Metadata = { title: "Mon cabinet" };

export default async function CabinetPage() {
  const cabinet = await getCabinet();
  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight">Mon cabinet</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted">
        Ces informations apparaissent sur les fiches de vos ventes, dans
        l&apos;encart « L&apos;avocat qui conduit la vente ».
      </p>
      <FormulaireCabinet cabinet={cabinet} />
    </>
  );
}
