# FashionHouse Design System

Professional luxury fashion e-commerce platform inspired by Charles & Keith aesthetic.

## Color Palette

### Primary Colors
- **Background**: `#fafafa` (Off-white) - Clean, minimalist primary surface
- **Foreground**: `#1a1a1a` (Dark charcoal) - Premium, sophisticated text
- **Primary**: `#1a1a1a` - Dark elegance for headers and accents
- **Accent**: `#d4a574` (Warm taupe/gold) - Luxury accent, draws attention

### Secondary Colors
- **Secondary**: `#f5f5f5` (Light gray) - Alternative background
- **Muted**: `#e8e8e8` (Softer gray) - Disabled states, borders
- **Border**: `#efefef` (Subtle gray) - Dividers and subtle separation

### Dark Mode
- **Background**: `#0f0f0f` - True black for dark mode
- **Foreground**: `#f5f5f5` - Light text for contrast
- **Card**: `#1a1a1a` - Slightly lighter black for cards
- **Accent**: `#d4a574` - Same warm taupe accent for consistency

## Typography

### Font Family
- **Sans-serif**: Geist (elegant, modern)
- **Mono**: Geist Mono (for technical content)

### Typography Scale
- **Display**: `text-6xl` - Large headings (Hero section)
- **Heading**: `text-4xl` - Section titles
- **Subheading**: `text-xl` - Category titles
- **Body**: `text-base` - Regular content
- **Small**: `text-sm` - Descriptions, secondary text
- **Tiny**: `text-xs` - Labels, captions, uppercase tracking

### Special Styling
- **Uppercase**: Used for navigation, buttons, labels
- **Tracking**: `tracking-wider` for premium feel
- **Font-light**: Used for elegant headings
- **Font-semibold**: Used for emphasis and accents

## Design Elements

### Spacing & Padding
- **Section padding**: `py-16` to `py-24` for breathing room
- **Container gaps**: `gap-8` to `gap-12` for luxury spacing
- **Internal padding**: `p-4` to `p-6` for components

### Border Radius
- **Radius**: `0` (sharp, clean edges) - Modern minimalist aesthetic

### Shadows
- Minimal shadows for clean, flat design
- Only subtle borders instead of heavy shadows

### Interactive Elements

#### Buttons
```css
/* Primary Button */
.btn-primary {
  background: #1a1a1a;
  color: #fafafa;
  text-transform: uppercase;
  letter-spacing: 2px;
  padding: 12px 32px;
  border: none;
  cursor: pointer;
}

/* Secondary Button */
.btn-secondary {
  background: transparent;
  border: 1px solid #1a1a1a;
  color: #1a1a1a;
  text-transform: uppercase;
  letter-spacing: 2px;
}
```

#### Hover States
- Text color changes to accent color `#d4a574`
- Smooth `transition-colors duration-200`
- Opacity changes for disabled states

### Component Styling

#### Header
- Clean top bar with announcements
- Minimal logo (light font-weight)
- Simple uppercase navigation with tracking
- Accent color on hover
- Sticky positioning

#### Product Cards
- No rounded corners (sharp edges)
- Category label in uppercase
- Hover effect: image zoom + button appears
- Quick-add button with overlay
- Clean pricing display

#### Footer
- Dark background (`#1a1a1a`)
- Light text (`#f5f5f5`)
- Uppercase section headings with tracking
- Organized grid layout
- Footer links with opacity hover effect

#### Forms & Inputs
- Clean borders with subtle colors
- Minimal styling
- Focus states with accent color
- Uppercase labels

## Animation & Transitions

### Standard Transitions
```css
transition-colors duration-200
transition-opacity duration-300
transition-transform duration-500
```

### Hover Effects
1. **Links**: Color change to accent
2. **Images**: Scale up (1.05)
3. **Buttons**: Background/color change with smooth transition
4. **Product Cards**: Image zoom + opacity change on button

## Layout Patterns

### Hero Section
- Full-width with padding
- Light background
- Large typography with light font-weight
- Call-to-action buttons below copy

### Product Grid
- 4 columns on desktop
- 2 columns on tablet
- 1 column on mobile
- Consistent gap between items

### Category Section
- 3 columns
- Equal height cards
- Image placeholder with subtle styling
- Hover effects on text

### Sidebar (Filters)
- Left alignment on desktop
- Clean category list
- Active state with accent color
- Minimal styling

## Responsive Design

### Breakpoints
- **sm**: 640px (tablets)
- **md**: 768px (small laptops)
- **lg**: 1024px (laptops)
- **xl**: 1280px (desktops)

### Mobile-First Approach
- Base styles for mobile
- Progressive enhancement for larger screens
- Touch-friendly button sizes
- Full-width layouts on mobile

## Best Practices

1. **Whitespace**: Use generous padding and margins for luxury feel
2. **Typography**: Prioritize readability with proper line-heights (1.4-1.6)
3. **Color**: Use accent color sparingly for impact
4. **Consistency**: Maintain uniform spacing and sizing
5. **Simplicity**: Less is more - avoid clutter
6. **Performance**: Optimize images and use efficient CSS
7. **Accessibility**: Proper contrast ratios, semantic HTML, ARIA labels

## Component Variants

### Buttons
- Primary (dark background, light text)
- Secondary (outlined, light background)
- Ghost (transparent, text-based)
- Disabled (reduced opacity)

### Text Colors
- Foreground (primary text)
- Muted (secondary text, 75% opacity)
- Accent (interactive, emphasis)
- Destructive (errors, warnings)

## CSS Variables Reference

```css
--background: #fafafa
--foreground: #1a1a1a
--card: #ffffff
--card-foreground: #1a1a1a
--primary: #1a1a1a
--primary-foreground: #ffffff
--secondary: #f5f5f5
--secondary-foreground: #1a1a1a
--muted: #e8e8e8
--muted-foreground: #666666
--accent: #d4a574
--accent-foreground: #ffffff
--border: #efefef
--input: #f9f9f9
```

## Inspiration

This design system is inspired by luxury fashion brands like:
- Charles & Keith - Minimalist, clean aesthetic
- Modern luxury e-commerce - Professional, sophisticated
- Contemporary design trends - Whitespace, typography-focused

The goal is to create a premium shopping experience that feels exclusive, modern, and trustworthy.
