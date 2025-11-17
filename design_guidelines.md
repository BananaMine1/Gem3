# Anchor iOS App - Design Guidelines

## Design Philosophy

**Premium Light Mode Wellness App**: Sophisticated light color scheme with warm peach accents conveying hope, healing, and forward movement. The liquid glass aesthetic creates depth without heaviness.

**Visual References**: Apple Fitness+, Linear, Arc Browser, Stripe Dashboard

**Core Principle**: "The most beautiful and healing app I've ever used" - App Store Premium Quality with 60fps animations.

---

## Color System

### Background System (Light Base)
- Primary background: `#FFFBF7` (warm off-white)
- Secondary background: `#FFF5EE` (peach-tinted white)
- Tertiary background: `#FEF3E7` (subtle peach wash)
- Glass surfaces: 60% white with blur
- Glass on hover: 80% white

### Peach Accent Scale (Primary Brand)
Full scale from 50 (lightest) to 900 (darkest):
- **Main accent (500)**: `#FF8552` - Primary CTAs, active states
- 100-300: Subtle backgrounds, hover states
- 600-800: Pressed states, dark text on peach

### Supporting Accents
- Coral: `#FF6B6B` (errors, urgent)
- Sage: `#95B8A5` (success, completed)
- Lavender: `#C5A3D9` (info, tertiary)
- Cream: `#F9E4D4` (subtle highlights)
- Sand: `#E8D5C4` (muted backgrounds)

### Text Hierarchy
- Primary: `#1A1A1A` (near black)
- Secondary: `#5C5C5C` (medium gray)
- Tertiary: `#8F8F8F` (light gray)
- Disabled: `#C4C4C4`
- On peach: White

### Glass System
- Light glass: 70% white + blur
- Medium glass: 85% white
- Heavy glass: 95% white
- Glass borders: 15% peach
- Warm shadows: 12% peach tint
- Accent glow: 25% peach

---

## Liquid Glass Implementation

**Every glass surface requires**:
- Semi-transparent white (60-95% opacity)
- Blur effect (intensity 40-80)
- Subtle border (1.5pt, peach-tinted)
- Large border radius (20-32pt for pills)
- Warm shadow with peach tint (8-24pt offset, 24-32pt blur)
- Optional: Linear gradient shimmer overlay

**Interaction States**:
- **Hover**: Opacity 60%→85%, border more visible, shadow grows, translate up 2-4pt
- **Pressed**: Opacity→95%, scale to 0.98x, shadow reduces

---

## Typography

**SF Pro (iOS system font)**:

**Display**:
- Large: 56pt bold, tight letter spacing
- Standard: 44pt bold

**Headings**:
- H1: 36pt bold
- H2: 28pt semibold
- H3: 22pt semibold
- H4: 18pt semibold

**Body**:
- Large: 18pt regular
- Standard: 16pt regular
- Small: 14pt regular

**UI Elements**:
- Caption: 12pt medium, uppercase, increased letter spacing
- Button: 16pt semibold

**Line Heights**: 1.4-1.6x font size

---

## Navigation Architecture

### Floating Pill Tab Bar (CRITICAL - NOT Standard Bottom Tabs)

**Container**:
- Position: Absolute, 24pt above bottom + safe area insets
- Horizontal margins: 24pt from edges
- Height: 72pt
- Shape: Full pill (border radius = 36pt)
- Glass effect with blur, peach-tinted border
- Shadow: 12pt vertical, 32pt blur

**Active Indicator (Liquid Pill)**:
- Animated background that slides behind active tab
- Solid peach gradient (NOT glass)
- Height: 56pt, border radius: 28pt
- Peach-tinted shadow: 4pt offset, 8pt blur
- Spring physics animation

**5 Tabs**:
1. Home (House icon)
2. Tasks (CheckSquare + badge for incomplete count)
3. Chat (Sparkles, center position, slightly larger)
4. Journal (BookOpen)
5. Scripts (FileText)

**Tab States**:
- Inactive: 24pt icon, tertiary color, 11pt semibold label
- Active: 26pt icon, white color, 11pt bold label (on peach pill)

---

## Animation & Motion System

**Principles**: Spring-based physics (not easing), 60fps target, synchronized haptic feedback

### Required Animations

1. **Floating Elements**: Gentle 8pt vertical motion, 2-4° rotation, 1.0-1.02 scale breathing, 6s loop

2. **Glass Card Entry**: Staggered (80ms delay), from opacity 0 + 40pt down + 0.9 scale, spring physics

3. **Button Press**: Scale to 0.94x on press, spring back with overshoot, medium haptic

4. **Progress Ring**: 1.4s ease-out fill, final 10% uses spring for "pop", count-up animation, success haptic

5. **Modal Presentation**: Bottom sheet, from opacity 0 + 0.85 scale + 100pt down, spring with overshoot, heavy haptic

6. **Checkbox Toggle**: Scale pulse (1.0→1.2→1.0), checkmark path draw (400ms), background fill (200ms), success haptic

7. **Swipe Dismiss**: 100pt threshold, slide out 400pt + fade + height collapse, spring snap-back if not met, warning haptic

8. **Tab Indicator**: Liquid pill slides with spring physics, light haptic

9. **Input Focus**: Border→peach, shadow grows, 300ms transition, light haptic

### Haptic Patterns
- Light: Toggles, selections, tabs
- Medium: Buttons, navigation
- Heavy: Critical actions, emergency
- Success: Completions, saves, milestones
- Warning: Destructive actions
- Error: Validation failures

---

## Component Patterns

### Glass Cards
- Border radius: 24-28pt
- Padding: 24pt
- Shadow: Warm peach-tinted
- Hover: Lift 4pt, increase opacity
- Entry: Staggered appearance with spring

### Buttons
- Primary: Solid peach gradient, white text, pill shape
- Secondary: Glass with peach border, peach text
- Tertiary: Text only, peach color
- All buttons: Squish animation on press

### Input Fields
- Glass background with blur
- Peach border on focus with glow
- 56pt height for touch targets
- Focus animation with haptic

### Badges (Task Count)
- Coral background, white text
- 20pt min width × 20pt height
- 2pt white border
- Top-right positioning

### Progress Rings
- Circular with peach gradient fill
- Number count-up in center
- Spring animation at completion
- Success haptic on 100%

---

## Screen Layout Standards

### Safe Areas
- Top: Header height + 24pt (or safe area insets + 24pt)
- Bottom: Tab bar height (72pt) + 24pt
- Horizontal: 24pt margins standard

### Spacing Scale
- xs: 4pt
- sm: 8pt
- md: 16pt
- lg: 24pt
- xl: 32pt
- 2xl: 48pt

### Gradients
Use for backgrounds and accents:
- Warm base: Off-white to peach-tinted white
- Peach glow: Light to medium peach
- Sunset: Light→medium→deep peach
- Glass shimmer: White→peach→white

---

## Accessibility

- Minimum touch targets: 44pt × 44pt
- Text contrast: WCAG AA compliant
- Haptic feedback for all interactions
- Support Dynamic Type for text scaling
- VoiceOver labels on all interactive elements

---

## Performance Targets

- 60fps on all animations (iPhone 12+)
- React Native Reanimated for UI thread animations
- Blur effects optimized for performance
- Image assets properly sized for screens