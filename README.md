# Birthday Surprise Website for ಕಡ್ಡಿ 💖

A clean, modular, zero-build-step, cinematic birthday surprise built with plain HTML, CSS, and vanilla JavaScript.

---

## 📁 Project Structure

```text
├── index.html                  # Main entry shell + Google Fonts + SEO/robots noindex
├── css/
│   └── style.css               # All theme variables, glassmorphism, animations, responsive styles
├── js/
│   ├── config.js               # ⭐ ALL editable content (names, dates, photos, quiz, letters)
│   ├── script.js               # Orchestrator, audio ducking, preloader, modals, easter eggs
│   └── sections/               # One clean module per stage
│       ├── stage0-gate.js      # Birthday countdown + SHA-256 secret word gate
│       ├── stage1-intro.js     # Tap-to-begin audio unlock + Ken Burns + typewriter
│       ├── stage2-timeline.js  # Live time-together counter + polaroid timeline + Mysore
│       ├── stage3-gallery.js   # Lazy gallery + swipe lightbox + touch scratch card
│       ├── stage4-reasons.js   # 12 flip-card hearts + discovery progress
│       ├── stage5-quiz.js      # 5-question "How Well Do You Know Us?" mini game
│       ├── stage6-map.js       # Illustrated SVG memory map + future pin
│       ├── stage7-letters.js   # "Open when..." sealed envelopes
│       ├── stage8-media.js     # Voice note (music ducking) + auto-hidden optional video
│       ├── stage9-love-letter.js # Wax-seal break + parchment typewriter letter
│       └── stage10-finale.js   # Star-field heart, fireworks, candle blowout & keepsake
├── assets/
│   ├── photos/                 # Your 8 date photos (first-date.jpg ... eight-date.jpg)
│   ├── music.mp3               # (Add yours) Background song
│   ├── voice-note.mp3          # (Optional) Your recorded voice message
│   └── video-message.mp4       # (Optional) Video message (auto-hidden if missing)
└── tools/
    ├── hash-generator.html     # Generate SHA-256 hashes if you change the password
    ├── qr.html                 # Printable "Scan me 💌" gift-box QR card generator
    └── compress-images.py      # Resize & compress photos into assets/photos-optimized/
```

---

## ✏️ How to Personalize (`js/config.js`)

1. Open `js/config.js`.
2. Update:
   - `anniversaryISO`: the exact date & time you met / got together (powers the live counter).
   - `gate.testMode`: currently `true` so you can preview immediately. Set to `false` before publishing if you want the countdown to wait until `2026-12-09T00:00:00+05:30`.
   - `favorites`, `insideJokes`, `timeline.entries`, `timeline.specialPlace`, `gallery.scratchCard.secretCaption`, `openWhen.envelopes`, `loveLetter.paragraphs`, `finale.realLifeReveal`, and `easterEggs`.
3. To **reorder or disable stages**, edit `stageOrder` in `js/config.js`.

---

## 🖼️ Adding & Optimizing Photos / Audio / Video

- **Photos**: Place photos in `assets/photos/` and reference them in `js/config.js`.
  To create lightweight mobile-friendly versions (~200–400 KB, max 1600px wide) without touching your originals:
  ```bash
  pip install pillow
  python tools/compress-images.py
  ```
  Optimized images are saved to `assets/photos-optimized/`.
- **Music**: Drop your MP3 at `assets/music.mp3`.
- **Voice Note (optional)**: Drop your MP3 at `assets/voice-note.mp3`. Background music automatically ducks lower while it plays.
- **Video Message (optional)**: Drop an MP4 at `assets/video-message.mp4`. If the file is absent, the video card hides automatically.

---

## 🔐 Changing the Secret Password

The default secret word is `NiVi` (case-insensitive, trimmed). To change it:
1. Serve the folder locally (see below) and open `tools/hash-generator.html`.
2. Type your new secret word and copy the generated SHA-256 hash.
3. Paste it into `gate.passwordHash` in `js/config.js` and update `gate.hint` / `gate.biggerHint`.

---

## 📱 Running Locally & Testing on Your Phone

Start a simple local server from the project root:
```bash
python -m http.server 8000
```
- On your computer: visit `http://localhost:8000`
- On your phone (same Wi-Fi): find your PC's local IP (e.g., `ipconfig` -> `192.168.1.12`) and open `http://192.168.1.12:8000`.
  *(Note: mobile microphone candle-blowing requires HTTPS in Chrome/Safari, so mic test works over `localhost` or your deployed `https://` Netlify/GitHub Pages URL; tapping the candle flames always works everywhere!)*

---

## 🚀 Deploying (Free, No Build Step)

### Option A: Netlify Drop (Fastest)
1. Go to [app.netlify.com/drop](https://app.netlify.com/drop).
2. Drag and drop the entire `d:\nv` project folder onto the page.
3. In **Site configuration -> Site details**, rename the subdomain to something hard to guess (e.g., `kaddi-dec09-galaxy-9721.netlify.app`).

### Option B: GitHub Pages
1. Push this folder to a new GitHub repository with a non-obvious name.
2. Go to **Settings -> Pages -> Deploy from branch (`main` / `/root`)**.
3. Wait ~1 minute for your `https://username.github.io/repo-name/` link.

---

## 🎁 Reveal Plan & QR Gift Card

1. Open `tools/qr.html` in your browser, paste your deployed `https://...` URL, and click **Print Card 🖨️** (or download the QR PNG).
2. Cut out the card and place it inside a small gift box, bouquet, or envelope.
3. **Three fun reveal ideas**:
   - **Midnight Text**: Set `testMode: false`, send her the link at 11:55 PM on Dec 8 so she watches the countdown hit `00:00:00`!
   - **Dinner / Mysore Reveal**: Hand her earphones and the printed QR card over dessert, then let Stage 10's `"Turn around 😉"` match the real gift in your pocket.
   - **Treasure Hunt**: Hide the QR card inside her favorite snack bag or book.

---

## 🔒 Privacy Note

- `<meta name="robots" content="noindex, nofollow">` is already included so search engines won't index the page.
- Because this is a static site with **no backend**, the password gate runs client-side in the browser. It's ideal for keeping a romantic surprise playful and private from casual visitors, **but never put sensitive personal data** (home addresses, phone numbers, IDs, or private documents) inside `js/config.js` or the repository.
