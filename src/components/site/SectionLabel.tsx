/** Small editorial section marker: index + label + hairline. */
export default function SectionLabel({ index, label, dark = false }: { index: string; label: string; dark?: boolean }) {
  return (
    <div className={`flex items-center gap-4 font-mono text-[12px] tracking-[0.06em] uppercase ${dark ? "text-white/60" : "text-muted"}`}>
      <span className="tabular text-accent">{index}</span>
      <span>{label}</span>
      <span aria-hidden className={`h-px flex-1 ${dark ? "bg-line-dark" : "bg-line"}`} />
    </div>
  );
}
