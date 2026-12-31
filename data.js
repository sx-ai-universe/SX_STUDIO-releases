/* এই ফাইলটাই পুরো দোকান। নতুন সফটওয়্যার, দাম বা ডাউনলোড লিংক বদলাতে শুধু এখানে লিখুন। */
const SHOP = {
  email: "sxai.universe@gmail.com",
  facebook: "https://facebook.com/sxstudiouniverse",
  whatsapp: "01719456169",
  bkash: "01719456169",
  nagad: "01719456169",
  binance: "556098924", // Binance Pay ID; QR: img/binance-qr.webp (মালিকের নিজের, Binance অ্যাপ থেকে)
};

const CATEGORIES = [
  ["video", "ভিডিও এডিটিং"], ["caption", "ক্যাপশন"], ["motion", "মোশন গ্রাফিক্স"],
  ["sound", "সাউন্ড"], ["color", "কালার"], ["ai", "AI"], ["font", "ফন্ট"],
];

/* download: লিংক ফাঁকা ("") থাকলে বাটনে "শীঘ্রই আসছে" দেখায় */
const SOFTWARE = [
  {
    id: "sx-studio", name: "SX Studio", logo: "img/sx-studio.webp", category: ["video", "caption", "motion", "sound", "color", "ai", "font"],
    short: "বাংলা ক্যাপশন, মোশন গ্রাফিক্স, সাউন্ড আর কালার, সব এক অ্যাপে। ইন্টারনেট ছাড়াও চলে।",
    price: 1999, usdt: 16, was: 4999, days: 0, // days 0 = একবার কিনলে লাইফটাইম; was = নিয়মিত দাম, কাটা দাগ দিয়ে দেখায়
    offer: { next: 4999, usdt: 40, ends: "2027-01-11T00:00:00+06:00" }, // ১০ জানুয়ারি রাত ১২টা পর্যন্ত অফার; তারপর দাম নিজেই next হয়ে যায় (was-এর সমান বলে তখন আর ছাড় লেখা থাকে না)
    // ডাউনলোডের ওপরে ঘোষণা; আপডেট এসে গেলে এই লাইনটা মুছে দিন
    coming: { tag: "নতুন আপডেট আসছে", title: "দারুণ কিছু নিয়ে আসছি, একটু অপেক্ষা করুন", text: "SX Studio-তে অনেক নতুন ফিচার যোগ হচ্ছে। কাজ শেষ হলেই এখানে পেয়ে যাবেন।" },
    downloads: [
      { os: "Windows", icon: "win", need: "Windows 10 বা 11 (64-bit)", size: "3 MB", note: "টেস্ট কপি, পাসওয়ার্ড লাগে না। বাকি 612 MB সেটআপ নিজেই নামায়। Edge আটকালে “Keep”, আর Windows জিজ্ঞেস করলে “Run” চাপুন।",
        link: "https://github.com/sx-ai-universe/SX_STUDIO-releases/releases/download/windows-test-1/SX-Studio-Setup.exe",
        also: { text: "অথবা পুরোটা ZIP ফাইলে (660 MB)", link: "https://github.com/sx-ai-universe/SX_STUDIO-releases/releases/download/windows-test-1/SX-Studio-Setup.zip" } },
      { os: "Mac", icon: "mac", need: "নতুন Mac (M1, M2, M3, M4 বা পরের), macOS 13+", size: "700 MB", note: "টেস্ট কপি, পাসওয়ার্ড লাগে না। নামানোর পর ZIP ফাইলটা খুলুন।",
        link: "https://github.com/sx-ai-universe/SX_STUDIO-releases/releases/download/mac-test-1/SX-Studio-for-Mac.zip",
        also: { text: "পুরোনো Mac (Intel চিপ)? এই ফাইলটা নামান (980 MB)", link: "https://github.com/sx-ai-universe/SX_STUDIO-releases/releases/download/mac-test-1/SX-Studio-for-Mac-Intel.zip" } },
      { os: "Android", icon: "android", need: "Android 8 বা নতুন (64-bit)", size: "121 MB", note: "ফোনের জন্য ছোট অ্যাপ, ফ্রি, পাসওয়ার্ড লাগে না। নামানোর পর ফাইলটা খুলুন। ফোন অনুমতি চাইলে “Install unknown apps” চালু করে দিন।",
        link: "https://github.com/sx-ai-universe/SX_STUDIO-releases/releases/download/android-1/SX.Studio.apk" },
      { os: "iPhone", icon: "iphone", need: "iOS 16.4 বা নতুন", size: "", open: true, note: "iPhone-এ ডাউনলোড লাগে না। Safari-তে খুলে Share চাপুন, তারপর “Add to Home Screen”।",
        link: "app/#open" },
    ],
    install: [{
      os: "win", title: "Windows-এ ইনস্টলের নিয়ম", lead: "সেটআপ নামতে থাকুক, এই ফাঁকে নিচের ধাপগুলো দেখে নিন।",
      steps: [
        ["সেটআপ নামান", "“Windows-এর জন্য ডাউনলোড” বোতামে চাপ দিন (2.79 MB)।"],
        ["ওয়াইফাই অফ করুন", "নামানো শেষ হলে ওয়াইফাই অফ করুন।"],
        ["সেটআপ খুলুন", "ডাবল ক্লিক করুন। Windows জিজ্ঞেস করলে “Run” চাপুন।"],
        ["ইনস্টল করুন", "“Install” চাপুন।"],
        ["ওয়াইফাই অন করুন", "বাকিটা (612 MB) নিজেই নেমে বসে যাবে। শেষ না হওয়া পর্যন্ত ওয়াইফাই অন রাখুন।"],
        ["“Retry” লেখা এলে", "ওয়াইফাই অন আছে কি না দেখে “Retry” চাপুন।"],
        ["ফোল্ডার বেছে দিন", "প্রথমবার SX Studio খুললে “Choose folder” চাপুন। পছন্দের ড্রাইভে (C: বাদে) একটা ফোল্ডার করে সেটা বেছে দিন। AI মডেল, এক্সপোর্ট, সব ওখানেই জমা হবে।"],
        ["AI মডেল নামান", "Download Library-তে যান। যে ঘরে “This PC” লেখা, তার নিচে “Install this set” চাপুন। নামা শেষ হলে AI ফিচারগুলো পাবেন।"],
      ],
    }, {
      os: "mac", title: "Mac-এ ইনস্টলের নিয়ম", lead: "ZIP নামতে থাকুক, এই ফাঁকে নিচের ধাপগুলো দেখে নিন।",
      steps: [
        ["ZIP ফাইল নামান", "“Mac-এর জন্য ডাউনলোড” বোতামে চাপ দিন (700 MB)। পুরোনো Intel Mac হলে বোতামের নিচের লিংকটা নিন (980 MB)। কোন চিপ, জানতে Apple মেনু ▸ About This Mac দেখুন।"],
        ["ZIP খুলুন", "ZIP ফাইলে ডাবল ক্লিক করুন।"],
        ["DMG খুলুন", "ভিতরের “SX Studio for Mac.dmg” ফাইলে ডাবল ক্লিক করুন।"],
        ["Applications-এ রাখুন", "SX Studio-কে টেনে Applications ফোল্ডারের উপর ছেড়ে দিন।"],
        ["প্রথমবার খুলুন", "Applications থেকে SX Studio খুলুন। Mac আটকালে “Done” চাপুন, “Move to Trash” চাপবেন না।"],
        ["অনুমতি দিন", "System Settings ▸ Privacy & Security-তে গিয়ে নিচে “Open Anyway” চাপুন, তারপর Mac-এর পাসওয়ার্ড দিন। শুধু প্রথমবার লাগে।"],
        ["ফাইল কোথায় থাকবে", "তৈরি ভিডিও থাকে Movies ▸ SX Studio-তে। বাকি ফাইল অন্য জায়গায় রাখতে চাইলে Settings ▸ Storage থেকে সরান।"],
        ["AI মডেল নামান", "Download Library-তে যান। যে ঘরে “This PC” লেখা, তার নিচে “Install this set” চাপুন। নামা শেষ হলে AI ফিচারগুলো পাবেন।"],
      ],
    }, {
      part: ["এবার ফোনে", "Android আর iPhone, দুটোতেই ফ্রি। পাসওয়ার্ড লাগে না।"],
      os: "android", title: "Android-এ ইনস্টলের নিয়ম",
      steps: [
        ["অ্যাপটা নামান", "ফোন থেকে “Android-এর জন্য ডাউনলোড” বোতামে চাপ দিন (121 MB)। পাসওয়ার্ড লাগে না।"],
        ["ফাইলটা খুলুন", "নামা শেষ হলে “SX.Studio.apk” ফাইলে চাপ দিন।"],
        ["অনুমতি দিন", "ফোন আটকালে Settings-এ গিয়ে “Install unknown apps” চালু করুন। Samsung-এ “Auto Blocker” লেখা এলে Settings ▸ Security and privacy ▸ Auto Blocker বন্ধ করুন, ইনস্টলের পর আবার চালু করে দিন।"],
        ["ইনস্টল করুন", "“Install” চাপুন, তারপর “Open”।"],
      ],
    }, {
      os: "iphone", title: "iPhone-এ বসানোর নিয়ম",
      steps: [
        ["Safari-তে খুলুন", "iPhone-এর Safari থেকে “iPhone-এ খুলুন” বোতামে চাপ দিন। কিছু নামাতে হয় না, পাসওয়ার্ডও লাগে না।"],
        ["Share চাপুন", "নিচের Share বোতামে চাপ দিন। না দেখলে আগে নিচের ⋯ চাপুন।"],
        ["হোম স্ক্রিনে রাখুন", "“Add to Home Screen” বেছে নিয়ে “Add” চাপুন।"],
        ["অ্যাপ খুলুন", "এখন থেকে হোম স্ক্রিনের SX Studio আইকন থেকে খুলুন।"],
      ],
    }],
    // ফ্রি আর Pro পাশাপাশি: [চিহ্ন, নাম, ফ্রি-তে, Pro-তে]; true = আছে, false = নেই
    compareNote: "3D Motion Video, 3D আর এলিমেন্ট নতুন আপডেটে আসছে, আলাদা টাকা লাগবে না। Banner এখন Windows-এ।", // নতুন সেটআপ অনলাইনে গেলে এই লাইনটা মুছে দিন
    compare: [
      ["cc", "Auto Subtitle ভিডিও", "দিনে ২ মিনিট", "আনলিমিটেড"],
      ["film3d", "3D Motion Video", false, "আনলিমিটেড"],
      ["image", "Thumbnail ডিজাইন", "১০০টা", "আনলিমিটেড"],
      ["save", "Thumbnail সেভ", "দিনে ১টা", "আনলিমিটেড"],
      ["banner", "Banner (চ্যানেল কভার)", "দিনে ১টা", "আনলিমিটেড"],
      ["motion", "মোশন গ্রাফিক্স", "দিনে ৫টা", "আনলিমিটেড"],
      ["sound", "সাউন্ড ইফেক্ট", "দিনে ১০টা", "আনলিমিটেড"],
      ["three", "3D ক্যারেক্টার", false, "আনলিমিটেড"],
      ["cube", "3D এলিমেন্ট", "সীমিত", "আনলিমিটেড"],
      ["shapes", "ছবি, শেপ, চার্ট, এলিমেন্ট", "সীমিত", "আনলিমিটেড"],
      ["size", "ডাউনলোড কোয়ালিটি", "1080p", "2K, 4K, 8K"],
      ["cut", "Silence & Cut", false, true],
      ["bolt", "Auto Cut System", false, true],
      ["file", "Video to SRT & JSON", false, true],
      ["more", "অডিও, কালার, AI, বাকি সব টুল", true, true],
    ],
    needs: [["Windows", "Windows 10 বা 11 (64-bit)"], ["Mac", "নতুন (M1 বা পরের) আর পুরোনো (Intel), macOS 13 বা নতুন"], ["মেমরি", "কমপক্ষে 8 GB, 16 GB হলে ভালো"], ["জায়গা", "অ্যাপ 1.6 GB, AI মডেল 5–20 GB"], ["গ্রাফিক্স কার্ড", "না থাকলেও চলে। Windows-এ NVIDIA থাকলে অনেক দ্রুত"], ["ইন্টারনেট", "AI মডেল নামাতে আর Pro চালু করতে"]],
    tools: [
      { id: "caption", name: "Auto Subtitle", cat: "caption", art: "caption", text: "ভিডিওর কথা শুনে বাংলা আর ইংরেজি সাবটাইটেল তৈরি করুন। যুক্তাক্ষর ঠিক থাকে, শব্দ ধরে ধরে রঙ বদলায়।" },
      { id: "thumbnail", name: "YouTube Thumbnail", cat: "color", art: "thumb", text: "একটা ছবি দিন, AI মানুষটাকে আলাদা করে ১০০টা ডিজাইনে থাম্বনেইল বানিয়ে দেয়, Pro-তে আরও ১০০টা সিনেমেটিক আর প্রফেশনাল ডিজাইন। তারপর লেখা, রঙ, ছবি, প্রতিটা অংশ ধরে বদলান। Windows আর Mac, দুটোতেই।" },
      { id: "cover", name: "YouTube Cover Design", cat: "color", art: "cover", text: "চ্যানেলের ব্যানার বানান কয়েক মিনিটে। একটা ডিজাইন বেছে নিজের নাম আর ছবি দিন, লেখা আর রঙ বদলান। টিভি, কম্পিউটার আর ফোনে কেমন দেখাবে, আগেই দেখে নিন। এখন Windows-এ।" },
      { id: "motion3d", name: "3D Motion Video", cat: "motion", art: "motion3d", text: "ছবি বা ভিডিও আর ভয়েস দিন, সেকেন্ডেই তৈরি 3D ভিডিও। লেখা, দৃশ্য, সাউন্ড, সব নিজের মতো বদলানো যায়। এক্সপোর্ট শুধু Pro-তে। নতুন আপডেটে আসছে।" },
      { id: "motion", name: "Motion Graphics", cat: "motion", art: "motion", text: "৯,৫০০ তৈরি ডিজাইন। লেখা আর রঙ বদলে ভিডিওতে বসিয়ে দিন।" },
      { id: "cut", name: "Silence & Auto Cut", cat: "video", art: "silence", text: "চুপ থাকা আর ভুল করে দুবার বলা অংশ খুঁজে দেয়। আপনি দেখে নিলে তবেই কাটে। শুধু Pro-তে।" },
      { id: "sfx", name: "Sound Effects", cat: "sound", art: "pads", text: "৩,৫০০ সাউন্ড, ৬০টা বিষয়ে সাজানো। হাসি, দরজা, হুশ, গাড়ি, সবই আছে।" },
      { id: "audio", name: "Audio Studio", cat: "sound", art: "mixer", text: "আওয়াজ পরিষ্কার করে, শব্দের মাত্রা ঠিক করে, অনেক ট্র্যাক একসাথে মেলায়।" },
      { id: "color", name: "Color Grade", cat: "color", art: "grade", text: "আলো, কনট্রাস্ট, কালার হুইল আর কার্ভ। নিজের LUT-ও বসানো যায়।" },
      { id: "ai", name: "SX AI Assistant", cat: "ai", art: "robot", text: "বাংলায় বলুন কী চান। আগে প্ল্যান দেখায়, আপনি হ্যাঁ বললে কাজ করে।" },
      { id: "carousel", name: "3D Carousel", cat: "motion", art: "carousel", text: "ছবি আর ভিডিও দিয়ে ঘুরন্ত 3D গ্যালারি। ১০ রকমের সাজ।" },
      { id: "font", name: "Font & Typography", cat: "font", art: "type", text: "বাংলা আর ইংরেজি ফন্ট অ্যাপের ভিতরেই থাকে, Windows-এ আলাদা ইনস্টল লাগে না।" },
    ],
  },
];

