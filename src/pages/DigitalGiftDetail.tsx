import { useState, useEffect, useRef } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import Header from "../components/header/Header";
import Footer from "../components/footer/Footer";
import SEOHead from "../components/SEOHead";
import ProductReviews from "../components/product/ProductReviews";
import WhatsAppButton from "../components/WhatsAppButton";
import { getProductById, getProducts, getProductReviewStats, formatUSD, type Product, type ProductReviewStats } from "@/lib/productStore";
import { ArrowLeft, Sparkles, Zap, Heart, Smartphone, Music, Play, Flame, Clock, Check, Globe, ShieldCheck, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const getYouTubeId = (url: string): string | null => {
  const match = url.match(/(?:youtu\.be\/|youtube\.com\/watch\?v=|youtube\.com\/embed\/)([^&?#]+)/);
  return match ? match[1] : null;
};

const DigitalGiftDetail = () => {
  const { productId } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [reviewStats, setReviewStats] = useState<ProductReviewStats | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [countdown, setCountdown] = useState({ hours: 23, minutes: 59, seconds: 59 });

  useEffect(() => {
    if (productId) {
      Promise.all([
        getProductById(productId),
        getProductReviewStats(productId),
        getProducts(),
      ]).then(([prod, stats, all]) => {
        setProduct(prod);
        setReviewStats(stats);
        setRelatedProducts(all.filter(p => p.category === "Digital Gifts" && p.id !== productId).slice(0, 4));
      });
    }
  }, [productId]);

  // Countdown timer
  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        if (prev.hours > 0) return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return { hours: 23, minutes: 59, seconds: 59 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  if (!product) {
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

  const youtubeUrl = product.videos?.[0] || "";
  const ytId = getYouTubeId(youtubeUrl);
  const thumbnailImage = product.image || "";
  const isFree = Number(product.price.replace(/[^0-9.]/g, "")) === 0;
  const salePriceNum = Number(product.price.replace(/[^0-9.]/g, ""));
  const originalPriceNum = product.original_price ? Number(product.original_price.replace(/[^0-9.]/g, "")) : salePriceNum;
  const savings = originalPriceNum - salePriceNum;

  // Carousel slides: thumbnail + youtube
  const slides: { type: "image" | "youtube"; src: string }[] = [];
  if (thumbnailImage) slides.push({ type: "image", src: thumbnailImage });
  if (ytId) slides.push({ type: "youtube", src: ytId });

  const nextSlide = () => setCurrentSlide(prev => (prev + 1) % slides.length);
  const prevSlide = () => setCurrentSlide(prev => (prev - 1 + slides.length) % slides.length);

  const features = [
    { icon: Sparkles, title: "Beautiful Animations", desc: "Smooth transitions & stunning visual effects" },
    { icon: Music, title: "Background Music", desc: "Beautiful background audio included" },
    { icon: Heart, title: "Personalized Content", desc: "Custom text, photos & messages for your loved one" },
    { icon: Smartphone, title: "Fully Responsive", desc: "Perfect on any device — mobile to desktop" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title={`${product.name} — Custom Website Template | 60% OFF | Gen Z Store`}
        description={`${product.description?.slice(0, 120) || product.name}. Order custom digital gift website starting from $1.79. 60% OFF. Digital delivery in 24-48 hours. Birthday, anniversary, proposal & love websites.`}
        keywords={`${product.name}, custom website template, digital gift website, personalized website, birthday website, anniversary website, love proposal website, surprise website, custom gift, digital gift, 60% off website template`}
        canonical={`/product/${productId}`}
        ogType="product"
        ogImage={thumbnailImage}
      />
      <Header />

      <main className="pt-4 pb-16">
        <div className="max-w-7xl mx-auto px-4 md:px-8">

          {/* Back button */}
          <button onClick={() => navigate("/category/digital-gifts")} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors">
            <ArrowLeft size={16} />
            Back to Products
          </button>

          {/* Main grid: Left (media + features) | Right (info + order) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">

            {/* ===== LEFT COLUMN ===== */}
            <div className="space-y-6">
              {/* Media Carousel */}
              <div className="relative rounded-2xl overflow-hidden bg-black">
                {slides.length > 0 && (
                  <div className="aspect-[4/3] md:aspect-video relative">
                    {slides[currentSlide].type === "image" ? (
                      <img
                        src={slides[currentSlide].src}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <iframe
                        src={`https://www.youtube.com/embed/${slides[currentSlide].src}?rel=0&modestbranding=1`}
                        title={product.name}
                        className="w-full h-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    )}

                    {/* Navigation arrows */}
                    {slides.length > 1 && (
                      <>
                        <button onClick={prevSlide} className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-background/80 backdrop-blur-sm flex items-center justify-center text-foreground hover:bg-background transition-colors">
                          <ChevronLeft size={20} />
                        </button>
                        <button onClick={nextSlide} className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-background/80 backdrop-blur-sm flex items-center justify-center text-foreground hover:bg-background transition-colors">
                          <ChevronRight size={20} />
                        </button>
                      </>
                    )}

                    {/* Slide indicator */}
                    {slides.length > 1 && (
                      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2">
                        {slides.map((_, i) => (
                          <button
                            key={i}
                            onClick={() => setCurrentSlide(i)}
                            className={`h-1.5 rounded-full transition-all duration-300 ${
                              i === currentSlide ? "w-6 bg-white" : "w-1.5 bg-white/50"
                            }`}
                          />
                        ))}
                      </div>
                    )}

                    {/* YouTube badge */}
                    {slides[currentSlide].type === "youtube" && (
                      <div className="absolute top-3 right-3 px-2 py-1 rounded bg-red-600 text-white text-[10px] font-bold">
                        YouTube
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Watch on YouTube link */}
              {youtubeUrl && (
                <a href={youtubeUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline">
                  <Play size={14} />
                  Watch on YouTube
                </a>
              )}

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

              {/* Category badge + Title */}
              <div>
                <span className="inline-block px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-wider mb-3">
                  {product.category}
                </span>
                <h1 className="text-2xl md:text-3xl font-black text-foreground leading-tight">{product.name}</h1>
                <p className="text-sm text-muted-foreground mt-3 leading-relaxed">{product.description}</p>
              </div>

              {/* Countdown Timer */}
              {!isFree && (
                <div className="rounded-2xl bg-gradient-to-r from-destructive to-destructive/80 p-5 text-white text-center">
                  <p className="text-xs font-bold uppercase tracking-wider mb-3 flex items-center justify-center gap-2">
                    <Clock size={14} />
                    Offer Ends In
                  </p>
                  <div className="flex items-center justify-center gap-2">
                    {[
                      { value: countdown.hours, label: "Hours" },
                      { value: countdown.minutes, label: "Minutes" },
                      { value: countdown.seconds, label: "Seconds" },
                    ].map(({ value, label }, i) => (
                      <div key={label} className="flex items-center gap-2">
                        {i > 0 && <span className="text-2xl font-bold text-white/60">:</span>}
                        <div>
                          <div className="text-3xl font-black tabular-nums bg-white/15 rounded-lg px-3 py-1">
                            {String(value).padStart(2, "0")}
                          </div>
                          <p className="text-[10px] mt-1 text-white/70">{label}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <p className="text-xs mt-3 opacity-80">⚡ Don't miss out! 60% OFF won't last forever</p>
                </div>
              )}

              {/* Social proof */}
              <div className="flex items-center gap-3 px-4 py-3 rounded-xl border border-border/50 bg-card">
                <div className="flex -space-x-2">
                  {["💙", "💜", "💚", "💗"].map((e, i) => (
                    <span key={i} className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center text-xs border-2 border-background">{e}</span>
                  ))}
                </div>
                <p className="text-sm text-foreground"><span className="font-bold">50+ couples</span> <span className="text-muted-foreground">ordered this week</span></p>
              </div>

              {/* Before You Order */}
              <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
                <h3 className="text-sm font-bold text-foreground flex items-center gap-2">📋 Before You Order</h3>
                <div className="space-y-3">
                  <div className="flex gap-3">
                    <span className="text-green-500 mt-0.5 flex-shrink-0">✅</span>
                    <div>
                      <p className="text-sm font-semibold text-foreground">This price = Website as-is (no changes)</p>
                      <p className="text-xs text-muted-foreground mt-0.5">You get the <span className="font-semibold text-foreground">exact same website</span> shown in the video — same design, colors, theme, images, PNGs, music & layout. Nothing is changed.</p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <span className="text-purple-500 mt-0.5 flex-shrink-0">✨</span>
                    <div>
                      <p className="text-sm font-semibold text-foreground">Want changes? Fully customizable!</p>
                      <p className="text-xs text-muted-foreground mt-0.5">Want to change colors, theme, photos, music, or write a completely new letter? <span className="font-semibold text-foreground">Everything is customizable.</span> The extra cost depends on the scope of work & effort needed. Just message us on WhatsApp!</p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <span className="text-red-500 mt-0.5 flex-shrink-0">🚫</span>
                    <div>
                      <p className="text-sm font-semibold text-foreground">No changes after deployment</p>
                      <p className="text-xs text-muted-foreground mt-0.5">All changes or additions are <span className="font-semibold text-foreground">only allowed during the website making process.</span> Once the website is deployed and the link is shared, no further changes will be made.</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Pricing & Order Card */}
              <div className="rounded-2xl border-2 border-primary/30 bg-card p-6 space-y-4">
                {product.discount_percent && !isFree && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold bg-destructive text-destructive-foreground rounded-lg">
                    <Flame size={12} />
                    {product.discount_percent}% OFF
                  </span>
                )}

                <div>
                  <h3 className="text-base font-bold text-foreground mb-2">Order Live Site</h3>
                  {isFree ? (
                    <span className="text-3xl font-black text-green-500">🎉 FREE</span>
                  ) : (
                    <div className="flex items-baseline gap-3">
                      {product.original_price && (
                        <span className="text-lg text-muted-foreground line-through">{formatUSD(product.original_price)}</span>
                      )}
                      <span className="text-3xl font-black text-primary">{formatUSD(product.price)}</span>
                    </div>
                  )}
                  {product.discount_percent && savings > 0 && !isFree && (
                    <span className="inline-block mt-2 text-xs font-bold text-green-600 dark:text-green-400 bg-green-500/10 px-2.5 py-1 rounded-lg">
                      SAVE {product.discount_percent}%
                    </span>
                  )}
                </div>

                <p className="text-xs text-muted-foreground">✨ Great deal! Order now before the sale ends.</p>

                {/* What you get */}
                <ul className="space-y-1.5">
                  {[
                    "24hr delivery",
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

                {/* Order Button */}
                <Button
                  onClick={() => navigate(`/order/digital?product=${product.id}`)}
                  className="w-full h-14 rounded-2xl font-black text-base bg-[hsl(142,70%,45%)] hover:bg-[hsl(142,70%,40%)] text-white shadow-[0_6px_30px_hsl(142_70%_45%/0.5)] hover:shadow-[0_10px_40px_hsl(142_70%_45%/0.6)] hover:-translate-y-0.5 transition-all duration-300"
                >
                  <Zap size={18} className="mr-2" />
                  {isFree ? "Get Free Website!" : "Order Now - 60% OFF!"}
                </Button>
              </div>

              {/* Payment Methods */}
              {!isFree && (
                <div className="rounded-2xl border border-border bg-card p-5">
                  <h3 className="text-sm font-bold text-foreground mb-3">Payment Methods</h3>
                  <div className="flex flex-wrap gap-2">
                    {["JazzCash", "Easypaisa", "Bank Transfer", "Binance", "PayPal"].map(method => (
                      <span key={method} className="px-3 py-1.5 rounded-lg bg-muted/50 border border-border/50 text-xs font-medium text-muted-foreground">{method}</span>
                    ))}
                  </div>
                  <a href="https://wa.me/923124027080" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-xs font-medium text-primary hover:underline mt-3">
                    Get Payment Details on WhatsApp
                  </a>
                </div>
              )}

              {/* Custom Order */}
              <div className="rounded-2xl border border-border bg-card p-5">
                <h3 className="text-sm font-bold text-foreground mb-1">Custom Order</h3>
                <p className="text-xs text-muted-foreground mb-3">Want something unique? Get a completely customized website tailored to your specific needs.</p>
                <a
                  href="https://wa.me/923124027080?text=Hi!%20I%20want%20a%20custom%20website%20template"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary/10 text-primary text-xs font-bold hover:bg-primary/20 transition-colors"
                >
                  Customize & Order
                </a>
              </div>

              {/* Need Help */}
              <div className="text-center p-4 rounded-xl bg-muted/30 border border-border/40">
                <p className="text-xs font-semibold text-foreground">Need Help?</p>
                <p className="text-xs text-muted-foreground mt-0.5">Chat with us anytime for customization requests or questions.</p>
                <a href="https://wa.me/923124027080" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs font-bold text-primary mt-2 hover:underline">
                  💬 Chat on WhatsApp
                </a>
              </div>
            </div>
          </div>

          {/* Reviews */}
          {productId && (
            <section className="mt-12 lg:mt-20">
              <ProductReviews productId={productId} />
            </section>
          )}

          {/* You Might Also Love */}
          {relatedProducts.length > 0 && (
            <section className="mt-12 lg:mt-20">
              <h2 className="text-lg font-bold text-foreground mb-1">You Might Also Love 💕</h2>
              <p className="text-sm text-muted-foreground mb-6">Don't miss out on these beautiful templates</p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
                {relatedProducts.map(p => {
                  const pIsFree = Number(p.price.replace(/[^0-9.]/g, "")) === 0;
                  return (
                    <Link key={p.id} to={`/product/${p.id}`} className="group block">
                      <div className="bg-card rounded-xl border border-border/50 overflow-hidden hover:shadow-lg hover:border-primary/20 transition-all duration-300">
                        <div className="aspect-square overflow-hidden relative">
                          <img src={p.image} alt={p.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                          {p.discount_percent && !pIsFree && (
                            <div className="absolute top-2 left-2 px-2 py-0.5 text-[11px] font-bold bg-destructive text-destructive-foreground rounded-md">
                              {p.discount_percent}% OFF
                            </div>
                          )}
                          {pIsFree && (
                            <div className="absolute top-2 left-2 px-2 py-0.5 text-[11px] font-bold bg-green-500 text-white rounded-md">
                              🎉 FREE
                            </div>
                          )}
                        </div>
                        <div className="p-3 space-y-1">
                          <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{p.category}</p>
                          <h3 className="text-xs font-bold text-foreground truncate">{p.name}</h3>
                          <p className="text-[10px] text-muted-foreground line-clamp-2">{p.description?.slice(0, 80)}</p>
                          <div className="flex items-baseline gap-2 pt-1">
                            {pIsFree ? (
                              <span className="text-sm font-bold text-green-500">🎉 FREE</span>
                            ) : (
                              <>
                                {p.original_price && <span className="text-xs text-muted-foreground line-through">{formatUSD(p.original_price)}</span>}
                                <span className="text-sm font-bold text-primary">{formatUSD(p.price)}</span>
                              </>
                            )}
                          </div>
                          {p.discount_percent && !pIsFree && (
                            <span className="inline-block text-[9px] font-bold text-destructive bg-destructive/10 px-1.5 py-0.5 rounded">
                              SAVE {p.discount_percent}%
                            </span>
                          )}
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      </main>

      <Footer />
      <WhatsAppButton />
    </div>
  );
};

export default DigitalGiftDetail;
