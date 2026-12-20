import type { Language } from "@/lib/store/types";

export interface TutorialStep {
  id: string;
  badge: string;
  title: string;
  summary: string;
  tips: string[];
}

export interface TutorialContent {
  eyebrow: string;
  title: string;
  subtitle: string;
  stepOf: (cur: number, total: number) => string;
  tryLabel: string;
  prev: string;
  next: string;
  skip: string;
  done: string;
  goStudent: string;
  goEducator: string;
  steps: TutorialStep[];
}

const EN_TUTORIAL: TutorialContent = {
  eyebrow: "Beginner Guide · 1-Min Tour",
  title: "How to Use ilm.io",
  subtitle: "ilm.io isn't a typical website — it's an adaptive AI learning studio built for every brain and sense.",
  stepOf: (cur, total) => `Step ${cur} of ${total}`,
  tryLabel: "Quick tip:",
  prev: "Back",
  next: "Next",
  skip: "Skip Tour",
  done: "Start Exploring",
  goStudent: "Open Student Studio",
  goEducator: "Open Educator Studio",
  steps: [
    {
      id: "welcome",
      badge: "Welcome",
      title: "Two Studios Built Around You",
      summary:
        "Choose **Student Studio** if you are learning notes yourself, or **Educator Studio** if you teach, track students, and create inclusive materials for a group.",
      tips: [
        "No curriculum lock-in — works for school, university, coding, work training, or self-study.",
        "You can switch between Student, Educator, and Home anytime from the top bar.",
        "Click the **?** button in the header or **Beginner Tutorial** on Home whenever you need a refresher.",
      ],
    },
    {
      id: "controls",
      badge: "Comfort First",
      title: "Tune Reading Comfort in Controls",
      summary:
        "Before reading a single paragraph, open the **Controls** tab on the left edge (or bottom nav on phones) to match how your eyes and brain feel best.",
      tips: [
        "Adjust **Font Size**, **Line Spacing**, and switch to **Dyslexic** font or **Wide Letter Spacing**.",
        "Toggle **Bionic Reading** to bold word beginnings and guide eye tracking.",
        "Pick from **8 Light & Dark Themes** and optional **Calm Focus Audio**.",
      ],
    },
    {
      id: "languages",
      badge: "5 Languages",
      title: "Switch Languages — Even Temporarily",
      summary:
        "Prefer studying in English until one tricky idea confuses you? Switch the top **Language** dropdown anytime — ilm.io translates AI replies, Concept Pockets, and previews live.",
      tips: [
        "A yellow **Temporary View** banner appears at the top with a 1-click **Back to [Primary Language]** button.",
        "Inside Ilm Chat, every assistant message also has quick pills (**EN / BM / 中文 / தமிழ் / Rojak**) to translate just that one reply.",
        "Click **Set as default** only if you want to permanently change your primary language.",
      ],
    },
    {
      id: "upload",
      badge: "Your Material",
      title: "Upload Any Notes → Bite-Sized Pockets",
      summary:
        "Drop a **PDF, DOCX, image, audio clip, or TXT/MD** file — or hit **Load Sample Study Notes** to try ilm.io immediately with zero setup.",
      tips: [
        "Ilm extracts your notes verbatim and breaks them into short **Concept Pockets**.",
        "Click **Read aloud** on any pocket to listen via built-in browser speech.",
        "Everything you ask Ilm Chat is grounded directly in your uploaded file.",
      ],
    },
    {
      id: "formats",
      badge: "13 Formats",
      title: "Hover Traits & Generate Live Previews",
      summary:
        "Not sure what **APD**, **AAC**, **Dyscalculia**, or **Dysgraphia** mean? Just **hover (or tap)** any trait chip to see a plain-language explanation and recommended formats.",
      tips: [
        "Every format card includes a short context description — click any card to propose generating it.",
        "Nothing runs automatically: review the **Confirmation Card** and click **Confirm & Execute**.",
        "Click **Preview** on any generated output to flip flashcards, take quizzes, tap AAC tiles, or switch preview languages inside a popup modal.",
      ],
    },
    {
      id: "chat",
      badge: "Responsible AI",
      title: "Chat with Ilm Maestro & Verify Sources",
      summary:
        "Use the **6 starter prompt chips** in Ilm Chat even before uploading a file. Every answer cites retrievable sources like `[KB-COGA]` or `[KB-UPLOADED]`.",
      tips: [
        "Click any citation chip under a message to read the exact source excerpt.",
        "Open **Agent Inspector** in the header to meet all **16 named AI agents** and run live checks.",
        "Remember: ilm.io is an educational AI assistant, never a clinical diagnosis tool.",
      ],
    },
  ],
};

