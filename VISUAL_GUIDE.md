# Visual Style Guide - FashionHouse

Complete visual reference for the luxury fashion e-commerce platform design.

---

## 🎨 Color Palette

### Primary Colors

```
███████ Primary Brand Color
#1a1a1a (Dark Charcoal)
RGB(26, 26, 26)
Used for: Headlines, primary text, dark backgrounds, buttons
Sass: var(--primary)
```

```
███████ Accent / Luxury Gold
#d4a574 (Warm Taupe Gold)
RGB(212, 165, 116)
Used for: Interactive elements, hover states, emphasis
Sass: var(--accent)
```

### Background Colors

```
███████ Primary Background
#fafafa (Off-white)
RGB(250, 250, 250)
Used for: Main background, primary surface
Sass: var(--background)
```

```
███████ Secondary Background
#f5f5f5 (Light Gray)
RGB(245, 245, 245)
Used for: Hero sections, alternative surfaces, subtle contrast
Sass: var(--secondary)
```

```
███████ Tertiary Background
#ffffff (Pure White)
RGB(255, 255, 255)
Used for: Cards, modals, popovers
Sass: var(--card)
```

### Neutral Colors

```
███████ Muted / Subtle
#e8e8e8 (Very Light Gray)
RGB(232, 232, 232)
Used for: Disabled states, borders, dividers
Sass: var(--muted)
```

```
███████ Border Color
#efefef (Ultra Light Gray)
RGB(239, 239, 239)
Used for: Subtle dividing lines, subtle separation
Sass: var(--border)
```

```
███████ Input Background
#f9f9f9 (Off-white)
RGB(249, 249, 249)
Used for: Form inputs, text areas
Sass: var(--input)
```

### Text Colors

```
███████ Primary Text
#1a1a1a (Dark Charcoal)
RGB(26, 26, 26)
Contrast on light background: 15.5:1 (WCAG AAA)
Used for: Body text, headings, primary content
```

```
███████ Muted Text
#666666 (Medium Gray)
RGB(102, 102, 102)
Used for: Secondary text, hints, labels, disabled text
Opacity: 75% of primary text
```

```
███████ Light Text
#f5f5f5 (Light Gray)
RGB(245, 245, 245)
Used for: Text on dark backgrounds
Used in: Footer, dark mode
```

### Semantic Colors

```
███████ Destructive / Error
#dc2626 (Red)
RGB(220, 38, 38)
Used for: Delete buttons, error messages, warnings
```

```
███████ Success
#16a34a (Green)
RGB(22, 163, 74)
Used for: Confirmation messages, order success
```

```
███████ Info
#0284c7 (Blue)
RGB(2, 132, 199)
Used for: Information banners, tips
```

---

## 📝 Typography Reference

### Font Family
- **Primary**: Geist (Modern, elegant sans-serif)
- **Fallback**: System fonts for compatibility
- **Mono**: Geist Mono (Technical content, code)

### Type Scale

#### Display (Hero Section)
```
Size: 56px (sm: 36px)
Weight: 300 (Light)
Line-height: 1.2 (tight)
Letter-spacing: -0.025em (tracking-tight)
Tailwind: text-5xl sm:text-6xl font-light tracking-tight
Example: "Hàng Mới Về"
```

#### Heading 1 (Section Titles)
```
Size: 48px
Weight: 300 (Light)
Line-height: 1.2
Letter-spacing: -0.025em
Tailwind: text-3xl font-light tracking-tight
Example: "Danh Sách Sản Phẩm"
```

#### Heading 2 (Subsections)
```
Size: 32px
Weight: 300 (Light)
Line-height: 1.3
Tailwind: text-2xl font-light
Example: "Xu Hướng Hiện Nay"
```

#### Heading 3 (Card Titles)
```
Size: 20px
Weight: 400 (Normal)
Line-height: 1.4
Tailwind: text-xl
Example: Product category names
```

#### Body (Regular Text)
```
Size: 16px
Weight: 400 (Normal)
Line-height: 1.6 (relaxed)
Tailwind: text-base leading-relaxed
Example: Descriptions, main content
```

#### Small (Secondary Text)
```
Size: 14px
Weight: 400 (Normal)
Line-height: 1.5
Tailwind: text-sm
Example: Labels, hints, secondary information
```

#### Tiny (Labels)
```
Size: 12px
Weight: 500 (Medium)
Letter-spacing: 0.05em (tracking-widest)
Text-transform: uppercase
Tailwind: text-xs uppercase tracking-widest
Example: "DANH MỤC", "XEM TẤT CẢ"
```

