// Category buying-guide copy — Phase 2B (Ghulam Ali SEO package).
//
// One entry per CANONICAL category slug. Copy is data, not markup: the
// React page renders it (src/components/category/CategoryGuide.tsx) and the
// prerender script parses this same file (scripts/prerender.mjs,
// parseCategoryCopy) so crawlers see the guide in the static HTML.
//
// Parser-friendly format — keep it that way:
//   - every copy string is a double-quoted literal, one per line
//   - no double-quote characters, square brackets, or braces inside copy
//     text (apostrophes and em-dashes are fine)
//   - object keys in this order: intro / heading / paragraphs / bullets /
//     ordered / note / products (name, price, slug, blurb, context?) /
//     afterProducts / question / answer
//
// Paired slugs (see src/lib/categoryMap.ts) do NOT get duplicate copy.
// The canonical slug holds the guide; the alias is listed in
// categoryCopyAlias and Category.tsx renders a short pointer to the
// canonical page instead. Canonical choices follow where products are
// actually filed: Tech Gadgets (not Electronics), Beauty & Skincare
// (not Beauty & Health), Bags & Accessories (not Bags & Clutches —
// neither side has guide copy yet).
//
// OPEN FLAGS (see phase2b-note.md):
//   (a) Beauty & Skincare reportedly showed 0 items live on 10 Dec 2026
//       even though the four beauty products are live on the shop page.
//       The guide below renders even when the grid is empty; admin must
//       confirm the serums and makeup kit are assigned to Beauty &
//       Skincare before this page is treated as published.
//   (b) The jhumka and the analog watch appear in Fashion & Apparel on
//       the live store, not Jewellery & Watches. Both guides list them
//       where the drafts put them and flag the question; no product was
//       reassigned here — each product stays in one category only, and
//       admin must confirm which one.
//
// Honesty rules (from the drafts): Vitamin C is always "Dr Rashel-style",
// never original/authentic Dr Rashel. The hyaluronic acid serum is never
// "The Ordinary". No invented prices, reviews, sold counts, or claims.
// Store-wide facts used throughout: Cash on Delivery only, price shown
// includes delivery, delivery 3–5 days across Pakistan, 7-day returns.

export interface CategoryCopyProductLink {
  name: string;
  price: string;
  slug: string;
  blurb: string;
  /** Shown after the name, e.g. "(Tech Gadgets)" for a cross-category pick. */
  context?: string;
}

export interface CategoryCopySection {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
  ordered?: string[];
  note?: string;
  products?: CategoryCopyProductLink[];
  /** Paragraphs rendered after the product list in this section. */
  afterProducts?: string[];
}

export interface CategoryCopyFaq {
  question: string;
  answer: string;
}

export interface CategoryCopy {
  intro: string;
  sections: CategoryCopySection[];
  faq: CategoryCopyFaq[];
}