const MS_TUTORIAL: TutorialContent = {
  eyebrow: "Panduan Pemula · 1 Minit",
  title: "Cara Menggunakan ilm.io",
  subtitle: "ilm.io bukan laman web biasa — ia adalah studio pembelajaran AI adaptif untuk setiap minda dan deria.",
  stepOf: (cur, total) => `Langkah ${cur} daripada ${total}`,
  tryLabel: "Tip pantas:",
  prev: "Kembali",
  next: "Seterusnya",
  skip: "Langkau",
  done: "Mula Meneroka",
  goStudent: "Buka Studio Murid",
  goEducator: "Buka Studio Pendidik",
  steps: [
    {
      id: "welcome",
      badge: "Selamat Datang",
      title: "Dua Studio Mengikut Peranan Anda",
      summary:
        "Pilih **Studio Murid** untuk belajar nota anda sendiri, atau **Studio Pendidik** untuk mengajar, memantau pelajar & menjana bahan inklusif.",
      tips: [
        "Tidak terhad pada satu silibus — sesuai untuk sekolah, universiti, kerja atau belajar sendiri.",
        "Tukar halaman bila-bila masa melalui bar navigasi atas.",
        "Klik butang **?** atau **Tutorial Pemula** di laman utama jika mahu ulang semula.",
      ],
    },
    {
      id: "controls",
      badge: "Keselesaan Dulu",
      title: "Laras Paparan di Panel Kawalan",
      summary:
        "Buka tab **Kawalan** di tepi kiri skrin (atau bar bawah di telefon) untuk menyesuaikan keselesaan mata dan bacaan anda.",
      tips: [
        "Tukar **Saiz Fon**, **Jarak Baris**, fon **Disleksia**, dan **Jarak Huruf Lebar**.",
        "Aktifkan **Bacaan Bionik** untuk menebalkan permulaan perkataan.",
        "Pilih daripada **8 Tema Cerah & Gelap** serta **Audio Fokus Tenang**.",
      ],
    },
    {
      id: "languages",
      badge: "5 Bahasa",
      title: "Tukar Bahasa Secara Sementara",
      summary:
        "Suka belajar dalam Bahasa Inggeris tetapi tersekat pada satu konsep? Tukar menu **Bahasa** — balasan AI, Poket Konsep & pratonton akan diterjemah secara langsung.",
      tips: [
        "Sepanduk **Paparan Sementara** muncul di atas dengan butang 1-klik **Kembali ke Bahasa Asal**.",
        "Dalam Sembang Ilm, setiap balasan ada butang pantas (**EN / BM / 中文 / தமிழ் / Rojak**) untuk terjemah satu jawapan sahaja.",
        "Tekan **Tetapkan sebagai lalai** hanya jika mahu kekalkan bahasa baharu.",
      ],
    },
    {
      id: "upload",
      badge: "Bahan Anda",
      title: "Muat Naik Nota → Poket Konsep Ringkas",
      summary:
        "Muat naik fail **PDF, DOCX, imej, audio atau TXT/MD** — atau tekan **Muat Nota Contoh** untuk mencuba terus.",
      tips: [
        "Ilm memecahkan nota anda kepada **Poket Konsep** pendek dan mudah hadam.",
        "Tekan **Baca kuat** pada mana-mana poket untuk mendengar secara terus.",
        "Jawapan Ilm sentiasa berasaskan fail yang anda muat naik.",
      ],
    },
    {
      id: "formats",
      badge: "13 Format",
      title: "Arahkan Kursor & Pratonton Interaktif",
      summary:
        "Tidak pasti maksud **APD**, **AAC**, **Diskalkulia** atau **Disgrafia**? **Arahkan kursor (atau ketik)** mana-mana pilihan untuk melihat penerangan ringkas.",
      tips: [
        "Setiap kad format ada keterangan konteks ringkas — klik untuk cadangkan penjanaan.",
        "Tiada tindakan berjalan tanpa izin: semak kad dan klik **Sahkan & Laksanakan**.",
        "Klik **Pratonton** untuk guna kad imbas, kuiz, papan AAC, atau tukar bahasa pratonton.",
      ],
    },
    {
      id: "chat",
      badge: "AI Bertanggungjawab",
      title: "Sembang & Semak Sumber Rujukan",
      summary:
        "Gunakan **6 cadangan soalan** walaupun sebelum memuat naik fail. Setiap jawapan menyertakan petikan seperti `[KB-COGA]` atau `[KB-UPLOADED]`.",
      tips: [
        "Klik mana-mana petikan di bawah jawapan untuk membaca petikan sumber asal.",
        "Buka **Pemeriksa Ejen** untuk mengenali kesemua **16 ejen AI bernama**.",
        "Ingat: ilm.io ialah pembantu pendidikan, bukan alat diagnosis perubatan.",
      ],
    },
  ],
};

