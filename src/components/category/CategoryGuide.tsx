import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import type { CategoryCopy } from "@/lib/categoryCopy";

const priceNumber = (price: string) => Number(price.replace(/[^0-9]/g, "")) || 0;

interface CategoryGuideProps {
  copy: CategoryCopy;
}

/**
 * Buying-guide copy for a category page, rendered below the product grid
 * (shopping first, guide second). Answer-first: the short-answer intro
 * leads, then chunked sections with headings, short paragraphs, lists,
 * linked products, a derived price table, and an FAQ block.
 * Renders even when the product grid is empty (see the Beauty & Skincare
 * open flag in src/lib/categoryCopy.ts) — the copy never assumes items.
 */
const CategoryGuide = ({ copy }: CategoryGuideProps) => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  // Price table, derived from the linked products in the guide — no
  // second copy of the prices to drift out of sync.
  const priceRows = copy.sections
    .flatMap((s) => s.products ?? [])
    .map((p) => ({ name: p.context ? `${p.name} (${p.context})` : p.name, price: p.price }))
    .sort((a, b) => priceNumber(a.price) - priceNumber(b.price));

  return (
    <section className="px-6 pb-16" aria-label="Buying guide">
      <div className="container mx-auto max-w-4xl">
        <p className="text-base md:text-lg text-muted-foreground leading-relaxed mb-10">
          {copy.intro}
        </p>

        {copy.sections.map((section, si) => (
          <div key={si} className="mb-10">
            <h2 className="text-2xl md:text-3xl font-semibold text-foreground mb-4">
              {section.heading}
            </h2>

            {section.paragraphs?.map((p, i) => (
              <p key={i} className="text-sm md:text-base text-muted-foreground leading-relaxed mb-4">
                {p}
              </p>
            ))}

            {section.note && (
              <p className="text-sm md:text-base text-muted-foreground leading-relaxed mb-4">
                {section.note}
              </p>
            )}

            {section.bullets && (
              <ul className="list-disc pl-6 space-y-2 mb-4 text-sm md:text-base text-muted-foreground leading-relaxed">
                {section.bullets.map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>
            )}

            {section.ordered && (
              <ol className="list-decimal pl-6 space-y-2 mb-4 text-sm md:text-base text-muted-foreground leading-relaxed">
                {section.ordered.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ol>
            )}

            {section.products?.map((product) => (
              <div key={product.slug} className="mb-6">
                <h3 className="text-lg md:text-xl font-semibold text-foreground mb-2">
                  {product.name} — {product.price}
                </h3>
                <p className="text-sm md:text-base text-muted-foreground leading-relaxed mb-2">
                  {product.blurb}
                </p>
                <Link
                  to={`/product/${product.slug}`}
                  className="text-sm md:text-base text-primary hover:underline font-medium"
                >
                  {product.name} — {product.price}
                </Link>
              </div>
            ))}

            {section.afterProducts?.map((p, i) => (
              <p key={i} className="text-sm md:text-base text-muted-foreground leading-relaxed mb-4">
                {p}
              </p>
            ))}
          </div>
        ))}

        {priceRows.length > 0 && (
          <div className="mb-10">
            <h2 className="text-2xl md:text-3xl font-semibold text-foreground mb-4">
              Price Ranges at Gen Z Storee
            </h2>
            <div className="overflow-x-auto rounded-2xl border border-border/60">
              <table className="w-full text-sm md:text-base">
                <thead>
                  <tr className="border-b border-border/60 bg-card">
                    <th className="text-left font-semibold text-foreground px-4 py-3">Product</th>
                    <th className="text-right font-semibold text-foreground px-4 py-3">Price</th>
                  </tr>
                </thead>
                <tbody>
                  {priceRows.map((row) => (
                    <tr key={row.name} className="border-b border-border/40 last:border-b-0">
                      <td className="text-muted-foreground px-4 py-3">{row.name}</td>
                      <td className="text-foreground text-right px-4 py-3 whitespace-nowrap">
                        {row.price}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed mt-3">
              All prices include delivery. There is no extra delivery charge.
            </p>
          </div>
        )}

        {copy.faq.length > 0 && (
          <div>
            <h2 className="text-2xl md:text-3xl font-semibold text-foreground mb-4">
              Frequently Asked Questions
            </h2>
            <div className="space-y-3">
              {copy.faq.map((faq, i) => {
                const isOpen = openIndex === i;
                return (
                  <div
                    key={i}
                    className="border border-border/60 rounded-2xl overflow-hidden bg-card hover:border-primary/30 transition-colors duration-300"
                  >
                    <button
                      onClick={() => setOpenIndex(isOpen ? null : i)}
                      className="w-full flex items-center justify-between px-6 py-5 text-left group"
                      aria-expanded={isOpen}
                    >
                      <span className="text-sm md:text-base font-semibold text-foreground group-hover:text-primary transition-colors duration-300 pr-4">
                        {faq.question}
                      </span>
                      <ChevronDown
                        size={18}
                        className={`text-muted-foreground group-hover:text-primary shrink-0 transition-transform duration-300 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    <div
                      className="overflow-hidden transition-all duration-300 ease-in-out"
                      style={{
                        maxHeight: isOpen ? "300px" : "0px",
                        opacity: isOpen ? 1 : 0,
                      }}
                    >
                      <div className="px-6 pb-5 text-sm text-muted-foreground leading-relaxed">
                        {faq.answer}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <p className="text-sm text-muted-foreground leading-relaxed mt-10">
          Cash on Delivery across Pakistan, delivery in 3–5 days, 7-day returns.
        </p>
      </div>
    </section>
  );
};

interface CategoryAliasNoteProps {
  canonicalSlug: string;
  canonicalLabel: string;
}

/**
 * Short pointer shown on an alias slug (e.g. /category/electronics) that
 * shares its products with a canonical slug holding the guide copy
 * (e.g. /category/tech-gadgets). No duplicate copy on the alias page.
 */
export const CategoryAliasNote = ({ canonicalSlug, canonicalLabel }: CategoryAliasNoteProps) => (
  <div className="px-6 mb-8">
    <div className="container mx-auto max-w-4xl">
      <p className="text-sm md:text-base text-muted-foreground leading-relaxed border border-border/60 rounded-2xl bg-card px-6 py-4">
        This is the same range as{" "}
        <Link to={`/category/${canonicalSlug}`} className="text-primary hover:underline font-medium">
          {canonicalLabel}
        </Link>{" "}
        — the buying guide lives there, so there is one page for this range, not two.
      </p>
    </div>
  </div>
);

export default CategoryGuide;
