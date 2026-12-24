"use client";

import { useState } from "react";
import { IGalleryImage } from "@/types";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { X, ZoomIn, MoveRight } from "lucide-react";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { DragScroll } from "@/components/ui/DragScroll";

interface GalleryGridProps {
  images: IGalleryImage[];
}

export function GalleryGrid({ images }: GalleryGridProps) {
  const [selectedImage, setSelectedImage] = useState<IGalleryImage | null>(null);

  if (!images || images.length === 0) return null;

  return (
    <section id="gallery" className="scroll-mt-20 bg-white py-24 dark:bg-[#0d1815]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          <div>
            <div className="text-center flex flex-col items-center">
              <SectionHeading
                title="Galeri Dakwah"
                subtitle="Potret harmoni kebersamaan dalam kegiatan ibadah dan sosial di lingkungan Masjid Darul Iqomah."
                alignment="center"
              />
            </div>
            <div className="flex items-center justify-center gap-2 text-primary-600 mb-6 md:mb-8 mt-4 lg:hidden animate-pulse cursor-default">
              <MoveRight size={20} className="w-5 h-5" />
              <span className="text-sm font-medium">Geser untuk melihat foto lainnya</span>
            </div>
          </div>
        </ScrollReveal>

        {/* Wrapper for horizontal scroll (swipe right) */}
        <div className="relative -mx-4 px-4 sm:mx-0 sm:px-0 mt-12">
          <DragScroll className="gap-4 md:gap-6 pb-8 h-full">
            {images.map((image, i) => (
              <div
                key={image.id}
                className="w-[75vw] sm:w-70 lg:w-[calc(25%-1.125rem)] shrink-0 snap-start h-full"
              >
                <ScrollReveal
                  delay={i * 0.1}
                  className="relative group rounded-xl overflow-hidden cursor-pointer bg-gray-100 aspect-square h-full"
                >
                  <div
                    className="w-full h-full"
                    onClick={() => setSelectedImage(image)}
                  >
                     {/* Mockup image placeholder */}
                     <div
                       className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-110 opacity-80"
                       style={{ backgroundImage: `url(${image.url})` }}
                     />
                     <div className="absolute inset-0 bg-primary-900/10 group-hover:bg-primary-900/40 transition-colors duration-300" />

                     <div className="absolute inset-x-0 bottom-0 p-4 translate-y-[120%] group-hover:translate-y-0 transition-transform duration-300 bg-linear-to-t from-black/80 via-black/40 to-transparent">
                       <p className="text-white font-medium text-sm line-clamp-2">{image.caption}</p>
                     </div>

                     <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300 scale-50 group-hover:scale-100">
                        <ZoomIn size={32} />
                     </div>
                   </div>
                </ScrollReveal>
              </div>
            ))}
          </DragScroll>
        </div>
      </div>

      {/* Lightbox Modal */}
      {selectedImage && (
        <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/90 p-4 md:p-12 animate-in fade-in duration-200">
           <button
             className="absolute top-6 right-6 text-white/70 hover:text-white bg-black/50 p-2 rounded-full transition-colors"
             onClick={() => setSelectedImage(null)}
           >
             <X size={24} />
           </button>

           <div className="relative w-full max-w-5xl aspect-video bg-gray-900 rounded-lg overflow-hidden flex flex-col">
              <div className="flex-1 bg-gray-800 flex items-center justify-center relative">
                 {/* Real image tag would be used here */}
                 <span className="text-gray-500">Preview: {selectedImage.alt}</span>
              </div>
              {selectedImage.caption && (
                <div className="bg-black/80 p-6">
                  <p className="text-white text-lg">{selectedImage.caption}</p>
                </div>
              )}
           </div>
        </div>
      )}
    </section>
  );
}