const ZH_TUTORIAL: TutorialContent = {
  eyebrow: "新手指南 · 1 分钟上手",
  title: "如何使用 ilm.io",
  subtitle: "ilm.io 不是普通网站——它是一个面向每种大脑与感官的自适应 AI 学习工作台。",
  stepOf: (cur, total) => `第 ${cur} / ${total} 步`,
  tryLabel: "小提示：",
  prev: "上一步",
  next: "下一步",
  skip: "跳过",
  done: "开始体验",
  goStudent: "进入学生端",
  goEducator: "进入教师端",
  steps: [
    {
      id: "welcome",
      badge: "欢迎",
      title: "为你准备的两个工作台",
      summary: "自学笔记请进 **学生端**；管理学生与生成无障碍教学材料请进 **教师端**。",
      tips: [
        "不限制任何课程——适合中小学、大学、编程、职场培训与自学。",
        "随时可在顶部导航切换主页、教师端与学生端。",
        "点击顶部 **?** 或主页上的 **新手入门教程** 随时重新查看。",
      ],
    },
    {
      id: "controls",
      badge: "阅读舒适度",
      title: "先在“控制面板”调整视觉与字体",
      summary: "点击左侧边缘的 **控制** 标签（手机端在底部栏），调整到眼睛最舒服的状态。",
      tips: [
        "自由调节 **字号**、**行距**、**阅读障碍字体** 与 **宽字距**。",
        "开启 **仿生阅读（Bionic Reading）** 加粗词首帮助视线追踪。",
        "提供 **8 款明暗主题** 与 **专注白噪音**。",
      ],
    },
    {
      id: "languages",
      badge: "5 种语言",
      title: "随时切换语言——支持临时翻译",
      summary: "平时习惯用英文学习但某个概念看不懂？切换顶部 **语言** 下拉框，AI 回复、概念卡片与预览会即时翻译。",
      tips: [
        "顶部会出现 **临时语言视图** 横幅，一键 **返回默认语言**。",
        "聊天框里每条 AI 回复下方都有快捷按钮（**EN / BM / 中文 / தமிழ் / Rojak**）可单独翻译。",
        "只有点击 **设为默认语言** 才会永久更改首选语言。",
      ],
    },
    {
      id: "upload",
      badge: "你的资料",
      title: "上传任意笔记 → 精简概念卡片",
      summary: "拖入 **PDF、DOCX、图片、音频或 TXT/MD**——或点击 **加载示例学习笔记** 立即体验。",
      tips: [
        "系统会自动把长资料拆成易读的 **概念口袋**。",
        "点击任意卡片上的 **朗读** 即可直接收听。",
        "所有 AI 回答都严格基于你上传的资料。",
      ],
    },
    {
      id: "formats",
      badge: "13 种格式",
      title: "悬停查看术语说明与交互预览",
      summary: "不知道 **APD**、**AAC**、**计算障碍** 是什么？**鼠标悬停（或点击）** 标签即可查看通俗解释。",
      tips: [
        "每张格式卡片都附有简短说明，点击即可发起生成请求。",
        "系统会先弹出 **确认卡片**，点击 **确认并执行** 后才会生成。",
        "生成后点击 **预览** 即可翻转闪卡、做测验、点选 AAC 卡片或切换预览语言。",
      ],
    },
    {
      id: "chat",
      badge: "负责任 AI",
      title: "与 Ilm Maestro 对话并核查来源",
      summary: "即使未上传文件，也可以使用聊天栏中的 **6 个快捷提问**。所有回答均带可点击引用（如 `[KB-COGA]`、`[KB-UPLOADED]`）。",
      tips: [
        "点击消息下方的引用标签可查看原文片段。",
        "打开顶部 **代理检查器** 查看全部 **16 位具名 AI 代理**。",
        "提示：ilm.io 仅提供学习辅助，不作医学诊断。",
      ],
    },
  ],
};

