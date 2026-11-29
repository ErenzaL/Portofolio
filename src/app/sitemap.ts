import type { MetadataRoute } from "next";
import { projects } from "@content/projects";
import { LOCALES } from "@/i18n/routing";
import { SITE_URL } from "@/lib/i18n/seo";

/** Every page in every language, each listing its language alternates. */
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["", ...projects.map((p) => `/projects/${p.slug}`)];
  return paths.flatMap((path) =>
    LOCALES.map((locale) => ({
      url: `${SITE_URL}/${locale}${path}`,
      alternates: { languages: Object.fromEntries([...LOCALES.map((l) => [l, `${SITE_URL}/${l}${path}`]), ["x-default", `${SITE_URL}/en${path}`]]) },
    })),
  );
}