const FAQ = [
  ["টাকা ছাড়া কি ব্যবহার করা যায়?", "হ্যাঁ। বেশিরভাগ টুল ফ্রি। Auto Subtitle দিয়ে দিনে ২ মিনিটের ভিডিও ফ্রি, Pro নিলে যত খুশি। 3D Motion Video, Silence & Cut, Auto Cut System আর Video to SRT & JSON শুধু Pro-তে। Pro নিলে বাকি মোশন প্রিসেট আর সাউন্ড ইফেক্টগুলোও খুলে যায়।"],
  ["ফোনে চলে?", "হ্যাঁ, iPhone আর Android দুটোতেই। Android-এর আলাদা অ্যাপ আছে, iPhone-এ Safari থেকে চলে। ফোনে ফ্রি প্রিসেট আর সাউন্ডগুলো আছে, সাবটাইটেলও বসানো যায়। কথা শুনে নিজে থেকে ক্যাপশন লেখা, চুপ থাকা অংশ কাটা আর Pro প্রিসেট শুধু কম্পিউটারে।"],
  ["প্রতি মাসে টাকা দিতে হয়?", "না। ৳১,৯৯৯ একবার দিলেই Pro লাইফটাইম খোলা। পরে আর কোনো টাকা লাগে না।"],
  ["একটা Pro key কয়টা কম্পিউটারে চলে?", "একটায়। প্রতিটা key একটা কম্পিউটারের PC code দিয়ে বানানো হয়। key চালু করলে সেই কম্পিউটারের code আর নাম আমাদের কাছে আসে, যাতে এক key অন্য কোথাও না চলে। অন্যকে key দিলে আমরা সেটা বন্ধ করতে পারি।"],
  ["আমার ভিডিও কি ইন্টারনেটে যায়?", "না। ক্যাপশন, কাট, এক্সপোর্ট সব আপনার কম্পিউটারেই হয়। আসল ভিডিওটাও কখনো বদলায় না।"],
  ["ইনস্টলের সময় সতর্কবার্তা আসে কেন?", "অ্যাপটা নতুন, তাই Windows এখনো চেনে না। “Run” চাপুন। “Run” না দেখালে আগে “More info” চাপুন। Edge ফাইলটা আটকালে ডাউনলোড তালিকায় ফাইলের পাশের তিন ফোঁটা থেকে “Keep”, তারপর “Delete”-এর পাশের তীর থেকে “Keep anyway” দিন।"],
  ["Mac-এ প্রথমবার খুলতে চায় না কেন?", "অ্যাপটা Apple-এ নিবন্ধিত না, তাই Mac আটকায়। “Done” চাপুন, তারপর System Settings ▸ Privacy & Security-তে গিয়ে নিচে “Open Anyway” দিন। শুধু প্রথমবার লাগে।"],
];