const TA_TUTORIAL: TutorialContent = {
  eyebrow: "தொடக்க வழிகாட்டி · 1 நிமிடம்",
  title: "ilm.io பயன்படுத்துவது எப்படி",
  subtitle: "ilm.io ஒரு சாதாரண இணையதளம் அல்ல — இது ஒவ்வொரு மூளைக்கும் புலனுக்கும் ஏற்ற AI கற்றல் அரங்கம்.",
  stepOf: (cur, total) => `படி ${cur} / ${total}`,
  tryLabel: "குறிப்பு:",
  prev: "பின்",
  next: "அடுத்து",
  skip: "தவிர்",
  done: "தொடங்கு",
  goStudent: "மாணவர் அரங்கம்",
  goEducator: "ஆசிரியர் அரங்கம்",
  steps: [
    {
      id: "welcome",
      badge: "வரவேற்கிறோம்",
      title: "உங்களுக்காக இரண்டு அரங்கங்கள்",
      summary: "சுயமாகக் கற்க **மாணவர் அரங்கம்**; வகுப்பு மாணவர்களை வழிநடத்த **ஆசிரியர் அரங்கம்**.",
      tips: [
        "எந்தப் பாடத்திற்கும் பொருந்தும் — பள்ளி, கல்லூரி அல்லது சுய கல்வி.",
        "முகப்பில் உள்ள **தொடக்க வழிகாட்டி** அல்லது மேலே உள்ள **?** பொத்தான் மூலம் எப்போது வேண்டுமானாலும் பார்க்கலாம்.",
      ],
    },
    {
      id: "controls",
      badge: "வசதி",
      title: "கட்டுப்பாட்டுப் பலகையில் வாசிப்பை மாற்றுங்கள்",
      summary: "இடதுபுறம் உள்ள **கட்டுப்பாடு** பொத்தானைத் திறந்து எழுத்து அளவு, வரி இடைவெளி & தீமை மாற்றுங்கள்.",
      tips: [
        "**பயோனிக் வாசிப்பு** & **டிஸ்லெக்சியா எழுத்துரு** உள்ளன.",
        "**8 ஒளி & இருள் தீம்கள்** மற்றும் அமைதி இசை உள்ளன.",
      ],
    },
    {
      id: "languages",
      badge: "5 மொழிகள்",
      title: "தற்காலிகமாக மொழியை மாற்றுங்கள்",
      summary: "கடினமான பகுதி வந்தால் மேலே உள்ள மொழிப் பட்டியலில் தமிழ் அல்லது வேறு மொழிக்கு மாற்றவும்.",
      tips: [
        "ஒரே கிளிக்கில் பழைய மொழிக்குத் திரும்பலாம்.",
        "உரையாடலில் ஒவ்வொரு பதிலுக்கும் தனி மொழி பொத்தான்கள் உள்ளன.",
      ],
    },
    {
      id: "upload",
      badge: "குறிப்புகள்",
      title: "குறிப்பைப் பதிவேற்றுங்கள்",
      summary: "**PDF, DOCX, படம், ஆடியோ அல்லது TXT** கோப்பைப் பதிவேற்றவும் — அல்லது மாதிரி குறிப்பை ஏற்றவும்.",
      tips: [
        "நீண்ட குறிப்புகள் சிறிய **கருத்துப் பைகளாக** பிரிக்கப்படும்.",
        "எந்தக் கருத்துப் பையையும் சத்தமாக வாசிக்கலாம்.",
      ],
    },
    {
      id: "formats",
      badge: "13 வடிவங்கள்",
      title: "பொருளை அறிய ஹோவர் செய்யுங்கள்",
      summary: "**APD**, **AAC** போன்ற சொற்களின் அர்த்தத்தை அறிய கர்சரை மேலே வைக்கவும் (அல்லது தட்டவும்).",
      tips: [
        "எந்த வடிவத்தையும் தேர்ந்தெடுத்து **உறுதி செய்** என்பதை அழுத்தவும்.",
        "**முன்னோட்டம்** மூலம் ஃப்ளாஷ்கார்டு & வினாடி வினாவை நேரடியாகப் பயன்படுத்தலாம்.",
      ],
    },
    {
      id: "chat",
      badge: "பாதுகாப்பான AI",
      title: "Ilm உடன் பேசி ஆதாரங்களைப் பாருங்கள்",
      summary: "ஒவ்வொரு பதிலும் `[KB-COGA]` அல்லது `[KB-UPLOADED]` போன்ற ஆதாரக் குறிப்புகளுடன் வரும்.",
      tips: [
        "**முகவர் ஆய்வாளர்** மூலம் 16 AI முகவர்களையும் காணலாம்.",
        "இது கல்வி உதவிக்கான கருவி மட்டுமே; மருத்துவ நோயறிதல் அல்ல.",
      ],
    },
  ],
};

