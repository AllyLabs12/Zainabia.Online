/* Know Your Qur'an — Qur'an Chapters
   Data for all 114 Surahs. PHASE 1: only Juz 1 (Surahs 1–2) is populated;
   every other Surah is a placeholder stub (isStub: true) so the directory,
   filters, and games already show the full 114-chapter shape and scale
   automatically as content is added — just fill in a stub's fields and
   flip isStub to false.

   Schema per entry:
     n          — Surah number, 1–114
     ar         — Arabic name, fully vocalized (site convention)
     translit   — scholarly transliteration, e.g. "Al-Fātiḥah"
     en         — English name, e.g. "The Opening"
     classification — "makki" | "madani"
     verses     — verse (ayah) count
     juz        — Juz'/Para number(s) as a string, e.g. "1" or "1–3"
     overview   — one-sentence overview
     summary    — 50–100 word summary (beginner-friendly)
     themes     — ordered array of main themes
     why        — "Why It Matters" — daily-life / spiritual relevance
     hook       — one-sentence memory hook for quick recall
     keywords   — exactly 5 memory keywords
     topics     — topic tag(s) for Explore-by-Topic; from the fixed set:
                  tawheed, prophets, worship, morality, family, hereafter,
                  patience, justice
     related    — array of related Surah numbers
     clues      — 3–4 short clues for the "Guess the Surah" game
     shiaNote   — OPTIONAL: present only where the Twelver Shia (Ithna
                  Ashari) reading is meaningfully distinct from a generic
                  reading, so these specific entries are easy to find and
                  double-check rather than having to re-review all 114.
                  Sourced/cross-checked against Tafsir al-Mizan (Allamah
                  Tabatabai), Tafsir Nemuneh, and narrations from the
                  Ahl al-Bayt (via al-Kafi / al-Ayyashi as cited in
                  al-Mizan) — never sectarian-polemical in tone, the
                  content standard calls for education and love of the
                  Qur'an, not debate.
     isStub     — true until the entry has real content
*/
const QURAN_CHAPTERS = [
{
  "n": 1,
  "ar": "الْفَاتِحَة",
  "translit": "Al-Fātiḥah",
  "en": "The Opening",
  "classification": "makki",
  "verses": 7,
  "juz": "1",
  "overview": "The opening chapter of the Qur'an — a seven-verse prayer that praises Allah and asks to be kept on the straight path.",
  "summary": "Al-Fatihah opens with praise of Allah as Lord of all the worlds, the Most Merciful and Compassionate, and Master of the Day of Judgment. The believer then declares that worship and reliance belong to Allah alone, before asking to be guided to \"the straight path\" — the path of those Allah has favored, not of those who earned His wrath or went astray. It is recited in every unit of every daily prayer, and a prayer without it is not valid.",
  "themes": ["Tawhid and Lordship of the worlds", "Mercy (Rahman and Rahim)", "The Day of Judgment", "Exclusive worship and reliance on Allah", "The Straight Path"],
  "why": "Said at least ten times a day across the five obligatory prayers, Al-Fatihah is the one chapter every believer returns to constantly — it sets the daily orientation of worship, mercy, and the request for guidance before anything else is asked for.",
  "hook": "The Surah recited in every single unit of every prayer — without it, the prayer itself is invalid.",
  "keywords": ["Guidance", "Mercy", "Worship", "Straight Path", "Judgment"],
  "topics": ["tawheed", "worship", "hereafter"],
  "related": [2, 3, 112],
  "clues": ["Recited in every unit of every daily prayer", "Called the \"Mother of the Book\" (Umm al-Kitab)", "Exactly seven verses", "A prayer is not valid without it"],
  "shiaNote": "Narrations from Imam al-Sadiq (a) — cited in al-Mizan and in al-Ayyashi's tafsir — describe \"the straight path\" (siratal-mustaqim) as having a worldly and an otherworldly sense: in this world it is recognition of, and obedience to, the Imam, and in the Hereafter it is the bridge over Hell that only those who followed that recognition cross safely. This reading of 1:6 is distinctly Shia and worth a second look before publishing.",
  "isStub": false
},
{
  "n": 2,
  "ar": "الْبَقَرَة",
  "translit": "Al-Baqarah",
  "en": "The Cow",
  "classification": "madani",
  "verses": 286,
  "juz": "1–3",
  "overview": "The longest chapter of the Qur'an, opening the Madani revelation with law, covenant, and the story of the cow that gives it its name.",
  "summary": "Al-Baqarah opens by describing the Qur'an as guidance for the God-conscious, then moves through Adam's creation and the angels' prostration, the history of the Children of Israel — including the story of the cow they were commanded to sacrifice — and the trial of Ibrahim (a), who is appointed an Imam for humanity on condition that the covenant of leadership never reaches the unjust. It also contains Ayat al-Kursi and core rulings on fasting, retribution, trade, and debt.",
  "themes": ["Covenant and Imamate", "Guidance for the believers, warning to deniers", "Ayat al-Kursi — Allah's sovereignty", "Law: fasting, retribution, trade and debt", "Patience through trial"],
  "why": "Verse 124's condition on Ibrahim's Imamate — that the covenant of leadership \"does not reach the unjust\" — is one of the central proof-texts Shia scholarship relies on for why an Imam must be protected from sin (ismah); it's a verse worth sitting with slowly rather than skimming past.",
  "hook": "The Surah with Ayat al-Kursi, and the verse where Ibrahim asks for Imamate for his own children and is told: \"My covenant does not reach the unjust.\"",
  "keywords": ["Covenant", "Imamate", "Ayat al-Kursi", "Patience", "Guidance"],
  "topics": ["tawheed", "prophets", "justice"],
  "related": [1, 3, 4],
  "clues": ["Longest chapter in the Qur'an, 286 verses", "Named after a cow the Children of Israel were told to sacrifice", "Contains Ayat al-Kursi", "Contains the verse on Ibrahim's trial and the covenant of Imamate"],
  "shiaNote": "2:124 (\"My covenant does not reach the wrongdoers\") is read in al-Mizan, and widely in Shia scholarship, as establishing that Imamate requires ismah (protection from sin) — since Ibrahim (a) himself had already been purified of wrongdoing by this point in his life, the exclusion is read as applying to anyone who has ever done wrong, not only wrongdoing at the time of appointment. This is a meaningfully different emphasis from commentaries that read the verse simply as praise of Ibrahim's household in general.",
  "isStub": false
},
{
  "n": 3,
  "ar": "آلِ عِمْرَان",
  "translit": "Āl ʿImrān",
  "en": "The Family of Imran",
  "classification": "madani",
  "verses": 200,
  "juz": "3–4",
  "overview": "A Madani chapter answering a Christian delegation's claims about Jesus, narrating the family of Maryam, and drawing lessons from the Battle of Uhud.",
  "summary": "Al-Imran engages a Christian delegation from Najran on the nature of Jesus (a), narrates the family of Imran — Maryam's father — including her birth and upbringing and the miraculous birth of Isa (a), and reflects at length on the Battle of Uhud as a trial that taught the believers patience, trust in Allah, and the cost of disobeying the Prophet's instructions mid-battle.",
  "themes": ["Tawhid and the true nature of Jesus (a)", "The family of Imran and Maryam", "The Battle of Uhud and its lessons", "Patience and trust in Allah", "Steadfastness under trial"],
  "why": "The Uhud narrative in particular is a sober lesson in how disobeying a clear instruction — even amid victory — can turn a battle, which is why this Surah is often read as being as much about discipline and trust as it is about theology.",
  "hook": "The Surah with the Mubahala verse — where the Prophet brought his daughter, her husband, and their two sons forward as \"our sons,\" \"our women,\" and \"our own selves.\"",
  "keywords": ["Mubahala", "Trust", "Patience", "Family of Imran", "Steadfastness"],
  "topics": ["tawheed", "family", "patience"],
  "related": [2, 4, 5],
  "clues": ["Opens by engaging a Christian delegation from Najran", "Narrates the birth of Maryam", "Contains the Mubahala verse", "Reflects at length on the Battle of Uhud"],
  "shiaNote": "3:61 (the Mubahala verse) is widely read — across Sunni and Shia tafsir alike, including al-Mizan — as referring specifically to the Prophet, Ali, Fatimah, Hasan, and Husain (a), making it a foundational proof-text for the station of the Ahlul Bayt rather than a general reference to \"the believers.\"",
  "isStub": false
},
{
  "n": 4,
  "ar": "النِّسَاء",
  "translit": "An-Nisāʾ",
  "en": "The Women",
  "classification": "madani",
  "verses": 176,
  "juz": "4–6",
  "overview": "A chapter of social legislation protecting the rights of women and orphans, with detailed inheritance law and a structure of obedience to Allah, the Messenger, and those in authority.",
  "summary": "An-Nisa lays out the Qur'an's most detailed legislation on inheritance shares, protects the property and dignity of orphans and women at a time when both were routinely denied rights, and sets justice in testimony and judgment as a standing obligation even against one's own interest. It also establishes a structure of obedience — to Allah, to the Messenger, and to \"those in authority among you.\"",
  "themes": ["Justice for women and orphans", "Inheritance law", "Obedience to Allah, the Messenger, and Ulul-Amr", "Justice in testimony and judgment", "Family and social responsibility"],
  "why": "The inheritance and orphan-protection rulings here were a direct, concrete intervention into pre-Islamic practice — a reminder that much of the Qur'an's \"law\" chapters are responses to real injustices, not abstract legislation.",
  "hook": "The Surah with the verse on obeying \"those in authority\" (Ulul-Amr) alongside Allah and the Messenger — read in Shia scholarship as pointing to the infallible Imams.",
  "keywords": ["Justice", "Inheritance", "Orphans", "Obedience", "Ulul-Amr"],
  "topics": ["justice", "family"],
  "related": [3, 5, 2],
  "clues": ["The Qur'an's most detailed chapter on inheritance law", "Protects the property of orphans", "Contains the verse on obeying Ulul-Amr", "Requires justice in testimony even against oneself"],
  "shiaNote": "4:59's command to obey \"those in authority among you\" (Ulul-Amr) is read in Tafsir al-Mizan, drawing on narrations from the Ahlul Bayt, as referring to the infallible Imams specifically — since the verse commands obedience without any qualifying condition, which Shia scholarship argues can only be commanded toward someone protected from error (maʿṣūm).",
  "isStub": false
},
{
  "n": 5,
  "ar": "الْمَائِدَة",
  "translit": "Al-Māʾidah",
  "en": "The Table Spread",
  "classification": "madani",
  "verses": 120,
  "juz": "6–7",
  "overview": "One of the last-revealed chapters, covering covenants, dietary law, and — in Shia tradition — the declaration at Ghadir Khumm and the completion of the religion.",
  "summary": "Al-Ma'idah takes its name from the disciples of Jesus (a) requesting a table of food from heaven as a sign. It covers contracts and covenants, dietary and ritual law, and the limits of extremism in religion, and it is held in Shia tradition to contain the verse revealed at Ghadir Khumm declaring the religion complete, alongside the verse naming the believers' true wali.",
  "themes": ["Covenant and contractual faithfulness", "Dietary and ritual law", "Wilayah", "Completion of the religion", "Warning against religious extremism"],
  "why": "As one of the final chapters revealed, Al-Ma'idah carries a sense of culmination — summing up law and covenant right as the Prophet's mission was nearing its close, which is part of why Shia tradition ties 5:3 to the Ghadir announcement specifically.",
  "hook": "The Surah with the verse declaring the religion complete — revealed, Shia sources hold, at Ghadir Khumm after the Prophet announced Ali's wilayah.",
  "keywords": ["Wilayah", "Ghadir", "Covenant", "Completion", "Table"],
  "topics": ["tawheed", "justice", "prophets"],
  "related": [4, 6, 3],
  "clues": ["Named after a table of food requested by Jesus's disciples", "Contains the verse declaring the religion complete", "Contains the verse naming the believers' wali", "Covers dietary law in detail"],
  "shiaNote": "5:3 (\"today I have perfected your religion for you...\") and 5:55 (naming \"those who believe, who establish prayer and give zakat while bowing\" as the believers' wali) are read in Shia tradition as revealed at Ghadir Khumm regarding Imam Ali's wilayah — a reading distinct from commentaries that treat 5:55 as general praise of the believing community rather than a specific designation.",
  "isStub": false
},
{
  "n": 6,
  "ar": "الْأَنْعَام",
  "translit": "Al-Anʿām",
  "en": "The Cattle",
  "classification": "makki",
  "verses": 165,
  "juz": "7–8",
  "overview": "A sustained, rationally argued case for Tawhid, built around Ibrahim's search for his Lord and repeated warnings against following conjecture.",
  "summary": "Al-An'am mounts one of the Qur'an's most sustained rational arguments for Tawhid, recounting how Ibrahim (a) examined a star, the moon, and the sun before recognizing none of them as worthy of worship and turning instead to the One who originated the heavens and the earth. It repeatedly contrasts revealed knowledge with conjecture, and warns against ascribing partners to Allah in worship or in legislation.",
  "themes": ["Tawhid argued through reason", "Ibrahim's search for the truth", "Prophethood and revelation", "Warning against shirk", "Allah's signs in creation"],
  "why": "This chapter is often recommended to anyone wrestling with the \"why\" behind Tawhid rather than just the \"what\" — it argues the case rather than simply asserting it.",
  "hook": "The Surah where Ibrahim looks to a star, the moon, and the sun before declaring: \"I have turned my face to the One who originated the heavens and the earth.\"",
  "keywords": ["Tawhid", "Ibrahim", "Reason", "Creation", "Guidance"],
  "topics": ["tawheed", "prophets"],
  "related": [7, 14, 21],
  "clues": ["One of the longest Makki chapters", "Contains Ibrahim's dialogue with his people over the stars, moon, and sun", "Builds a sustained rational case for Tawhid", "Warns repeatedly against following conjecture"],
  "isStub": false
},
{
  "n": 7,
  "ar": "الْأَعْرَاف",
  "translit": "Al-Aʿrāf",
  "en": "The Heights",
  "classification": "makki",
  "verses": 206,
  "juz": "8–9",
  "overview": "Narrates Adam and Iblis, the rejection faced by a line of earlier prophets, and the primordial covenant in which every soul affirmed Allah's Lordship.",
  "summary": "Al-A'raf opens with Adam's creation and Iblis's refusal to bow, then moves through the stories of Nuh, Hud, Salih, Lut, and Shu'aib and the peoples who rejected them, alongside a fuller account of Musa (a) and Pharaoh. It takes its name from \"the Heights\" (al-A'raf) — a barrier between Paradise and Hell — and recalls the primordial covenant in which every soul was asked, \"Am I not your Lord?\" and answered, \"Yes.\"",
  "themes": ["Adam and Iblis", "Rejection faced by earlier prophets", "The Heights, a barrier between Paradise and Hell", "The primordial covenant", "Consequences of rejecting guidance"],
  "why": "The repeated pattern of prophet-after-prophet facing the same rejection is itself the lesson: it reframes the Prophet Muhammad's own struggle as part of a long, familiar pattern rather than something unprecedented.",
  "hook": "The Surah with the covenant of Alast: \"Am I not your Lord?\" — and every soul answered, \"Yes.\"",
  "keywords": ["Covenant", "Prophets", "Heights", "Guidance", "Iblis"],
  "topics": ["prophets", "hereafter"],
  "related": [6, 11, 26],
  "clues": ["Narrates Adam's creation and Iblis's refusal to bow", "Tells of Nuh, Hud, Salih, Lut, and Shu'aib in sequence", "Names a barrier between Paradise and Hell", "Contains the covenant \"Am I not your Lord?\""],
  "shiaNote": "Some narrations cited in Shia tafsir connect the primordial covenant of 7:172 to an implicit recognition of wilayah alongside Tawhid at that moment — this layer is less settled than the Mubahala or Ghadir readings above, and is worth checking against al-Mizan's exact wording before stating it as a firm reading rather than one view among others.",
  "isStub": false
},
{
  "n": 8,
  "ar": "الْأَنْفَال",
  "translit": "Al-Anfāl",
  "en": "The Spoils of War",
  "classification": "madani",
  "verses": 75,
  "juz": "9–10",
  "overview": "Reflects on the Battle of Badr, establishes the law of khums on war gains, and calls believers to unity and trust in Allah rather than numbers.",
  "summary": "Al-Anfal reflects on the Battle of Badr as a decisive early trial won against overwhelming odds, establishes the law of khums — a fifth share of war gains set aside for Allah, the Messenger, and close relatives, orphans, and the needy — and repeatedly redirects the believers' trust away from numbers or material strength and toward Allah alone.",
  "themes": ["The Battle of Badr", "Khums and the spoils of war", "Unity among the believers", "Trust in Allah over material strength", "Conduct toward hypocrisy and war captives"],
  "why": "The khums verse here became, in Shia jurisprudence, far more than a wartime rule — it's the basis of an ongoing religious obligation many Shia Muslims still calculate and pay today.",
  "hook": "The Surah with the khums verse — the one-fifth share that became, in Shia jurisprudence, an ongoing obligation on surplus income, not only wartime spoils.",
  "keywords": ["Khums", "Badr", "Trust", "Unity", "Obedience"],
  "topics": ["justice", "worship"],
  "related": [9, 3, 33],
  "clues": ["Reflects on the Battle of Badr", "Establishes the law of khums", "Warns against relying on numbers alone", "Addresses conduct toward war captives"],
  "shiaNote": "8:41's khums verse is read in Shia jurisprudence — unlike most Sunni schools of law, which confine khums narrowly to wartime spoils — as the basis for an ongoing one-fifth obligation on annual surplus income. This is a distinctly Shia legal application worth flagging for review by someone versed in fiqh rather than tafsir alone.",
  "isStub": false
},
{
  "n": 9,
  "ar": "التَّوْبَة",
  "translit": "At-Tawbah",
  "en": "The Repentance",
  "classification": "madani",
  "verses": 129,
  "juz": "10–11",
  "overview": "Publicly disavows treaty-breaking idolaters, exposes the hypocrites of Tabuk, and is the only chapter revealed without the opening Bismillah.",
  "summary": "At-Tawbah publicly disavows idolaters who had repeatedly broken their treaties, exposes the hypocrites who made excuses to avoid the Tabuk expedition, and closes with praise for those whose repentance was sincere. It is notable as the only chapter of the Qur'an not opened with \"In the name of Allah, the Most Merciful, the Most Compassionate.\"",
  "themes": ["Disavowal of broken treaties", "Exposing hypocrisy", "The Tabuk expedition", "Sincere repentance", "Loyalty to the believing community"],
  "why": "Its missing Bismillah is one of the most commonly asked questions about the Qur'an's structure, and the traditional explanations given for it are a good entry point into how tafsir reasons about the text as a whole, not just verse by verse.",
  "hook": "The one Surah with no opening Bismillah — because, as a narration from Imam Ali (a) explains it, Bismillah carries a sense of security, and this chapter opens with disavowal, not safety.",
  "keywords": ["Disavowal", "Repentance", "Hypocrisy", "Tabuk", "Loyalty"],
  "topics": ["justice", "morality"],
  "related": [8, 47, 63],
  "clues": ["The only chapter with no opening Bismillah", "Publicly disavows treaty-breaking idolaters", "Exposes those who stayed behind from the Tabuk expedition", "Closes by praising sincere repentance"],
  "shiaNote": "The missing Bismillah is explained in a narration attributed to Imam Ali (a), cited in Shia tafsir, as being because Bismillah signals security and this chapter opens with disavowal — one accepted explanation among a few the broader tradition offers, worth a light touch rather than presenting it as the single settled reason.",
  "isStub": false
},
{
  "n": 10,
  "ar": "يُونُس",
  "translit": "Yūnus",
  "en": "Jonah",
  "classification": "makki",
  "verses": 109,
  "juz": "11",
  "overview": "Affirms the resurrection through signs in nature, and recounts the one people in history whose repentance was accepted after they saw punishment approaching.",
  "summary": "Yunus affirms the truthfulness of the Qur'an and the reality of the resurrection, drawing repeatedly on the order and detail of nature as evidence of a deliberate Creator. It recounts how the people of Yunus (a) were the sole community granted an exception — their sincere repentance was accepted even after they had already seen the punishment begin to approach, a mercy no other rejecting nation in the Qur'an received.",
  "themes": ["Signs in creation", "Affirming the resurrection", "Yunus and his people's repentance", "Patience of the prophets", "Truthfulness of the revelation"],
  "why": "The people of Yunus are held up as the one case where repentance came late and was still accepted — a note of hope that tempers the chapter's many warnings about nations that rejected their prophets and were not spared.",
  "hook": "The Surah named for the one people in history whose repentance was accepted after they had already seen the punishment approaching.",
  "keywords": ["Repentance", "Signs", "Resurrection", "Patience", "Yunus"],
  "topics": ["prophets", "hereafter", "patience"],
  "related": [11, 21, 37],
  "clues": ["Named after a prophet swallowed by a great fish, told fully in Surah 37", "His people are the only ones whose repentance was accepted after seeing punishment approach", "Builds a sustained case for the resurrection", "Draws heavily on signs in nature as proof of a Creator"],
  "isStub": false
}
];

