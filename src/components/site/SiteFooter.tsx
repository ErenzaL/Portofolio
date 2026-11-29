import { useTranslations } from "next-intl";

export default function SiteFooter() {
  const t = useTranslations("footer");
  return (
    <footer className="bg-dark text-white/50">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-2 border-t border-line-dark px-5 py-8 font-mono text-[11px] md:flex-row md:justify-between md:px-8">
        <p>{t("rights", { year: new Date().getFullYear() })}</p>
        <p>{t("built")}</p>
      </div>
    </footer>
  );
}
