// One shared slug -> category map. Every page that resolves a category slug
// (Category page, ProductGrid, CategoryTabs, sitemap) imports this, so they
// can never disagree about what a slug shows.
//
// Paired slugs share both categories on purpose: the shop has no products
// filed directly under "Electronics" (gadgets are "Tech Gadgets") and no
// products under "Bags & Clutches" (the tote is "Bags & Accessories"), so
// those pages show the sibling category instead of an empty page.
export const slugToCategoryMap: Record<string, string[]> = {
  "trending-collection": ["Trending Collection"],
  "trending-now": ["Trending Now", "Trending Collection"],
  "eid-collection": ["Trending Collection"],
  "fashion-apparel": ["Fashion & Apparel"],
  "womens-unstitched": ["Women's Unstitched"],
  "womens-stitched": ["Women's Stitched"],
  "mens-clothing": ["Men's Clothing"],
  "perfumes": ["Perfumes"],
  "jewellery": ["Jewellery"],
  "jewellery-watches": ["Jewellery", "Jewellery & Watches"],
  "electronics": ["Electronics", "Tech Gadgets"],
  "tech-gadgets": ["Tech Gadgets", "Electronics"],
  "beauty-health": ["Beauty & Health"],
  "beauty-skincare": ["Beauty & Skincare", "Beauty & Health"],
  "mobile-accessories": ["Mobile Accessories"],
  "home-gifts": ["Home & Gifts"],
  "home-kitchen": ["Home & Kitchen", "Home & Gifts"],
  "bags-clutches": ["Bags & Clutches", "Bags & Accessories"],
  "bags-accessories": ["Bags & Accessories", "Bags & Clutches"],
  "kids-baby": ["Kids & Baby"],
  "fitness-outdoors": ["Fitness & Outdoors"],
  "health-wellness": ["Health & Wellness", "Beauty & Health"],
  "toys-games": ["Toys & Games", "Kids & Baby"],
  "pet-food-supplies": ["Pet Food & Supplies"],
  "digital-gifts": ["Digital Gifts"],
  "women": ["Women's Unstitched", "Women's Stitched"],
  "men": ["Men's Clothing"],
  "kids": ["Kids & Baby"],
  "shop": [],
};

// Canonical slug for a category name. "Fashion & Apparel" -> "fashion-apparel",
// "Tech Gadgets" -> "tech-gadgets". Use this everywhere a category link is
// built so nav, sitemap and canonicals all agree (no literal spaces in URLs).
export const categorySlug = (name: string): string =>
  name
    .toLowerCase()
    .replace(/'/g, "")
    .replace(/&/g, "-")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
