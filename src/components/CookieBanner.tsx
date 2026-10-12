"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const CLE = "vench-cookies-ok";

export function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage n'est lisible qu'après hydratation
      setVisible(localStorage.getItem(CLE) !== "1");
    } catch {
      setVisible(true);
    }
  }, []);

  if (!visible) return null;

  const accepter = () => {
    try {
      localStorage.setItem(CLE, "1");
    } catch {}
    setVisible(false);
  };

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 bg-ink/95 text-sm text-white">
      <div className="container-site flex flex-col items-center gap-3 py-3 sm:flex-row sm:justify-between">
        <p>
          Ce site utilise Google Analytics. En continuant à naviguer, vous nous autorisez à déposer un cookie à des
          fins de mesure d&apos;audience.
        </p>
        <div className="flex shrink-0 gap-2">
          <button type="button" onClick={accepter} className="btn-primary py-1.5">
            OK
          </button>
          <Link href="/informations-cookies" className="btn py-1.5 text-white underline">
            En savoir plus
          </Link>
        </div>
      </div>
    </div>
  );
}