/* Surahs 3–114: placeholder stubs. Each carries just enough to render in the
   directory (name/classification/verses/juz) with the deeper study fields
   left for the next content batch. */
const QURAN_STUB_NAMES = [
  [3,"آلِ عِمْرَان","Āl ʿImrān","The Family of Imran","madani",200,"3–4"],
  [4,"النِّسَاء","An-Nisāʾ","The Women","madani",176,"4–6"],
  [5,"الْمَائِدَة","Al-Māʾidah","The Table Spread","madani",120,"6–7"],
  [6,"الْأَنْعَام","Al-Anʿām","The Cattle","makki",165,"7–8"],
  [7,"الْأَعْرَاف","Al-Aʿrāf","The Heights","makki",206,"8–9"],
  [8,"الْأَنْفَال","Al-Anfāl","The Spoils of War","madani",75,"9–10"],
  [9,"التَّوْبَة","At-Tawbah","The Repentance","madani",129,"10–11"],
  [10,"يُونُس","Yūnus","Jonah","makki",109,"11"],
  [11,"هُود","Hūd","Hud","makki",123,"11–12"],
  [12,"يُوسُف","Yūsuf","Joseph","makki",111,"12–13"],
  [13,"الرَّعْد","Ar-Raʿd","The Thunder","madani",43,"13"],
  [14,"إِبْرَاهِيم","Ibrāhīm","Abraham","makki",52,"13"],
  [15,"الْحِجْر","Al-Ḥijr","The Rocky Tract","makki",99,"14"],
  [16,"النَّحْل","An-Naḥl","The Bee","makki",128,"14"],
  [17,"الْإِسْرَاء","Al-Isrāʾ","The Night Journey","makki",111,"15"],
  [18,"الْكَهْف","Al-Kahf","The Cave","makki",110,"15–16"],
  [19,"مَرْيَم","Maryam","Mary","makki",98,"16"],
  [20,"طه","Ṭā-Hā","Ta-Ha","makki",135,"16"],
  [21,"الْأَنْبِيَاء","Al-Anbiyāʾ","The Prophets","makki",112,"17"],
  [22,"الْحَجّ","Al-Ḥajj","The Pilgrimage","madani",78,"17"],
  [23,"الْمُؤْمِنُون","Al-Muʾminūn","The Believers","makki",118,"18"],
  [24,"النُّور","An-Nūr","The Light","madani",64,"18"],
  [25,"الْفُرْقَان","Al-Furqān","The Criterion","makki",77,"18–19"],
  [26,"الشُّعَرَاء","Ash-Shuʿarāʾ","The Poets","makki",227,"19"],
  [27,"النَّمْل","An-Naml","The Ant","makki",93,"19–20"],
  [28,"الْقَصَص","Al-Qaṣaṣ","The Narration","makki",88,"20"],
  [29,"الْعَنْكَبُوت","Al-ʿAnkabūt","The Spider","makki",69,"20–21"],
  [30,"الرُّوم","Ar-Rūm","The Romans","makki",60,"21"],
  [31,"لُقْمَان","Luqmān","Luqman","makki",34,"21"],
  [32,"السَّجْدَة","As-Sajdah","The Prostration","makki",30,"21"],
  [33,"الْأَحْزَاب","Al-Aḥzāb","The Combined Forces","madani",73,"21–22"],
  [34,"سَبَأ","Sabaʾ","Sheba","makki",54,"22"],
  [35,"فَاطِر","Fāṭir","Originator","makki",45,"22"],
  [36,"يس","Yā-Sīn","Ya-Sin","makki",83,"22–23"],
  [37,"الصَّافَّات","Aṣ-Ṣāffāt","Those Who Set the Ranks","makki",182,"23"],
  [38,"ص","Ṣād","Sad","makki",88,"23"],
  [39,"الزُّمَر","Az-Zumar","The Troops","makki",75,"23–24"],
  [40,"غَافِر","Ghāfir","The Forgiver","makki",85,"24"],
  [41,"فُصِّلَت","Fuṣṣilat","Explained in Detail","makki",54,"24–25"],
  [42,"الشُّورَى","Ash-Shūrā","Consultation","makki",53,"25"],
  [43,"الزُّخْرُف","Az-Zukhruf","Ornaments of Gold","makki",89,"25"],
  [44,"الدُّخَان","Ad-Dukhān","The Smoke","makki",59,"25"],
  [45,"الْجَاثِيَة","Al-Jāthiyah","The Crouching","makki",37,"25"],
  [46,"الْأَحْقَاف","Al-Aḥqāf","The Wind-Curved Sandhills","makki",35,"26"],
  [47,"مُحَمَّد","Muḥammad","Muhammad","madani",38,"26"],
  [48,"الْفَتْح","Al-Fatḥ","The Victory","madani",29,"26"],
  [49,"الْحُجُرَات","Al-Ḥujurāt","The Rooms","madani",18,"26"],
  [50,"ق","Qāf","Qaf","makki",45,"26"],
  [51,"الذَّارِيَات","Adh-Dhāriyāt","The Winnowing Winds","makki",60,"26–27"],
  [52,"الطُّور","At-Ṭūr","The Mount","makki",49,"27"],
  [53,"النَّجْم","An-Najm","The Star","makki",62,"27"],
  [54,"الْقَمَر","Al-Qamar","The Moon","makki",55,"27"],
  [55,"الرَّحْمَٰن","Ar-Raḥmān","The Most Merciful","madani",78,"27"],
  [56,"الْوَاقِعَة","Al-Wāqiʿah","The Inevitable","makki",96,"27"],
  [57,"الْحَدِيد","Al-Ḥadīd","The Iron","madani",29,"27"],
  [58,"الْمُجَادِلَة","Al-Mujādilah","The Pleading Woman","madani",22,"28"],
  [59,"الْحَشْر","Al-Ḥashr","The Exile","madani",24,"28"],
  [60,"الْمُمْتَحَنَة","Al-Mumtaḥanah","She That Is to Be Examined","madani",13,"28"],
  [61,"الصَّفّ","Aṣ-Ṣaff","The Ranks","madani",14,"28"],
  [62,"الْجُمُعَة","Al-Jumuʿah","Friday","madani",11,"28"],
  [63,"الْمُنَافِقُون","Al-Munāfiqūn","The Hypocrites","madani",11,"28"],
  [64,"التَّغَابُن","At-Taghābun","Mutual Disillusion","madani",18,"28"],
  [65,"الطَّلَاق","Aṭ-Ṭalāq","Divorce","madani",12,"28"],
  [66,"التَّحْرِيم","At-Taḥrīm","The Prohibition","madani",12,"28"],
  [67,"الْمُلْك","Al-Mulk","The Sovereignty","makki",30,"29"],
  [68,"الْقَلَم","Al-Qalam","The Pen","makki",52,"29"],
  [69,"الْحَاقَّة","Al-Ḥāqqah","The Reality","makki",52,"29"],
  [70,"الْمَعَارِج","Al-Maʿārij","The Ascending Stairways","makki",44,"29"],
  [71,"نُوح","Nūḥ","Noah","makki",28,"29"],
  [72,"الْجِنّ","Al-Jinn","The Jinn","makki",28,"29"],
  [73,"الْمُزَّمِّل","Al-Muzzammil","The Enshrouded One","makki",20,"29"],
  [74,"الْمُدَّثِّر","Al-Muddaththir","The Cloaked One","makki",56,"29"],
  [75,"الْقِيَامَة","Al-Qiyāmah","The Resurrection","makki",40,"29"],
  [76,"الْإِنْسَان","Al-Insān","Man","madani",31,"29"],
  [77,"الْمُرْسَلَات","Al-Mursalāt","Those Sent Forth","makki",50,"29"],
  [78,"النَّبَأ","An-Nabaʾ","The Announcement","makki",40,"30"],
  [79,"النَّازِعَات","An-Nāziʿāt","Those Who Drag Forth","makki",46,"30"],
  [80,"عَبَسَ","ʿAbasa","He Frowned","makki",42,"30"],
  [81,"التَّكْوِير","At-Takwīr","The Overthrowing","makki",29,"30"],
  [82,"الْانْفِطَار","Al-Infiṭār","The Cleaving","makki",19,"30"],
  [83,"الْمُطَفِّفِين","Al-Muṭaffifīn","Defrauding","makki",36,"30"],
  [84,"الْانْشِقَاق","Al-Inshiqāq","The Splitting Open","makki",25,"30"],
  [85,"الْبُرُوج","Al-Burūj","The Mansions of the Stars","makki",22,"30"],
  [86,"الطَّارِق","Aṭ-Ṭāriq","The Nightcommer","makki",17,"30"],
  [87,"الْأَعْلَى","Al-Aʿlā","The Most High","makki",19,"30"],
  [88,"الْغَاشِيَة","Al-Ghāshiyah","The Overwhelming","makki",26,"30"],
  [89,"الْفَجْر","Al-Fajr","The Dawn","makki",30,"30"],
  [90,"الْبَلَد","Al-Balad","The City","makki",20,"30"],
  [91,"الشَّمْس","Ash-Shams","The Sun","makki",15,"30"],
  [92,"اللَّيْل","Al-Layl","The Night","makki",21,"30"],
  [93,"الضُّحَى","Aḍ-Ḍuḥā","The Morning Hours","makki",11,"30"],
  [94,"الشَّرْح","Ash-Sharḥ","The Relief","makki",8,"30"],
  [95,"التِّين","At-Tīn","The Fig","makki",8,"30"],
  [96,"الْعَلَق","Al-ʿAlaq","The Clot","makki",19,"30"],
  [97,"الْقَدْر","Al-Qadr","The Power","makki",5,"30"],
  [98,"الْبَيِّنَة","Al-Bayyinah","The Clear Proof","madani",8,"30"],
  [99,"الزَّلْزَلَة","Az-Zalzalah","The Earthquake","madani",8,"30"],
  [100,"الْعَادِيَات","Al-ʿĀdiyāt","The Courser","makki",11,"30"],
  [101,"الْقَارِعَة","Al-Qāriʿah","The Calamity","makki",11,"30"],
  [102,"التَّكَاثُر","At-Takāthur","Rivalry in World Increase","makki",8,"30"],
  [103,"الْعَصْر","Al-ʿAṣr","The Declining Day","makki",3,"30"],
  [104,"الْهُمَزَة","Al-Humazah","The Traducer","makki",9,"30"],
  [105,"الْفِيل","Al-Fīl","The Elephant","makki",5,"30"],
  [106,"قُرَيْش","Quraysh","Quraysh","makki",4,"30"],
  [107,"الْمَاعُون","Al-Māʿūn","Small Kindnesses","makki",7,"30"],
  [108,"الْكَوْثَر","Al-Kawthar","Abundance","makki",3,"30"],
  [109,"الْكَافِرُون","Al-Kāfirūn","The Disbelievers","makki",6,"30"],
  [110,"النَّصْر","An-Naṣr","Divine Support","madani",3,"30"],
  [111,"الْمَسَد","Al-Masad","The Palm Fiber","makki",5,"30"],
  [112,"الْإِخْلَاص","Al-Ikhlāṣ","Sincerity","makki",4,"30"],
  [113,"الْفَلَق","Al-Falaq","The Daybreak","makki",5,"30"],
  [114,"النَّاس","An-Nās","Mankind","makki",6,"30"]
].map(function (row) {
  return {
    n: row[0], ar: row[1], translit: row[2], en: row[3],
    classification: row[4], verses: row[5], juz: row[6],
    overview: "", summary: "", themes: [], why: "", hook: "",
    keywords: [], topics: [], related: [], clues: [],
    isStub: true
  };
});

QURAN_STUB_NAMES.forEach(function (stub) {
  if (!QURAN_CHAPTERS.some(function (c) { return c.n === stub.n; })) {
    QURAN_CHAPTERS.push(stub);
  }
});
QURAN_CHAPTERS.sort(function (a, b) { return a.n - b.n; });
