// HSK 4 — 阅读 mengikuti format ujian HSK 4 (样卷): ditulis sendiri, bukan soal ujian asli.
// Semua kata ada di kosakata HSK 1–4 aplikasi (dicek otomatis), jadi blok hanzi selalu memberi arti.
//   type "fill"  → 第一部分 选词填空: 6 kata (satu pengecoh), 5 kalimat/dialog; "__" = tempat kosong
//   type "mc"    → 第二部分 阅读理解: bacaan pendek + ★ pertanyaan
//   type "cloze" → 第三部分 选句填空: bacaan dengan {0} {1} … diisi kalimat A/B/C/D
export default [
  // ---------- 第一部分 选词填空 ----------
  {
    type: "fill",
    words: ["准时", "提醒", "估计", "尤其", "按照", "本来"],
    items: [
      { s: "明天的会议九点开始，请大家__参加。", ans: 0, tr: ["Rapat besok mulai jam sembilan, semuanya harap hadir tepat waktu.", "Tomorrow's meeting starts at nine; please all attend on time."] },
      { s: "要不是你__我，我差点儿忘了今天是妈妈的生日。", ans: 1, tr: ["Kalau kamu tidak mengingatkanku, aku hampir lupa hari ini ulang tahun ibu.", "If you hadn't reminded me, I'd almost have forgotten it's mum's birthday today."] },
      { s: "现在路上车太多了，__我们要晚半个小时才能到。", ans: 2, tr: ["Sekarang jalanan terlalu ramai, kira-kira kita baru sampai telat setengah jam.", "There's too much traffic now; I reckon we'll be half an hour late."] },
      { s: "我很喜欢吃水果，__是西瓜。", ans: 3, tr: ["Aku sangat suka makan buah, terutama semangka.", "I love fruit, especially watermelon."] },
      { s: "请__说明书上的要求使用这台洗衣机。", ans: 4, tr: ["Harap gunakan mesin cuci ini sesuai petunjuk di buku panduan.", "Please use this washing machine according to the instructions in the manual."] },
    ],
  },
  {
    type: "fill",
    words: ["原因", "竟然", "积累", "适合", "来不及", "收拾"],
    items: [
      { s: "经验是要慢慢__的，你别着急。", ans: 2, tr: ["Pengalaman itu dikumpulkan pelan-pelan, jangan terburu-buru.", "Experience builds up slowly, don't rush."] },
      { s: "这件衣服的颜色太深了，不太__你。", ans: 3, tr: ["Warna baju ini terlalu gelap, kurang cocok untukmu.", "This colour is too dark; it doesn't really suit you."] },
      { s: "他才学了半年汉语，__能看懂中文报纸了。", ans: 1, tr: ["Dia baru belajar Mandarin setengah tahun, ternyata sudah bisa membaca koran berbahasa Mandarin.", "He's only studied Chinese for half a year, yet he can already read Chinese newspapers."] },
      { s: "你的房间太乱了，快__一下吧。", ans: 5, tr: ["Kamarmu terlalu berantakan, cepat bereskan.", "Your room is a mess; tidy it up."] },
      { s: "飞机一个小时后就起飞了，现在去机场肯定__了。", ans: 4, tr: ["Pesawat berangkat satu jam lagi, kalau baru ke bandara sekarang pasti tidak keburu.", "The plane takes off in an hour; if we leave for the airport now we definitely won't make it."] },
    ],
  },
  {
    type: "fill",
    words: ["干杯", "后悔", "顺便", "麻烦", "弄", "正好"],
    items: [
      { s: "A：我出去买点儿东西。\nB：你__帮我买点儿牛奶吧。", ans: 2, tr: ["A: Aku keluar beli sesuatu. B: Sekalian belikan aku susu ya.", "A: I'm going out to buy a few things. B: Could you pick up some milk for me while you're at it?"] },
      { s: "A：这道题我不会做，能__你给我讲讲吗？\nB：当然可以，你哪儿不明白？", ans: 3, tr: ["A: Soal ini aku tidak bisa, boleh merepotkanmu menjelaskannya? B: Tentu, bagian mana yang tidak paham?", "A: I can't do this question; could I trouble you to explain it? B: Of course, which part don't you get?"] },
      { s: "A：为了我们的友谊，__！\nB：干杯！祝大家新年快乐！", ans: 0, tr: ["A: Untuk persahabatan kita, bersulang! B: Bersulang! Selamat tahun baru semuanya!", "A: To our friendship, cheers! B: Cheers! Happy New Year, everyone!"] },
      { s: "A：我昨天没去参加那个比赛，现在有点儿__。\nB：别难过，明年还有机会。", ans: 1, tr: ["A: Kemarin aku tidak ikut lomba itu, sekarang agak menyesal. B: Jangan sedih, tahun depan masih ada kesempatan.", "A: I didn't enter that competition yesterday and now I kind of regret it. B: Don't be sad, there's another chance next year."] },
      { s: "A：你来得__，我们刚要出发。\nB：太好了，我还以为来晚了呢。", ans: 5, tr: ["A: Kamu datang pas sekali, kami baru mau berangkat. B: Syukurlah, kukira aku terlambat.", "A: You're just in time, we were about to leave. B: Great, I thought I was late."] },
    ],
  },
  {
    type: "fill",
    words: ["打折", "至少", "害羞", "无聊", "熟悉", "骄傲"],
    items: [
      { s: "A：你对这儿很__吧？\nB：是的，我在这儿住了十年了。", ans: 4, tr: ["A: Kamu pasti sangat kenal tempat ini, ya? B: Iya, aku sudah tinggal di sini sepuluh tahun.", "A: You must know this place well? B: Yes, I've lived here for ten years."] },
      { s: "A：那家商店的衣服今天都__，我们去看看吧。\nB：好啊，我正想买件新衣服。", ans: 0, tr: ["A: Baju di toko itu hari ini semua diskon, ayo lihat. B: Ayo, aku memang mau beli baju baru.", "A: Everything in that shop is on sale today, let's take a look. B: Sure, I was just thinking of buying something new."] },
      { s: "A：从这儿到机场要多长时间？\nB：__一个小时，你最好早点儿出发。", ans: 1, tr: ["A: Dari sini ke bandara berapa lama? B: Paling sedikit satu jam, sebaiknya berangkat lebih awal.", "A: How long does it take from here to the airport? B: At least an hour; you'd better leave early."] },
      { s: "A：你女儿怎么不说话？\nB：她比较__，见到不认识的人就不敢说话。", ans: 2, tr: ["A: Kenapa putrimu diam saja? B: Dia agak pemalu, kalau bertemu orang yang tidak dikenal jadi tidak berani bicara.", "A: Why isn't your daughter saying anything? B: She's rather shy; she doesn't dare talk to people she doesn't know."] },
      { s: "A：周末你一个人在家做什么？\nB：也没什么事，有点儿__，你要不要来我家玩儿？", ans: 3, tr: ["A: Akhir pekan kamu sendirian di rumah ngapain? B: Tidak ada apa-apa, agak bosan. Mau main ke rumahku?", "A: What are you doing home alone this weekend? B: Nothing much, I'm a bit bored. Want to come over?"] },
    ],
  },

  // ---------- 第二部分 阅读理解 ----------
  {
    text: "我的邻居是一位六十多岁的老人，他每天早上都去公园跑步，刮风下雨也从来不停。他说，运动让他的身体越来越好，心情也越来越好。",
    tr: ["Tetanggaku seorang kakek berusia enam puluhan, setiap pagi dia lari di taman, hujan atau angin pun tidak pernah berhenti. Katanya, olahraga membuat badannya makin sehat dan suasana hatinya makin baik.", "My neighbour is in his sixties. He jogs in the park every morning and never stops, wind or rain. He says exercise keeps making him healthier and happier."],
    qs: [{ q: "那位老人：", opts: ["不爱运动", "坚持跑步", "住在公园", "身体不好"], ans: 1, qt: ["Kakek itu:", "The old man:"] }],
  },
  {
    text: "很多人喜欢在网上买东西，因为不但方便，而且价格往往比商店里的便宜。不过，网上的东西买之前看不到，买回来以后可能会发现跟照片上的不一样。",
    tr: ["Banyak orang suka belanja online, karena selain praktis, harganya sering lebih murah daripada di toko. Tapi barang online tidak bisa dilihat sebelum dibeli, setelah datang mungkin ternyata berbeda dari fotonya.", "Many people like shopping online because it's convenient and often cheaper than in shops. But you can't see things before you buy them, and when they arrive they may not look like the photos."],
    qs: [{ q: "在网上买东西的问题是：", opts: ["价格太高", "速度太慢", "不能换", "可能跟照片不一样"], ans: 3, qt: ["Masalah belanja online adalah:", "The problem with shopping online is:"] }],
  },
  {
    text: "小刘，明天下午的会议改到三点了，地点还是在三楼。你通知一下其他同事，让他们提前把需要的材料准备好。",
    tr: ["Xiao Liu, rapat besok sore diundur ke jam tiga, tempatnya tetap di lantai tiga. Tolong beri tahu rekan-rekan lain, minta mereka menyiapkan berkas yang dibutuhkan lebih dulu.", "Xiao Liu, tomorrow afternoon's meeting has moved to three o'clock, still on the third floor. Please let the other colleagues know and ask them to get the materials they need ready in advance."],
    qs: [{ q: "说话人让小刘：", opts: ["取消会议", "通知同事", "打印材料", "去三楼开会"], ans: 1, qt: ["Pembicara meminta Xiao Liu:", "The speaker asks Xiao Liu to:"] }],
  },
  {
    text: "学习一门语言，最重要的不是记住多少个词语，而是要敢说。很多人怕说错，所以一直不敢开口。其实说错了也没关系，别人一般都能理解你的意思。",
    tr: ["Belajar bahasa, yang paling penting bukan berapa banyak kata yang dihafal, tetapi berani bicara. Banyak orang takut salah, jadi tidak pernah berani membuka mulut. Sebenarnya salah pun tidak apa-apa, orang lain biasanya bisa paham maksudmu.", "When learning a language, what matters most isn't how many words you memorise but daring to speak. Many people are afraid of mistakes and never open their mouths. Actually it's fine to get things wrong; people usually understand what you mean."],
    qs: [{ q: "学习语言最重要的是：", opts: ["敢说", "记词语", "多看书", "找好老师"], ans: 0, qt: ["Yang paling penting dalam belajar bahasa adalah:", "The most important thing in learning a language is:"] }],
  },
  {
    text: "这家饭馆的菜味道不错，价格也不贵，所以每天中午门口都有很多人排队。如果你不想等太久，最好十一点以前就来。",
    tr: ["Masakan di restoran ini enak, harganya juga tidak mahal, jadi setiap siang banyak orang antre di depan pintu. Kalau tidak mau menunggu lama, sebaiknya datang sebelum jam sebelas.", "The food at this restaurant tastes good and isn't expensive, so every lunchtime lots of people queue at the door. If you don't want to wait long, come before eleven."],
    qs: [{ q: "关于这家饭馆，可以知道：", opts: ["环境很安静", "菜比较贵", "中午人很多", "十一点开门"], ans: 2, qt: ["Tentang restoran ini, dapat diketahui:", "What do we learn about this restaurant?"] }],
  },
  {
    text: "我以前觉得当老师很轻松，每年还有两个假期。自己当了老师以后才知道，上课只是工作的一部分，准备上课的内容、改作业、跟家长交流，都要花很多时间。",
    tr: ["Dulu kukira jadi guru itu santai, tiap tahun ada dua kali libur panjang. Setelah jadi guru sendiri baru tahu, mengajar hanya sebagian pekerjaan; menyiapkan materi, memeriksa PR, berkomunikasi dengan orang tua murid, semuanya makan banyak waktu.", "I used to think teaching was easy, with two holidays a year. Only after becoming a teacher did I learn that classes are just part of the job; preparing lessons, marking homework and talking with parents all take lots of time."],
    qs: [{ q: "他现在觉得当老师：", opts: ["很轻松", "不容易", "收入高", "假期多"], ans: 1, qt: ["Sekarang dia merasa menjadi guru itu:", "He now thinks being a teacher is:"] }],
  },
  {
    text: "我女儿今年五岁，特别活泼，一会儿也停不下来。她对什么都感兴趣，总是问我“为什么”，有时候我真不知道该怎么回答她。",
    tr: ["Putriku tahun ini lima tahun, sangat lincah, sebentar pun tidak bisa diam. Dia tertarik pada apa saja, selalu bertanya \"kenapa\", kadang aku benar-benar tidak tahu harus menjawab apa.", "My daughter is five and very lively; she can't sit still for a moment. She's interested in everything and is always asking me \"why\"; sometimes I really don't know how to answer."],
    qs: [{ q: "他的女儿：", opts: ["很害羞", "对很多事情感兴趣", "不爱说话", "已经上小学了"], ans: 1, qt: ["Putrinya:", "His daughter:"] }],
  },
  {
    text: "这台空调已经用了十多年了，最近总是发出奇怪的声音，而且开了也一点儿都不凉快。我打算周末去商场看看，买一台新的。",
    tr: ["AC ini sudah dipakai lebih dari sepuluh tahun, belakangan selalu mengeluarkan suara aneh, dan dinyalakan pun sama sekali tidak sejuk. Aku berencana akhir pekan ke mal untuk melihat-lihat dan membeli yang baru.", "This air conditioner is over ten years old. Lately it keeps making strange noises, and even when it's on it isn't cool at all. I plan to go to the mall at the weekend and buy a new one."],
    qs: [{ q: "他为什么要买新空调？", opts: ["价格便宜", "旧的有问题", "搬了新家", "商场打折"], ans: 1, qt: ["Kenapa dia mau membeli AC baru?", "Why does he want a new air conditioner?"] }],
  },
  {
    text: "为了保护环境，很多城市都希望大家少开车，多坐公共汽车或者骑自行车。这样不仅能减少空气污染，还能锻炼身体。",
    tr: ["Demi melindungi lingkungan, banyak kota berharap orang mengurangi menyetir dan lebih sering naik bus atau bersepeda. Ini tidak hanya mengurangi polusi udara, tapi juga melatih tubuh.", "To protect the environment, many cities hope people will drive less and take the bus or cycle more. This not only reduces air pollution but is also good exercise."],
    qs: [{ q: "这段话主要谈的是：", opts: ["怎么买车", "交通安全", "少开车的好处", "城市的发展"], ans: 2, qt: ["Teks ini terutama membahas:", "This passage is mainly about:"] }],
  },
  {
    text: "小王，你来公司已经一年了，工作一直很认真，大家都很满意。下个月我们要在上海开一家新店，我想让你去那儿负责。那边的情况比较复杂，刚开始可能会很辛苦，不过对你来说是一个很好的锻炼机会。你考虑一下，周五以前告诉我你的决定。",
    tr: ["Xiao Wang, kamu sudah setahun di perusahaan, kerjamu selalu serius dan semua orang puas. Bulan depan kami akan membuka toko baru di Shanghai, aku ingin kamu yang memegangnya. Situasi di sana cukup rumit, awalnya mungkin berat, tapi bagimu ini kesempatan bagus untuk berlatih. Pikirkan dulu, beri tahu aku keputusanmu sebelum Jumat.", "Xiao Wang, you've been with the company a year and have always worked hard; everyone's pleased. Next month we're opening a new shop in Shanghai and I'd like you to run it. Things there are fairly complicated and it may be tough at first, but it's a great chance for you to learn. Think it over and tell me your decision before Friday."],
    qs: [
      { q: "说话人想让小王：", opts: ["去上海负责新店", "换一个部门", "周五休息", "多加班"], ans: 0, qt: ["Pembicara ingin Xiao Wang:", "The speaker wants Xiao Wang to:"] },
      { q: "说话人认为这次机会：", opts: ["很轻松", "收入很高", "能锻炼小王", "不太重要"], ans: 2, qt: ["Menurut pembicara, kesempatan ini:", "The speaker thinks this opportunity:"] },
    ],
  },
  {
    text: "在我们学校的图书馆借书很简单。首先，要带上学生的证件，在一楼办一张借书卡；然后，找到需要的书，拿到服务台就可以了。每次最多可以借五本，时间是一个月。如果到时候还没看完，可以在网上申请再借一个月。要是书丢了或者弄坏了，需要买一本新的还给图书馆。",
    tr: ["Meminjam buku di perpustakaan sekolah kami sangat mudah. Pertama, bawa kartu identitas pelajar dan buat kartu perpustakaan di lantai satu; lalu cari buku yang dibutuhkan dan bawa ke meja layanan. Sekali pinjam maksimal lima buku, selama satu bulan. Kalau belum selesai dibaca, bisa mengajukan perpanjangan satu bulan lagi secara online. Kalau buku hilang atau rusak, harus membelikan yang baru untuk perpustakaan.", "Borrowing books from our school library is easy. First, bring your student ID and get a library card on the ground floor; then find the books you need and take them to the service desk. You can borrow up to five books at a time for one month. If you haven't finished, you can apply online for another month. If a book is lost or damaged, you have to buy a new one for the library."],
    qs: [
      { q: "借书的第一步是：", opts: ["上网申请", "办借书卡", "找服务员", "付钱"], ans: 1, qt: ["Langkah pertama meminjam buku adalah:", "The first step in borrowing books is:"] },
      { q: "根据这段话，可以知道：", opts: ["每次只能借一本", "书不能带回家", "可以在网上再借一个月", "借书要付钱"], ans: 2, qt: ["Menurut teks ini, dapat diketahui:", "According to the passage:"] },
    ],
  },
  {
    text: "中国是世界上最早发现和使用茶的国家，到现在已经有几千年的历史了。茶不仅是一种饮料，还是中国文化的重要部分。不同的地方，人们喝茶的习惯也不一样，比如南方人喜欢喝绿茶，北方人更喜欢喝有花香的茶。科学研究证明，喝茶对身体有很多好处，不过医生提醒大家，晚上最好少喝茶，否则可能会影响睡觉。",
    tr: ["Tiongkok adalah negara pertama di dunia yang menemukan dan memakai teh, hingga kini sudah ribuan tahun sejarahnya. Teh bukan hanya minuman, tapi juga bagian penting budaya Tiongkok. Di tempat berbeda, kebiasaan minum teh juga berbeda: misalnya orang selatan suka teh hijau, orang utara lebih suka teh beraroma bunga. Penelitian ilmiah membuktikan teh banyak manfaatnya bagi tubuh, tapi dokter mengingatkan sebaiknya malam hari kurangi minum teh, kalau tidak bisa mengganggu tidur.", "China was the first country in the world to discover and use tea, thousands of years ago. Tea isn't just a drink but an important part of Chinese culture. Habits differ from place to place: southerners like green tea, while northerners prefer tea with a floral scent. Research shows tea has many health benefits, but doctors remind us to drink less at night, or it may affect sleep."],
    qs: [
      { q: "根据这段话，北方人更喜欢喝：", opts: ["绿茶", "有花香的茶", "咖啡", "果汁"], ans: 1, qt: ["Menurut teks, orang utara lebih suka minum:", "According to the passage, northerners prefer:"] },
      { q: "医生提醒大家：", opts: ["每天喝茶", "晚上少喝茶", "多喝绿茶", "不要喝咖啡"], ans: 1, qt: ["Dokter mengingatkan:", "Doctors remind people to:"] },
      { q: "这段话最可能出现在下列哪本杂志中？", opts: ["《体育新闻》", "《健康生活》", "《汽车世界》", "《音乐故事》"], ans: 1, qt: ["Teks ini paling mungkin muncul di majalah mana?", "Which magazine is this passage most likely from?"] },
    ],
  },
  {
    text: "去年夏天，我和朋友去南方的一个小城旅游了一个星期。那里的风景特别美，空气也很新鲜。不过，最让我难忘的是那里的人非常热情。有一次我们迷路了，一位老人不但给我们指了路，还把我们一直送到了宾馆。",
    tr: ["Musim panas tahun lalu, aku dan teman berwisata ke sebuah kota kecil di selatan selama seminggu. Pemandangannya sangat indah, udaranya juga segar. Tapi yang paling tak terlupakan adalah keramahan orang-orangnya. Suatu kali kami tersesat, seorang kakek bukan hanya menunjukkan jalan, tapi juga mengantar kami sampai ke hotel.", "Last summer my friend and I spent a week in a small town in the south. The scenery was beautiful and the air fresh. But what I remember most is how warm the people were. Once we got lost, and an old man not only showed us the way but walked us all the way to our hotel."],
    qs: [
      { q: "作者觉得最难忘的是什么？", opts: ["那里的风景", "新鲜的空气", "那里的人很热情", "好吃的东西"], ans: 2, qt: ["Apa yang paling tak terlupakan bagi penulis?", "What did the author find most memorable?"] },
      { q: "那位老人做了什么？", opts: ["请他们吃饭", "把他们送到宾馆", "给他们当导游", "借给他们钱"], ans: 1, qt: ["Apa yang dilakukan kakek itu?", "What did the old man do?"] },
    ],
  },

  // ---------- 第三部分 选句填空 ----------
  {
    type: "cloze",
    text: "我的朋友小张非常喜欢旅游。大学毕业以后，她花了一年的时间，{0}，去了二十多个国家。回国以后，她把路上的经历写进了一本书。有人问她为什么这么喜欢旅游，{1}，旅游让她认识了很多有意思的人。她认为只有多走、多看，{2}，才能真正了解这个世界。",
    opts: ["她说自己从小就想去世界各地看看", "多跟不同的人交流", "一个人去了亚洲很多地方"],
    ans: [2, 0, 1],
    tr: ["Temanku Xiao Zhang sangat suka berwisata. Setelah lulus kuliah, dia menghabiskan setahun pergi sendirian ke banyak tempat di Asia, mengunjungi lebih dari dua puluh negara. Setelah pulang, dia menulis pengalamannya di perjalanan menjadi sebuah buku. Ada yang bertanya kenapa dia begitu suka berwisata; dia bilang sejak kecil ingin melihat berbagai penjuru dunia, dan perjalanan membuatnya mengenal banyak orang menarik. Menurutnya hanya dengan banyak berjalan, banyak melihat, dan banyak berinteraksi dengan orang yang berbeda, kita bisa benar-benar memahami dunia ini.", "My friend Xiao Zhang loves travelling. After graduating she spent a year travelling alone around Asia and visited more than twenty countries. Back home, she turned her experiences into a book. When people ask why she loves travel so much, she says she's wanted to see the world since she was little, and travelling has let her meet many interesting people. She believes that only by going places, seeing things and talking with all kinds of people can you truly understand the world."],
  },
  {
    type: "cloze",
    text: "很多人都有这样的经历：工作了一天，回到家已经很累了，{0}。其实，这样做不能让人放松，只会让人更累。{1}，比如出去走一走、听听音乐，或者跟家人说说话。有研究发现，{2}，第二天上班时也不容易觉得累。所以，{3}，好好休息比什么都重要。",
    opts: ["睡觉前不看手机的人睡得更好", "却还是拿着手机看到很晚", "不管工作有多忙", "下班后最好做一些轻松的事情"],
    ans: [1, 3, 0, 2],
    tr: ["Banyak orang punya pengalaman begini: setelah bekerja seharian, sampai di rumah sudah sangat lelah, tapi tetap memegang ponsel sampai larut. Sebenarnya cara ini tidak membuat santai, malah makin lelah. Setelah pulang kerja sebaiknya melakukan hal yang ringan, misalnya jalan-jalan, mendengarkan musik, atau mengobrol dengan keluarga. Ada penelitian yang menemukan bahwa orang yang tidak melihat ponsel sebelum tidur, tidurnya lebih nyenyak dan keesokan harinya di kantor tidak mudah lelah. Jadi, sesibuk apa pun pekerjaan, istirahat yang cukup lebih penting dari apa pun.", "Many people know the feeling: after a day's work you get home exhausted, yet you still stay up late on your phone. That doesn't help you relax; it only makes you more tired. After work it's best to do something light, like taking a walk, listening to music or chatting with family. Research has found that people who don't look at their phones before bed sleep better and don't tire as easily at work the next day. So however busy work is, a good rest matters more than anything."],
  },
  {
    type: "cloze",
    text: "去年，我们小区在楼下开了一个免费的读书的地方。{0}，书都是邻居们自己送来的。在这里看书不用办借书卡，{1}，看完以后放回去就可以了。刚开始这里只有一百多本书，后来大家越来越喜欢这个地方，{2}。现在，{3}，周末的时候常常坐满了来看书的孩子和老人。",
    opts: ["送书的人也越来越多", "这里的书已经超过了两千本", "那个地方不大", "谁都可以把书拿回家看"],
    ans: [2, 3, 0, 1],
    tr: ["Tahun lalu, kompleks kami membuka tempat membaca gratis di lantai bawah. Tempatnya tidak besar, bukunya semua sumbangan para tetangga. Membaca di sini tidak perlu kartu perpustakaan, siapa pun boleh membawa buku pulang, cukup dikembalikan setelah selesai dibaca. Awalnya hanya ada seratusan buku, lalu orang makin suka tempat ini, dan yang menyumbang buku juga makin banyak. Sekarang bukunya sudah lebih dari dua ribu, dan saat akhir pekan sering penuh anak-anak dan lansia yang datang membaca.", "Last year our residential complex opened a free reading spot downstairs. It isn't big, and all the books were donated by neighbours. You don't need a library card; anyone can take books home and just put them back when they're done. At first there were only about a hundred books, but people grew to love the place and more and more donated books. Now there are over two thousand books, and at weekends it's often full of children and elderly people reading."],
  },
];
