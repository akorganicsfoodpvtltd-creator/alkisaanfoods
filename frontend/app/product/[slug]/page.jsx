import Image from "next/image";
import Link from "next/link";
import { products as localProducts } from "../../data/products";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://alkisaanfoods-production-34db.up.railway.app";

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

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return { title: "Product Not Found | Al Kissan Foods" };
  return {
    title: `${product.name} | Al Kissan Foods`,
    description: `${product.name} – pure, natural flour from Al Kissan Foods. Cash on Delivery all over Pakistan.`,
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

  return (
    <div className="px-6 md:px-16 py-10">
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

          <Link
            href="/#products"
            className="mt-6 inline-block bg-green-600 text-white px-6 py-2 rounded"
          >
            Order Now
          </Link>
        </div>
      </div>
    </div>
  );
}
