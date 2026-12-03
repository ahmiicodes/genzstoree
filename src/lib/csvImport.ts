import Papa from "papaparse";
import type { Product, SizeVariant } from "@/lib/productStore";

export type NewProduct = Omit<Product, "id" | "created_at" | "updated_at">;

export interface ParsedRow {
  rowNumber: number;
  product?: NewProduct;
  errors: string[];
}

export interface ParseResult {
  rows: ParsedRow[];
  valid: NewProduct[];
  invalidCount: number;
}

const REQUIRED = ["name", "category", "price"] as const;

const toBool = (v: string | undefined): boolean => {
  if (!v) return false;
  const s = v.trim().toLowerCase();
  return s === "true" || s === "1" || s === "yes" || s === "y";
};

const splitList = (v: string | undefined): string[] =>
  !v ? [] : v.split("|").map((s) => s.trim()).filter(Boolean);

const parseSizes = (v: string | undefined): SizeVariant[] => {
  if (!v) return [];
  const trimmed = v.trim();
  if (!trimmed) return [];
  // JSON form
  if (trimmed.startsWith("[")) {
    try {
      const arr = JSON.parse(trimmed);
      if (Array.isArray(arr)) {
        return arr
          .filter((x) => x && typeof x.size === "string")
          .map((x) => ({ size: String(x.size), stock: Number(x.stock) || 0 }));
      }
    } catch {
      return [];
    }
  }
  // Shorthand: S:10|M:5|L:0
  return trimmed
    .split("|")
    .map((s) => s.trim())
    .filter(Boolean)
    .map((pair) => {
      const [size, stock] = pair.split(":").map((s) => s.trim());
      return { size: size || "", stock: Number(stock) || 0 };
    })
    .filter((s) => s.size);
};

const parseInteger = (v: string | undefined): number | null => {
  if (!v || !v.trim()) return null;
  const n = parseInt(v.replace(/[^0-9-]/g, ""), 10);
  return Number.isFinite(n) ? n : null;
};

export function parseProductsCsv(csv: string): ParseResult {
  const parsed = Papa.parse<Record<string, string>>(csv, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (h) => h.trim().toLowerCase(),
  });

  const rows: ParsedRow[] = [];
  const valid: NewProduct[] = [];

  parsed.data.forEach((raw, idx) => {
    const rowNumber = idx + 2; // header is row 1
    const errors: string[] = [];

    const get = (k: string) => (raw[k] ?? "").toString().trim();

    for (const req of REQUIRED) {
      if (!get(req)) errors.push(`Missing "${req}"`);
    }
    if (!get("image") && !get("images")) {
      errors.push(`Missing "image" or "images"`);
    }

    if (errors.length) {
      rows.push({ rowNumber, errors });
      return;
    }

    const imagesList = splitList(get("images"));
    const primaryImage = get("image") || imagesList[0] || "";
    const finalImages = imagesList.length > 0 ? imagesList : (primaryImage ? [primaryImage] : []);

    const product: NewProduct = {
      name: get("name"),
      category: get("category"),
      price: get("price"),
      original_price: get("original_price") || null,
      discount_percent: parseInteger(get("discount_percent")),
      markaz_serial: get("markaz_serial") || null,
      markaz_cost_pkr: parseInteger(get("markaz_cost_pkr")),
      delivery_fee_pkr: parseInteger(get("delivery_fee_pkr")),
      cod_fee_pkr: parseInteger(get("cod_fee_pkr")),
      bundle_2_discount_pct: parseInteger(get("bundle_2_discount_pct")),
      bundle_3_discount_pct: parseInteger(get("bundle_3_discount_pct")),
      image: primaryImage,
      images: finalImages,
      videos: splitList(get("videos")),
      description: get("description"),
      is_new: toBool(get("is_new")),
      markaz_url: get("markaz_url"),
      sizes: parseSizes(get("sizes")),
      stock: parseInteger(get("stock")),
      colors: [],
    };

    valid.push(product);
    rows.push({ rowNumber, product, errors: [] });
  });

  return { rows, valid, invalidCount: rows.filter((r) => r.errors.length).length };
}

export const CSV_TEMPLATE = `name,category,price,original_price,discount_percent,image,images,videos,description,is_new,sizes,stock,markaz_serial,markaz_cost_pkr,delivery_fee_pkr,cod_fee_pkr,bundle_2_discount_pct,bundle_3_discount_pct
"Example Tee","Fashion & Apparel","2999","3999","25","https://example.com/tee.jpg","https://example.com/tee.jpg|https://example.com/tee-back.jpg","","Soft cotton t-shirt","true","S:10|M:5|L:2","17","MKZ-12345","2000","5","10"
"Pet Food Bag","Pet Food & Supplies","2450","","","https://example.com/petfood.jpg","","","Premium dry food","false","","100","","1800","",""
`;

export function downloadCsvTemplate() {
  const blob = new Blob([CSV_TEMPLATE], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "genzstore-products-template.csv";
  a.click();
  URL.revokeObjectURL(url);
}