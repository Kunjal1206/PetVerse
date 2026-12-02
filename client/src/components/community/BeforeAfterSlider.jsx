import React, { useState } from 'react';
import { MoveHorizontal } from 'lucide-react';

const BeforeAfterSlider = ({ beforeImage, afterImage, petName = 'Rescue Pet' }) => {
  const [sliderPos, setSliderPos] = useState(50);

  if (!beforeImage) {
    return (
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-cream-200">
        <img
          src={afterImage}
          alt={petName}
          className="w-full h-full object-cover"
          loading="lazy"
        />
      </div>
    );
  }

  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden bg-cream-200 select-none group">
      {/* After Image (Full Background) */}
      <img
        src={afterImage}
        alt={`${petName} today`}
        className="absolute inset-0 w-full h-full object-cover"
        loading="lazy"
      />

      {/* Before Image (Clipped by Slider Percentage) */}
      <div
        className="absolute inset-0 overflow-hidden"
        style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
      >
        <img
          src={beforeImage}
          alt={`${petName} on rescue day`}
          className="w-full h-full object-cover filter grayscale-[25%] contrast-95"
          loading="lazy"
        />
      </div>

      {/* Divider Line & Handle */}
      <div
        className="absolute top-0 bottom-0 w-0.5 bg-white shadow-lg pointer-events-none z-10"
        style={{ left: `${sliderPos}%` }}
      >
        <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white text-charcoal-900 shadow-xl flex items-center justify-center border border-cream-300">
          <MoveHorizontal className="w-4 h-4 text-brand-accent" />
        </div>
      </div>

      {/* Interactive Range Overlay */}
      <input
        type="range"
        min="5"
        max="95"
        value={sliderPos}
        onChange={(e) => setSliderPos(Number(e.target.value))}
        aria-label={`Before and after photo slider for ${petName}`}
        className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-20"
      />

      {/* Labels */}
      <span className="absolute top-3 left-3 z-10 px-2.5 py-0.5 rounded-full bg-charcoal-950/75 backdrop-blur-xs text-white text-[10px] font-extrabold uppercase tracking-wider pointer-events-none">
        Before • Rescue Day
      </span>
      <span className="absolute top-3 right-3 z-10 px-2.5 py-0.5 rounded-full bg-emerald-600/90 backdrop-blur-xs text-white text-[10px] font-extrabold uppercase tracking-wider pointer-events-none">
        After • Forever Home
      </span>
    </div>
  );
};

export default BeforeAfterSlider;