const ROJAK_TUTORIAL: TutorialContent = {
  eyebrow: "Guide Ringkas · 1 Minit Je",
  title: "Cara Guna ilm.io (Senang Je!)",
  subtitle:
    "ilm.io ni bukan website biasa tau — dia boleh tukar ikut cara mata, telinga, dengan otak you nak belajar.",
  stepOf: (cur, total) => `Step ${cur} / ${total}`,
  tryLabel: "Try ni:",
  prev: "Back",
  next: "Next",
  skip: "Skip Dulu",
  done: "Jom Start!",
  goStudent: "Buka Student Studio",
  goEducator: "Buka Educator Studio",
  steps: [
    {
      id: "welcome",
      badge: "Hi Lah!",
      title: "Ada 2 Studio Ikut You",
      summary:
        "Kalau nak study sendiri, pilih **Student Studio**. Kalau cikgu nak buat nota untuk kelas, pilih **Educator Studio**.",
      tips: [
        "Tak kisah belajar apa — sekolah, uni, kerja, atau belajar sendiri semua boleh.",
        "Kat bar atas tu boleh tukar Home, Educator, atau Student bila-bila.",
        "Kalau lupa nanti, tekan je **?** kat atas atau **Tutorial** kat Home.",
      ],
    },
    {
      id: "controls",
      badge: "Mata Selesa",
      title: "Adjust Tulisan Dulu Kat Controls",
      summary:
        "Sebelum baca panjang-panjang, buka **Controls** kat tepi kiri (atau bawah kalau guna phone) bagi mata rasa senang.",
      tips: [
        "Tarik slider **Saiz Tulisan** & **Jarak Baris**, atau tekan **Dyslexic** font.",
        "On **Bionic Reading** supaya depan word jadi tebal — senang mata ikut.",
        "Ada **8 Warna Tema** (cerah & gelap) dengan bunyi hujan / gitar pun ada.",
      ],
    },
    {
      id: "languages",
      badge: "5 Bahasa",
      title: "Boleh Tukar Bahasa Kejap Je",
      summary:
        "Suka baca English tapi tiba-tiba tak faham satu part? Tukar je **Bahasa** kat atas — chat, nota pendek, semua auto tukar!",
      tips: [
        "Nanti keluar bar kuning kat atas — satu klik je **Back to Bahasa Asal**.",
        "Dalam chat pun ada button kecik (**EN / BM / 中文 / தமிழ் / Rojak**) untuk tukar satu jawapan je.",
        "Tekan **Set jadi default** kalau memang nak kekal bahasa baru.",
      ],
    },
    {
      id: "upload",
      badge: "Nota You",
      title: "Masuk Nota → Jadi Pendek-Pendek",
      summary:
        "Upload **PDF, DOCX, gambar, suara, atau TXT** — takde fail pun takpe, tekan **Try Nota Contoh** terus.",
      tips: [
        "Ilm potong nota panjang jadi **Nota Pendek** senang hadam.",
        "Tekan **Baca kuat** kalau malas baca — suara lembut kita bacakan.",
        "Semua jawapan ikut fail you je, tak main agak-agak.",
      ],
    },
    {
      id: "formats",
      badge: "13 Cara",
      title: "Tunjuk Pill Nak Tahu Maksud",
      summary:
        "Tak sure apa tu **APD**, **AAC**, atau **Diskalkulia**? **Hover (atau tap)** je pill tu — terus nampak maksud senang.",
      tips: [
        "Setiap kad format ada tulis dia buat apa — tekan mana you nak.",
        "Dia tak jalan sendiri: check dulu kad tu, baru tekan **Confirm & Buat**.",
        "Lepas siap, tekan **Tengok** untuk main flashcard, kuiz, atau tukar bahasa.",
      ],
    },
    {
      id: "chat",
      badge: "Chat Selamat",
      title: "Tanya Ilm & Check Sumber",
      summary:
        "Belum upload nota pun boleh tekan **6 soalan siap** kat chat. Setiap jawapan ada tag sumber macam `[KB-COGA]` atau `[KB-UPLOADED]`.",
      tips: [
        "Tekan tag sumber bawah jawapan kalau nak baca balik asal dia.",
        "Buka **Check Agent** kat atas untuk tengok semua **16 ejen AI** kita.",
        "Ingat tau: ilm.io ni untuk bantu belajar je, bukan doktor.",
      ],
    },
  ],
};

const TUTORIAL_MAP: Record<Language, TutorialContent> = {
  en: EN_TUTORIAL,
  ms: MS_TUTORIAL,
  zh: ZH_TUTORIAL,
  ta: TA_TUTORIAL,
  rojak: ROJAK_TUTORIAL,
};

export function getTutorialContent(lang: Language): TutorialContent {
  return TUTORIAL_MAP[lang] ?? EN_TUTORIAL;
}
