---
name: Steel Precision System
colors:
  surface: '#f9f9f9'
  surface-dim: '#dadada'
  surface-bright: '#f9f9f9'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f3f3f3'
  surface-container: '#eeeeee'
  surface-container-high: '#e8e8e8'
  surface-container-highest: '#e2e2e2'
  on-surface: '#1a1c1c'
  on-surface-variant: '#59413c'
  inverse-surface: '#2f3131'
  inverse-on-surface: '#f1f1f1'
  outline: '#8d706b'
  outline-variant: '#e1bfb8'
  surface-tint: '#af2f1a'
  primary: '#ac2d18'
  on-primary: '#ffffff'
  primary-container: '#ce452e'
  on-primary-container: '#fffbff'
  inverse-primary: '#ffb4a6'
  secondary: '#5f5e5e'
  on-secondary: '#ffffff'
  secondary-container: '#e4e2e1'
  on-secondary-container: '#656464'
  tertiary: '#00647e'
  on-tertiary: '#ffffff'
  tertiary-container: '#007f9e'
  on-tertiary-container: '#fafdff'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#ffdad3'
  primary-fixed-dim: '#ffb4a6'
  on-primary-fixed: '#3f0300'
  on-primary-fixed-variant: '#8d1604'
  secondary-fixed: '#e4e2e1'
  secondary-fixed-dim: '#c8c6c6'
  on-secondary-fixed: '#1b1c1c'
  on-secondary-fixed-variant: '#474747'
  tertiary-fixed: '#b9eaff'
  tertiary-fixed-dim: '#73d3f6'
  on-tertiary-fixed: '#001f29'
  on-tertiary-fixed-variant: '#004d62'
  background: '#f9f9f9'
  on-background: '#1a1c1c'
  surface-variant: '#e2e2e2'
  anthracite: '#333333'
  burnt-orange: '#D64B33'
  steel-gray: '#707070'
  structural-line: '#E0E0E0'
typography:
  headline-display:
    fontFamily: Montserrat
    fontSize: 64px
    fontWeight: '700'
    lineHeight: '1.1'
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Montserrat
    fontSize: 40px
    fontWeight: '700'
    lineHeight: '1.2'
    letterSpacing: -0.01em
  headline-lg-mobile:
    fontFamily: Montserrat
    fontSize: 32px
    fontWeight: '700'
    lineHeight: '1.2'
  headline-md:
    fontFamily: Montserrat
    fontSize: 24px
    fontWeight: '600'
    lineHeight: '1.3'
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
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '700'
    lineHeight: '1'
    letterSpacing: 0.1em
  caption:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: '1.4'
spacing:
  grid-margin: 4rem
  grid-gutter: 2rem
  section-padding: 8rem
  stack-sm: 0.5rem
  stack-md: 1.5rem
  stack-lg: 3rem
---

## Brand & Style

The brand personality is authoritative, engineered, and high-end. It reflects the heavy-duty nature of structural steel construction while maintaining the precision of modern engineering. The target audience includes architects, real estate developers, and industrial project managers who value reliability and technical excellence.

The design style is **Minimalism with an Industrial Edge**. It utilizes generous whitespace to signify premium positioning, balanced with thin technical lines and a rigid grid that mimics architectural blueprints and steel frameworks. The visual narrative is "Industrial Luxury"—rugged enough for the construction site, but refined enough for the boardroom.

## Colors

The palette is rooted in the materials of the trade. The background remains a clean, stark white to provide maximum contrast and a sense of "uncluttered" space. 

- **Primary (Burnt Orange/Red):** Reserved for critical actions, highlights, and the brand mark. It evokes the energy of hot steel and high-visibility safety equipment.
- **Secondary (Anthracite):** Used for primary typography and structural UI elements. It provides a grounded, heavy feel.
- **Structural Gray:** A series of cool grays used for thin lines and secondary text, mimicking the look of technical drawings and galvanized steel.

## Typography

Typography conveys strength and precision. **Montserrat** is used for headlines to provide a geometric, architectural feel. **Inter** is the workhorse for body copy, chosen for its extreme legibility in technical contexts.

- **Scale:** Large display sizes should be used for project impact, while body copy maintains generous line heights for readability.
- **Caps:** Use `label-caps` for section categories and small navigational elements to create a rhythmic, structured feel.
- **Alignment:** Headlines should generally be left-aligned or centered within large blocks of whitespace to emphasize the grid.

## Layout & Spacing

The layout follows a **Fixed Grid** model on desktop (12 columns, 1200px max-width) to maintain a sense of controlled engineering. On mobile, it transitions to a fluid 4-column grid.

- **Vertical Rhythm:** Use large `section-padding` to separate core stories (e.g., Projects vs. Sustainability).
- **Technical Lines:** Use 1px "structural lines" (#E0E0E0) to separate sections or group related content, reinforcing the blueprint aesthetic.
- **Image Density:** Project imagery should span full widths or large column spans (8 or 12) to showcase the scale of the construction work.

## Elevation & Depth

Hierarchy is established through **Tonal Layers** and **Low-contrast Outlines** rather than aggressive shadows.

- **Surfaces:** Use a subtle neutral background (#F9F9F9) to distinguish secondary content blocks from the primary white page.
- **Shadows:** When necessary for interactivity (like card hovers), use "Ambient Shadows"—extremely soft, blurred, and low-opacity (2-5%) to avoid a "heavy" digital feel.
- **Lines:** Depth is often created by thin 1px borders that define containers, suggesting the skeleton of a building.

## Shapes

The design system utilizes **Sharp (0px)** corners for all primary structural elements, buttons, and image containers. This reinforces the industrial, "unyielding" nature of steel. 

Exceptions:
- Circular icons (e.g., social media or play buttons) may be used sparingly to break the rigidity.
- Form inputs remain sharp to maintain consistency with the structural line motif.

## Components

### Buttons
- **Primary:** Burnt Orange background, White text, Sharp corners. No gradient. High-contrast hover state (Anthracite).
- **Secondary:** Anthracite border (1px), Anthracite text, Sharp corners.
- **Text Action:** All caps, 12px, bold, with a thin 1px underline that extends on hover.

### Cards
- **Project Cards:** Full-bleed imagery with a thin 1px border. Titles are placed below the image in Montserrat SemiBold.
- **News Cards:** Use a light gray background (#F9F9F9) to separate them from the main page flow.

### Inputs
- **Fields:** 1px Anthracite bottom-border only (no box) to mimic a "fill-in-the-blank" technical form.
- **Focus State:** The bottom border thickens to 2px and changes to Burnt Orange.

### Decorative Elements
- **Structural Lines:** Horizontal and vertical 1px grays used to "connect" components visually, symbolizing bolted joints and beams.