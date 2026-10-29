# Design system: Dobrana (flower advisor landing, Polish)

## Mood
Warm, human, craft-paper. A florist's counter on a bright morning, not a luxury boutique and not a SaaS. Calm confidence, generous empty space, one sharp accent.

## Colors (use exactly; no pure white or black, no gradients)
- Background ivory `#f4efe6`; alternate sections paper `#ebe4d6`
- Text ink `#17211c`; secondary text `#4a5a4f`
- Dominant bottle green `#1f3a2e` (headlines, quiz section background, footer)
- Single accent poppy red `#a82f1c` for the primary button, links and one word in a headline; decorative `#c13a24` only for large shapes
- Contrast: ink on ivory 14.4:1, green on ivory 10.8:1, white on poppy 5.9:1

## Typography
- Headlines: Newsreader (serif with character), tight tracking (-0.02em), balanced wrapping, one italic word per headline at most
- Body and UI: Hanken Grotesk, 17px/26px, labels 12-13px uppercase used sparingly
- Strong scale contrast: display up to 112px on desktop, 44px on mobile

## Shape and spacing
- Corner radius 2px for photos and fields, 4px for buttons and panels. No pill buttons, no heavily rounded cards.
- Asymmetric 12-column grid on desktop (text 7 columns, tall photo 5 columns bleeding past the margin), 4 columns on mobile. Alternate dense and airy sections.

## Layout rules
- Hero is NOT centered: headline left, tall bright bouquet photo right, bleeding off the edge.
- Bouquets are an editorial strip (one large, two small, uneven sizes), never three equal cards; on mobile a horizontally scrolling snap strip.
- The quiz is the hero moment: one question at a time on the left, a live bouquet photo preview on the right, progress as a thin line, final "card" with a ready-made message.
- Occasions: tall photo strips on desktop, a vertical list with thumbnails on mobile.

## Motion
One effect only: the quiz steps slide in and the preview photo cross-fades. Easing cubic-bezier(0.16, 1, 0.3, 1). Only transform and opacity. Everything else static. Full static fallback for reduced motion.

## Photography
Bright, natural light, warm tones: bouquets in paper, hands, a florist at work. No dark moody photos, no text inside images, no visible brands.

## Bans
No purple-blue gradients, no glassmorphism, no centered hero with two buttons, no "three cards with icons", no emoji, no fake logos or fabricated numbers, no pill buttons, no dark default theme, no generic marketing phrases, no filler captions under prices, no "scroll to explore".
