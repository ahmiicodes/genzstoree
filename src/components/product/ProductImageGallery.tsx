import { useState, useRef, useEffect } from "react";
import { useParams } from "react-router-dom";
import ImageZoom from "./ImageZoom";
import { getProductById, type Product } from "@/lib/productStore";
import { Play } from "lucide-react";

const getYouTubeId = (url: string): string | null => {
  const match = url.match(/(?:youtu\.be\/|youtube\.com\/watch\?v=|youtube\.com\/embed\/)([^&?#]+)/);
  return match ? match[1] : null;
};

const isYouTubeUrl = (url: string) => /youtu\.?be/.test(url);

const ProductImageGallery = () => {
  const { productId } = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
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
  const youtubeVideos = videos.filter(isYouTubeUrl);
  const rawVideos = videos.filter(v => !isYouTubeUrl(v));

  // Combined media: YouTube videos first, then images
  const hasYouTube = youtubeVideos.length > 0;

  const nextImage = () => {
    if (images.length > 0) setCurrentIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = () => {
    if (images.length > 0) setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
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

  const YouTubeEmbed = ({ url }: { url: string }) => {
    const ytId = getYouTubeId(url);
    if (!ytId) return null;
    return (
      <div className="w-full aspect-video rounded-xl overflow-hidden bg-black">
        <iframe
          src={`https://www.youtube.com/embed/${ytId}?rel=0`}
          title="Product Video"
          className="w-full h-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    );
  };

  const YouTubeLink = ({ url }: { url: string }) => (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-2 text-xs font-medium text-primary hover:underline mt-2"
    >
      <Play size={12} />
      Watch on YouTube
    </a>
  );

  return (
    <div className="w-full">
      {/* Desktop: Vertical scrolling gallery */}
      <div className="hidden lg:block">
        <div className="space-y-4">
          {/* YouTube embeds first */}
          {youtubeVideos.map((url, index) => (
            <div key={`yt-${index}`}>
              <YouTubeEmbed url={url} />
              <YouTubeLink url={url} />
            </div>
          ))}
          {/* Product images */}
          {images.map((image, index) => (
            <div key={index} className="w-full aspect-square overflow-hidden cursor-pointer group" onClick={() => handleImageClick(index)}>
              <img src={image} alt={`Product view ${index + 1}`} className="w-full h-full object-cover transition-transform duration-700 ease-luxury group-hover:scale-105" />
            </div>
          ))}
          {/* Raw videos */}
          {rawVideos.map((video, index) => (
            <div key={`vid-${index}`} className="w-full aspect-video overflow-hidden relative">
              <video src={video} controls className="w-full h-full object-cover" preload="metadata" />
            </div>
          ))}
        </div>
      </div>

      {/* Mobile: YouTube first, then image slider */}
      <div className="lg:hidden">
        {/* YouTube embeds on mobile */}
        {youtubeVideos.map((url, index) => (
          <div key={`yt-m-${index}`} className="mb-4">
            <YouTubeEmbed url={url} />
            <YouTubeLink url={url} />
          </div>
        ))}

        {/* Image slider */}
        {images.length > 0 && (
          <div className="relative">
            <div className="w-full aspect-square overflow-hidden cursor-pointer group touch-pan-y" onClick={() => handleImageClick(currentIndex)} onTouchStart={handleTouchStart} onTouchMove={handleTouchMove} onTouchEnd={handleTouchEnd}>
              <img src={images[currentIndex]} alt={`Product view ${currentIndex + 1}`} className="w-full h-full object-cover select-none" />
            </div>
            {images.length > 1 && (
              <div className="flex gap-2 mt-3 overflow-x-auto pb-2 px-1 scrollbar-hide">
                {images.map((img, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentIndex(index)}
                    className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all duration-200 ${
                      index === currentIndex
                        ? 'border-primary ring-1 ring-primary/30'
                        : 'border-border/50 opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt={`Thumb ${index + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Raw videos on mobile */}
        {rawVideos.length > 0 && (
          <div className="mt-4 space-y-3">
            {rawVideos.map((video, index) => (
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
