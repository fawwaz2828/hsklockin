// HSK 2 — bacaan pendek (阅读) gaya HSK, ditulis sendiri (bukan soal ujian asli).
export default [
  {
    title: "我的一天",
    text: "我每天早上六点起床，先跑步半个小时，然后洗澡、吃早饭。七点半我坐公共汽车去公司，路上大概要四十分钟。我的工作很忙，但是我觉得很有意思。",
    tr: [
      "Setiap pagi aku bangun jam enam, lari dulu setengah jam, lalu mandi dan sarapan. Jam setengah delapan aku naik bus ke kantor, di jalan kira-kira empat puluh menit. Pekerjaanku sangat sibuk, tapi menurutku menarik.",
      "I get up at six every morning, run for half an hour first, then shower and have breakfast. At half past seven I take the bus to the office, which takes about forty minutes. My job is busy, but I find it interesting.",
    ],
    qs: [
      { q: "他每天早上先做什么？", opts: ["跑步", "洗澡", "吃早饭"], ans: 0, qt: ["Setiap pagi dia melakukan apa dulu?", "What does he do first every morning?"] },
      { q: "他怎么去公司？", opts: ["开车", "坐公共汽车", "走路"], ans: 1, qt: ["Dia pergi ke kantor naik apa?", "How does he get to the office?"] },
    ],
  },
  {
    title: "生日礼物",
    text: "下个星期三是妻子的生日。我想送她一件礼物，但是不知道买什么好。我问了女儿，女儿说妈妈的手机常常有问题，可以送她一个新手机。我觉得这个想法很好。",
    tr: [
      "Rabu depan ulang tahun istriku. Aku ingin memberinya hadiah, tapi tidak tahu sebaiknya beli apa. Aku bertanya pada putriku, katanya ponsel ibunya sering bermasalah, jadi bisa diberi ponsel baru. Menurutku ide itu bagus.",
      "Next Wednesday is my wife's birthday. I want to give her a present but don't know what to buy. I asked my daughter; she said mum's phone often has problems, so I could give her a new phone. I think it's a good idea.",
    ],
    qs: [
      { q: "女儿觉得送什么好？", opts: ["衣服", "手机", "花"], ans: 1, qt: ["Menurut putrinya, sebaiknya memberi apa?", "What does the daughter think would be a good gift?"] },
      { q: "妻子的生日是哪天？", opts: ["这个星期三", "下个星期三", "下个星期天"], ans: 1, qt: ["Ulang tahun istrinya hari apa?", "When is the wife's birthday?"] },
    ],
  },
  {
    title: "找房子",
    text: "小张来北京工作两个月了。他现在住的房间离公司太远，每天坐车要一个多小时。所以他想找一个离公司近一点儿的房子，贵一点儿也没关系。",
    tr: [
      "Xiao Zhang sudah dua bulan bekerja di Beijing. Kamar yang dia tinggali sekarang terlalu jauh dari kantor, setiap hari naik kendaraan lebih dari satu jam. Jadi dia ingin mencari rumah yang lebih dekat ke kantor, sedikit lebih mahal pun tidak apa-apa.",
      "Xiao Zhang has been working in Beijing for two months. The room he lives in now is too far from the office; the ride takes over an hour every day. So he wants to find a place closer to work, even if it costs a bit more.",
    ],
    qs: [
      { q: "小张为什么想找新房子？", opts: ["房间太小", "离公司太远", "房子太贵"], ans: 1, qt: ["Kenapa Xiao Zhang ingin mencari rumah baru?", "Why does Xiao Zhang want to find a new place?"] },
      { q: "新房子贵一点儿，小张觉得怎么样？", opts: ["没关系", "不可以", "不知道"], ans: 0, qt: ["Kalau rumah barunya sedikit lebih mahal, bagaimana menurut Xiao Zhang?", "How does Xiao Zhang feel about the new place costing a bit more?"] },
    ],
  },
  {
    title: "去医院",
    text: "昨天晚上我身体不舒服，有点儿发烧。今天早上我去了医院。医生说我感冒了，让我多喝水、多休息，三天以后就会好。所以今天我没去上课。",
    tr: [
      "Kemarin malam badanku tidak enak, agak demam. Tadi pagi aku pergi ke rumah sakit. Dokter bilang aku masuk angin/flu, menyuruhku banyak minum air dan banyak istirahat, tiga hari lagi akan sembuh. Jadi hari ini aku tidak masuk kelas.",
      "Last night I felt unwell and had a slight fever. This morning I went to the hospital. The doctor said I had a cold and told me to drink plenty of water and rest; I'd be better in three days. So I didn't go to class today.",
    ],
    qs: [
      { q: "医生说他怎么了？", opts: ["感冒了", "太累了", "没有问题"], ans: 0, qt: ["Dokter bilang dia kenapa?", "What did the doctor say was wrong with him?"] },
      { q: "今天他去上课了吗？", opts: ["去了", "没去", "下午去"], ans: 1, qt: ["Hari ini dia masuk kelas tidak?", "Did he go to class today?"] },
    ],
  },
  {
    title: "学汉语",
    text: "我学汉语已经一年了。开始的时候我觉得汉字很难，现在我觉得很有意思。我每天晚上都看一个小时的中文电视，也常常和中国同学一起说汉语。我希望明年能去中国旅游。",
    tr: [
      "Aku sudah belajar bahasa Mandarin selama setahun. Awalnya kurasa hanzi sangat sulit, sekarang kurasa sangat menarik. Setiap malam aku menonton TV berbahasa Mandarin satu jam, dan sering berbicara Mandarin dengan teman sekelas dari Tiongkok. Aku berharap tahun depan bisa jalan-jalan ke Tiongkok.",
      "I've been learning Chinese for a year. At first I found characters very hard; now I find them fun. Every evening I watch an hour of Chinese TV, and I often speak Chinese with my Chinese classmates. I hope to travel to China next year.",
    ],
    qs: [
      { q: "他现在觉得汉字怎么样？", opts: ["很难", "很有意思", "太多了"], ans: 1, qt: ["Sekarang menurutnya hanzi bagaimana?", "What does he think of characters now?"] },
      { q: "他希望明年做什么？", opts: ["去中国旅游", "找工作", "学英语"], ans: 0, qt: ["Dia berharap tahun depan melakukan apa?", "What does he hope to do next year?"] },
    ],
  },
  {
    title: "周末",
    text: "这个周末天气很好，我和几个朋友一起去公园玩儿。公园里人很多，有的人在跑步，有的人在唱歌。我们在那儿踢足球，然后一起吃了午饭。下午五点我们才回家，大家都很累，但是很快乐。",
    tr: [
      "Akhir pekan ini cuacanya bagus, aku dan beberapa teman pergi main ke taman. Di taman banyak orang, ada yang lari, ada yang bernyanyi. Kami bermain sepak bola di sana, lalu makan siang bersama. Jam lima sore kami baru pulang, semua capek tapi senang.",
      "The weather was nice this weekend, so a few friends and I went to the park. There were lots of people: some were running, some were singing. We played football there and then had lunch together. We didn't get home until five; everyone was tired but happy.",
    ],
    qs: [
      { q: "他们在公园做什么了？", opts: ["踢足球", "游泳", "唱歌"], ans: 0, qt: ["Mereka melakukan apa di taman?", "What did they do in the park?"] },
      { q: "他们几点回家？", opts: ["三点", "四点", "五点"], ans: 2, qt: ["Jam berapa mereka pulang?", "What time did they go home?"] },
    ],
  },
];
