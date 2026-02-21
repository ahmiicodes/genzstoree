import { useState, useRef, useEffect } from "react";
import { useParams } from "react-router-dom";
import ImageZoom from "./ImageZoom";
import { getProductById, type Product } from "@/lib/productStore";
import { Play } from "lucide-react";

const ProductImageGallery = () => {
  const { productId } = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isZoomOpen, setIsZoomOpen] = useState(false);
  const [zoomInitialIndex, setZoomInitialIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);

  useEffect(() => {
    if (productId) {
      getProductById(productId).then(setProduct);
    }
  }, [productId]);

  const images = product?.images?.length ? product.images : product?.image ? [product.image] : [];
  const videos = product?.videos?.filter(v => v) || [];

  const nextImage = () => {
    if (images.length > 0) setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = () => {
    if (images.length > 0) setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleImageClick = (index: number) => {
    setZoomInitialIndex(index);
    setIsZoomOpen(true);
  };

  const handleTouchStart = (e: React.TouchEvent) => { touchStartX.current = e.touches[0].clientX; };
  const handleTouchMove = (e: React.TouchEvent) => { touchEndX.current = e.touches[0].clientX; };
  const handleTouchEnd = () => {
    if (!touchStartX.current || !touchEndX.current) return;
    const diff = touchStartX.current - touchEndX.current;
    if (Math.abs(diff) > 50) { diff > 0 ? nextImage() : prevImage(); }
    touchStartX.current = null;
    touchEndX.current = null;
  };

  if (images.length === 0 && videos.length === 0) {
    return (
      <div className="w-full aspect-square bg-muted flex items-center justify-center text-muted-foreground">
        No media available
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Desktop: Vertical scrolling gallery */}
      <div className="hidden lg:block">
        <div className="space-y-4">
          {images.map((image, index) => (
            <div key={index} className="w-full aspect-square overflow-hidden cursor-pointer group" onClick={() => handleImageClick(index)}>
              <img src={image} alt={`Product view ${index + 1}`} className="w-full h-full object-cover transition-transform duration-700 ease-luxury group-hover:scale-105" />
            </div>
          ))}
          {videos.map((video, index) => (
            <div key={`vid-${index}`} className="w-full aspect-video overflow-hidden relative">
              <video src={video} controls className="w-full h-full object-cover" preload="metadata" />
            </div>
          ))}
        </div>
      </div>

      {/* Mobile: Image slider */}
      <div className="lg:hidden">
        <div className="relative">
          <div className="w-full aspect-square overflow-hidden cursor-pointer group touch-pan-y" onClick={() => handleImageClick(currentImageIndex)} onTouchStart={handleTouchStart} onTouchMove={handleTouchMove} onTouchEnd={handleTouchEnd}>
            <img src={images[currentImageIndex]} alt={`Product view ${currentImageIndex + 1}`} className="w-full h-full object-cover select-none" />
          </div>
          {images.length > 1 && (
            <div className="flex justify-center mt-4 gap-2">
              {images.map((_, index) => (
                <button key={index} onClick={() => setCurrentImageIndex(index)} className={`w-2 h-2 rounded-full transition-colors ${index === currentImageIndex ? 'bg-gold' : 'bg-muted'}`} />
              ))}
            </div>
          )}
        </div>
        {/* Mobile videos */}
        {videos.length > 0 && (
          <div className="mt-4 space-y-3">
            {videos.map((video, index) => (
              <div key={`vid-m-${index}`} className="w-full aspect-video overflow-hidden">
                <video src={video} controls className="w-full h-full object-cover" preload="metadata" />
              </div>
            ))}
          </div>
        )}
      </div>

      <ImageZoom images={images} initialIndex={zoomInitialIndex} isOpen={isZoomOpen} onClose={() => setIsZoomOpen(false)} />
    </div>
  );
};

export default ProductImageGallery;
