import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Header from "../components/header/Header";
import Footer from "../components/footer/Footer";
import SEOHead from "../components/SEOHead";
import { supabase } from "@/integrations/supabase/client";
import { Calendar, ArrowRight, Tag } from "lucide-react";

interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  cover_image: string | null;
  category: string;
  tags: string[];
  created_at: string;
}

const Blog = () => {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPosts = async () => {
      const { data } = await supabase
        .from("blog_posts")
        .select("id, slug, title, excerpt, cover_image, category, tags, created_at")
        .eq("published", true)
        .order("created_at", { ascending: false });
      setPosts((data as BlogPost[]) || []);
      setLoading(false);
    };
    fetchPosts();
  }, []);

  const blogJsonLd = {
    "@context": "https://schema.org",
    "@type": "Blog",
    "name": "Gen Z Store Blog",
    "description": "Fashion trends, shopping guides, and product reviews for online shopping in Pakistan.",
    "url": "https://www.genzstoree.site/blog",
    "publisher": {
      "@type": "Organization",
      "name": "Gen Z Store",
      "url": "https://www.genzstoree.site"
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title="Blog — Fashion Trends, Shopping Guides & Tips | Gen Z Store Pakistan"
        description="Read the latest fashion trends, trending collection guides, perfume reviews, and online shopping tips in Pakistan. Expert advice from Gen Z Store blog."
        keywords="Gen Z Store blog, fashion trends Pakistan, trending collection guide, online shopping tips Pakistan, perfume reviews Pakistan, shopping guide Pakistan"
        canonical="/blog"
        jsonLd={blogJsonLd}
      />
      <Header />

      <main className="pt-8 pb-16">
        <div className="container mx-auto px-6">
          {/* Hero */}
          <div className="text-center mb-12">
            <h1 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">
              Gen Z Store Blog
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Fashion trends, shopping guides, and expert tips for online shopping in Pakistan
            </p>
          </div>

          {/* Posts Grid */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3].map(i => (
                <div key={i} className="rounded-2xl border border-border/50 overflow-hidden animate-pulse">
                  <div className="h-48 bg-muted" />
                  <div className="p-6 space-y-3">
                    <div className="h-4 bg-muted rounded w-1/4" />
                    <div className="h-6 bg-muted rounded w-3/4" />
                    <div className="h-4 bg-muted rounded w-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : posts.length === 0 ? (
            <p className="text-center text-muted-foreground py-16">No blog posts yet. Check back soon!</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {posts.map((post) => (
                <Link
                  key={post.id}
                  to={`/blog/${post.slug}`}
                  className="group rounded-2xl border border-border/50 overflow-hidden bg-card hover:shadow-xl hover:border-primary/30 transition-all duration-500"
                >
                  {post.cover_image ? (
                    <div className="h-48 overflow-hidden">
                      <img
                        src={post.cover_image}
                        alt={post.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                        loading="lazy"
                      />
                    </div>
                  ) : (
                    <div className="h-48 bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center">
                      <span className="text-4xl font-display font-bold text-primary/20">GZ</span>
                    </div>
                  )}

                  <div className="p-6">
                    <div className="flex items-center gap-3 mb-3">
                      <span className="text-xs font-semibold text-primary bg-primary/10 px-2.5 py-1 rounded-full">
                        {post.category}
                      </span>
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Calendar size={12} />
                        {new Date(post.created_at).toLocaleDateString("en-PK", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </span>
                    </div>

                    <h2 className="font-display text-lg font-bold text-foreground group-hover:text-primary transition-colors duration-300 mb-2 line-clamp-2">
                      {post.title}
                    </h2>

                    {post.excerpt && (
                      <p className="text-sm text-muted-foreground line-clamp-3 mb-4">
                        {post.excerpt}
                      </p>
                    )}

                    {post.tags && post.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mb-4">
                        {post.tags.slice(0, 3).map((tag, i) => (
                          <span key={i} className="text-[10px] text-muted-foreground border border-border/60 px-2 py-0.5 rounded-full flex items-center gap-1">
                            <Tag size={8} />
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}

                    <span className="text-sm font-semibold text-primary flex items-center gap-1 group-hover:gap-2 transition-all">
                      Read More <ArrowRight size={14} />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Blog;
