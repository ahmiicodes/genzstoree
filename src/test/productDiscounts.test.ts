import { beforeEach, describe, expect, it, vi } from "vitest";
import { getProducts } from "@/lib/productStore";

const { orderMock } = vi.hoisted(() => ({ orderMock: vi.fn() }));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: vi.fn(() => ({
      select: vi.fn(() => ({
        eq: vi.fn(() => ({ order: orderMock })),
      })),
    })),
  },
}));

function productRow(overrides: Record<string, unknown>) {
  return {
    id: "product-1",
    name: "Test Product",
    slug: "test-product",
    category: "Fashion & Apparel",
    price: "1000",
    original_price: null,
    discount_percent: null,
    image: "product.jpg",
    images: [],
    videos: [],
    description: "Test description",
    is_new: false,
    sizes: [],
    colors: [],
    stock: 10,
    created_at: "2026-12-21T00:00:00Z",
    updated_at: "2026-12-21T00:00:00Z",
    ...overrides,
  };
}

describe("storefront discount normalization", () => {
  beforeEach(() => {
    orderMock.mockReset();
  });

  it("hides a stored percent when there is no genuine original price", async () => {
    orderMock.mockResolvedValue({
      data: [productRow({ discount_percent: 40 })],
      error: null,
    });

    const [product] = await getProducts();

    expect(product.original_price).toBeNull();
    expect(product.discount_percent).toBeNull();
  });

  it("derives the badge percent from a genuine original and selling price", async () => {
    orderMock.mockResolvedValue({
      data: [productRow({ original_price: "2000", discount_percent: 40 })],
      error: null,
    });

    const [product] = await getProducts();

    expect(product.original_price).toBe("2000");
    expect(product.discount_percent).toBe(50);
  });
});
