/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

interface ZenvaiyaLogoProps {
  /**
   * Style variation of the logo:
   * - 'full': Monogram icon on top, 'ZENVAIYA' brand text, separator line with dot, and 'SMART LIVING' tagline. (Best for Footer / Brand blocks / Landing)
   * - 'navbar': Compact layout with the Monogram icon on the left and 'ZENVAIYA' + 'SMART LIVING' on the right. (Best for header)
   * - 'monogram': Just the beautiful stylized 'Z' monogram icon with leaves.
   */
  variant?: 'full' | 'navbar' | 'monogram';
  /**
   * Sizing parameter for the icon part
   */
  size?: number;
  /**
   * Force light color palette (white/gold) for dark backgrounds.
   * If false/undefined, colors will dynamically adjust using CSS text-brand-green-dark and brand-gold.
   */
  lightColor?: boolean;
  /**
   * Optional custom classes
   */
  className?: string;
}

export default function ZenvaiyaLogo({
  variant = 'navbar',
  size = 40,
  lightColor = false,
  className = '',
}: ZenvaiyaLogoProps) {
  // Theme coloring variables
  const goldColor = '#c5a059';
  const whiteColor = '#ffffff';
  const darkGreenColor = '#1a3a32';
  
  const textColor = lightColor ? whiteColor : darkGreenColor;
  const secondaryTextColor = lightColor ? 'text-stone-300' : 'text-stone-500';

  // SVG Stylized Monogram "Z" with leaves
  const renderMonogramIcon = (iconSize: number) => {
    return (
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 transition-all duration-300 group-hover:scale-105"
      >
        {/* Stylized background circle (subtle luxury halo) */}
        <circle cx="60" cy="60" r="54" stroke={goldColor} strokeWidth="1" strokeDasharray="3 3" className="opacity-40" />
        
        {/* Monogram stylized 'Z' letter */}
        
        {/* Top bar of Z - Calligraphic curve in Gold */}
        <path
          d="M 32 36 C 32 36, 48 24, 76 24 C 84 24, 90 28, 86 34 C 82 40, 72 44, 52 48"
          stroke={goldColor}
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Diagonal central stroke of Z - In White or Dark Green depending on lightColor theme */}
        <path
          d="M 40 82 L 80 38"
          stroke={lightColor ? whiteColor : darkGreenColor}
          strokeWidth="7"
          strokeLinecap="round"
        />

        {/* Bottom swooping loop of Z - Elegant brush flourish wrapping around the bottom in Gold */}
        <path
          d="M 34 82 C 34 82, 54 84, 72 82 C 84 80, 92 74, 88 64 C 84 54, 70 54, 56 60 C 42 66, 30 76, 38 88 C 44 96, 62 98, 76 92"
          stroke={goldColor}
          strokeWidth="5.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* The 3 Golden Leaves sprouting from the right side of the curve */}
        {/* Leaf 1 (Pointing Top-Right) */}
        <path
          d="M 76 92 C 82 86, 94 82, 98 76 C 94 72, 86 78, 76 92 Z"
          fill={goldColor}
        />
        {/* Leaf 2 (Pointing Middle-Right) */}
        <path
          d="M 76 92 C 86 94, 98 94, 104 88 C 98 82, 86 86, 76 92 Z"
          fill={goldColor}
        />
        {/* Leaf 3 (Pointing Bottom-Right) */}
        <path
          d="M 76 92 C 82 98, 92 104, 98 102 C 94 96, 86 94, 76 92 Z"
          fill={goldColor}
        />

        {/* Tiny decorative gold dots */}
        <circle cx="60" cy="12" r="2" fill={goldColor} />
        <circle cx="60" cy="108" r="2" fill={goldColor} />
      </svg>
    );
  };

  if (variant === 'monogram') {
    return (
      <div className={`flex items-center justify-center ${className}`}>
        {renderMonogramIcon(size)}
      </div>
    );
  }

  if (variant === 'navbar') {
    return (
      <div className={`flex items-center gap-3.5 select-none ${className}`}>
        {renderMonogramIcon(size)}
        <div className="flex flex-col text-left">
          <h1 
            style={{ color: textColor }}
            className="font-serif text-xl sm:text-2xl tracking-[0.25em] font-medium leading-none mb-1 transition-colors duration-300"
          >
            ZENVAIYA
          </h1>
          <span 
            className="text-[7px] tracking-[0.45em] uppercase font-bold leading-none"
            style={{ color: goldColor }}
          >
            SMART LIVING
          </span>
        </div>
      </div>
    );
  }

  // Full Stacked Luxury Logo block
  return (
    <div className={`flex flex-col items-center text-center select-none py-4 ${className}`}>
      {/* Centered Large Monogram */}
      {renderMonogramIcon(size * 1.5)}
      
      {/* Brand Name */}
      <h1 
        style={{ color: textColor }}
        className="font-serif text-3xl sm:text-4xl tracking-[0.28em] font-medium mt-4 mb-2 transition-colors duration-300"
      >
        ZENVAIYA
      </h1>

      {/* Decorative Divider Line with Centered Dot */}
      <div className="flex items-center gap-4 w-full max-w-[280px] my-1 opacity-80">
        <div className="h-[1px] flex-grow" style={{ backgroundColor: goldColor }} />
        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: goldColor }} />
        <div className="h-[1px] flex-grow" style={{ backgroundColor: goldColor }} />
      </div>

      {/* Tagline */}
      <span 
        className="text-[8px] sm:text-[9px] tracking-[0.55em] uppercase font-bold mt-2"
        style={{ color: goldColor }}
      >
        SMART LIVING
      </span>
    </div>
  );
}
