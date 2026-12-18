import type { MetadataRoute } from "next";

const SITE = "https://alkissanfoods.com";
const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://alkisaanfoods-production.up.railway.app";

const toSlug = (name = "") => name.replace(/\s+/g, "-").toLowerCase();

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const pages: MetadataRoute.Sitemap = [
    { url: `${SITE}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    ...["multigrain-atta", "gluten-free-atta", "jau-ka-atta"].map((k) => ({ url: `${SITE}/${k}`, lastModified: now, changeFrequency: "weekly" as const, priority: 0.95 })),
    { url: `${SITE}/distribution`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE}/diet-plan`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE}/stores`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE}/find-nearest-store`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE}/products`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE}/grains`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    ...["wheat", "corn", "moringa", "quinoa", "flaxseed", "sorghum", "millet", "barley", "blackchickpeas", "rice"].map((g) => ({ url: `${SITE}/grains/${g}`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.7 })),
  ];

  try {
    const res = await fetch(`${API_URL}/api/products`, { next: { revalidate: 3600 } });
    if (res.ok) {
      const data = await res.json();
      const list = Array.isArray(data) ? data : data.products || [];
      for (const p of list) {
        if (!p?.name) continue;
        pages.push({
          url: `${SITE}/product/${toSlug(p.name)}`,
          lastModified: now,
          changeFrequency: "weekly",
          priority: 0.9,
        });
      }
    }
  } catch {
    /* products API unreachable: sitemap still lists the main pages */
  }

  return pages;
}
