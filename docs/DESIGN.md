# Morrow design system

## Brand and tone

Use the product name **Morrow**, with **Powered by Zarvora** as a secondary attribution. Write to an adult as a capable person with choices. Use short, concrete sentences, one clear next action, and language that makes it easy to pause or start again. Avoid scores, shame, urgency, streaks, diagnosis, treatment promises, or language that frames ADHD as either a superpower or a defect.

## Visual foundation

The interface keeps the supplied obsidian-and-lime identity and softens the contrast for longer use. Main tokens are in `public/design-system.css`.

| Token family   | Values and use                                                                                 |
| -------------- | ---------------------------------------------------------------------------------------------- |
| Background     | Obsidian `#10110d`, with a deeper page surround `#0b0e0a`                                      |
| Surfaces       | `#171a14`, `#1e221a`, `#282d22`                                                                |
| Primary text   | Warm near-white `#f4f5ef`                                                                      |
| Secondary text | Muted sage/gray `#c0c4b7` and `#969b8c`                                                        |
| Accent         | Lime `#c2f33b`; softer lime for focus and low-stimulation use                                  |
| Feedback       | Warm amber for gentle notes, soft red only for actual errors, blue for information             |
| Spacing        | Four-point base: 4, 8, 12, 16, 20, 24, 32 px                                                   |
| Corners        | 10, 16, 24 px, and pill                                                                        |
| Motion         | 120/220/360 ms with a single standard easing curve; disabled for reduced motion and quiet mode |

Dark is the default. Light is a warm, low-glare daylight palette. Low stimulation removes gradients, shadows, and movement. Theme, quiet mode, large text, simple mode, dyslexia spacing, and the operating system reduced-motion preference must remain respected by every new screen.

## Type, controls, and layout

Manrope is the display face and DM Sans is the reading face; both are locally hosted, subset WOFF2 fonts. Keep body copy comfortably spaced, use tabular numerals for timers, and keep long reading lines near 65 characters. Mobile content sits above a compact bottom navigation. Desktop uses a stable left rail and readable content width.

Use semantic headings and landmarks, visible keyboard focus, explicit form labels, polite status updates, and at least 44 px targets. Prefer buttons for actions and links for navigation. Inputs should have plain labels and useful examples; placeholder text is never the only label.

## Icons and illustration

Use the small inline SVG set in `src/ui/icons.js`: 24 px view box, rounded 1.75 px strokes, and `currentColor`. New screens should not add Unicode glyphs as action icons. Decorative illustration should be simple, warm line art or restrained CSS shapes, with no attention-grabbing loop. Empty states should suggest a possible next step without making the user feel behind.

Daily Lift uses CSS scenes with captions always visible. There is no autoplay. Listening is user-initiated and follows the on-screen caption. Keep motion brief and let replay or practice remain optional.

## Interaction rules

- One primary action per screen; secondary choices should remain visually quieter.
- A timer starts only after a user action. Its sound and visual atmosphere come from explicit user selections.
- Focus Lock is labeled app-only. Do Not Disturb and system app blocking are not implied.
- Sharing previews the content first and happens only after a deliberate user action.
- Use `prefers-reduced-motion`, quiet mode, and the low-stimulation theme to remove decorative movement.
- All user text goes through the shared escaping path; outbound URLs go through the shared URL validator.
