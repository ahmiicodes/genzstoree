import { useState, useEffect } from "react";
import {
  Carousel, CarouselContent, CarouselItem,
} from "@/components/ui/carousel";
import { Link } from "react-router-dom";
import { getProducts, type Product } from "@/lib/productStore";

const ProductCarousel = () => {
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    getProducts().then((data) => setProducts(data.slice(0, 8)));
  }, []);

  if (products.length === 0) return null;

  return (
    <section className="w-full mb-20 px-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="text-gold text-xs tracking-[0.3em] uppercase font-light mb-2">Curated For You</p>
          <h2 className="font-display text-xl md:text-2xl font-semibold text-foreground">Trending Products</h2>
        </div>
        <Link to="/category/shop" className="luxury-link text-foreground/60 hover:text-gold text-xs tracking-wider uppercase transition-colors duration-300">
          View All
        </Link>
      </div>
      <Carousel opts={{ align: "start", loop: false }} className="w-full">
        <CarouselContent>
          {products.map((product) => (
            <CarouselItem key={product.id} className="basis-1/2 md:basis-1/3 lg:basis-1/4 pr-2 md:pr-4">
              <Link to={`/product/${product.id}`} className="group block">
                <div className="glass-card">
                  <div className="aspect-[3/4] overflow-hidden relative rounded-t-2xl">
                    {product.image ? (
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-full h-full object-cover transition-transform duration-700 ease-luxury group-hover:scale-110"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-muted text-muted-foreground text-sm">No Image</div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-background/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    {product.is_new && (
                      <div className="absolute top-3 left-3 px-2.5 py-1 text-[10px] font-medium tracking-widest uppercase bg-gold text-primary-foreground rounded-lg">
                        New
                      </div>
                    )}
                  </div>
                  <div className="p-4 space-y-1.5">
                    <p className="text-[10px] text-gold tracking-[0.2em] uppercase font-light">{product.category}</p>
                    <h3 className="text-sm font-medium text-foreground truncate">{product.name}</h3>
                    <p className="text-sm text-foreground/70 font-light">{product.price}</p>
                  </div>
                </div>
              </Link>
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
    </section>
  );
};

export default ProductCarousel;