### Font Weight Reference

```
Light:      300
Normal:     400
Medium:     500
Semibold:   600
Bold:       700
```

### Letter Spacing Examples

```
tracking-tighter:  -0.05em
tracking-tight:    -0.025em
tracking-normal:   0em
tracking-wide:     0.025em (2px on 16px)
tracking-wider:    0.05em (2-3px effect)
tracking-widest:   0.1em (luxury premium effect)
```

### Line Height Examples

```
Headings:   1.2-1.3 (tight)
Body:       1.6 (relaxed for readability)
Small:      1.5 (comfortable)
```

---

## 🎯 Component Typography Examples

### Navigation Menu
```
Style: text-xs uppercase tracking-wider
Weight: 400 (Normal)
Color: var(--foreground)
Hover: var(--accent)
Example: "ÁO & QUẦN"  "GIÀY DÉP"  "PHỤ KIỆN"
```

### Product Category Label
```
Style: text-xs uppercase tracking-widest
Color: var(--muted-foreground)
Example: "TÚI"  "GIÀY"  "PHỤ KIỆN"
```

### Product Title
```
Size: 14px
Weight: 400
Lines: Max 2 (line-clamp-2)
Example: "Premium Leather Handbag - Chính hãng"
```

### Price Display
```
Size: 18px
Weight: 300 (Light)
Format: Currency (VND)
Example: "1.500.000 ₫"
```

### Footer Section Header
```
Style: text-xs uppercase tracking-widest
Weight: 600 (Semibold)
Color: var(--primary-foreground)
Example: "DANH MỤC"  "DỊCH VỤ"  "THÔNG TIN"
```

---

## 🖼️ Visual Examples

### Header Layout
```
┌─────────────────────────────────────────────────────┐
│ Free Shipping for orders over 500,000 VNĐ  About    │ (Top bar)
├─────────────────────────────────────────────────────┤
│ FashionHouse    ÁO & QUẦN  GIÀY DÉP  ...   🔍  🛒  │ (Main header)
└─────────────────────────────────────────────────────┘
```

### Hero Section
```
┌──────────────────────────────────────────┐
│                                          │
│   Hàng Mới Về                           │
│   (Display text - light, large)          │
│                                          │
│   Khám phá bộ sưu tập thời trang        │
│   cao cấp với các mẫu thiết kế           │
│   độc quyền...                           │
│   (Body text - muted gray)               │
│                                          │
│   [KHÁM PHÁ NGAY]  [ĐĂNG NHẬP]          │
│   (Buttons)                              │
│                                          │
└──────────────────────────────────────────┘
```

### Product Card
```
┌────────────────────┐
│                    │
│   [Product Image]  │ (aspect-square)
│   (hover: scale)   │
│                    │ (hover: button appears)
│                    │
├────────────────────┤
│ TÚI                │ (category label)
│ Premium Handbag    │ (product name)
│ 1.500.000 ₫        │ (price)
└────────────────────┘
```

### Pagination
```
[TRANG TRƯỚC] [1] [2] [3] [TRANG SAU]
(border-based buttons, active = filled)
```

### Footer
```
┌──────────────────────────────────────────┐
│ FashionHouse    DANH MỤC  DỊCH VỤ  ...   │
│                                          │
│ Dark background (#1a1a1a)                │
│ Light text (#f5f5f5)                     │
│ Uppercase headers with tracking          │
│                                          │
│ © 2024 FashionHouse                      │
└──────────────────────────────────────────┘
```

---

## 📏 Spacing Scale

### Vertical Spacing
```
py-4:   1rem (16px)
py-6:   1.5rem (24px)
py-8:   2rem (32px)
py-12:  3rem (48px)
py-16:  4rem (64px)
py-20:  5rem (80px)
py-24:  6rem (96px)
```

### Horizontal Spacing
```
px-4:   1rem (16px)     (mobile padding)
px-6:   1.5rem (24px)   (tablet padding)
px-8:   2rem (32px)     (desktop padding)
```

### Gap Spacing (Between Elements)
```
gap-4:   1rem (16px)    (compact spacing)
gap-6:   1.5rem (24px)  (comfortable)
gap-8:   2rem (32px)    (generous - preferred)
gap-12:  3rem (48px)    (luxury spacing)
```

---

## 🎬 Animation Specifications