export const categoryCopy: Record<string, CategoryCopy> = {
  "beauty-skincare": {
    intro: "Gen Z Storee's beauty range covers the two things most buyers search for — face serums (Rs 899–Rs 1,199) and a 12-in-1 makeup kit (Rs 2,099). Everything is Cash on Delivery, the price you see includes delivery across Pakistan in 3–5 days, and 7-day returns apply.",
    sections: [
      {
        heading: "What to Look for When Buying Beauty Products Online in Pakistan",
        paragraphs: [
          "Match the product to the concern, not the brand name. For serums, the active ingredient matters most: niacinamide for dark spots and uneven tone, vitamin C for dull skin and glow, hyaluronic acid for dryness. For makeup, check what is actually in the kit and the shade before ordering.",
          "Check the size, not just the price. A Rs 1,199 serum in a 50ml bottle costs less per use than a Rs 899 serum in a 30ml bottle. Work out the price per ml when two products look close in price.",
          "Buy where you can pay on delivery and return it. Skincare is personal — a product that suits someone else may not suit you. Cash on Delivery means you do not pay until the parcel is in your hand, and a 7-day returns policy means a wrong pick is not money lost.",
          "Start with one new product at a time. Adding three new skincare products on the same day makes it impossible to tell which one your skin likes — or which one it does not.",
        ],
      },
      {
        heading: "Face Serums at Gen Z Storee — Rs 899 to Rs 1,199",
        paragraphs: [
          "Serums are the core of the store's beauty range: three serums, one for each main skin concern.",
        ],
        products: [
          {
            name: "Teashell 5% Niacinamide Serum, 30ml",
            price: "Rs 1,099",
            slug: "teashell-5-niacinamide-serum-pakistan",
            blurb: "For dark spots, uneven skin tone, and visible pores. Niacinamide suits most skin types, including oily skin, which makes it a good first serum. Apply 2–3 drops to a clean face, morning and/or night, before moisturiser.",
          },
          {
            name: "Vitamin C Brightening Serum, Dr Rashel-style, 50ml",
            price: "Rs 1,199",
            slug: "vitamin-c-brightening-serum-dr-rashel-style-50ml-pakistan",
            blurb: "For dull skin that needs a brighter, glowing look. The 50ml bottle makes it the best value per ml in the range (about Rs 24/ml). Use in the morning, followed by sunscreen. This is a Dr Rashel-style serum — it is not sold as an original or authentic Dr Rashel product.",
          },
          {
            name: "Hyaluronic Acid 2% + B5 Face Serum, 30ml",
            price: "Rs 899",
            slug: "hyaluronic-acid-2-b5-face-serum-pakistan",
            blurb: "For dry, tight, dehydrated skin. Hyaluronic acid draws moisture in; vitamin B5 supports the skin barrier. Apply to slightly damp skin, then seal with moisturiser. This is a generic hyaluronic acid 2% + B5 serum — it is not a The Ordinary product and is not sold as one.",
          },
        ],
        afterProducts: [
          "Which serum should you buy? Dark spots — niacinamide. Glow — vitamin C. Dryness — hyaluronic acid.",
        ],
      },
      {
        heading: "Makeup at Gen Z Storee",
        products: [
          {
            name: "12-in-1 Makeup Kit for Women, Ivory",
            price: "Rs 2,099",
            slug: "12-in-1-makeup-kit-for-women-pakistan",
            blurb: "A 12-in-1 kit for women, in shade Ivory. If you are buying a kit as a first makeup purchase, check the shade against your skin tone before ordering — Ivory is a light shade.",
          },
        ],
      },
      {
        heading: "How to Build a Simple Skincare Routine",
        ordered: [
          "Cleanse — morning and night.",
          "Serum — one serum, matched to your main concern.",
          "Moisturise — always after a serum, and essential after hyaluronic acid.",
          "Sunscreen — every morning, especially when using vitamin C or niacinamide.",
        ],
        paragraphs: [
          "That is the whole routine. You do not need five serums. One well-chosen serum, used daily for a few weeks, is how most people see a difference. No product here promises clinical or guaranteed results.",
        ],
      },
    ],
    faq: [
      {
        question: "What beauty products does Gen Z Storee sell?",
        answer: "Face serums (niacinamide, vitamin C, hyaluronic acid) and a 12-in-1 makeup kit.",
      },
      {
        question: "What is the price of serum in Pakistan at Gen Z Storee?",
        answer: "Rs 899 to Rs 1,199: Hyaluronic Acid 2% + B5 Rs 899, Teashell 5% Niacinamide Rs 1,099, Vitamin C Brightening Serum (Dr Rashel-style, 50ml) Rs 1,199. Prices include delivery.",
      },
      {
        question: "Is Cash on Delivery available on beauty products?",
        answer: "Yes. Gen Z Storee accepts Cash on Delivery only. You pay in cash, in Pakistani Rupees, when your order arrives.",
      },
      {
        question: "How long does delivery take?",
        answer: "Delivery takes 3–5 days across Pakistan. The price you see is the full price, including delivery.",
      },
      {
        question: "Can I return a beauty product?",
        answer: "Yes — 7-day returns apply.",
      },
      {
        question: "Which serum is best for beginners?",
        answer: "Niacinamide is the usual starting point because it suits most skin types and covers several concerns (dark spots, uneven tone, visible pores) in one bottle. The Teashell 5% Niacinamide Serum is Rs 1,099.",
      },
    ],
  },
  "fashion-apparel": {
    intro: "Gen Z Storee's fashion range is winter-led — wool pashmina shawls from Rs 2,100, unstitched 3-piece suits at Rs 3,500, a men's thermal suit at Rs 2,000, a fleece hoodie at Rs 1,599, and embroidered khussa at Rs 1,199. Everything is Cash on Delivery, the price you see includes delivery across Pakistan in 3–5 days, and 7-day returns apply.",
    sections: [
      {
        heading: "What to Look for When Buying Fashion Online in Pakistan",
        paragraphs: [
          "Fabric first, photos second. For winter, the fabric is the product: wool and pashmina for shawls, dhanak and khaddar for unstitched suits, fleece for hoodies. Check the fabric name and the piece count before the price.",
          "Check the size and the length. Shawls are sold by length — the men's pashmina shawl here is 2.5 yards. Unstitched suits are sold as 3-piece sets; stitching is up to you or your tailor, so confirm the piece count (all suits in this range are 3-piece).",
          "Compare like with like. A Rs 3,500 unstitched 3-piece suit and a Rs 2,200 shawl are different purchases. Compare shawl to shawl and suit to suit, and remember the listed price already includes delivery — there is no extra charge to add.",
          "Buy where you can pay on delivery. Sizes, shades and fabric feel are hard to judge from a screen. Cash on Delivery plus 7-day returns means a wrong shade or a poor fit is not money lost.",
        ],
      },
      {
        heading: "Winter Shawls — Rs 2,100 to Rs 2,200",
        products: [
          {
            name: "Men's Winter Wool Pashmina Shawl, 2.5 yards",
            price: "Rs 2,200",
            slug: "mens-winter-wool-pashmina-shawl",
            blurb: "A men's winter wool pashmina shawl, 2.5 yards. This is the store's established winter shawl — already live and selling. Plain, warm, and sized for men.",
          },
          {
            name: "Women's Pashmina Wool Zari Tilla Shawl",
            price: "Rs 2,100",
            slug: "womens-pashmina-wool-zari-tilla-shawl",
            blurb: "A women's pashmina wool shawl with zari tilla work — the dressier option of the two shawls, for occasions as well as everyday winter wear.",
          },
        ],
      },
      {
        heading: "Unstitched Suits — Rs 3,500",
        products: [
          {
            name: "Mustard Dhanak 3-Piece Unstitched Suit for Women",
            price: "Rs 3,500",
            slug: "mustard-dhanak-3-piece-unstitched-suit",
            blurb: "A mustard dhanak 3-piece unstitched suit. Dhanak is a winter-weight fabric, so this is a cold-weather suit rather than a summer lawn.",
          },
          {
            name: "Elegant 3-Piece Women's Unstitched Khaddar Digital Print Suit",
            price: "Rs 3,500",
            slug: "womens-khaddar-3-piece-unstitched-suit",
            blurb: "A khaddar 3-piece unstitched suit with a digital print. Khaddar is the other winter staple fabric — warm, structured, and suited to daily winter wear.",
          },
        ],
      },
      {
        heading: "Men's Winter Wear",
        products: [
          {
            name: "Men's Wool Thermal Suit, Black",
            price: "Rs 2,000",
            slug: "men-wool-thermal-suit-black",
            blurb: "A men's wool thermal suit in black — the base layer for cold weather, worn under shalwar kameez or western winter wear.",
          },
          {
            name: "Ninja Black Fleece Zipper Hoodie for Men",
            price: "Rs 1,599",
            slug: "ninja-black-fleece-zipper-hoodie-for-men-pakistan",
            blurb: "A black fleece zipper hoodie for men — the casual winter option, and the lowest-priced winter outerwear in the range.",
          },
        ],
      },
      {
        heading: "Footwear",
        products: [
          {
            name: "Women's Embroidered PU Khussa, Black Gold",
            price: "Rs 1,199",
            slug: "women-s-embroidered-pu-khussa-black-gold-pakistan",
            blurb: "A women's embroidered PU khussa in black and gold — traditional footwear that pairs with both shawls and unstitched suits.",
          },
        ],
      },
      {
        heading: "Jewellery & Watches in This Category",
        paragraphs: [
          "Two jewellery and watch pieces are currently listed under Fashion & Apparel on the live store. Confirm in admin whether they belong here or under Jewellery & Watches, and keep each product in one category only.",
        ],
        products: [
          {
            name: "Meenakari Design Gold Plated Rhinestone Jhumka",
            price: "Rs 1,700",
            slug: "meenakari-gold-plated-rhinestone-jhumka",
            blurb: "Gold-plated meenakari jhumka with rhinestone work — traditional earrings for festive and wedding wear.",
          },
          {
            name: "Men's Premium Stylish Analog Watch",
            price: "Rs 1,799",
            slug: "mens-premium-stylish-analog-watch",
            blurb: "A men's premium stylish analog watch — a classic everyday watch.",
          },
        ],
      },
      {
        heading: "How to Order Fashion Online Without a Wrong Fit",
        ordered: [
          "Read the fabric and the measurements. For shawls, the length (2.5 yards on the men's pashmina). For suits, the piece count (3-piece) and fabric (dhanak, khaddar).",
          "Check the shade in daylight. Mustard, black gold and digital prints all photograph differently — if the shade matters for an occasion, order early enough to use the 7-day returns if it is wrong.",
          "Order winter wear before the coldest weeks. Delivery takes 3–5 days across Pakistan.",
          "Pay on delivery. Gen Z Storee is Cash on Delivery only — you pay in cash when the order arrives.",
        ],
      },
    ],
    faq: [
      {
        question: "What is the price of a pashmina shawl in Pakistan at Gen Z Storee?",
        answer: "Rs 2,100 for the Women's Pashmina Wool Zari Tilla Shawl and Rs 2,200 for the Men's Winter Wool Pashmina Shawl (2.5 yards). Prices include delivery.",
      },
      {
        question: "What is the price of an unstitched suit at Gen Z Storee?",
        answer: "Rs 3,500 for a 3-piece unstitched suit — Mustard Dhanak and Women's Khaddar Digital Print, both Rs 3,500.",
      },
      {
        question: "Is Cash on Delivery available on fashion items?",
        answer: "Yes. Gen Z Storee accepts Cash on Delivery only. You pay in cash, in Pakistani Rupees, when your order arrives.",
      },
      {
        question: "How long does delivery take?",
        answer: "Delivery takes 3–5 days across Pakistan. The price you see is the full price, including delivery.",
      },
      {
        question: "Can I return clothing?",
        answer: "Yes — 7-day returns apply.",
      },
      {
        question: "Are the suits stitched or unstitched?",
        answer: "Unstitched. Both suits in the range are 3-piece unstitched sets — stitching is up to you or your tailor.",
      },
    ],
  },
  "tech-gadgets": {
    intro: "Gen Z Storee's tech range covers the gadgets Pakistanis actually search for — a 7-in-1 smartwatch (Rs 2,600), wireless earbuds and headphones (Rs 1,800 each), a wireless microphone (Rs 2,000), a beard trimmer (Rs 2,699), and a mini hair straightener (Rs 1,500). Everything is Cash on Delivery, the price you see includes delivery across Pakistan in 3–5 days, and 7-day returns apply.",
    sections: [
      {
        heading: "What to Look for When Buying Tech Gadgets Online in Pakistan",
        paragraphs: [
          "Bluetooth version and battery matter more than the brand name. For earbuds, headphones and smartwatches, check the Bluetooth version (5.1 or 5.3 in this range) and what is in the box — charging case, cable, extra ear tips.",
          "Check what it works with. The K8 microphone is Type-C with a 3-in-1 universal receiver — confirm your phone's port before ordering. The smartwatch pairs over Bluetooth 5.3.",
          "Compare the price against what you get, not against the most expensive option. A Rs 1,800 pair of earbuds and a Rs 2,600 smartwatch are budget picks. Judge them on whether they do the job — calls, music, fitness tracking — not on flagship features they do not claim to have.",
          "Buy where you can pay on delivery. Gadgets are the category where a wrong or faulty item hurts most. Cash on Delivery plus 7-day returns means you check the parcel first and can send it back.",
        ],
      },
      {
        heading: "Smartwatches",
        products: [
          {
            name: "7-in-1 Smart Watch, Bluetooth 5.3",
            price: "Rs 2,600",
            slug: "7-in-1-smart-watch-bluetooth-5-3",
            blurb: "The store's best-selling gadget: a 7-in-1 smartwatch with Bluetooth 5.3, in multicolour. Seven functions in one watch — the all-rounder pick if you want one wearable that covers calls, notifications, and fitness basics.",
          },
        ],
      },
      {
        heading: "Audio: Earbuds & Headphones",
        products: [
          {
            name: "M10 Wireless Earbuds, Bluetooth 5.1",
            price: "Rs 1,800",
            slug: "m10-wireless-earbuds",
            blurb: "Wireless earbuds with Bluetooth 5.1, touch control, and an LED power display on the charging case, so you can see the battery at a glance. For everyday calls and music.",
          },
          {
            name: "P9 Wireless Bluetooth Headphones",
            price: "Rs 1,800",
            slug: "p9-wireless-bluetooth-headphones",
            blurb: "Over-ear wireless Bluetooth headphones with stereo sound and deep bass. The pick if you prefer headphones over earbuds — bigger sound, longer wear, same price as the M10.",
          },
        ],
        afterProducts: [
          "Earbuds or headphones? Earbuds for portability and calls on the go; headphones for longer listening sessions and bass. Both are Rs 1,800 at Gen Z Storee.",
        ],
      },
      {
        heading: "Content & Grooming Gadgets",
        products: [
          {
            name: "K8 Type-C Wireless Microphone, 20m Range",
            price: "Rs 2,000",
            slug: "k8-type-c-wireless-microphone",
            blurb: "A Type-C wireless microphone with a 20m range and a 3-in-1 universal receiver — for video recording, vlogging, and online classes. Check your phone has a Type-C port before ordering.",
          },
          {
            name: "Kemei 3-in-1 Rechargeable Beard Trimmer Kit KM-6330",
            price: "Rs 2,699",
            slug: "kemei-3-in-1-rechargeable-beard-trimmer-km-6330",
            blurb: "A 3-in-1 rechargeable beard trimmer kit — the highest-priced gadget in the range, and the only rechargeable grooming tool here. For men who want one trimmer for beard, detailing, and trimming in a single kit.",
          },
          {
            name: "Mini Hair Straightener, Pink Tourmaline Ceramic",
            price: "Rs 1,500",
            slug: "mini-hair-straightener-pink-tourmaline-ceramic",
            blurb: "A mini hair straightener with a pink tourmaline ceramic plate, weighing 292g. Small enough to carry in a bag — the travel and daily-use pick, and the lowest-priced gadget in the range.",
          },
        ],
      },
      {
        heading: "How to Order Gadgets Online Without a Bad Pick",
        ordered: [
          "Match the gadget to the job. Calls and music on the go — earbuds. Long listening — headphones. Fitness and notifications — smartwatch. Recording — microphone.",
          "Check compatibility. Type-C for the microphone, Bluetooth for the watch and audio. If in doubt, check your phone's port and Bluetooth before ordering.",
          "Charge before first use. Wireless gadgets usually arrive partly charged — a full first charge is the best start.",
          "Keep the box for 7 days. If anything is wrong, the 7-day returns policy applies — and you will need the original packaging.",
        ],
      },
    ],
    faq: [
      {
        question: "What is the price of a smartwatch in Pakistan at Gen Z Storee?",
        answer: "Rs 2,600 for the 7-in-1 Smart Watch with Bluetooth 5.3. Price includes delivery.",
      },
      {
        question: "What is the price of wireless earbuds in Pakistan at Gen Z Storee?",
        answer: "Rs 1,800 for the M10 Wireless Earbuds (Bluetooth 5.1, touch control, LED power display). Price includes delivery.",
      },
      {
        question: "Is Cash on Delivery available on tech gadgets?",
        answer: "Yes. Gen Z Storee accepts Cash on Delivery only. You pay in cash, in Pakistani Rupees, when your order arrives.",
      },
      {
        question: "How long does delivery take?",
        answer: "Delivery takes 3–5 days across Pakistan. The price you see is the full price, including delivery.",
      },
      {
        question: "Can I return a gadget?",
        answer: "Yes — 7-day returns apply. Keep the original packaging.",
      },
      {
        question: "Which is better, the M10 earbuds or the P9 headphones?",
        answer: "Both are Rs 1,800. Earbuds for portability and calls; headphones for longer listening and bass. Pick by how you listen, not by price — the price is the same.",
      },
    ],
  },
  "jewellery-watches": {
    intro: "Gen Z Storee's jewellery & watches range is small and focused — a gold-plated meenakari jhumka at Rs 1,700 and a men's premium analog watch at Rs 1,799. Both are Cash on Delivery, the price you see includes delivery across Pakistan in 3–5 days, and 7-day returns apply.",
    sections: [
      {
        heading: "What to Look for When Buying Jewellery & Watches Online in Pakistan",
        paragraphs: [
          "Know what the plating and stones are. The jhumka here is gold-plated with rhinestone work — that is costume jewellery, not solid gold. Buy it for the design and the occasion, not as an investment.",
          "Match the piece to the occasion. Jhumka earrings suit festive, wedding and Eid wear. An analog watch is everyday wear. One statement piece is usually enough — jewellery works best when it is not competing with itself.",
          "Check the price against the work, not the weight. For plated jewellery, you are paying for design, meenakari work and stones — not metal value. Rs 1,700 for a gold-plated meenakari jhumka is a design-led price.",
          "Buy where you can pay on delivery. Jewellery colour and finish are hard to judge from photos. Cash on Delivery plus 7-day returns means a piece that looks different in hand can go back.",
        ],
      },
      {
        heading: "Jhumka Earrings",
        products: [
          {
            name: "Meenakari Design Gold Plated Rhinestone Jhumka",
            price: "Rs 1,700",
            slug: "meenakari-gold-plated-rhinestone-jhumka",
            blurb: "Gold-plated meenakari jhumka with rhinestone work. Meenakari is the coloured enamel-style detailing that gives these earrings their traditional look. For festive wear, weddings, and Eid — or as a gift.",
          },
        ],
        afterProducts: [
          "Who it is for: anyone buying traditional earrings for an occasion, or gifting jewellery in Pakistan. Pairs with shawls and unstitched suits from the store's fashion range.",
        ],
      },
      {
        heading: "Men's Watches",
        products: [
          {
            name: "Men's Premium Stylish Analog Watch",
            price: "Rs 1,799",
            slug: "mens-premium-stylish-analog-watch",
            blurb: "A men's premium stylish analog watch — a classic everyday watch with a traditional dial. For daily wear, work, and occasions where a smartwatch feels too casual.",
          },
          {
            name: "7-in-1 Smart Watch",
            price: "Rs 2,600",
            slug: "7-in-1-smart-watch-bluetooth-5-3",
            blurb: "If you want a watch that does more, the store's 7-in-1 smartwatch (Bluetooth 5.3) is Rs 2,600. It sits in the Tech Gadgets category, not here — but it is the store's other watch option, for fitness tracking, calls and notifications rather than classic styling.",
            context: "Tech Gadgets",
          },
        ],
      },
      {
        heading: "How to Order Jewellery & Watches Online Without a Wrong Pick",
        ordered: [
          "Check the material description. Gold-plated means a gold-coloured coating, not solid gold. Read the listing before ordering.",
          "Order early for occasions. Delivery takes 3–5 days across Pakistan — order a week before a wedding or Eid, not the day before.",
          "Keep the packaging for 7 days. If the piece looks different in hand, the 7-day returns policy applies.",
          "Pay on delivery. Gen Z Storee is Cash on Delivery only — you pay in cash when the order arrives.",
        ],
      },
    ],
    faq: [
      {
        question: "What is the price of jhumka earrings in Pakistan at Gen Z Storee?",
        answer: "Rs 1,700 for the Meenakari Design Gold Plated Rhinestone Jhumka. Price includes delivery.",
      },
      {
        question: "What is the price of a men's watch in Pakistan at Gen Z Storee?",
        answer: "Rs 1,799 for the Men's Premium Stylish Analog Watch, or Rs 2,600 for the 7-in-1 Smart Watch. Prices include delivery.",
      },
      {
        question: "Is the jhumka real gold?",
        answer: "No. It is gold-plated with rhinestone work — costume jewellery, sold for its design and meenakari work, not as solid gold.",
      },
      {
        question: "Is Cash on Delivery available on jewellery and watches?",
        answer: "Yes. Gen Z Storee accepts Cash on Delivery only. You pay in cash, in Pakistani Rupees, when your order arrives.",
      },
      {
        question: "How long does delivery take?",
        answer: "Delivery takes 3–5 days across Pakistan. The price you see is the full price, including delivery.",
      },
      {
        question: "Can I return jewellery or a watch?",
        answer: "Yes — 7-day returns apply. Keep the original packaging.",
      },
    ],
  },
};

// Alias slug -> canonical slug that holds the guide copy. Alias pages do not
// get their own copy (one page per topic — no duplicate content). Only
// aliases whose canonical page has copy are listed; the bags pair
// (bags-accessories / bags-clutches) has no guide copy on either side yet.
export const categoryCopyAlias: Record<string, string> = {
  electronics: "tech-gadgets",
  "beauty-health": "beauty-skincare",
};

// Display name for an alias pointer, from the canonical slug's categoryMeta
// title in Category.tsx — kept here so the pointer text stays in one place.
export const categoryCopyAliasLabel: Record<string, string> = {
  electronics: "Tech Gadgets",
  "beauty-health": "Beauty & Skincare",
};
