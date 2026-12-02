# Birthday Surprise — Interactive Web Experience 🎂✨

## About
An interactive, multi-scene birthday surprise web application featuring animations, background music, a cinematic photo/video wall, a Memory Lane Polaroid carousel, scratch-off surprise cards, and a handwritten letter reveal.

## Technologies Used
- **HTML5** (Canvas, SVG, Audio/Video)
- **CSS3** (Animations, Gradients, Responsive Layout)
- **Vanilla JavaScript** (Scene Manager, Web Audio API fallback, Custom Config Engine)

## Scenes & Features
- **Scene 0 — Pastel Floral Intro**: Animated floral bokeh canvas transition.
- **Scene 1 — Gift Box Unwrap**: Personalized welcome card that starts background music and confetti.
- **Scene 2 — Cupid Bow & Heart**: Interactive drag-and-release bow and arrow mini-game.
- **Scene 3 — Birthday Reveal**: Crimson birthday splash with animated gold swoosh.
- **Scene 4 — Blooming Heart Tree**: Animated canvas heart-balloon tree with age celebration.
- **Scene 5 — Birthday Cake**: Step-by-step cake building and candle lighting animation.
- **Scene 6 — Pop the 5 Balloons**: Interactive balloons that pop to reveal personalized reasons.
- **Scene 6.5 — Photos & Videos Wall**: Dual scrolling filmstrip supporting photos (with custom `position` face alignment) and silent autoplaying videos, plus a zoom lightbox.
- **Scene 7 — Memory Lane Carousel**: Swipeable Polaroid timeline supporting images and muted autoplaying videos.
- **Scene 7.5 — Scratch-Off Surprise Cards**: Interactive gold scratch cards with a "Reveal All" option.
- **Scene 8 — Envelope & Love Letter**: Tap-to-open animated envelope revealing a personalized letter.
- **Scene 9 — Grand Finale**: Final birthday celebration screen with replay support.
- **Audio Controls**: Supports a custom background music file (`audio1.mpeg`) with an automatic offline Web Audio music-box fallback and mute/unmute toggle.

## Project Structure
```text
├── index.html
├── style.css
├── config.js
├── script.js
├── README.MD
├── audio1.mpeg
├── 1.jpeg ... 11.jpeg
├── vedio1.mp4
└── vedio2.mp4
```

## Customization
Edit `config.js` (`window.BIRTHDAY_CONFIG`) to customize:
- Recipient & sender names, turning age, and scene messages
- Background music file, volume, and fallback synth style (`"birthday"` or `"dreamy"`)
- Scene 6.5 `collagePhotos` (images, videos, captions, and `position` alignment) and `collagePauseBgMusic`
- Scene 7 `memories` (Polaroid photos, videos, captions, and themes)
- Scene 7.5 `scratchCoupons` and Scene 8 letter content

## How to Run
1. Keep all HTML, CSS, JS, image, audio, and video files in the same project folder.
2. Open `index.html` directly in a modern browser, or serve the folder with VS Code Live Server / any static HTTP server.
