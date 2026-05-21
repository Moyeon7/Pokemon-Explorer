---
name: Ethereal Dex
colors:
  surface: '#0f1321'
  surface-dim: '#0f1321'
  surface-bright: '#353849'
  surface-container-lowest: '#0a0d1c'
  surface-container-low: '#171b2a'
  surface-container: '#1b1f2e'
  surface-container-high: '#262939'
  surface-container-highest: '#303444'
  on-surface: '#dfe1f6'
  on-surface-variant: '#bcc8d1'
  inverse-surface: '#dfe1f6'
  inverse-on-surface: '#2c303f'
  outline: '#87929b'
  outline-variant: '#3d4850'
  surface-tint: '#7ad0ff'
  primary: '#8fd6ff'
  on-primary: '#003549'
  primary-container: '#00bfff'
  on-primary-container: '#004a65'
  inverse-primary: '#00668a'
  secondary: '#bdf4ff'
  on-secondary: '#00363d'
  secondary-container: '#00e3fd'
  on-secondary-container: '#00616d'
  tertiary: '#fac700'
  on-tertiary: '#3d2f00'
  tertiary-container: '#d9ac00'
  on-tertiary-container: '#554200'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#c3e8ff'
  primary-fixed-dim: '#7ad0ff'
  on-primary-fixed: '#001e2c'
  on-primary-fixed-variant: '#004c69'
  secondary-fixed: '#9cf0ff'
  secondary-fixed-dim: '#00daf3'
  on-secondary-fixed: '#001f24'
  on-secondary-fixed-variant: '#004f58'
  tertiary-fixed: '#ffe08d'
  tertiary-fixed-dim: '#f2c000'
  on-tertiary-fixed: '#241a00'
  on-tertiary-fixed-variant: '#584400'
  background: '#0f1321'
  on-background: '#dfe1f6'
  surface-variant: '#303444'
typography:
  display-lg:
    fontFamily: Sora
    fontSize: 48px
    fontWeight: '800'
    lineHeight: '1.1'
    letterSpacing: -0.02em
  display-lg-mobile:
    fontFamily: Sora
    fontSize: 32px
    fontWeight: '800'
    lineHeight: '1.2'
  headline-md:
    fontFamily: Sora
    fontSize: 24px
    fontWeight: '700'
    lineHeight: '1.4'
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: '1.6'
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.6'
  label-caps:
    fontFamily: Space Mono
    fontSize: 12px
    fontWeight: '700'
    lineHeight: '1.2'
    letterSpacing: 0.1em
  stats-num:
    fontFamily: Sora
    fontSize: 20px
    fontWeight: '600'
    lineHeight: '1'
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  unit: 8px
  container-padding-desktop: 48px
  container-padding-mobile: 20px
  gutter: 24px
  card-gap: 16px
---

## Brand & Style

This design system targets an audience of core gamers and Pokémon enthusiasts who value high-production editorial content and immersive data visualization. The personality is "Cinematic Technophile"—merging the depth of a premium streaming platform with the high-energy aesthetics of futuristic anime interfaces.

The design style is a sophisticated blend of **Glassmorphism** and **High-Contrast Neon**. It utilizes deep, layered backgrounds to create a sense of infinite space, while interactive elements use "energy-infused" glow states to guide the user's eye. The interface should feel like a high-end Pokedex or a spaceship terminal, evoking feelings of discovery, power, and precision.

Key attributes:
- **Atmospheric:** Heavy use of background blurs and tinted overlays.
- **Luminous:** Light is treated as a functional material (glows, pulses, and tracers).
- **Hyper-Modern:** Precision-engineered layouts that feel both technical and fluid.

## Colors

The palette is anchored in a void-like **Dark Navy (#050816)** to maximize the visual impact of neon accents. 

- **Primary Accent (Electric Blue):** Used for primary actions, active states, and critical data points.
- **Secondary Accent (Neon Cyan):** Used for secondary interactions, subtle highlights, and glass border gradients.
- **Highlight (Pokémon Yellow):** Reserved for "Epic" or "Legendary" status indicators, rare items, and celebratory feedback (e.g., leveling up).
- **Surface Strategy:** Backgrounds are never pure black; they utilize semi-transparent white or blue overlays (5-10% opacity) to create the glass effect.

## Typography

The typography system balances futuristic aggression with data clarity. 

- **Sora** serves as the display face, providing a wide, geometric, and high-tech feel for titles and stats.
- **Inter** provides a neutral, highly legible foundation for long-form descriptions and system messages.
- **Space Mono** is utilized for technical metadata, ID numbers, and "terminal-style" labels, reinforcing the technological theme.

Headlines should utilize aggressive weights (700-800), while body text stays light to medium to ensure the UI feels airy despite the dark color scheme.

## Layout & Spacing

This design system uses a **Fluid-Fixed Hybrid** model. The main dashboard content lives within a 12-column grid, but specific "Overview" panels use fixed-width sidebars (320px) to simulate a cockpit-style HUD.

- **Breakpoints:** Mobile (<768px), Tablet (768px-1200px), Desktop (>1200px).
- **Rhythm:** An 8px base unit drives all padding and margins. 
- **Density:** Elements are spaced generously to allow background blurs to "breathe," preventing the UI from feeling cluttered.
- **Reflow:** On mobile, sidebars collapse into a bottom-anchored navigation bar with haptic-ready icons.

## Elevation & Depth

Depth is achieved through **Luminous Layering** rather than traditional shadows.

1.  **Level 0 (Base):** Dark Navy (#050816) with subtle mesh gradients in the corners.
2.  **Level 1 (Panels):** Glassmorphic surfaces with a 20px-40px Backdrop Blur and a 1px inner border (white at 10% opacity).
3.  **Level 2 (Popovers/Cards):** Increased blur (60px) with a subtle outer glow using the primary accent color at 5% opacity.
4.  **Interaction State:** When hovered, elements increase in "brightness" (opacity of the glass surface increases) and the border-gradient pulses with a Neon Cyan glow.

## Shapes

The shape language is "Modern Geometric." While the base roundedness is 0.5rem (8px), specific "Hero" cards use larger radii (16px) to appear softer and more premium.

- **Buttons:** Fully pill-shaped (3) for high-action items like "Battle" or "Capture."
- **Data Cards:** Standard rounded (2) for information density.
- **Input Fields:** Soft rounded (1) to differentiate from action buttons.
- **Detail Panels:** Often feature a "clipped corner" or asymmetric radius to mimic high-tech hardware.

## Components

### Buttons
- **Primary:** Gradient fill (Electric Blue to Neon Cyan) with a subtle outer glow. On click, a white ripple effect expands from the touch point.
- **Ghost:** 1px Neon Cyan border with transparent background. Fills with 10% Cyan on hover.

### Cards & Panels
- **Glass Cards:** Use `backdrop-filter: blur(20px)` and a linear-gradient border.
- **Interactive States:** On hover, the card should scale slightly (1.02x) and the border color should shift toward the Pokémon Yellow highlight.

### Progress Bars (HP/EXP)
- Thick, rounded tracks with a dual-layer fill. The top layer is the accent color, the bottom layer is a moving "energy" stripe pattern.
- High-intensity glow at the leading edge of the progress bar.

### Inputs & Selectors
- Dark, semi-transparent backgrounds with a focus state that illuminates the entire bottom border in Electric Blue.
- Icons are used extensively to reinforce labels.

### Chips/Badges
- Small, high-contrast pills used for Pokémon Types (e.g., Fire, Water). These should use their traditional type colors but with a "neon" saturation boost and a slight glow.