// HSK 1 — bacaan pendek (阅读) gaya HSK, ditulis sendiri (bukan soal ujian asli).
// { title, text, tr: [id, en], qs: [{ q, opts, ans, qt: [id, en] }] }
export default [
  {
    title: "我的家",
    text: "我叫王小月，我是学生。我家有四口人：爸爸、妈妈、哥哥和我。爸爸是医生，妈妈是老师。哥哥在北京工作。我很爱我的家。",
    tr: [
      "Namaku Wang Xiaoyue, aku pelajar. Keluargaku ada empat orang: ayah, ibu, kakak laki-laki, dan aku. Ayah dokter, ibu guru. Kakak bekerja di Beijing. Aku sangat sayang keluargaku.",
      "My name is Wang Xiaoyue and I'm a student. There are four people in my family: dad, mum, my older brother and me. Dad is a doctor and mum is a teacher. My brother works in Beijing. I love my family.",
    ],
    qs: [
      { q: "王小月的妈妈做什么工作？", opts: ["医生", "老师", "学生"], ans: 1, qt: ["Apa pekerjaan ibu Wang Xiaoyue?", "What does Wang Xiaoyue's mother do?"] },
      { q: "她家有几口人？", opts: ["三口", "四口", "五口"], ans: 1, qt: ["Keluarganya ada berapa orang?", "How many people are in her family?"] },
    ],
  },
  {
    title: "星期六",
    text: "今天星期六，天气很好。上午我和朋友去商店买东西，我买了一个杯子和一些水果。中午我们在饭馆吃饭。晚上我在家看电视。",
    tr: [
      "Hari ini Sabtu, cuacanya bagus. Pagi hari aku dan teman pergi ke toko berbelanja, aku membeli sebuah gelas dan beberapa buah. Siang kami makan di restoran. Malam aku menonton TV di rumah.",
      "Today is Saturday and the weather is nice. In the morning my friend and I went shopping; I bought a cup and some fruit. At noon we ate at a restaurant. In the evening I watched TV at home.",
    ],
    qs: [
      { q: "他们上午去哪儿了？", opts: ["商店", "学校", "医院"], ans: 0, qt: ["Pagi hari mereka pergi ke mana?", "Where did they go in the morning?"] },
      { q: "晚上他做什么？", opts: ["睡觉", "看电视", "看书"], ans: 1, qt: ["Malam hari dia melakukan apa?", "What does he do in the evening?"] },
    ],
  },
  {
    title: "我的朋友",
    text: "我有一个中国朋友，她叫李月，是北京人，今年二十岁。她会说汉语，也会写很多汉字。她很喜欢喝茶，不喜欢喝咖啡。",
    tr: [
      "Aku punya seorang teman Tiongkok, namanya Li Yue, orang Beijing, tahun ini 20 tahun. Dia bisa berbahasa Mandarin dan juga bisa menulis banyak hanzi. Dia sangat suka minum teh, tidak suka minum kopi.",
      "I have a Chinese friend called Li Yue. She's from Beijing and is twenty this year. She speaks Chinese and can write lots of characters. She loves tea but doesn't like coffee.",
    ],
    qs: [
      { q: "李月喜欢喝什么？", opts: ["茶", "咖啡", "水"], ans: 0, qt: ["Li Yue suka minum apa?", "What does Li Yue like to drink?"] },
      { q: "李月今年多大？", opts: ["十岁", "二十岁", "三十岁"], ans: 1, qt: ["Berapa umur Li Yue tahun ini?", "How old is Li Yue this year?"] },
    ],
  },
  {
    title: "在饭馆",
    text: "中午十二点，我和同学去学校前面的饭馆吃饭。我们要了米饭和两个菜，还要了两杯茶。这个饭馆的菜很好吃，也不太贵，我们都很喜欢。",
    tr: [
      "Jam dua belas siang, aku dan teman sekelas pergi makan di restoran depan sekolah. Kami memesan nasi dan dua lauk, juga dua gelas teh. Masakan restoran ini enak dan tidak terlalu mahal, kami semua suka.",
      "At twelve noon my classmate and I went to eat at the restaurant in front of the school. We ordered rice, two dishes and two cups of tea. The food there is tasty and not too expensive; we both like it.",
    ],
    qs: [
      { q: "他们几点去吃饭？", opts: ["十点", "十二点", "两点"], ans: 1, qt: ["Jam berapa mereka pergi makan?", "What time did they go to eat?"] },
      { q: "这个饭馆的菜怎么样？", opts: ["很贵", "不好吃", "很好吃"], ans: 2, qt: ["Bagaimana masakan restoran ini?", "What is the food at this restaurant like?"] },
    ],
  },
  {
    title: "天气",
    text: "昨天下雨了，天气很冷，我没去学校。今天天气很好，不冷也不热。明天是星期天，我想和妈妈去看朋友。",
    tr: [
      "Kemarin hujan, cuacanya sangat dingin, aku tidak pergi ke sekolah. Hari ini cuacanya bagus, tidak dingin dan tidak panas. Besok hari Minggu, aku ingin bersama ibu mengunjungi teman.",
      "It rained yesterday and it was cold, so I didn't go to school. Today the weather is good, neither cold nor hot. Tomorrow is Sunday and I want to visit a friend with my mum.",
    ],
    qs: [
      { q: "今天天气怎么样？", opts: ["下雨了", "很冷", "很好"], ans: 2, qt: ["Bagaimana cuaca hari ini?", "What is the weather like today?"] },
      { q: "明天他想做什么？", opts: ["去学校", "去看朋友", "在家睡觉"], ans: 1, qt: ["Besok dia ingin melakukan apa?", "What does he want to do tomorrow?"] },
    ],
  },
  {
    title: "小猫",
    text: "我家有一只小猫。它很小，也很漂亮。我每天下午回家的时候，小猫都在桌子上睡觉。我叫它，它就来了。我很喜欢它。",
    tr: [
      "Di rumahku ada seekor anak kucing. Dia sangat kecil dan cantik. Setiap sore saat aku pulang, anak kucing itu sedang tidur di atas meja. Kalau aku panggil, dia langsung datang. Aku sangat menyukainya.",
      "We have a kitten at home. It's very small and very pretty. Every afternoon when I get home, the kitten is sleeping on the table. When I call it, it comes. I really like it.",
    ],
    qs: [
      { q: "下午小猫在哪儿？", opts: ["椅子下面", "桌子上", "床上"], ans: 1, qt: ["Sore hari anak kucing itu ada di mana?", "Where is the kitten in the afternoon?"] },
    ],
  },
];
