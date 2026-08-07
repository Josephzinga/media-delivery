"use client"

import { useState, useEffect } from "react";
import { Image } from "@unpic/react";
import { SplitText } from "./ui/split-text";

interface SlideData {
  src: string;
  title: string;
  description: string;
  alt: string
}

interface AuthImageSliderProps {
  slides: SlideData[];
  interval?: number;
}

export function AuthImageSlider({ slides, interval = 6000 }: AuthImageSliderProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % slides.length);
    }, interval);
    return () => clearInterval(timer);
  }, [slides.length, interval]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-black">
      {/* Conteneur des images */}
      {slides.map((slide, index) => (
        <div
          key={index}
          className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
            index === currentIndex ? "opacity-100" : "opacity-0"
          }`}
        >
          <Image
            src={slide.src}
            layout="constrained"
            width={1200}
            height={1600}
            priority={index === 0}
            className="h-full w-full object-cover"
            alt={slide.alt}
          />
          {/* Overlay pour assombrir l'image et mettre le texte en valeur */}
          <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/30 to-transparent" />
        </div>
      ))}

      {/* Conteneur du texte animé */}
      <div className="absolute bottom-0 left-0 right-0 p-8 md:p-12 z-10">
        {/* La clé (key) change à chaque slide, forçant SplitText à se remonter et rejouer l'animation GSAP */}
        <SplitText
          key={`title-${currentIndex}`}
          text={slides[currentIndex].title}
          className="text-3xl md:text-5xl font-bold text-white mb-3 block"
        />
        
        {/* Animation simple pour la description (un fade up classique) */}
        <div
          key={`desc-${currentIndex}`}
          className="overflow-hidden"
        >
          <p className="text-base md:text-lg text-white/80 max-w-md animate-fade-up">
            {slides[currentIndex].description}
          </p>
        </div>
      </div>
    </div>
  );
}