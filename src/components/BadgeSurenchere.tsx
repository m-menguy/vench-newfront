/** Couleur du délai de surenchère restant : vert (≥ 6 jours), orange (3 à 5), rouge (2 jours ou moins). */
export function couleurSurenchere(joursRestants: number) {
  return joursRestants >= 6
    ? "bg-[#e3f4ea] text-[#17603a]"
    : joursRestants >= 3
      ? "bg-brand-soft text-brand-dark"
      : "bg-[#fdecea] text-[#b42318]";
}

/** Pastille « J-n » du délai de surenchère restant. */
export function BadgeSurenchere({
  joursRestants,
  className = "",
}: {
  joursRestants: number;
  className?: string;
}) {
  return (
    <span
      className={`inline-block rounded-md px-2 py-0.5 text-xs font-semibold tabular-nums ${couleurSurenchere(joursRestants)} ${className}`}
      title={
        joursRestants === 0
          ? "Dernier jour pour surenchérir"
          : `Encore ${joursRestants} jour${joursRestants > 1 ? "s" : ""} pour surenchérir`
      }
    >
      J-{joursRestants}
    </span>
  );
}
