import type { MetadataRoute } from "next";
import { siteUrl } from "../lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  return [
    { url: `${base}/` },
    { url: `${base}/pricing` },
    { url: `${base}/moveout` },
  ];
}
