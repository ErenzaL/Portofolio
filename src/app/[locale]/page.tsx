import { setRequestLocale } from "next-intl/server";
import About from "@/components/about/About";
import Hero from "@/components/hero/Hero";
import ProjectsSection from "@/components/projects/ProjectsSection";
import BeyondCode from "@/components/sections/BeyondCode";
import Contact from "@/components/sections/Contact";
import Journey from "@/components/sections/Journey";
import Toolkit from "@/components/sections/Toolkit";
import LocaleStateRestore from "@/components/site/LocaleStateRestore";
import SiteFooter from "@/components/site/SiteFooter";
import type { Locale } from "@/i18n/routing";
import { getProjectCards, getSite } from "@/lib/i18n/content";

export default async function Home({ params }: PageProps<"/[locale]">) {
  const { locale } = (await params) as { locale: Locale };
  setRequestLocale(locale);
  const [site, cards] = await Promise.all([getSite(locale), getProjectCards(locale)]);
  return (
    <>
      <main id="main">
        <Hero site={site} />
        <About site={site} />
        <ProjectsSection projects={cards} />
        <Journey site={site} />
        <Toolkit groups={site.skills} projects={cards.map(({ slug, index, title, tone }) => ({ slug, index, title, tone }))} />
        <BeyondCode site={site} />
        <Contact site={site} />
      </main>
      <SiteFooter />
      <LocaleStateRestore />
    </>
  );
}
