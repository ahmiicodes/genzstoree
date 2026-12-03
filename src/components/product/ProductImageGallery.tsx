import { useState, useRef, useEffect } from "react";
import { useParams } from "react-router-dom";
import ImageZoom from "./ImageZoom";
import { getProductBySlugOrId, type Product } from "@/lib/productStore";
import { Play, ChevronLeft, ChevronRight } from "lucide-react";

const getYouTubeId = (url: string): string | null => {
  const match = url.match(/(?:youtu\.be\/|youtube\.com\/watch\?v=|youtube\.com\/embed\/)([^&?#]+)/);
  return match ? match[1] : null;
};

const isYouTubeUrl = (url: string) => /youtu\.?be/.test(url);

type MediaItem = { type: "image"; src: string } | { type: "youtube"; src: string; ytId: string } | { type: "video"; src: string };

const ProductImageGallery = () => {
  const { productId } = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isZoomOpen, setIsZoomOpen] = useState(false);
  const [zoomInitialIndex, setZoomInitialIndex] = useState(0);
  const thumbContainerRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);

  useEffect(() => {
    if (productId) {
      getProductBySlugOrId(productId).then(setProduct);
    }
  }, [productId]);

  const images = product?.images?.length ? product.images : product?.image ? [product.image] : [];
  const videos = product?.videos?.filter(v => v) || [];
  const youtubeVideos = videos.filter(isYouTubeUrl);
  const rawVideos = videos.filter(v => !isYouTubeUrl(v));

  // Build unified media list
  const mediaItems: MediaItem[] = [
    ...images.map((src): MediaItem => ({ type: "image", src })),
    ...youtubeVideos.map((src): MediaItem => ({ type: "youtube", src, ytId: getYouTubeId(src) || "" })),
    ...rawVideos.map((src): MediaItem => ({ type: "video", src })),
  ];

  const imageOnlyIndices = mediaItems.reduce<number[]>((acc, item, i) => {
    if (item.type === "image") acc.push(i);
    return acc;
  }, []);

  const goTo = (index: number) => setCurrentIndex(index);
  const next = () => setCurrentIndex(prev => (prev + 1) % mediaItems.length);
  const prev = () => setCurrentIndex(prev => (prev - 1 + mediaItems.length) % mediaItems.length);

  const handleMainClick = () => {
    const item = mediaItems[currentIndex];
    if (item?.type === "image") {
      const imgIdx = imageOnlyIndices.indexOf(currentIndex);
      setZoomInitialIndex(imgIdx >= 0 ? imgIdx : 0);
      setIsZoomOpen(true);
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => { touchStartX.current = e.touches[0].clientX; };
  const handleTouchMove = (e: React.TouchEvent) => { touchEndX.current = e.touches[0].clientX; };
  const handleTouchEnd = () => {
    if (!touchStartX.current || !touchEndX.current) return;
    const diff = touchStartX.current - touchEndX.current;
    if (Math.abs(diff) > 50) { diff > 0 ? next() : prev(); }
    touchStartX.current = null;
    touchEndX.current = null;
  };

  // Scroll active thumbnail into view
  useEffect(() => {
    if (thumbContainerRef.current) {
      const activeThumb = thumbContainerRef.current.children[currentIndex] as HTMLElement;
      if (activeThumb) {
        activeThumb.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
      }
    }
  }, [currentIndex]);

  if (mediaItems.length === 0) {
    return (
      <div className="w-full aspect-square bg-muted flex items-center justify-center text-muted-foreground">
        No media available
      </div>
    );
  }

  const currentItem = mediaItems[currentIndex];

  const renderMain = () => {
    if (currentItem.type === "image") {
      return (
        <img
          src={currentItem.src}
          alt={`Product view ${currentIndex + 1}`}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover cursor-pointer"
          onClick={handleMainClick}
        />
      );
    }
    if (currentItem.type === "youtube") {
      const ytId = (currentItem as any).ytId;
      return (
        <iframe
          src={`https://www.youtube.com/embed/${ytId}?rel=0&modestbranding=1`}
          title="Product Video"
          className="w-full h-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      );
    }
    return (
      <video src={currentItem.src} controls className="w-full h-full object-cover" preload="metadata" />
    );
  };

  const renderThumbnail = (item: MediaItem, index: number) => {
    const isActive = index === currentIndex;
    const baseClass = `flex-shrink-0 w-16 h-16 lg:w-20 lg:h-20 rounded-lg overflow-hidden border-2 transition-all duration-200 cursor-pointer relative ${
      isActive ? "border-primary ring-1 ring-primary/30" : "border-border/50 opacity-60 hover:opacity-100"
    }`;

    if (item.type === "image") {
      return (
        <button key={index} onClick={() => goTo(index)} className={baseClass}>
          <img src={item.src} alt={`Thumb ${index + 1}`} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
        </button>
      );
    }
    if (item.type === "youtube") {
      const ytId = (item as any).ytId;
      return (
        <button key={index} onClick={() => goTo(index)} className={baseClass}>
          <img
            src={`https://img.youtube.com/vi/${ytId}/mqdefault.jpg`}
            alt="Video thumbnail"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 flex items-center justify-center bg-black/30">
            <Play size={16} className="text-white fill-white" />
          </div>
        </button>
      );
    }
    return (
      <button key={index} onClick={() => goTo(index)} className={baseClass}>
        <div className="w-full h-full bg-muted flex items-center justify-center">
          <Play size={16} className="text-muted-foreground" />
        </div>
      </button>
    );
  };

  return (
    <div className="w-full">
      {/* Desktop layout */}
      <div className="hidden lg:flex gap-4">
        {/* Vertical thumbnail strip */}
        {mediaItems.length > 1 && (
          <div className="flex flex-col gap-2 max-h-[600px] overflow-y-auto scrollbar-hide" ref={thumbContainerRef}>
            {mediaItems.map((item, i) => renderThumbnail(item, i))}
          </div>
        )}

        {/* Main media */}
        <div className="flex-1 relative">
          <div className="aspect-square overflow-hidden bg-black rounded-lg">
            {renderMain()}
          </div>
          {mediaItems.length > 1 && (
            <>
              <button onClick={prev} className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-background/80 backdrop-blur-sm flex items-center justify-center text-foreground hover:bg-background transition-colors">
                <ChevronLeft size={18} />
              </button>
              <button onClick={next} className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-background/80 backdrop-blur-sm flex items-center justify-center text-foreground hover:bg-background transition-colors">
                <ChevronRight size={18} />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Mobile layout */}
      <div className="lg:hidden">
        <div className="relative">
          <div
            className="w-full aspect-square overflow-hidden bg-black rounded-lg touch-pan-y"
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            {renderMain()}
          </div>
          {mediaItems.length > 1 && (
            <>
              <button onClick={prev} className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-background/80 backdrop-blur-sm flex items-center justify-center text-foreground">
                <ChevronLeft size={16} />
              </button>
              <button onClick={next} className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-background/80 backdrop-blur-sm flex items-center justify-center text-foreground">
                <ChevronRight size={16} />
              </button>
            </>
          )}
        </div>

        {/* Horizontal thumbnail strip */}
        {mediaItems.length > 1 && (
          <div className="flex gap-2 mt-3 overflow-x-auto pb-2 px-1 scrollbar-hide" ref={thumbContainerRef}>
            {mediaItems.map((item, i) => renderThumbnail(item, i))}
          </div>
        )}
      </div>

      <ImageZoom images={images} initialIndex={zoomInitialIndex} isOpen={isZoomOpen} onClose={() => setIsZoomOpen(false)} />
    </div>
  );
};

export default ProductImageGallery;
