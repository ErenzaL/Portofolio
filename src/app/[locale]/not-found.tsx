import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export default async function NotFound() {
  const t = await getTranslations("case");
  return (
    <main id="main" className="mx-auto flex min-h-[70vh] max-w-[1440px] flex-col justify-center px-5 pt-[var(--header-h)] md:px-8">
      <p className="font-mono text-[12px] tracking-[0.06em] text-muted uppercase">404</p>
      <Link href="/#projects" className="mt-4 text-[clamp(2rem,5vw,4rem)] font-semibold tracking-[-0.04em] text-ink hover:text-accent">
        {t("allProjects")} →
      </Link>
    </main>
  );
}
