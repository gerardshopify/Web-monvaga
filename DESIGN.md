---
name: Steel & Precision
colors:
  surface: '#121413'
  surface-dim: '#121413'
  surface-bright: '#383a38'
  surface-container-lowest: '#0d0f0e'
  surface-container-low: '#1a1c1b'
  surface-container: '#1e201f'
  surface-container-high: '#282a29'
  surface-container-highest: '#333534'
  on-surface: '#e2e3e1'
  on-surface-variant: '#c5c6ca'
  inverse-surface: '#e2e3e1'
  inverse-on-surface: '#2f3130'
  outline: '#8f9194'
  outline-variant: '#44474a'
  surface-tint: '#c5c6cb'
  primary: '#c5c6cb'
  on-primary: '#2e3134'
  primary-container: '#111417'
  on-primary-container: '#7c7e82'
  inverse-primary: '#5c5f62'
  secondary: '#ffb694'
  on-secondary: '#571f00'
  secondary-container: '#ee6818'
  on-secondary-container: '#4c1a00'
  tertiary: '#c1c7cd'
  on-tertiary: '#2b3136'
  tertiary-container: '#0e1419'
  on-tertiary-container: '#797f85'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#e1e2e7'
  primary-fixed-dim: '#c5c6cb'
  on-primary-fixed: '#191c1f'
  on-primary-fixed-variant: '#44474a'
  secondary-fixed: '#ffdbcc'
  secondary-fixed-dim: '#ffb694'
  on-secondary-fixed: '#351000'
  on-secondary-fixed-variant: '#7b2f00'
  tertiary-fixed: '#dde3ea'
  tertiary-fixed-dim: '#c1c7cd'
  on-tertiary-fixed: '#161c21'
  on-tertiary-fixed-variant: '#41474d'
  background: '#121413'
  on-background: '#e2e3e1'
  surface-variant: '#333534'
typography:
  display-lg:
    fontFamily: Archivo Narrow
    fontSize: 80px
    fontWeight: '700'
    lineHeight: 88px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Archivo Narrow
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 52px
    letterSpacing: 0.02em
  headline-lg-mobile:
    fontFamily: Archivo Narrow
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 36px
    letterSpacing: 0.02em
  headline-md:
    fontFamily: Archivo Narrow
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: 0.05em
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  label-mono:
    fontFamily: Space Mono
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 16px
    letterSpacing: 0.1em
spacing:
  container-max: 1440px
  gutter: 24px
  margin-desktop: 64px
  margin-mobile: 20px
  grid-columns: '12'
---

## Brand & Style
The design system reflects the heritage of MONVAGA: an industrial powerhouse built on structural integrity and technical precision. The brand personality is **sober, authoritative, and unapologetically technical**. It speaks to engineers and project managers who value reliability over flourish.

The design style is a hybrid of **Modern Industrialism and Technical Minimalism**. It utilizes a "blueprint" aesthetic—characterized by fine-lined grids, monospaced accents, and rigid alignment—to evoke the feeling of a technical drawing. Whitespace is used not for airiness, but for structural clarity, mimicking the vast scale of an industrial workshop.

## Colors
The palette is grounded in the raw materials of the industry. The primary background is **Carbon Black**, providing a high-contrast foundation for technical data. **Steel Grey** is used for secondary surfaces and containers to create depth without losing the sober tone.

**Industrial Orange** is reserved exclusively for high-priority Call to Action (CTA) elements and critical highlights, ensuring they command attention against the dark, desaturated backdrop. **Off-White** is utilized for body text and rare light sections to ensure maximum legibility while avoiding the harshness of pure white.

## Typography
The typographic hierarchy emphasizes structure. Headlines use **Archivo Narrow** in bold, uppercase weights to mimic the stamping on structural steel beams. The condensed nature allows for high-impact messaging even in constrained spaces.

Body text uses **Inter** at a generous 18px size for optimal readability of technical specifications. For metadata, section numbering (e.g., "01 / ARCHITECTURE"), and technical labels, **Space Mono** is used to reinforce the blueprint aesthetic. Every text element should feel intentional and aligned to the underlying grid.

## Layout & Spacing
The layout is governed by a strict **12-column fluid grid**. Components must align precisely to grid lines. Spacing is rhythmic and calculated, using a base-8 scale (8px, 16px, 24px, 32px, 64px, 128px).

Sections are separated by **fine 1px divider lines** in Steel Grey. To emphasize the technical nature, include "dimension lines" (thin lines with perpendicular ticks at the ends) to denote spacing between major content blocks. Desktop layouts should utilize wide margins to center the content, while mobile layouts collapse to a single column with 20px side margins.

## Elevation & Depth
In this design system, depth is communicated through **Tonal Layering** rather than shadows. The UI is essentially flat, reflecting the two-dimensional nature of technical drawings.

- **Level 0 (Base):** Carbon Black (#111417). Used for the primary background.
- **Level 1 (Surfaces):** Steel Grey (#2C3237). Used for cards, input fields, and hover states.
- **Level 2 (Overlays):** Off-White (#F5F5F3). Reserved for high-contrast modals or tooltips.

Instead of shadows, use **1px borders** (Internal Steel Grey or Industrial Orange for focus) to define boundaries. This maintains a crisp, architectural feel.

## Shapes
Shapes are **strictly geometric and sharp**. A 0px border radius is the standard for all primary components (buttons, cards, images). This reinforces the "hard" industrial nature of steel construction.

In rare cases where a distinction is needed for interactive small-scale elements (like checkboxes), a maximum 2px radius may be applied, but the default remains "Sharp."

## Components

### Buttons
- **Primary:** Industrial Orange background, Carbon Black text, Uppercase Archivo Narrow. No rounded corners.
- **Secondary:** Transparent background, 1px Off-White border, Off-White text.
- **Hover States:** Primary buttons shift to a slightly darker orange; Secondary buttons fill with a low-opacity Off-White.

### Technical Elements
- **Section Numbers:** Use Space Mono, prepended with a zero (e.g., 01, 02). Place them above section titles with a thin horizontal rule.
- **Data Points:** Group technical specs in a grid with 1px dividers. Use labels in Space Mono and values in Archivo Narrow.

### Input Fields & Controls
- **Inputs:** Steel Grey background, 1px border. Focus state triggers an Industrial Orange border.
- **Checkboxes:** Square, sharp corners. Checked state is a solid Industrial Orange block.

### Cards & Lists
- **Cards:** No shadows. Defined by a 1px Steel Grey border.
- **Lists:** Separated by horizontal 1px lines. Use "crosshair" icons at the intersection of vertical and horizontal lines for a CAD-software feel.

### Imagery
Images must be desaturated or high-contrast B&W. Use dark gradients (Carbon Black to Transparent) at the bottom or top of full-bleed images to ensure typography remains legible.