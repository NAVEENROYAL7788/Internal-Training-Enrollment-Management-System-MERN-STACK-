import React from 'react';

const ELEVATIONS = {
  panel: 'glass-panel',
  card: 'glass-card',
  subtle:
    'bg-white/[0.03] backdrop-blur-md border border-white/[0.08] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)]',
};

/**
 * Polymorphic GlassSurface container (`div`, `section`, `article`, `form`, etc.)
 * that applies consistent frosted glassmorphism tokens across the app.
 */
export function GlassSurface({
  as: Component = 'div',
  elevation = 'panel',
  className = '',
  children,
  ...rest
}) {
  const elevationClass = ELEVATIONS[elevation] || ELEVATIONS.panel;
  return (
    <Component className={`${elevationClass} ${className}`} {...rest}>
      {children}
    </Component>
  );
}
