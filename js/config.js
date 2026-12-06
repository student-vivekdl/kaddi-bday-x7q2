/**
 * ============================================================================
 *  BIRTHDAY SURPRISE — CENTRAL CONFIGURATION (js/config.js)
 * ============================================================================
 *  Everything you need to personalize lives in this single file.
 *  You never have to edit the main application code to update names, dates,
 *  photos, quiz answers, letters, or colors.
 *
 *  Tip: Keep quotes matching ('...' or "..."). If you write an apostrophe
 *  inside single quotes, escape it like \' or wrap the sentence in "...".
 * ============================================================================
 */

window.BIRTHDAY_CONFIG = {
  // --------------------------------------------------------------------------
  // 1. ABOUT HER & US
  // --------------------------------------------------------------------------
  herFullName: "Niveditha.V.Gowda",
  herFirstName: "Niveditha",
  herNickname: "ಕಡ್ಡಿ",
  myName: "Dumma",

  /**
   * Her birthday (for reference & display) and the countdown target ISO string.
   * Birthday: 09/12/2007 (December 9, 2007) -> 2026 celebration at midnight IST.
   */
  herBirthdayDisplay: "09 / 12 / 2007",
  birthdayTargetISO: "2026-12-09T00:00:00+05:30",

  /**
   * Time together & birthday celebration milestones (used in Stage 2).
   * Change `yearsTogether` or `birthdayYearsAsCouple` anytime and the
   * headline + golden badge update automatically.
   */
  yearsTogether: 2,
  birthdayYearsAsCouple: 1,
  togetherDate: null, // optional: if you add a date like "2024-12-09", also show the live counter
  journeyTagline: "From school to life long ∞", // EDIT ME
  schoolLabel: "School", // EDIT ME
  schoolNote: "Where our story began", // EDIT ME
  coupleLabel: "{years} as a couple", // EDIT ME (automatically fills e.g. "2 years")
  coupleNote: "Our journey, day by day", // EDIT ME
  foreverLabel: "Life long", // EDIT ME
  foreverNote: "This is only the beginning", // EDIT ME
  knownSinceYear: null, // Optional e.g. 2019 — shows under School if set // EDIT ME

  storyTagline: "ಕಡ್ಡಿ You are my everything",

  /**
   * Her favorite things (displayed subtly in the story / keepsake details).
   * TODO: Replace placeholders with her real favorites.
   */
  favorites: {
    color: "Blush Pink & Midnight Gold", // [COLOR]
    food: "Pani Puri & Hot Chocolate",   // [FOOD]
    song: "Kesariya",                    // [SONG]
    place: "Mysore",                     // [PLACE]
    movie: "Your Favorite Comfort Film", // [MOVIE]
    flower: "Pink Roses & Jasmine"       // [FLOWER]
  },

  insideJokes: [
    "Five more minutes",
    "Not my fault",
    "Bro, relax",
    "Who asked you?" // Placeholder — edit or add more
  ],

  // --------------------------------------------------------------------------
  // 2. STAGE ORDER & VISIBILITY
  //    Reorder, remove, or comment out any stage ID to customize the flow.
  //    Note: 'gate' and 'intro' always precede the scrollable story stages.
  // --------------------------------------------------------------------------
  stageOrder: [
    "timeline",
    "gallery",
    "reasons",
    "kavite",
    "thenNow",
    "dream",
    "herGallery",
    "quiz",
    "map",
    "letters",
    "media",
    "eiffelWishes",
    "loveLetter",
    "wishLanterns",
    "photoPuzzle",
    "ourStars",
    "promises",
    "selfieBooth",
    "finale",
    "birthdayWishes"
  ],

  // --------------------------------------------------------------------------
  // 3. STAGE 0 — SECRET GATE & PASSWORD
  // --------------------------------------------------------------------------
  gate: {
    /**
     * Set testMode: true to bypass the birthday countdown while testing.
     * IMPORTANT: Set testMode: false before deploying if you want the lock
     * screen to wait until birthdayTargetISO!
     */
    testMode: true,
    frontPhoto: "assets/photos/first-date.jpg", // EDIT ME (her solo photo for the front opening screen)
    frontFocus: "50% 20%", // EDIT ME
    countdownTitle: "This website was made only for ಕಡ್ಡಿ 💖",
    countdownSubtitle: "Not yet, my love... something special is waiting.",
    unlockTitle: "This website was made only for ಕಡ್ಡಿ 💖",
    unlockPrompt: "Enter our secret word to open your gift",

    /**
     * SHA-256 hash of the trimmed, lowercase password ("nivi" for "NiVi").
     * Use tools/hash-generator.html if you change the password.
     */
    passwordHash: "970bd4f21872366744b95d80a62224e47623273cb00f833b69d5a968bddda86e",

    hint: "Hint: Including half my name and your name 😉",
    biggerHintAfter: 3,
    biggerHint: "Bigger hint: Take the first two letters of 'Niveditha' + my cute part... 4 letters! (N _ V _ 💕)",

    wrongMessages: [
      "Nope! Try again, sleepyhead 😘",
      "Almost... think about *us* 💭💖",
      "Wait, did you forget our own name combo? 😤💕",
      "Hmm, my heart says that's not it — one more try! ✨"
    ]
  },

  // --------------------------------------------------------------------------
  // 4. STAGE 1 — CINEMATIC INTRO & AUDIO
  // --------------------------------------------------------------------------
  intro: {
    buttonLabel: "Tap to begin 💫",
    heroPhoto: "assets/photos/first-date.jpg",
    heroFocus: "50% 20%", // EDIT ME
    lines: [
      "Hey ಕಡ್ಡಿ ...",
      "Today is a very special day...",
      "Because the world became more beautiful the day you were born.",
      "I made something for you. Scroll slowly... and feel everything. 💖"
    ],
    continuePrompt: "Scroll slowly to begin our story"
  },

  audio: {
    musicFile: "assets/kesariya.mp3",
    musicTitle: "Kesariya",
    voiceNoteFile: "assets/voice-note.mp3", // EDIT ME
    voiceNote: "assets/voice-note.mp3",
    videoMessage: "assets/video-message.mp4",
    // Optional sound effect files (if null or missing, gentle built-in chimes play silently/gracefully)
    chimeSound: null,    // e.g. "assets/chime.mp3" // EDIT ME
    pageTurnSound: null, // e.g. "assets/page-turn.mp3" // EDIT ME
    targetVolume: 0.55,
    duckedVolume: 0.14
  },

  microDelights: {
    enableCursorTrail: true,  // Desktop glowing hearts & sparkles trail
    enableTapHeartBurst: true, // Mobile tap empty background spawns heart burst
    enableHaptics: true,      // navigator.vibrate(10) where supported
    enableGyroParallax: true  // Gentle gyroscope tilt on intro photo
  },

  // --------------------------------------------------------------------------
  // 5. STAGE 2 — OUR STORY TIMELINE & MYSORE SPECIAL
  // --------------------------------------------------------------------------
  timeline: {
    sectionTitle: "Our Story",
    sectionSubtitle: "Every frame, every laugh, every quiet second with you.",

    /**
     * All 8 real photos from assets/photos/ mapped to timeline chapters.
     * Edit dates, titles, and captions to match each exact date!
     */
    entries: [
      {
        date: "Chapter I",
        stamp: "First date",
        title: "Our First Date",
        caption: "The day my heart forgot how to stay calm around you. Still my favorite beginning.",
        photo: "assets/photos/first-date.jpg",
        focus: "50% 20%", // EDIT ME
        tilt: "-2.2deg"
      },
      {
        date: "∞",
        stamp: "Love of my life",
        title: "LOVE OF MY LIFE",
        caption: "ಕಡ್ಡಿ be the person you are — I am madly obsessed with you and you are the one I want to spend my life with.",
        photo: "assets/photos/secondt-date.jpg",
        focus: "50% 20%", // EDIT ME
        tilt: "2.4deg",
        featured: true
      },
      {
        date: "Chapter III",
        stamp: "Third date",
        title: "Third Date Magic",
        caption: "By the third time we met, talking to you already felt like coming home.",
        photo: "assets/photos/thirdt-date.jpg",
        focus: "50% 42%", // EDIT ME
        tilt: "-1.8deg"
      },
      {
        date: "Chapter IV",
        stamp: "Fourth date",
        title: "Little Moments",
        caption: "Four dates in and I was already memorizing the way your eyes light up when you laugh.",
        photo: "assets/photos/fourth-date.jpg",
        focus: "50% 20%", // EDIT ME
        tilt: "2.1deg"
      },
      {
        date: "Chapter V",
        stamp: "Fifth date",
        title: "Us Against The Clock",
        caption: "Hours felt like minutes. Every 'five more minutes' turned into another hour together.",
        photo: "assets/photos/fifth-date.jpg",
        focus: "50% 38%", // EDIT ME
        tilt: "-2.6deg"
      },
      {
        date: "Chapter VI",
        stamp: "Sixth date",
        title: "My Safe Place",
        caption: "No matter how chaotic the week got, one smile from you fixed everything.",
        photo: "assets/photos/sixth-date.jpg",
        focus: "50% 20%", // EDIT ME
        tilt: "1.7deg"
      },
      {
        date: "Chapter VII",
        stamp: "Seventh date",
        title: "Golden Memories",
        caption: "Seventh date, endless inside jokes, and falling even harder than the first time.",
        photo: "assets/photos/seventh-date.jpg",
        focus: "50% 20%", // EDIT ME
        tilt: "-1.5deg"
      },
      {
        date: "Chapter VIII",
        stamp: "Eighth date",
        title: "And Still Counting...",
        caption: "Eight dates down, a whole lifetime of dates to go, ಕಡ್ಡಿ.",
        photo: "assets/photos/eight-date.jpg",
        focus: "50% 20%", // EDIT ME
        tilt: "2.5deg"
      }
    ],

    /**
     * Special featured story section for Mysore
     */
    specialPlace: {
      badge: "Special Chapter",
      title: "Mysore & Us",
      subtitle: "Where every street felt softer because your hand was in mine.",
      story: "Mysore will never just be a city on a map to me anymore. Between the quiet evening breeze, the golden lights, and your non-stop teasing, it became a piece of my heart. No matter how many places we travel to in the future, Mysore will always hold that one-of-a-kind magic we shared together.",
      photos: [
        {
          src: "assets/photos/tenth-date.jpg",
          focus: "50% 30%", // EDIT ME
          caption: "Golden hour vibes & our favorite selfie"
        },
        {
          src: "assets/photos/nigth-date.jpg",
          fallbackSrcs: ["assets/photos/ninth-date.jpg", "assets/photos/night-date.jpg"],
          focus: "50% 30%", // EDIT ME
          caption: "Wish I could freeze this Mysore evening forever"
        }
      ]
    }
  },

  // --------------------------------------------------------------------------
  // 6. STAGE 3 — PHOTO GALLERY & SCRATCH-TO-REVEAL CARD
  // --------------------------------------------------------------------------
  gallery: {
    sectionTitle: "Moments Frozen in Time",
    sectionSubtitle: "Tap any memory to view it up close, or swipe through our frames.",
    photos: [
      { src: "assets/photos/first-date.jpg", focus: "50% 20%", /* EDIT ME */ caption: "First Date — where everything began ✨", label: "Date 01" },
      { src: "assets/photos/secondt-date.jpg", focus: "50% 20%", /* EDIT ME */ caption: "Second Date — love of my life 💖", label: "Date 02" },
      { src: "assets/photos/thirdt-date.jpg", focus: "50% 42%", /* EDIT ME */ caption: "Third Date — couldn't stop smiling", label: "Date 03" },
      { src: "assets/photos/fourth-date.jpg", focus: "50% 20%", /* EDIT ME */ caption: "Fourth Date — my favorite view is always you", label: "Date 04" },
      { src: "assets/photos/fifth-date.jpg", focus: "50% 38%", /* EDIT ME */ caption: "Fifth Date — 'just five more minutes!'", label: "Date 05" },
      { src: "assets/photos/sixth-date.jpg", focus: "50% 20%", /* EDIT ME */ caption: "Sixth Date — pure comfort & chaos", label: "Date 06" },
      { src: "assets/photos/seventh-date.jpg", focus: "50% 20%", /* EDIT ME */ caption: "Seventh Date — golden memories with ಕಡ್ಡಿ", label: "Date 07" },
      { src: "assets/photos/eight-date.jpg", focus: "50% 20%", /* EDIT ME */ caption: "Eighth Date — still crushing on you daily", label: "Date 08" }
    ],
    scratchCard: {
      title: "One Secret Polaroid",
      instruction: "Rub gently with your finger or cursor to reveal ✨",
      photo: "assets/photos/secondt-date.jpg",
      focus: "50% 20%", // EDIT ME
      // TODO: Replace with your personal secret caption!
      secretCaption: "No matter how old we get, you'll always be my little ಕಡ್ಡಿ. Forever & always. 💌"
    }
  },

  // --------------------------------------------------------------------------
  // 7. STAGE 4 — 12 REASONS I LOVE YOU (Includes 3 inside-joke reasons)
  // --------------------------------------------------------------------------
  reasons: {
    sectionTitle: "12 Reasons I Love You",
    sectionSubtitle: "Tap each heart to uncover a piece of why you mean the world to me.",
    completionMessage: "You found all 12! Still, 12 isn't even 1% of why I love you, ಕಡ್ಡಿ 💖",
    items: [
      "1. The way your eyes light up the second you talk about something you love.",
      "2. How 'Five more minutes' with you somehow turns into two whole hours — and I never want it to end. (Inside joke #1 ⏰)",
      "3. Your adorable dramatic face whenever you declare 'Not my fault!' after starting chaos. (Inside joke #2 😌)",
      "4. Because when I panic over silly things, your 'Bro, relax' instantly calms my entire world down. (Inside joke #3 🫶)",
      "5. The softness in your voice when you're sleepy and still refuse to hang up.",
      "6. How you make ordinary walks and boring errands feel like my favorite movie scenes.",
      "7. Your kindness — the quiet, genuine way you care about the people lucky enough to know you.",
      "8. The way you look at me when you think I'm not noticing.",
      "9. How being called 'Dumma' by you somehow feels like the sweetest nickname on earth.",
      "10. Your strength on hard days and how fiercely you still keep smiling.",
      "11. Because every future plan in my head automatically has you standing right next to me.",
      "12. Simply because you are ಕಡ್ಡಿ — my everything, my best friend, and the love of my life."
    ]
  },

  // --------------------------------------------------------------------------
  // 8. STAGE 5 — "HOW WELL DO YOU KNOW US?" MINI QUIZ
  // --------------------------------------------------------------------------
  quiz: {
    sectionTitle: "How Well Do You Know Us?",
    sectionSubtitle: "5 quick questions about us. No wrong answers in spirit — just cute memories!",
    questions: [
      {
        question: "Q1. Where did we meet first?",
        options: [
          "A cafe",
          "Temple",
          "A park",
          "A movie theatre"
        ],
        correctIndex: 1, // B) Temple (FINAL)
        correctReply: "Yesss! You remember everything 😍",
        wrongReply: "Seriously? 😤 We met at the temple! Moving on..."
      },
      {
        question: "Q2. What was my first reaction when I saw you?", // EDIT ME
        options: [
          "I smiled nonstop",
          "I forgot what to say",
          "I felt shy",
          "I couldn't stop looking"
        ],
        correctIndex: 0, // A or B // EDIT ME
        correctReply: "You know me too well 💓",
        wrongReply: "Wrong, but I'll let it slide because you're cute 😘"
      },
      {
        question: "Q3. What is my favorite thing to eat when we go out?", // EDIT ME
        options: [
          "Masala Dosa",
          "Momos",
          "Pani Puri",
          "Ice Cream"
        ],
        correctIndex: 2, // C (position C) // EDIT ME
        correctReply: "You know me too well 🍗",
        wrongReply: "Ouch. After all this time? 😭"
      },
      {
        question: "Q4. What is our favorite inside joke?", // EDIT ME
        options: [
          "\"Five more minutes\"",
          "\"Not my fault\"",
          "\"Bro, relax\"",
          "\"Who asked you?\""
        ],
        correctIndex: 0, // A (position A) // EDIT ME
        correctReply: "Haha, our classic! 😂",
        wrongReply: "Did you just forget our own joke? 🤦"
      },
      {
        question: "Q5. What is my favorite thing about you?", // EDIT ME
        options: [
          "Your smile",
          "Your eyes",
          "Your kindness",
          "Everything"
        ],
        correctIndex: 3, // D) Everything // EDIT ME
        correctReply: "Always the right answer 💖",
        wrongReply: "Okay, technically all of them are right, so you win anyway 😉"
      }
    ],
    scoreMessages: {
      perfect: "Perfect score! You know us better than I know myself. I love you! 🥰",
      great: "So close! You're basically a love expert 💕",
      playful: "Hmm... we need more dates to refresh your memory 😏💖"
    }
  },

  // --------------------------------------------------------------------------
  // 9. STAGE 6 — OUR MAP (No external API, custom illustrated SVG map)
  // --------------------------------------------------------------------------
  map: {
    sectionTitle: "Our Little Map of Memories",
    sectionSubtitle: "Tap each glowing pin to revisit where we left pieces of our hearts.",
    pins: [
      {
        id: "temple",
        name: "First Temple",
        tag: "Where it started",
        x: 22,
        y: 34,
        date: "First Met",
        memory: "The moment everything began — stealing glances while pretending to stay calm.",
        photo: "assets/photos/first-date.jpg",
        focus: "50% 20%" // EDIT ME
      },
      {
        id: "cafe",
        name: "Our Cozy Spot",
        tag: "Pani Puri & Talks",
        x: 44,
        y: 56,
        date: "Third Date",
        memory: "Laughing over plates of pani puri and refusing to leave until the sky turned midnight.",
        photo: "assets/photos/thirdt-date.jpg",
        focus: "50% 20%" // EDIT ME
      },
      {
        id: "mysore",
        name: "Mysore",
        tag: "Golden Escape",
        x: 34,
        y: 78,
        date: "Special Trip",
        memory: "Palace lights, quiet roads, and the moment I knew I wanted every trip to be with you.",
        photo: "assets/photos/sixth-date.jpg",
        focus: "50% 20%" // EDIT ME
      },
      {
        id: "evening-spot",
        name: "Sunset Bench",
        tag: "Five More Minutes",
        x: 68,
        y: 42,
        date: "Fifth Date",
        memory: "Our favorite corner to watch the sky fade from pink to gold while holding hands.",
        photo: "assets/photos/fifth-date.jpg",
        focus: "50% 20%" // EDIT ME
      },
      {
        id: "next-adventure",
        name: "Next adventure ✈️",
        tag: "Coming Soon",
        x: 82,
        y: 22,
        date: "Our Promise",
        memory: "Wherever we go next — mountains, beaches, or a midnight drive — I promise to make it unforgettable. Pack your favorite smile! ✨",
        photo: "assets/photos/eight-date.jpg",
        focus: "50% 20%", // EDIT ME
        isFuture: true
      }
    ]
  },

  // --------------------------------------------------------------------------
  // 10. STAGE 7 — OPEN WHEN... LETTERS
  // --------------------------------------------------------------------------
  openWhen: {
    sectionTitle: "Open When...",
    sectionSubtitle: "Four little sealed promises for the days when I'm not right next to you.",
    envelopes: [
      {
        title: "Open when you miss me",
        badge: "Tap to unseal",
        icon: "💌",
        message: "Close your eyes for five seconds, ಕಡ್ಡಿ. Remember the sound of my laugh, the warmth of holding my hand, and know that wherever I am right now, you're probably already on my mind too. Text me a heart — I'm always just one call away."
      },
      {
        title: "Open when you're sad",
        badge: "Tap to unseal",
        icon: "🌧️",
        message: "Hey, take a deep breath. Whatever feels heavy today doesn't get to break your sparkle. You don't have to carry it alone — hand half of it to me. Let me bring you comfort food, listen without fixing, and remind you how deeply loved you are."
      },
      {
        title: "Open when you need a laugh",
        badge: "Tap to unseal",
        icon: "😂",
        message: "Reminder: You once said 'Five more minutes' and we stayed for two hours. Also, 'Not my fault' is legally not a valid defense anymore. Now go look in the mirror and try not to smile at how cute you look when you're annoyed at Dumma!"
      },
      {
        title: "Open when you can't sleep",
        badge: "Tap to unseal",
        icon: "🌙",
        message: "Put your phone down right after reading this, silly. Imagine we're stargazing under a quiet Mysore sky with zero alarms tomorrow. You are safe, you are cherished, and tomorrow is another day I get to love you. Goodnight, my ಕಡ್ಡಿ."
      }
    ]
  },

  // --------------------------------------------------------------------------
  // 11. STAGE 8 — VOICE NOTE & VIDEO MESSAGE
  // --------------------------------------------------------------------------
  media: {
    sectionTitle: "Just For Your Ears & Eyes",
    sectionSubtitle: "Something personal I wanted you to hear directly from me.",
    voicePrompt: "Press play, I recorded this for you 🎧", // EDIT ME
    voiceCaption: "A little message from Dumma — best heard with earphones on.", // EDIT ME
    voiceEndedLine: "I meant every word 💖", // EDIT ME
    videoTitle: "A Special Video Surprise 🎬",
    videoCaption: "Tap play whenever you're ready."
  },

  // --------------------------------------------------------------------------
  // 12. STAGE 9 — THE LOVE LETTER (Wax seal + Typewriter)
  // --------------------------------------------------------------------------
  loveLetter: {
    sectionTitle: "A Letter From My Heart",
    sealLabel: "Tap the wax seal to open",
    salutation: "My dearest ಕಡ್ಡಿ,",
    // Replace or customize this letter anytime!
    paragraphs: [
      "Happy Birthday, Niveditha. Writing this feels small compared to everything I feel when I look at you, yet I wanted to freeze this moment in words you can come back to whenever you want.",
      "From the very first day, you brought a kind of light into my life I didn't even know I was waiting for. With you, even silence feels warm, even ordinary days feel worth celebrating, and every version of the future looks brighter because you are in it.",
      "Thank you for being effortlessly you — for your laughter, your patience, your little dramas, and the endless love you give without even realizing it. You are my favorite person, my safe place, and the one I want beside me through every season ahead.",
      "May this year bring you everything your gentle heart deserves — peace, magic, laughter, and a thousand more memories for us to make together."
    ],
    signOffPrefix: "Madly & forever yours,",
    signOffName: "Dumma 💖",
    kannadaLine: "ನೀನು ನನ್ನ ಜೀವನ", // EDIT ME
    kannadaMeaning: "You are my life" // EDIT ME
  },

  // --------------------------------------------------------------------------
  // 13. STAGE 10 — FINAL SURPRISE & KEEPSAKE
  // --------------------------------------------------------------------------
  finale: {
    starPrompt: "ಕಡ್ಡಿ, this is for you...",
    giftButtonLabel: "Tap to open your gift 🎁",
    birthdayHeadline: "Happy Birthday Niveditha! 🎂",
    birthdaySubhead: "December 9 — The day the stars sent you here.",
    doctorBirthdayLine: "Happy Birthday, future Dr. ಕಡ್ಡಿ 🦷💖", // EDIT ME
    cakeHint: "Blow into your mic or tap the flames to make a wish ✨",
    wishMessage: "Make a wish ✨",
    wishSubtext: "Every wish you make, I'll spend my life helping it come true.",
    // TODO: Replace with your real-life reveal line!
    realLifeReveal: "Turn around 😉 Your real gift is waiting right beside you.",
    keepsakeTitle: "Happy Birthday, ಕಡ್ಡಿ 💖 Here's to many more years together,",
    keepsakeSubtitle: "Whenever you miss today, come right back here and press replay.",
    slideshowTitle: "Us, Through Every Frame ✨",
    replayLabel: "Replay Our Story ↺",
    footerSignature: "Made with love by Dumma"
  },

  // --------------------------------------------------------------------------
  // 14. HIDDEN EASTER EGGS
  // --------------------------------------------------------------------------
  easterEggs: {
    footerTapCount: 5,
    // TODO: Customize your secret 5-tap footer message!
    footerSecretMessage: "Secret unlocked! 🤫 Even after 100 birthdays, I'll still fall for you like it's our first date. — Dumma 💖",
    secretKeyword: "kaddi",
    keywordToast: "Heart rain activated for my ಕಡ್ಡಿ! 💕🌧️",
    hiddenStarTitle: "You found the hidden star! ⭐",
    hiddenStarMessage: "Bonus promise: One unlimited pani puri + Mysore date voucher, redeemable whenever you say the word! 🎟️💖",
    hiddenStarPhoto: "assets/photos/fourth-date.jpg",
    hiddenStarFocus: "50% 20%" // EDIT ME
  },

  // --------------------------------------------------------------------------
  // 15. SURPRISE PACK — PHASE 1: WISH LANTERNS
  // --------------------------------------------------------------------------
  wishLanterns: {
    enabled: true, // EDIT ME (set false to skip this section)
    eyebrow: "Surprise I · Sky Lanterns", // EDIT ME
    sectionTitle: "Make a wish, ಕಡ್ಡಿ ✨", // EDIT ME
    sectionSubtitle: "Write a quiet wish and release it into our midnight sky.", // EDIT ME
    inputPlaceholder: "Type your birthday wish...", // EDIT ME
    buttonLabel: "Release 🏮", // EDIT ME
    afterReleaseLine: "I'll try my best to make every one come true 💖", // EDIT ME
    pastHeader: "Wishes floating among the stars:", // EDIT ME
    emptyNote: "Your sky is waiting for your very first wish ✨", // EDIT ME
    storageKey: "nv_wish_lanterns_v1" // EDIT ME
  },

  // --------------------------------------------------------------------------
  // 18. SURPRISE PACK — PHASE 4: PHOTO PUZZLE (3x3 Sliding Puzzle)
  // --------------------------------------------------------------------------
  photoPuzzle: {
    enabled: true, // EDIT ME (set false to skip this section)
    eyebrow: "Surprise IV · Memory Puzzle", // EDIT ME
    sectionTitle: "Piece Us Together 🧩", // EDIT ME
    sectionSubtitle: "Tap any tile next to the open space to slide our Mysore memory back together.", // EDIT ME
    photo: "assets/photos/tenth-date.jpg", // EDIT ME
    focus: "50% 30%", // EDIT ME
    skipDelaySeconds: 60, // EDIT ME
    skipButtonLabel: "Skip Puzzle →", // EDIT ME
    shuffleButtonLabel: "Shuffle ↺", // EDIT ME
    completeMessage: "Every piece of my life fits with you 🧩" // EDIT ME
  },

  // --------------------------------------------------------------------------
  // 19. SURPRISE PACK — PHASE 5: OUR STARS (N + V + Heart Constellation)
  // --------------------------------------------------------------------------
  ourStars: {
    enabled: true, // EDIT ME (set false to skip this section)
    eyebrow: "Surprise V · Written In The Sky", // EDIT ME
    meetDate: null, // Optional e.g. "2024-10-14" — if null, uses her birthday // EDIT ME
    meetTitle: "The sky on the night we met", // EDIT ME
    birthdayTitle: "The sky on your birthday", // EDIT ME
    sectionSubtitle: "Every bright star in this midnight sky spells a piece of you.", // EDIT ME
    caption: "These stars are yours.", // EDIT ME
    dateLabelPrefix: "Celestial Chart ·" // EDIT ME
  },

  // --------------------------------------------------------------------------
  // 20. SURPRISE PACK — PHASE 6: MY PROMISES (19 Promises Checklist)
  // --------------------------------------------------------------------------
  promises: {
    enabled: true, // EDIT ME (set false to skip this section)
    eyebrow: "Surprise VI · Signed With Love", // EDIT ME
    sectionTitle: "19 promises for your 19th year", // EDIT ME
    sectionSubtitle: "Tap the ones you want to hold me to — every tick is a promise locked in.", // EDIT ME
    countSuffix: "promises sealed 💖", // EDIT ME
    items: [ // EDIT ME (19 sweet & playful promises)
      "Always give you 'five more minutes' whenever you ask.",
      "Never stay mad at you past midnight.",
      "Always share the last bite of pani puri (even if I want it).",
      "Send you good-morning and good-night texts without fail.",
      "Listen first without trying to fix everything.",
      "Surprise you with pink flowers on completely random Tuesdays.",
      "Hold your hand tighter whenever crowds feel noisy.",
      "Always take your side in public (and tease you only in private).",
      "Plan at least one Mysore-style getaway every year.",
      "Take 100 photos of you until we get the exact angle you love.",
      "Keep all your silly voice notes and inside jokes safe.",
      "Never complain when you steal my hoodie or jacket.",
      "Bring you hot chocolate whenever you're having a rough day.",
      "Celebrate your smallest wins like they're world records.",
      "Remind you how beautiful you are even on sleepy mornings.",
      "Dance with you in the kitchen even when there's no music.",
      "Always be honest with you, gently and kindly.",
      "Spend every birthday making you feel like the luckiest girl.",
      "Keep choosing you, every single day of year 19 and beyond."
    ],
    storageKey: "nv_promises_v1" // EDIT ME
  },

  // --------------------------------------------------------------------------
  // 23. SURPRISE PACK — PHASE 9: SELFIE BOOTH (Browser-only, Optional Camera)
  // --------------------------------------------------------------------------
  selfieBooth: {
    enabled: true, // EDIT ME (set false to skip this section)
    eyebrow: "Surprise IX · Birthday Queen", // EDIT ME
    sectionTitle: "Birthday Selfie Booth 📸", // EDIT ME
    sectionSubtitle: "Snap a quick birthday selfie with a crown & sparkles — stays 100% private on your device.", // EDIT ME
    openCameraLabel: "Turn On Camera 📸", // EDIT ME
    snapLabel: "Take Selfie ✨", // EDIT ME
    retakeLabel: "Retake ↺", // EDIT ME
    downloadLabel: "Save Photo 📥", // EDIT ME
    frameCaption: "Birthday Queen 👑 · ಕಡ್ಡಿ", // EDIT ME
    downloadFilename: "birthday-selfie-kaddi.png" // EDIT ME
  },

  // --------------------------------------------------------------------------
  // 24. FINAL SURPRISE WISHES ("For You, On Your Day")
  // --------------------------------------------------------------------------
  birthdayWishesEnabled: true, // EDIT ME (set false to hide this final birthday wishes section)

  birthdayWishes: {
    eyebrow: "For You, On Your Day", // EDIT ME
    openingLine: "One more thing, ಕಡ್ಡಿ...", // EDIT ME
    nextButtonLabel: "Next 💖", // EDIT ME
    kannadaBlessing: "ಹುಟ್ಟುಹಬ್ಬದ ಶುಭಾಶಯಗಳು, ನನ್ನ ಜೀವವೇ", // EDIT ME
    kannadaBlessingEnglish: "Happy birthday, my life", // EDIT ME
    cakeFallbackTitle: "Make a wish ✨", // EDIT ME
    cakeFallbackButton: "Blow Out Candle 🕯️", // EDIT ME
    giantHeadline: "Happy Birthday, Niveditha 💖", // EDIT ME
    voiceTitle: "Press play, I recorded this for you 🎧", // EDIT ME
    voiceSubtitle: "Turn the volume up a little — this one is straight from my heart.", // EDIT ME
    realGiftLine: "Your real gift is waiting for you 🎁", // Optional (set "" to hide) // EDIT ME
    endTitle: "Happy Birthday, ಕಡ್ಡಿ 💖 Here's to many more years together.", // EDIT ME
    endSignature: "Made with love by Dumma.", // EDIT ME
    replayButtonLabel: "Replay our story", // EDIT ME
    keepForeverLabel: "Keep this forever 💌", // EDIT ME
    wishes: [ // EDIT ME (6 big wishes shown one at a time)
      {
        title: "Happy 19th Birthday, my love", // EDIT ME
        text: "Nineteen years ago the world got its most beautiful gift, and two years ago I got to meet her.", // EDIT ME
        photo: "assets/her/11-date.jpg", // EDIT ME
        focus: "50% 25%" // EDIT ME
      },
      {
        title: "May your smile never fade", // EDIT ME
        text: "Whatever comes, I want to be the reason you laugh the most.", // EDIT ME
        photo: "assets/her/12-date.jpg", // EDIT ME
        focus: "50% 25%" // EDIT ME
      },
      {
        title: "May all your dreams come true", // EDIT ME
        text: "Dream big, ಕಡ್ಡಿ. I will be right behind you, holding your hand.", // EDIT ME
        photo: "assets/her/13-date.jpg", // EDIT ME
        focus: "50% 25%" // EDIT ME
      },
      {
        title: "Thank you for being you", // EDIT ME
        text: "For your patience, your teasing, and your love. I am a better person because of you.", // EDIT ME
        photo: "assets/her/14-date.jpg", // EDIT ME
        focus: "50% 25%" // EDIT ME
      },
      {
        title: "My promise to you", // EDIT ME
        text: "I will stand by you in every happy day and every hard day.", // EDIT ME
        photo: "assets/her/15-date.jpg", // EDIT ME
        focus: "50% 25%" // EDIT ME
      },
      {
        title: "Forever", // EDIT ME
        text: "Life after life, I want it to be you.", // EDIT ME
        photo: "assets/her/16-date.jpg", // EDIT ME
        focus: "50% 25%" // EDIT ME
      }
    ]
  },

  // --------------------------------------------------------------------------
  // 24.5 DUMMA'S KAVITE ("ಕಡ್ಡಿಗಾಗಿ ನನ್ನ ಕವಿತೆ 💌")
  // --------------------------------------------------------------------------
  kaviteEnabled: true, // EDIT ME (set false to hide Dumma's Kavite)

  kavite: {
    eyebrow: "Chapter IV · Written From My Heart", // EDIT ME
    sectionTitle: "ಕಡ್ಡಿಗಾಗಿ ನನ್ನ ಕವಿತೆ 💌", // EDIT ME
    sectionSubtitle: "A poem for you, from Dumma", // EDIT ME
    audioSrc: "assets/kavite.mp3", // Optional voice recitation of the poem // EDIT ME
    audioPlayLabel: "Listen to Dumma read it ▶", // EDIT ME
    audioPauseLabel: "Pause reading ⏸", // EDIT ME
    toggleKannadaOnlyLabel: "Kannada only", // EDIT ME
    toggleShowEnglishLabel: "Read in English", // EDIT ME
    versesHeading: "One-Line Verses From My Heart", // EDIT ME
    mainPoem: [ // EDIT ME (Main stanza shown line by line with ink-bloom reveal)
      {
        kannada: "ನಿನ್ನ ಕಣ್ಣಲ್ಲಿ ನನ್ನ ಕನಸುಗಳು ಮನೆ ಮಾಡಿವೆ,", // EDIT ME
        english: "My dreams have made a home in your eyes." // EDIT ME
      },
      {
        kannada: "ನಿನ್ನ ನಗುವಲ್ಲಿ ನನ್ನ ದಿನಗಳು ಬೆಳಗುತ್ತವೆ,", // EDIT ME
        english: "My days shine in your smile." // EDIT ME
      },
      {
        kannada: "ಎಷ್ಟು ಜನ್ಮ ಬಂದರೂ ನಿನ್ನ ಕೈ ಬಿಡೆನು,", // EDIT ME
        english: "Through however many lifetimes, I will never let go of your hand." // EDIT ME
      },
      {
        kannada: "ನೀನೇ ನನ್ನ ಪ್ರೀತಿ, ನೀನೇ ನನ್ನ ಬದುಕು.", // EDIT ME
        english: "You are my love, you are my life." // EDIT ME
      }
    ],
    verses: [ // EDIT ME (Single-line verse cards shown one at a time in the carousel)
      {
        kannada: "ನೀನು ನನ್ನ ಜೀವನದ ಮೊದಲ ಕವಿತೆ, ನೀನೇ ನನ್ನ ಕೊನೆಯ ಕವಿತೆ.", // EDIT ME
        english: "You are the first poem of my life, and you are my last." // EDIT ME
      },
      {
        kannada: "ನಿನ್ನ ನಗುವಿನಲ್ಲಿ ನನ್ನ ಜಗತ್ತು ಅರಳುತ್ತದೆ.", // EDIT ME
        english: "My whole world blossoms in your smile." // EDIT ME
      },
      {
        kannada: "ಕಡ್ಡಿ, ನೀನು ಜೊತೆಗಿದ್ದರೆ ಸಾಕು, ಬೇರೇನೂ ಬೇಡ.", // EDIT ME
        english: "Kaddi, if you are with me, that is enough. I need nothing else." // EDIT ME
      },
      {
        kannada: "ದೇವಸ್ಥಾನದ ಆ ಮೊದಲ ಭೇಟಿ, ನನ್ನ ಹೃದಯದಲ್ಲಿ ದೀಪವಾಗಿ ಉರಿಯುತ್ತಿದೆ.", // EDIT ME
        english: "That first meeting at the temple burns like a lamp in my heart." // EDIT ME
      },
      {
        kannada: "ಜನ್ಮ ಜನ್ಮಕ್ಕೂ ನೀನೇ ನನ್ನವಳು.", // EDIT ME
        english: "Life after life, you are mine." // EDIT ME
      },
      {
        kannada: "ಹುಟ್ಟುಹಬ್ಬದ ಶುಭಾಶಯಗಳು, ನನ್ನ ಜೀವವೇ.", // EDIT ME
        english: "Happy birthday, my life." // EDIT ME
      }
    ],
    signOff: {
      kannada: "- ನಿನ್ನ ಡುಮ್ಮ", // EDIT ME
      english: "Yours, Dumma" // EDIT ME
    }
  },

  // --------------------------------------------------------------------------
  // 24B. THEN & NOW ("From little ಕಡ್ಡಿ to my ಕಡ್ಡಿ")
  //      Auto-generated from assets/then-now/ via tools/generate-photo-list.py
  // --------------------------------------------------------------------------
  thenNowEnabled: true, // EDIT ME (set false to hide Then & Now)

  thenNowMeta: {
    eyebrow: "Chapter IV · Growing With You", // EDIT ME
    sectionTitle: "From little ಕಡ್ಡಿ to my ಕಡ್ಡಿ", // EDIT ME
    sectionSubtitle: "I wish I had known you then. I'm so grateful I know you now.", // EDIT ME
    transitionMode: "slider", // EDIT ME ("slider" | "morph" | "flip")
    vintageThen: false, // EDIT ME (true applies light sepia 0.08 warm tone on childhood photos)
    showAges: false, // EDIT ME (set true to show age labels on cards, strip, and lightbox)
    nowBadgeLabel: "Now, 19", // EDIT ME
    tapToReplayLabel: "Tap to replay ✨", // EDIT ME (used in morph mode)
    flipHintLabel: "Tap photo to flip ↻", // EDIT ME (used in flip mode)
    viewFullscreenLabel: "Compare fullscreen 🔍", // EDIT ME
    closingLine: "Every version of you is my favorite. 💖", // EDIT ME
    kannadaLine: "ನೀನು ಹೇಗೆ ಬೆಳೆದರೂ ನನಗೆ ನನ್ನ ಕಡ್ಡಿ", // EDIT ME
    kannadaMeaning: "However you grow, you are my Kaddi" // EDIT ME
  },

  thenNow: [ // EDIT ME (auto-generated from assets/then-now/)
    {
      then: "assets/then-now/01-then.jpg", // EDIT ME
      now: "", // EDIT ME (add NN-now photo when ready)
      caption: "Even then, that little smile was my favorite.", // EDIT ME
      focusThen: "50% 25%", // EDIT ME
      focusNow: "50% 25%" // EDIT ME
    },
    {
      then: "assets/then-now/02-then.jpg", // EDIT ME
      now: "", // EDIT ME (add NN-now photo when ready)
      caption: "Little ಕಡ್ಡಿ had no idea how deeply she would be loved.", // EDIT ME
      focusThen: "50% 25%", // EDIT ME
      focusNow: "50% 25%" // EDIT ME
    },
    {
      then: "assets/then-now/03-then.jpg", // EDIT ME
      now: "", // EDIT ME (add NN-now photo when ready)
      caption: "Every chapter made you even brighter, ಕಡ್ಡಿ.", // EDIT ME
      focusThen: "50% 25%", // EDIT ME
      focusNow: "50% 25%" // EDIT ME
    }
  ],

  // --------------------------------------------------------------------------
  // 24C. FUTURE DR. ಕಡ್ಡಿ 🦷 (Celebrating Her Dream of Becoming a Dentist)
  // --------------------------------------------------------------------------
  dreamEnabled: true, // EDIT ME (set false to hide Future Dr. ಕಡ್ಡಿ)

  dream: {
    eyebrow: "Chapter IV · Her Dream", // EDIT ME
    dreamTitle: "Future Dr. ಕಡ್ಡಿ 🦷", // EDIT ME
    dreamSubtitle: "The girl with the brightest smile will make a thousand others smile too.", // EDIT ME
    herFullName: "Niveditha V Gowda", // EDIT ME
    dreamStatus: "dreaming", // EDIT ME ("dreaming" | "studying" | "future")
    dreamPhoto: "assets/her/dream.jpg", // EDIT ME
    dreamPhotoFocus: "50% 25%", // EDIT ME
    idBadgeTopLabel: "Future Dentist 🦷", // EDIT ME
    idCodeText: "ID: ಕಡ್ಡಿ-0912", // EDIT ME
    idCaption: "The smile that will make the whole world smile.", // EDIT ME
    nameplateText: "Dr. Niveditha V Gowda, BDS", // EDIT ME
    nameplateSubtitle: "Reserved for the future. I'm already so proud.", // EDIT ME
    journeyThumb: "assets/then-now/01-then.jpg", // EDIT ME (childhood thumbnail for milestone 1)
    journeyMilestones: [ // EDIT ME
      { icon: "🎒", title: "Little ಕಡ್ಡಿ", desc: "A girl with big dreams", useThumb: true },
      { icon: "📚", title: "Working hard", desc: "Late nights, long days, never giving up" },
      { icon: "🦷", title: "Dr. ಕಡ್ಡಿ", desc: "Healing smiles, one patient at a time" }
    ],
    prescriptionHeader: "Dr. ಕಡ್ಡಿ's Birthday Prescription ℞", // EDIT ME
    prescriptionPatient: "Patient: Dumma", // EDIT ME
    prescriptionTapHint: "Tap to unfold prescription ℞", // EDIT ME
    prescriptionLines: [ // EDIT ME
      "Smile: at least 100 times a day",
      "Hugs: one long hug, twice daily",
      "Laughter: unlimited, no side effects",
      "Dumma: take daily, forever 😄"
    ],
    prescriptionSigned: "Prescribed with love by Dumma", // EDIT ME
    closingLine: "Whatever you become, I'll be your biggest fan, and your first patient 😄.", // EDIT ME
    kannadaLine: "ನಿನ್ನ ಕನಸು ನನ್ನ ಕನಸು", // EDIT ME
    kannadaMeaning: "Your dream is my dream", // EDIT ME
    easterKeyword: "doctor", // EDIT ME
    easterToast: "Dr. Kaddi is on duty 💖" // EDIT ME
  },

  // --------------------------------------------------------------------------
  // 25. HER GALLERY ("Just You, ಕಡ್ಡಿ 🌸" — Auto-generated from assets/her/)
  // --------------------------------------------------------------------------
  herGalleryEnabled: true, // EDIT ME (set false to hide Her Gallery)

  herGalleryMeta: {
    eyebrow: "Chapter IV · Just For You", // EDIT ME
    sectionTitle: "Just You, ಕಡ್ಡಿ 🌸", // EDIT ME
    sectionSubtitle: "Every photo of you is my favorite.", // EDIT ME
    dividerIcon: "eiffel", // EDIT ME ("eiffel" | "heart")
    showMoodPills: true, // EDIT ME (set false to hide mood pills)
    slideshowLabel: "Slideshow ▶", // EDIT ME
    slideshowPlayingLabel: "Pause Slideshow ⏸", // EDIT ME
    lightboxSlideshowLabel: "Play slideshow ▶", // EDIT ME
    lightboxPauseLabel: "Pause slideshow ⏸", // EDIT ME
    lightboxCounterTemplate: "{current} of {total}", // EDIT ME
    slideshowIntervalMs: 3600, // EDIT ME
    favoriteEmptyText: "You picked 0 favorites 💖", // EDIT ME
    favoriteOneTemplate: "You picked 1 favorite 💖", // EDIT ME
    favoriteManyTemplate: "You picked {count} favorites 💖", // EDIT ME
    openedMilestoneCount: 5, // EDIT ME
    openedMilestoneMessage: "I could look at you forever", // EDIT ME
    closingLine: "And these are only a few of the reasons I fell for you 💖", // EDIT ME
    favoritesStorageKey: "nv_her_gallery_favorites_v1" // EDIT ME
  },

  herGallery: [ // EDIT ME (auto-generated from assets/her/)
    {
      file: "assets/her/11-date.jpg", // EDIT ME
      caption: "My favorite smile in the whole world 🌸", // EDIT ME
      focus: "50% 25%", // EDIT ME
      mood: "Smile", // EDIT ME
      size: "large" // EDIT ME
    },
    {
      file: "assets/her/12-date.jpg", // EDIT ME
      caption: "Somehow you make every ordinary moment glow ✨", // EDIT ME
      focus: "50% 25%", // EDIT ME
      mood: "Candid", // EDIT ME
      size: "medium" // EDIT ME
    },
    {
      file: "assets/her/13-date.jpg", // EDIT ME
      caption: "Just you being effortlessly breathtaking 💖", // EDIT ME
      focus: "50% 25%", // EDIT ME
      mood: "Traditional", // EDIT ME
      size: "small" // EDIT ME
    },
    {
      file: "assets/her/14-date.jpg", // EDIT ME
      caption: "The face I never get tired of looking at 🥹", // EDIT ME
      focus: "50% 25%", // EDIT ME
      mood: "Smile", // EDIT ME
      size: "small" // EDIT ME
    },
    {
      file: "assets/her/15-date.jpg", // EDIT ME
      caption: "Pure sunshine wrapped in human form ☀️", // EDIT ME
      focus: "50% 25%", // EDIT ME
      mood: "Candid", // EDIT ME
      size: "medium" // EDIT ME
    },
    {
      file: "assets/her/16-date.jpg", // EDIT ME
      caption: "Pretty, chaotic, and completely mine 💕", // EDIT ME
      focus: "50% 25%", // EDIT ME
      mood: "Smile", // EDIT ME
      size: "medium" // EDIT ME
    },
    {
      file: "assets/her/17-date.jpg", // EDIT ME
      caption: "One glance at this and my whole day is better 🌷", // EDIT ME
      focus: "50% 25%", // EDIT ME
      mood: "Traditional", // EDIT ME
      size: "small" // EDIT ME
    },
    {
      file: "assets/her/18-date.jpg", // EDIT ME
      caption: "Softest heart, brightest eyes, sweetest ಕಡ್ಡಿ ✨", // EDIT ME
      focus: "50% 25%", // EDIT ME
      mood: "Candid", // EDIT ME
      size: "large" // EDIT ME
    },
    {
      file: "assets/her/19-date.jpg", // EDIT ME
      caption: "Captured proof that angels actually walk around 💫", // EDIT ME
      focus: "50% 25%", // EDIT ME
      mood: "Smile", // EDIT ME
      size: "large" // EDIT ME
    }
  ],

  // --------------------------------------------------------------------------
  // 26. EXTRA — TIME-AWARE GREETING
  // --------------------------------------------------------------------------
  timeGreeting: {
    enabled: false, // EDIT ME (set true to show greeting line)
    afterMidnight: "Still awake? Good, I'm here 🌙", // 00:00 – 04:59 // EDIT ME
    morning: "Good morning, birthday girl ☀️",      // 05:00 – 11:59 // EDIT ME
    afternoon: "Good afternoon, my sunshine ✨",    // 12:00 – 16:59 // EDIT ME
    evening: ""                                      // 17:00 – 23:59 // EDIT ME
  },

  // --------------------------------------------------------------------------
  // 26. FINAL STEP — SURPRISE MENU (Jump to any unlocked phase)
  // --------------------------------------------------------------------------
  surpriseMenu: {
    enabled: true, // EDIT ME (set false to hide Surprise Menu button)
    title: "Surprise Menu 🎁", // EDIT ME
    subtitle: "Tap any unlocked chapter or surprise below to jump straight there.", // EDIT ME
    lockedHint: "Keep scrolling to unlock", // EDIT ME
    storageKey: "nv_unlocked_stages_v1" // EDIT ME
  },

  // --------------------------------------------------------------------------
  // 27. EIFFEL TOWER FOCUS UPGRADE (Signature Motif & "Our Tower of Wishes")
  // --------------------------------------------------------------------------
  eiffelEnabled: true, // EDIT ME (set false to disable the Eiffel Tower theme completely)
  eiffelIntensity: "subtle", // "subtle" | "rich" (auto-drops to "subtle" on low-end phones) // EDIT ME
  eiffelRealistic: true, // EDIT ME (use realistic PNG/WebP/night backdrop & optional 3D GLB)
  eiffelImage: "assets/paris/eiffel.png", // EDIT ME (transparent Eiffel cutout PNG; auto-detects .webp sibling)
  eiffelWebpImage: "assets/paris/eiffel.webp", // EDIT ME (optional WebP cutout for <picture>)
  eiffelNightImage: "assets/paris/eiffel-night.jpg", // EDIT ME (full Gate night backdrop)
  eiffelModel: "assets/models/eiffel.glb", // EDIT ME (optional 3D GLB model for "Our Tower of Wishes")
  eiffelWishesEnabled: true, // EDIT ME (set false to hide "Our Tower of Wishes 🗼")

  eiffel: {
    groundMist: true, // EDIT ME (soft ground mist & base reflection)
    rotatingBeacon: true, // EDIT ME (subtle rotating beam at top spire)
    sweepDurationMs: 1100, // EDIT ME (golden sweep duration on Gate unlock)
    threeCdnBase: "https://cdn.jsdelivr.net/npm/three@0.169.0", // EDIT ME (pinned Three.js CDN)
    sparkleDots: [ // EDIT ME (percent x/y coordinates aligned to the Eiffel Tower lattice)
      { x: 50, y: 8 },
      { x: 50, y: 18 },
      { x: 48, y: 28 },
      { x: 52, y: 31 },
      { x: 47, y: 41 },
      { x: 53, y: 44 },
      { x: 45, y: 54 },
      { x: 55, y: 55 },
      { x: 40, y: 67 },
      { x: 60, y: 67 },
      { x: 27, y: 86 },
      { x: 73, y: 86 }
    ],
    gateFrenchLine: "Mon amour, entre...", // EDIT ME
    gateEnglishLine: "My love, come in", // EDIT ME
    mysoreToParisLeft: "Mysore", // EDIT ME
    mysoreToParisRight: "Paris", // EDIT ME
    mapFuturePinTitle: "Paris, One Day 🗼", // EDIT ME
    mapFuturePhoto: "assets/paris/eiffel-night.jpg", // EDIT ME
    mapFutureFocus: "50% 42%", // EDIT ME
    mapTeaserLine: "One day, I'll take you to the real one, and I'll hold your hand at the top. Promise. 🗼", // EDIT ME
    postcardTitle: "Carte Postale · Paris", // EDIT ME
    postcardLine: "Wish you were here, with me, always.", // EDIT ME
    postcardStampText: "PARIS", // EDIT ME
    postcardPostmarkText: "MYSORE ♥ PARIS", // EDIT ME
    postcardPhoto: "assets/paris/eiffel-night.jpg", // Optional photo on the vintage postcard // EDIT ME
    postcardPhotoFocus: "50% 42%", // EDIT ME
    loveLetterFrenchSignOff: "Je t'aime, pour toujours", // EDIT ME
    loveLetterFrenchMeaning: "I love you, forever", // EDIT ME
    finaleFrenchLine: "Toujours toi", // EDIT ME
    finaleEnglishMeaning: "Always you", // EDIT ME
    wishesSection: {
      eyebrow: "Parisian Night · Interactive Surprise", // EDIT ME
      sectionTitle: "Our Tower of Wishes 🗼", // EDIT ME
      sectionSubtitle: "Tap the Eiffel Tower to send a golden wish into the night sky.", // EDIT ME
      tapHint: "Tap the tower to light a wish star ✨", // EDIT ME
      counterPrefix: "Wishes sent to the tower:", // EDIT ME
      unlockAtTaps: 3, // EDIT ME
      promiseLine: "One day, I'll take you to the real one, and I'll hold your hand at the top. Promise. 🗼", // EDIT ME
      storageKey: "nv_eiffel_wishes_count_v1" // EDIT ME
    }
  }
};
