import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import Header from "../components/header/Header";
import Footer from "../components/footer/Footer";
import SEOHead from "../components/SEOHead";
import { getProductBySlugOrId, getProducts, type Product } from "@/lib/productStore";
import { priceDisplayFor, useRegion } from "@/lib/region";
import { ArrowLeft, Sparkles, Zap, Heart, Smartphone, Music, Play, Flame, Check, ExternalLink, MessageCircle, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import OrderOptionDialog from "@/components/digital-gift/OrderOptionDialog";
import CountrySelector from "@/components/region/CountrySelector";

const getYouTubeId = (url: string): string | null => {
  const match = url.match(/(?:youtu\.be\/|youtube\.com\/watch\?v=|youtube\.com\/embed\/)([^&?#]+)/);
  return match ? match[1] : null;
};

const DigitalGiftDetail = () => {
  const { productId } = useParams();
  const navigate = useNavigate();
  const { region } = useRegion();
  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [media, setMedia] = useState<"preview" | "video">("preview");
  const [orderDialogOpen, setOrderDialogOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  useEffect(() => {
    if (productId) {
      Promise.all([
        getProductBySlugOrId(productId),
        getProducts(),
      ]).then(([prod, all]) => {
        setProduct(prod);
        if (prod) {
          const others = all.filter(p => p.category === "Digital Gifts" && p.id !== prod.id);
          const sameOccasion = others.filter(p => p.digital_occasion && p.digital_occasion === prod.digital_occasion);
          const rest = others.filter(p => !p.digital_occasion || p.digital_occasion !== prod.digital_occasion);
          setRelatedProducts([...sameOccasion, ...rest].slice(0, 4));
        }
        setLoaded(true);
      });
    }
  }, [productId]);

  if (!loaded) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex items-center justify-center h-[60vh]">
          <div className="animate-pulse text-muted-foreground">Loading...</div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex flex-col items-center justify-center h-[60vh] px-6 text-center">
          <h1 className="text-2xl font-bold text-foreground mb-2">This digital gift is no longer available</h1>
          <p className="text-muted-foreground text-sm max-w-md mb-6">
            Browse the digital gifts category to see what is available, or contact us on WhatsApp for a custom gift website.
          </p>
          <Link to="/category/digital-gifts" className="px-6 py-3 bg-primary text-primary-foreground font-semibold rounded-xl hover:bg-primary/90 transition-colors">
            Browse Digital Gifts
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const youtubeUrl = product.videos?.[0] || "";
  const ytId = getYouTubeId(youtubeUrl);
  const thumbnailImage = product.image || "";
  const price = priceDisplayFor(product, region);
  const isFree = price.isFree;
  const hasLivePreview = !!product.demo_url && !isFree;
  const occasion = product.digital_occasion || "Digital Gifts";

  const features = [
    { icon: Sparkles, title: "Beautiful Animations", desc: "Smooth transitions & stunning visual effects" },
    { icon: Music, title: "Background Music", desc: "Beautiful background audio included" },
    { icon: Heart, title: "Personalized Content", desc: "Custom text, photos & messages for your loved one" },
    { icon: Smartphone, title: "Fully Responsive", desc: "Perfect on any device — mobile to desktop" },
  ];

  // FAQs — the cost answer always uses the visitor's own regional price, so
  // it can never disagree with the price shown on the page.
  const faqs = isFree ? [
    { q: "Is it really 100% free?", a: "Yes — this template is completely free, forever. Open the free generator, add your names and message, and share the link. No payment, no sign-up." },
    { q: "Can I download my website?", a: "Your website lives as a shareable link. Open the generator, customize it, and share the link with your loved one — no app install, no sign-up." },
    { q: "Is there an expiry date?", a: "No. Once you build your free website with the generator, the link stays live." },
    { q: "Can I get a paid template instead?", a: "Yes — browse our paid templates for bigger, fully personalised websites with photos, music, letters and custom designs, delivered on WhatsApp." },
  ] : [
    { q: `How much does the "${product.name}" website cost?`, a: `Pricing is fixed for your region — your local price for this website is ${price.saleText}. That's a 50% discount off the regular price of ${price.regularText}. Customizations beyond the preview are quoted separately and confirmed with you on WhatsApp before we start.` },
    { q: "How fast will I receive my custom website?", a: "Your website is ready in a few hours. The exact delivery window is confirmed on WhatsApp after we receive your photos, names, and message. Rush delivery can usually be arranged — just message us first." },
    { q: "Will the website work on mobile phones?", a: "Yes — every template is fully mobile-responsive and tested on iOS and Android. The recipient just opens the link in any browser." },
    { q: "Can I add my own photos, names, and a custom message?", a: "Absolutely. The base price covers personalization with your photos, names, dates, and message. Larger structural changes are treated as paid add-ons — quoted separately and confirmed with you before we start." },
    { q: "How is the website delivered to me or the recipient?", a: "We send you a unique live URL on WhatsApp. You forward the link to your loved one — no app install, no signup, just tap and open." },
    { q: "Can I get a refund if I change my mind?", a: "All sales are final. We only issue a refund if development hasn't started yet. Once we begin building, the order can't be refunded." },
  ];

  // Product schema uses the price the visitor actually sees (their region).
  // The numeric price comes from the regional tier (or 0 for free templates).
  const tier = product.regional_prices
    ? (region === "PK" ? product.regional_prices.PKR
      : region === "IN" ? product.regional_prices.INR
      : region === "UK" ? product.regional_prices.GBP
      : region === "GULF" ? product.regional_prices.GULF_USD
      : product.regional_prices.USD)
    : null;
  const jsonLdPrice = isFree ? 0 : (tier ? tier.sale : Number(product.price));

  const digitalGiftJsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Product",
      "@id": `https://www.genzstoree.site/product/${product.slug || productId}#product`,
      "name": product.name,
      "description": (product.description || `${product.name} — custom digital gift website, personalised and delivered as a live link.`).slice(0, 300),
      "image": thumbnailImage || undefined,
      "sku": product.slug || product.id,
      "brand": { "@type": "Brand", "name": "Gen Z Storee" },
      "category": "Digital Gifts",
      "offers": {
        "@type": "Offer",
        "price": jsonLdPrice,
        "priceCurrency": price.currency,
        "availability": "https://schema.org/InStock",
        "seller": { "@type": "Organization", "name": "Gen Z Storee" },
        "areaServed": "Worldwide"
      }
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://www.genzstoree.site/" },
        { "@type": "ListItem", "position": 2, "name": "Digital Gifts", "item": "https://www.genzstoree.site/category/digital-gifts" },
        { "@type": "ListItem", "position": 3, "name": product.name, "item": `https://www.genzstoree.site/product/${product.slug || product.id}` }
      ]
    },
    {
      // The FAQs shown on this page, as FAQPage schema — the price answer
      // always uses the visitor's own regional price, matching the page.
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "@id": `https://www.genzstoree.site/product/${product.slug || productId}#faq`,
      "mainEntity": faqs.map((f) => ({
        "@type": "Question",
        "name": f.q,
        "acceptedAnswer": { "@type": "Answer", "text": f.a },
      })),
    }
  ];
  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title={`${product.name} — Custom Website Template | Gen Z Storee`}
        description={`${product.description?.slice(0, 110) || product.name}. Order a custom digital gift website for ${isFree ? "free" : price.saleText}. Delivered as a live link on WhatsApp, ready in a few hours.`.slice(0, 155)}
        keywords={`${product.name}, custom website template, digital gift website, personalized website, birthday website, anniversary website, love proposal website, surprise website, custom gift, digital gift`}
        canonical={`/product/${product.slug || productId}`}
        ogType="product"
        ogImage={thumbnailImage}
        productPrice={jsonLdPrice}
        productCurrency={price.currency}
        jsonLd={digitalGiftJsonLd}
      />
      <Header />

      <main className="pt-4 pb-16">
        <div className="max-w-7xl mx-auto px-4 md:px-8">

          {/* Back button */}
          <button onClick={() => navigate("/category/digital-gifts")} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors">
            <ArrowLeft size={16} />
            Back to Digital Gifts
          </button>

          {/* Main grid: Left (media + features) | Right (info + order) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">

            {/* ===== LEFT COLUMN ===== */}
            <div className="space-y-6">
              {/* Preview / Video toggle — only when a verified video exists.
                  Products without a video show the preview image only. */}
              {ytId && (
                <div className="inline-flex rounded-xl border border-border bg-card p-1 gap-1">
                  <button
                    onClick={() => setMedia("preview")}
                    className={`px-4 py-2 rounded-lg text-sm font-bold transition-colors ${media === "preview" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
                  >
                    Preview
                  </button>
                  <button
                    onClick={() => setMedia("video")}
                    className={`px-4 py-2 rounded-lg text-sm font-bold transition-colors ${media === "video" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
                  >
                    Video
                  </button>
                </div>
              )}

              {/* Media */}
              <div className="relative rounded-2xl overflow-hidden bg-black">
                <div className="aspect-[4/3] md:aspect-video relative">
                  {media === "video" && ytId ? (
                    <iframe
                      src={`https://www.youtube.com/embed/${ytId}?rel=0&modestbranding=1`}
                      title={product.name}
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  ) : (
                    <img
                      src={thumbnailImage}
                      alt={product.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  )}
                  {media === "video" && ytId && (
                    <div className="absolute top-3 right-3 px-2 py-1 rounded bg-red-600 text-white text-[10px] font-bold">
                      YouTube
                    </div>
                  )}
                </div>
              </div>

              {/* Watch on YouTube link */}
              {youtubeUrl && (
                <a href={youtubeUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline">
                  <Play size={14} />
                  Watch on YouTube
                </a>
              )}

              {/* Live preview banner — the actual template site, new tab.
                  Love Proposal 3.0 has no live preview; say so honestly. */}
              {hasLivePreview ? (
                <a
                  href={product.demo_url!}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-primary to-primary/70 px-5 py-4 text-primary-foreground hover:opacity-95 transition-opacity"
                >
                  <span>
                    <span className="block text-sm font-black tracking-wide">LIVE PREVIEW</span>
                    <span className="block text-xs opacity-90 mt-0.5">See the actual template site — opens in a new tab, no sign-up needed.</span>
                  </span>
                  <ExternalLink size={20} className="shrink-0" />
                </a>
              ) : !isFree ? (
                <div className="rounded-2xl border border-border bg-card px-5 py-4">
                  <p className="text-sm font-bold text-foreground">No live preview for this template</p>
                  <p className="text-xs text-muted-foreground mt-1">Watch the video above to see it in action before you order — or message us on WhatsApp and we'll show you more.</p>
                </div>
              ) : null}

              {/* Feature Cards */}
              <div className="grid grid-cols-2 gap-3">
                {features.map(({ icon: Icon, title, desc }) => (
                  <div key={title} className="p-4 rounded-xl border border-border/50 bg-card hover:border-primary/30 transition-colors">
                    <Icon size={20} className="text-primary mb-2" />
                    <h4 className="text-sm font-bold text-foreground">{title}</h4>
                    <p className="text-xs text-muted-foreground mt-0.5">{desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* ===== RIGHT COLUMN ===== */}
            <div className="lg:sticky lg:top-24 lg:h-fit space-y-5">

              {/* Occasion badge + Title */}
              <div>
                <span className="inline-block px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-wider mb-3">
                  {occasion}
                </span>
                <h1 className="text-2xl md:text-3xl font-black text-foreground leading-tight">{product.name}</h1>
                <p className="text-sm text-muted-foreground mt-3 leading-relaxed">{product.description}</p>
              </div>

              {/* Before You Order */}
              <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
                <h3 className="text-sm font-bold text-foreground flex items-center gap-2">Before You Order</h3>
                <ul className="space-y-2.5 text-sm text-muted-foreground">
                  <li className="flex gap-2.5">
                    <Check size={16} className="text-primary mt-0.5 shrink-0" />
                    <span><span className="font-semibold text-foreground">The live preview shows the standard template</span> included in the displayed price.</span>
                  </li>
                  <li className="flex gap-2.5">
                    <Check size={16} className="text-primary mt-0.5 shrink-0" />
                    <span>Customizations are added to the displayed price. <span className="font-semibold text-foreground">The final add-on depends on the scope — we discuss and confirm it with you on WhatsApp before starting.</span> No fixed add-on price.</span>
                  </li>
                  <li className="flex gap-2.5">
                    <Check size={16} className="text-primary mt-0.5 shrink-0" />
                    <span>Your live URL is delivered after details and payment are confirmed.</span>
                  </li>
                  <li className="flex gap-2.5">
                    <Check size={16} className="text-primary mt-0.5 shrink-0" />
                    <span>Send names, photos, messages, dates, colors, and other requests together before work begins.</span>
                  </li>
                  <li className="flex gap-2.5">
                    <Check size={16} className="text-primary mt-0.5 shrink-0" />
                    <span>Hosting is handled for you — no coding or setup needed.</span>
                  </li>
                </ul>
              </div>

              {/* Pricing & Order Card */}
              <div className="rounded-2xl border-2 border-primary/30 bg-card p-6 space-y-4">
                {!isFree && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold bg-destructive text-destructive-foreground rounded-lg">
                    <Flame size={12} />
                    50% OFF
                  </span>
                )}

                <div>
                  <h3 className="text-base font-bold text-foreground mb-2">{isFree ? "Free Forever" : "Order Live Site"}</h3>
                  {isFree ? (
                    <span className="text-3xl font-black text-green-500">FREE</span>
                  ) : (
                    <div className="flex items-baseline gap-3">
                      {price.regularText && (
                        <span className="text-lg text-muted-foreground line-through">{price.regularText}</span>
                      )}
                      <span className="text-3xl font-black text-primary">{price.saleText}</span>
                    </div>
                  )}
                  {!isFree && (
                    <>
                      {/* Region indicator — the ONLY place the visitor's region
                          is shown on the site: a small Globe icon + region
                          code that opens the country picker when tapped.
                          Prices stay locked to auto-detection otherwise. */}
                      <div className="mt-2 flex items-center gap-1.5">
                        <span className="text-[11px] text-muted-foreground">Prices shown for</span>
                        <CountrySelector compact />
                      </div>
                      <p className="text-xs text-muted-foreground mt-2">Pay in your local currency on WhatsApp — PayPal or Crypto (BTC, USDT, ETH via Binance) worldwide, plus bank transfer, mobile wallets, UPI or Taptap Send where available.</p>
                    </>
                  )}
                </div>

                <p className="text-xs text-muted-foreground">Ready in a few hours — your live link is sent on WhatsApp.</p>

                {/* What you get */}
                <ul className="space-y-1.5">
                  {[
                    "Your personalized live website link",
                    "Custom text & love messages",
                    "Mobile-friendly responsive design",
                    "Free hosting included",
                  ].map(item => (
                    <li key={item} className="flex items-center gap-2 text-sm text-foreground">
                      <Check size={14} className="text-green-500 flex-shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>

                {/* Order / Free button */}
                {isFree ? (
                  <a
                    href={product.demo_url || undefined}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex w-full h-14 rounded-2xl font-black text-base bg-primary hover:bg-primary/90 text-primary-foreground items-center justify-center gap-2 transition-all duration-300"
                  >
                    <Zap size={18} />
                    Get Your Free Website
                  </a>
                ) : (
                  <Button
                    onClick={() => setOrderDialogOpen(true)}
                    className="w-full h-14 rounded-2xl font-black text-base bg-primary hover:bg-primary/90 text-primary-foreground transition-all duration-300"
                  >
                    <Zap size={18} className="mr-2" />
                    Order Now — 50% OFF
                  </Button>
                )}

                <OrderOptionDialog open={orderDialogOpen} onOpenChange={setOrderDialogOpen} product={product} />
              </div>

              {/* Free generator steps */}
              {isFree && product.demo_url && (
                <div className="rounded-2xl border border-border bg-card p-5">
                  <h3 className="text-sm font-bold text-foreground mb-3">Build Your Own — Free Generator</h3>
                  <ol className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex gap-2.5"><span className="font-black text-primary">1.</span> Open the generator site</li>
                    <li className="flex gap-2.5"><span className="font-black text-primary">2.</span> Customize it with your names and message</li>
                    <li className="flex gap-2.5"><span className="font-black text-primary">3.</span> Share the link with your loved one</li>
                  </ol>
                </div>
              )}

              {/* Custom Order */}
              {!isFree && (
                <div className="rounded-2xl border border-border bg-card p-5">
                  <h3 className="text-sm font-bold text-foreground mb-1">Want a Custom Design?</h3>
                  <p className="text-xs text-muted-foreground mb-3">Get a completely unique website tailored to your vision — colors, photos, music, text and layout, all changeable.</p>
                  <Button
                    variant="outline"
                    onClick={() => setOrderDialogOpen(true)}
                    className="rounded-xl text-xs font-bold"
                  >
                    Customize &amp; Order
                  </Button>
                </div>
              )}

              {/* Payment methods */}
              <div className="rounded-2xl border border-border bg-card p-5">
                <h3 className="text-sm font-bold text-foreground mb-2">How You Pay</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Payment happens on WhatsApp — we send you the payment details, you pay and send a screenshot, and we confirm manually before starting.
                </p>
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {["PayPal", "Crypto — BTC / USDT / ETH (Binance)", "Bank transfer", "Mobile wallets", "UPI", "Taptap Send"].map(m => (
                    <span key={m} className="px-2.5 py-1 rounded-full bg-muted/60 text-[11px] font-semibold text-foreground/80">{m}</span>
                  ))}
                </div>
              </div>

              {/* Need Help */}
              <div className="text-center p-4 rounded-xl bg-muted/30 border border-border/40">
                <p className="text-xs font-semibold text-foreground">Need Help?</p>
                <p className="text-xs text-muted-foreground mt-0.5">Chat with us anytime for customization requests or questions.</p>
                <a href="https://wa.me/923263820112" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs font-bold text-primary mt-2 hover:underline">
                  <MessageCircle size={12} />
                  Chat on WhatsApp
                </a>
              </div>
            </div>
          </div>

          {/* FAQs */}
          <section className="mt-12 lg:mt-20 max-w-3xl">
            <h2 className="text-lg font-bold text-foreground mb-1">Frequently Asked Questions</h2>
            <p className="text-sm text-muted-foreground mb-6">Everything you need to know before ordering</p>
            <div className="space-y-2">
              {faqs.map((f, i) => (
                <div key={i} className="rounded-xl border border-border/60 bg-card overflow-hidden">
                  <button
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                    className="w-full flex items-center justify-between gap-3 px-4 py-3.5 text-left"
                  >
                    <span className="text-sm font-bold text-foreground">{f.q}</span>
                    <ChevronDown size={16} className={`text-muted-foreground shrink-0 transition-transform ${openFaq === i ? "rotate-180" : ""}`} />
                  </button>
                  {openFaq === i && (
                    <p className="px-4 pb-4 text-sm text-muted-foreground leading-relaxed">{f.a}</p>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* You Might Also Love */}
          {relatedProducts.length > 0 && (
            <section className="mt-12 lg:mt-20">
              <h2 className="text-lg font-bold text-foreground mb-1">You Might Also Love</h2>
              <p className="text-sm text-muted-foreground mb-6">More templates you may like</p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
                {relatedProducts.map(p => {
                  const rp = priceDisplayFor(p, region);
                  return (
                    <Link key={p.id} to={`/product/${p.slug || p.id}`} className="group block">
                      <div className="bg-card rounded-xl border border-border/50 overflow-hidden hover:shadow-lg hover:border-primary/20 transition-all duration-300">
                        <div className="aspect-square overflow-hidden relative">
                          <img src={p.image} alt={p.name} referrerPolicy="no-referrer" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                          {!rp.isFree && (
                            <div className="absolute top-2 left-2 px-2 py-0.5 text-[11px] font-bold bg-destructive text-destructive-foreground rounded-md">
                              50% OFF
                            </div>
                          )}
                          {rp.isFree && (
                            <div className="absolute top-2 left-2 px-2 py-0.5 text-[11px] font-bold bg-green-500 text-white rounded-md">
                              FREE
                            </div>
                          )}
                        </div>
                        <div className="p-3 space-y-1">
                          <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{p.digital_occasion || p.category}</p>
                          <h3 className="text-xs font-bold text-foreground truncate">{p.name}</h3>
                          <p className="text-[10px] text-muted-foreground line-clamp-2">{p.description?.slice(0, 80)}</p>
                          <div className="flex items-baseline gap-2 pt-1">
                            {rp.isFree ? (
                              <span className="text-sm font-bold text-green-500">FREE</span>
                            ) : (
                              <>
                                {rp.regularText && <span className="text-xs text-muted-foreground line-through">{rp.regularText}</span>}
                                <span className="text-sm font-bold text-primary">{rp.saleText}</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}

          {/* Template credit */}
          <p className="text-center text-xs text-muted-foreground mt-12">
            Digital gift templates by Ahmii Codes — personalised and delivered by Gen Z Storee.
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default DigitalGiftDetail;