### Timing
```
Fast:     200ms  (color changes, quick feedback)
Normal:   300ms  (button reveals, standard animations)
Slow:     500ms  (image zoom, smooth transformations)
```

### Easing
```
Default Tailwind easing: ease
timing-function: cubic-bezier(0.25, 0.46, 0.45, 0.94)
```

### Common Animations

#### Color Transition
```css
transition-colors duration-200
Example: hover:text-accent transition-colors duration-200
```

#### Image Zoom
```css
group-hover:scale-105 transition-transform duration-500
Example: Product images on hover
```

#### Opacity Fade
```css
opacity-0 group-hover:opacity-100 transition-opacity duration-300
Example: Quick-add button on product cards
```

---

## 📱 Responsive Typography

### Mobile-First Approach
```
Base (mobile):      text-lg
md (tablet):        text-2xl
lg (desktop):       text-3xl

Example class:      text-lg md:text-2xl lg:text-3xl
```

### Hero Typography Responsiveness
```
Mobile:     text-5xl
Tablet:     text-5xl
Desktop:    text-6xl

Tailwind:   text-5xl sm:text-6xl
```

---

## ✨ Luxury Design Principles

### Whitespace
- Sections: 96-128px top/bottom padding (py-24 sm:py-32)
- Components: 32-48px internal spacing (gap-8 to gap-12)
- Creates breathing room, premium feel

### Typography Hierarchy
- Heavy use of font-light (300) for elegance
- Light tracking-tight (-0.025em) for tightness
- Uppercase tracking-wider for labels (premium feel)
- Clear size progression from display → label

### Color Restraint
- Monochromatic base (charcoal + grays)
- One accent color (gold) used sparingly
- High contrast for readability
- Dark mode with same accent for consistency

### Sharp Geometry
- No border-radius (0) for modern feel
- Sharp corners create clean aesthetic
- Minimal shadows, borders instead
- Clean lines throughout design

---

## 🎓 Design Token Usage

### Example: Product Card

```jsx
<div className="group">
  {/* Image Container */}
  <div className="relative w-full aspect-square bg-secondary overflow-hidden mb-4">
    <img 
      className="w-full h-full object-cover 
                 group-hover:scale-105 
                 transition-transform duration-500"
    />
    
    {/* Quick Add Button */}
    <button className="absolute bottom-0 left-0 right-0 
                       bg-foreground text-foreground-alt 
                       py-3 text-xs uppercase tracking-wider
                       opacity-0 group-hover:opacity-100 
                       transition-opacity duration-300">
      + THÊM VÀO GIỎ
    </button>
  </div>
  
  {/* Content */}
  <div className="flex-1 flex flex-col">
    <div className="text-xs uppercase tracking-widest 
                    text-muted-foreground mb-2">
      {category}
    </div>
    
    <h3 className="text-sm line-clamp-2 
                   text-foreground 
                   group-hover:text-accent 
                   transition-colors mb-3">
      {name}
    </h3>
    
    <div className="mt-auto pt-3 border-t border-border">
      <div className="text-lg font-light tracking-wide text-foreground">
        {price}
      </div>
    </div>
  </div>
</div>
```

---

## 📋 Accessibility Checklist

- ✅ Color contrast ratio: 15.5:1 (WCAG AAA for primary text)
- ✅ Font size minimum: 12px (readable on all devices)
- ✅ Line height: 1.4-1.6 (comfortable reading)
- ✅ Focus states: Visible keyboard navigation
- ✅ Semantic HTML: Proper heading hierarchy
- ✅ ARIA labels: For interactive elements
- ✅ Alt text: All images have descriptions

---

## 🚀 Quick Reference Card

```
PRIMARY COLOR:        #1a1a1a (Charcoal)
ACCENT COLOR:         #d4a574 (Gold)
BACKGROUND:           #fafafa (Off-white)
TEXT:                 #1a1a1a on #fafafa (15.5:1 contrast)

FONTS:               Geist (Sans) + Geist Mono
BORDER-RADIUS:       0 (Sharp corners)
SPACING:             8px grid base

ANIMATION SPEEDS:    200ms (fast)
                     300ms (normal)
                     500ms (slow)

HOVER EFFECT:        Color → accent + smooth transition
FOCUS STATE:         Visible outline
DISABLED STATE:      opacity-50
```

---

**Version**: 1.0  
**Date**: April 2026  
**Status**: ✅ Complete

This visual guide serves as the definitive reference for all design elements in the FashionHouse e-commerce platform.
