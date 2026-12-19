import Image from "next/image";
import Link from "next/link";
import { products as localProducts } from "../../data/products";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://alkisaanfoods-production.up.railway.app";

// Same slug rule that ProductsSection uses for its links
const toSlug = (name = "") => name.replace(/\s+/g, "-").toLowerCase();

// Match a backend product (e.g. "Multigrain Flour") to the Urdu description in data/products.js
const findLocalInfo = (product) => {
  const text = `${product.category || ""} ${product.name || ""}`.toLowerCase();
  if (text.includes("gluten")) return localProducts.find((p) => p.slug === "alkissan-gluten-free");
  if (text.includes("barley")) return localProducts.find((p) => p.slug === "alkissan-barley");
  if (text.includes("multigrain")) return localProducts.find((p) => p.slug === "alkissan-multigrain");
  return null;
};

async function getProduct(slug) {
  try {
    const res = await fetch(`${API_URL}/api/products`, { next: { revalidate: 300 } });
    if (!res.ok) return null;
    const data = await res.json();
    return (data.products || []).find((p) => toSlug(p.name) === slug) || null;
  } catch (err) {
    console.error("Failed to load product:", err);
    return null;
  }
}

const SITE = "https://alkissanfoods.com";

// The keyword guide page each product belongs to
const guideFor = (product) => {
  const t = `${product.category || ""} ${product.name || ""}`.toLowerCase();
  if (t.includes("gluten")) return { href: "/gluten-free-atta", label: "Gluten Free Atta guide: ingredients, benefits and FAQ" };
  if (t.includes("barley")) return { href: "/jau-ka-atta", label: "Jau Ka Atta (Barley Flour) guide: benefits and FAQ" };
  if (t.includes("multigrain")) return { href: "/multigrain-atta", label: "Multigrain Atta guide: 9 grains, benefits and FAQ" };
  return null;
};

// Keyword-rich name for search results, e.g. "Multigrain Atta (Sugar Free)"
const seoName = (product) => {
  const t = `${product.category || ""} ${product.name || ""}`.toLowerCase();
  if (t.includes("gluten")) return `${product.name} – Gluten Free Atta`;
  if (t.includes("barley")) return `${product.name} – Jau Ka Atta`;
  if (t.includes("multigrain")) return `${product.name} – Sugar Free Multigrain Atta`;
  return product.name;
};

const absImage = (src) => (!src ? `${SITE}/logo-square.png` : src.startsWith("http") ? src : `${SITE}${src}`);

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return { title: "Product Not Found | Al Kissan Foods", robots: { index: false } };
  const info = findLocalInfo(product);
  const price = Number(product.price);
  const title = `${seoName(product)} | Al Kissan Foods`;
  const description = `Buy ${product.name}${Number.isNaN(price) ? "" : ` for Rs ${price.toLocaleString("en-PK")}`} from Al Kissan Foods. Pure, natural flour, free delivery all over Pakistan and cash on delivery.`;
  const image = absImage(product.image || info?.img);
  return {
    title,
    description,
    alternates: { canonical: `${SITE}/product/${slug}` },
    openGraph: { title, description, url: `${SITE}/product/${slug}`, images: [{ url: image }], type: "website" },
  };
}

export default async function ProductPage({ params }) {
  const { slug } = await params;
  const product = await getProduct(slug);

  if (!product) {
    return (
      <div className="px-6 py-20 text-center">
        <h1 className="text-3xl font-bold text-green-700">Product Not Found</h1>
        <Link href="/#products" className="mt-6 inline-block text-green-600 underline">
          Back to products
        </Link>
      </div>
    );
  }

  const info = findLocalInfo(product);
  const description = product.description || info?.description || "";
  const price = Number(product.price);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: (description || `${product.name} by Al Kissan Foods`).trim().slice(0, 4900),
    image: absImage(product.image || info?.img),
    url: `${SITE}/product/${slug}`,
    sku: String(product.id || slug),
    brand: { "@type": "Brand", name: "Al Kissan" },
    manufacturer: { "@type": "Organization", name: "AK Organics Food Pvt. Ltd", url: SITE },
    ...(Number.isNaN(price)
      ? {}
      : {
          offers: {
            "@type": "Offer",
            price: String(price),
            priceCurrency: "PKR",
            availability: "https://schema.org/InStock",
            url: `${SITE}/product/${slug}`,
            seller: { "@type": "Organization", name: "Al Kissan Foods" },
            shippingDetails: {
              "@type": "OfferShippingDetails",
              shippingRate: { "@type": "MonetaryAmount", value: "0", currency: "PKR" },
              shippingDestination: { "@type": "DefinedRegion", addressCountry: "PK" },
            },
          },
        }),
  };

  return (
    <div className="px-6 md:px-16 py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <div className="flex flex-col md:flex-row gap-10">
        <div className="relative w-full md:w-96 h-96">
          <Image
            src={product.image || info?.img || "/logo.png"}
            alt={product.name}
            fill
            className="object-contain"
          />
        </div>

        <div className="flex-1">
          <h1 className="text-4xl font-bold text-green-700">{product.name}</h1>

          {!Number.isNaN(price) && (
            <h2 className="mt-4 text-2xl font-semibold text-green-700">
              Rs {price.toLocaleString("en-PK")}
            </h2>
          )}

          {description && (
            <p className="mt-4 text-gray-700 text-lg whitespace-pre-line leading-relaxed">
              {description.trim()}
            </p>
          )}

          <p className="mt-4 text-gray-700">
            Free delivery all over Pakistan · Cash on delivery · Available at 92 stores in 19 cities
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href={`https://wa.me/923004809083?text=${encodeURIComponent(`Assalam-o-Alaikum, I want to order ${product.name}.`)}`}
              target="_blank"
              rel="noopener"
              className="inline-block bg-green-600 text-white px-6 py-2 rounded"
            >
              Order On WhatsApp
            </a>
            <Link href="/#products" className="inline-block border border-green-600 text-green-700 px-6 py-2 rounded">
              Order Now
            </Link>
            <Link href="/stores" className="inline-block border border-green-600 text-green-700 px-6 py-2 rounded">
              Find A Store
            </Link>
          </div>

          <div className="mt-8 rounded-lg bg-green-50 p-4 text-gray-800">
            <p className="font-semibold text-green-800">Learn more</p>
            <ul className="mt-2 list-disc pl-5 space-y-1">
              {guideFor(product) && (
                <li>
                  <Link href={guideFor(product).href} className="text-green-700 underline">
                    {guideFor(product).label}
                  </Link>
                </li>
              )}
              <li>
                <Link href="/grains" className="text-green-700 underline">
                  All grains used in Al Kissan flour
                </Link>
              </li>
              <li>
                <Link href="/distribution" className="text-green-700 underline">
                  Wholesale and distribution for stores and pharmacies
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
