// ==========================================
// 🎂 CUSTOMIZE YOUR BIRTHDAY SURPRISE HERE
// Edit the text, names, reasons, photos, and letter below!
// ==========================================

window.BIRTHDAY_CONFIG = {
  // Recipient & Sender details
  recipientName: "AKSHAYA  ",
  senderName: "HANUSH(Kadhalan...!🫶🏻) ",
  turningAge: "18",

  // Background Music Settings
  // Tip: Unoda song MP3 (e.g. "song.mp3") folder-la pottu inga name kudunga!
  // Empty ("")-ah irundha built-in music-box melody play aagum.
  musicFile: "audio1.mpeg",
  musicVolume: 0.65,
  musicStyle: "birthday", // "birthday" (Happy Birthday tune) or "dreamy" (soft chords)

  // Intro & Unwrap Screen
  browserTitle: "For Akshaya — A Birthday Surprise",
  introLabel: "A SURPRISE FOR",
  introSubtext: "made this — just for you.",

  // Scene 2: Bow & Heart
  bowTopText: "a little something, for you",
  bowInstruction: "PULL & RELEASE",

  // Scene 3: Red Reveal
  revealTopText: "make a wish...",
  revealTitle: "Happy Birthday",
  revealBottomText: "to someone worth celebrating",

  // Scene 4: Heart-Bloom Tree
  treeEyebrow: "it's officially your day",
  treeHeadingPrefix: "Happy Birthday,",
  treeSubtext: "and just like that, you're turning",

  // Scene 5: Cake Building
  cakeTopText: "First things first 🎂",
  cakeLoadingText: "Baking something sweet...",
  cakeWishText: "Make a wish ✨",
  cakeTapText: "Tap anywhere to continue",

  // Scene 6: Pop the 5 Balloons
  balloonsTitle: "Pop the balloons 🎈",
  balloonsSubtitle: "5 balloons. Each one holds a reason you're loved. Pop them all 🎈",
  balloonReasons: [
    "Important person nee ❤️🫂",
    "Enna situation vandhaalum un pakkam nikkura person ahh na irupen! 🫂☀️",
    "Un care-ku eppovume naan adimai dhaan! 🥹🫂",
    "Namma chinna chinna sandaigal kooda enakku beautiful memories! 💗✨",
    "Enakku kidaicha best blessing nee dhaan....!! 🫶🏻💚"
  ],
  balloonsFooterText: "...and a thousand more reasons 💛",

  // Scene 6.5: Lots of Photos & Videos Wall (Before Scene 7 Memory Lane)
  // Tip: Ingaye ethana photos/videos venumnaalum add pannikalam (8, 12, 20+ items)!
  // Photo: "pic1.jpg" alladhu { image: "pic1.jpg", caption: "...", position: "50% 25%" }
  // Video: "vedio1.mp4" alladhu { video: "vedio1.mp4", caption: "..." } (auto-play aagum, video audio varadhu)
  collageTitle: "Every Smile, Every Moment 📸",
  collageSubtitle: "So many memories together — tap any photo or video to zoom ✨",
  collageButtonText: "Walk down memory lane →",
  collagePauseBgMusic: false, // true-nu maathuna Scene 6.5-la background music-um stop aagum
  collagePhotos: [
    { image: "1.jpeg", caption: "Always smiling 💛", position: "50% 28%" },
    { image: "5.jpeg", caption: "Unforgettable day ✨", position: "50% 50%" },
    { image: "3.jpeg", caption: "En Idhaiyathin Thunaivi 🫂", position: "48% 30%" },
    { image: "8.jpeg", caption: "Crazy laughs 😂", position: "42% 24%" },
    { image: "4.jpeg", caption: "Favorite snap 📸", position: "42% 44%" },
    { image: "2.jpeg", caption: "Pure happiness ❤️", position: "55% 12%" },
    { image: "6.jpeg", caption: "Forever moments 🌟", position: "50% 18%" },
    { image: "7.jpeg", caption: "Better half 💖", position: "45% 42%" },
    { image: "9.jpeg", caption: "Sweetest memories 🥰", position: "74% 42%" },
    { image: "3.jpeg", caption: "My biggest support 💚", position: "48% 30%" }
  ],

  // Scene 7: Memory Lane Polaroids (3 Images + 2 Videos)
  // Tip: Image add panna image: "file.jpg" use pannunga,
  //      Video add panna video: "file.mp4" use pannunga!
  // (Render aagum podhu empty-ah irundha cute built-in art kaatum)
  memoriesTitle: "A walk down memory lane",
  memoriesSubtitle: "swipe through 💕",
  memoriesButtonText: "Keep going",
  memories: [
    {
      video: "vedio2.mp4",
      caption: "29-Oct-26'",
      theme: "golden"
    },
    {
      image: "7.jpeg",
      caption: "17-Nov-26'",
      theme: "sunset"
    },
    {
      video: "vedio1.mp4",
      caption: "17-Nov-26'",
      theme: "night"
    },
    {
      image: "6.jpeg",
      caption: "28-Nov-26'",
      theme: "cozy"
    },
    
    {
      image: "11.jpeg",
      caption: "29-Nov-26'",
      theme: "roses"
    }
  ],

  // Scene 7.5: Scratch-Off Birthday Coupons (After Memory Lane)
  scratchTitle: "Wait... 3 little surprise for you 🎁",
  scratchSubtitle: "Scratch the gold cards to unlock your surprise ✨",
  scratchButtonText: "Continue →",
  scratchCoupons: [
    {
      text: "I"
    },
    {
      text: "LOVE"
    },
    {
      text: "YOU ❤️🥹"
    }
  ],

  // Scene 8: Love Letter
  letterPreTitle: "One last thing,",
  letterSubTitle: "wrote you a letter.",
  letterTapText: "Tap to open your letter",
  letterGreeting: "Dear Akshaya,",
  letterOpening: "Happy Birthday En kadhaliyee...!❤️",
  letterParagraphs: [
    " En idhayathai kavarndha en kadhali kaga💗❤️:                                                                                       unna pathi yosikadha naal eh ierundhadhu iella..... Nee enna pakuradhu enkitta pesuradhu aprm nmaba spend panna time edhu ellam eh enna mathiduchu....Enala ella feelings um express panna mudiyala ana enaku therinchadhu enna na..... enoda endha life la un place a yarru nenachalum replace panna mudiyadhu unoda happiness dha enoda happpiness ah mariduchu... unkooda ierundha andha chinna chinna moments la enoda lifetime momories ah mariduchu...Na enna solla varen na 'AKSHAYA I DONT NEED A PERFECT LIFE ALL I NEED IS A BEAUTIFUL LIFE WITH YOU'.....!!"
  ],
  letterClosing: "Epadiku alavilla kadhalai un meedhu katta kathu ierukum un kadhalan....!!❤️🥹🫂",
  letterButtonText: "Continue",

  // Scene 9: Grand Finale
  finaleTopText: "Iniya pirandhanaal vazzthukal en anbu kadhaliyeeee..... 🥹🫂❤️",
  finaleFooterPrefix: "Made with love, just for you —",
  finaleReplayText: "Replay Surprise 🔄"
};
