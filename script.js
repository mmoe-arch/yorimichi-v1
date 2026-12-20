(() => {
  "use strict";

  const STORAGE_KEY = "yorimichi-trip-state-v1";
  const BUFFER_MINUTES = 15;
  const MAX_WALK_MINUTES = 30;
  const EVENT_TRAVEL_MINUTES = 25;
  const RESULTS_PER_PAGE = 3;
  const cityDefaults = { yokohama: "横浜駅", shibuya: "渋谷駅" };
  const movementEstimateNote = "移動目安は横浜駅／渋谷駅を基準にしたサンプル値で、入力場所からの実経路ではありません。";
  const cityCenters = {
    yokohama: { latitude: 35.4658, longitude: 139.6223 },
    shibuya: { latitude: 35.658, longitude: 139.7016 },
  };
  const spotCoordinates = {
    cupnoodles: [35.4555, 139.6389],
    redbrick: [35.4524, 139.6430],
    yamashita: [35.4457, 139.6499],
    marine: [35.4439, 139.6509],
    bayquarter: [35.4666, 139.6266],
    "nissan-gallery": [35.4652, 139.6224],
    "landmark-plaza": [35.4551, 139.6313],
    "nippon-maru": [35.4545, 139.6338],
    kishamichi: [35.4532, 139.6371],
    cosmoworld: [35.4557, 139.6355],
    "nogeyama-zoo": [35.4464, 139.6229],
    "art-museum": [35.4580, 139.6296],
    "air-cabin": [35.4529, 139.6367],
    osanbashi: [35.4517, 139.6478],
    sankeien: [35.4171, 139.6592],
    "harbor-view-park": [35.4401, 139.6544],
    hakkeijima: [35.3363, 139.6457],
    "ramen-museum": [35.5098, 139.6145],
    "negishi-forest-park": [35.4249, 139.6363],
    "tram-museum": [35.4204, 139.6246],
    motomachi: [35.4407, 139.6488],
    "port-symbol-tower": [35.4390, 139.6896],
    chinatown: [35.4429, 139.6452],
    parco: [35.6620, 139.6988],
    meiji: [35.6750, 139.6995],
    miyashita: [35.6619, 139.7018],
    hachiko: [35.6591, 139.7006],
    hikarie: [35.6591, 139.7040],
    "shibuya-stream": [35.6575, 139.7029],
    "sakura-stage": [35.6563, 139.7023],
    "yoyogi-park": [35.6700, 139.6963],
    "omotesando-hills": [35.6673, 139.7085],
    "shibuya-scramble-square": [35.6584, 139.7022],
    "togo-shrine": [35.6715, 139.7062],
    "cat-street": [35.6661, 139.7050],
    takeshita: [35.6709, 139.7049],
    "shibuya-109": [35.6596, 139.6987],
    "shibuya-sky": [35.6583, 139.7023],
    "laforet-harajuku": [35.6691, 139.7054],
    omokado: [35.6687, 139.7060],
  };
  const mapLandmarks = {
    yokohama: [
      { name: "日本丸", coordinates: [139.6338306, 35.454512], icon: "ship" },
      { name: "横浜港", coordinates: [139.6510, 35.4510], icon: "harbor" },
    ],
    shibuya: [
      { name: "代々木公園", coordinates: [139.6963083, 35.6699745], icon: "tree" },
      { name: "明治神宮", coordinates: [139.6994785, 35.6750484], icon: "shrine" },
    ],
  };
  const mapStations = {
    yokohama: [
      { name: "横浜駅", coordinates: [139.6225, 35.4658], side: "left" },
      { name: "桜木町駅", coordinates: [139.6311, 35.4505], side: "right" },
      { name: "みなとみらい駅", coordinates: [139.6325, 35.4574], side: "right" },
      { name: "関内駅", coordinates: [139.6362, 35.4434], side: "right" },
      { name: "元町・中華街駅", coordinates: [139.6502, 35.4438], side: "left" },
    ],
    shibuya: [
      { name: "渋谷駅", coordinates: [139.7017, 35.6580], side: "left" },
      { name: "原宿駅", coordinates: [139.7020, 35.6702], side: "bottom" },
      { name: "明治神宮前駅", coordinates: [139.7035, 35.6691], side: "top" },
      { name: "表参道駅", coordinates: [139.7123, 35.6652], side: "right" },
    ],
  };
  const interestGenres = {
    local: ["local", "nature"],
    cafe: ["food"],
    photo: ["nature", "local"],
    oshi: ["pop"],
    shopping: ["shopping"],
    walk: ["nature", "local"],
  };
  const interestLabels = {
    local: "地元らしさ",
    cafe: "カフェ",
    photo: "写真",
    oshi: "聖地巡礼・推し活",
    shopping: "お買いもの",
    walk: "散策",
  };
  const genreLabels = {
    pop: "推し・ポップカルチャー",
    food: "カフェ・ごはん",
    local: "街の歴史・文化",
    nature: "公園・景色",
    shopping: "お買いもの",
  };
  const weatherProfileLabels = {
    indoor: "屋内中心",
    mixed: "屋内外あり・雨天は要注意",
    outdoor: "屋外中心",
  };
  const spots = [
    { id: "cupnoodles", city: "yokohama", name: "カップヌードルミュージアム 横浜", area: "みなとみらい", genres: ["local"], description: "自分だけのカップヌードル作りも楽しめる、遊び心たっぷりのミュージアム。", price: 500, stay: 75, walk: 35, transit: 25, weatherProfile: "indoor", hours: "10:00–18:00（サンプル）", tags: ["体験"], category: "ミュージアム", address: "横浜市中区新港", openingStatus: "unknown", homepage: "https://www.cupnoodles-museum.jp/ja/yokohama/" },
    { id: "redbrick", city: "yokohama", name: "横浜赤レンガ倉庫", area: "新港", genres: ["food", "shopping", "local"], description: "海辺の歴史ある建物で、ショップやカフェをのぞきながらひと休み。", price: 0, stay: 60, walk: 30, transit: 20, weatherProfile: "mixed", hours: "施設により異なる（要確認）", tags: ["カフェ", "お買いもの"], category: "ショッピング・カフェ", address: "横浜市中区新港", openingStatus: "unknown", homepage: "https://akarenga.yafjp.org/", officialGuide: "https://www.welcome.city.yokohama.jp/spot/details.php?bbid=184" },
    { id: "yamashita", city: "yokohama", name: "山下公園", area: "山下町", genres: ["nature", "local"], description: "港の景色を眺めながら、予定の合間にのんびり深呼吸。", price: 0, stay: 40, walk: 45, transit: 25, weatherProfile: "outdoor", hours: "終日（サンプル）", tags: ["港の景色", "のんびり"], category: "公園", address: "横浜市中区山下町", openingStatus: "unknown", homepage: "https://www.hama-midorinokyokai.or.jp/park/yamashita/" },
    { id: "marine", city: "yokohama", name: "横浜マリンタワー", area: "山下町", genres: ["nature", "local"], description: "展望フロアから港町を見渡す、気分転換にもぴったりのスポット。", price: 1000, stay: 50, walk: 45, transit: 25, weatherProfile: "indoor", hours: "10:00–22:00（サンプル）", tags: ["展望"], category: "展望台", address: "横浜市中区山下町", openingStatus: "unknown", homepage: "https://marinetower.yokohama/" },
    { id: "bayquarter", city: "yokohama", name: "横浜ベイクォーター", area: "金港町", genres: ["food", "shopping", "local"], description: "海沿いのショップやカフェを眺めながら、駅近で気軽にひと休み。", price: 0, stay: 30, walk: 10, transit: 10, weatherProfile: "mixed", hours: "店舗により異なる（要確認）", tags: ["駅近", "カフェ"], category: "ショッピング・カフェ", address: "横浜市神奈川区金港町", openingStatus: "unknown", homepage: "https://www.yokohama-bayquarter.com/" },
    { id: "nissan-gallery", city: "yokohama", name: "日産グローバル本社ギャラリー", area: "高島", genres: ["local"], description: "展示車やブランドの世界観に触れられる、駅近の屋内ギャラリー。", price: 0, stay: 30, walk: 15, transit: 10, weatherProfile: "indoor", hours: "10:00–18:00（要確認）", tags: ["無料"], category: "ギャラリー", address: "横浜市西区高島", openingStatus: "unknown", homepage: "https://www.nissan-global.com/EN/INNOVATION/SHOWROOM/YOKOHAMA/" },
    { id: "landmark-plaza", city: "yokohama", name: "ランドマークプラザ", area: "みなとみらい", genres: ["food", "shopping", "local"], description: "ショップや飲食店が集まる屋内施設。天候を気にせず寄り道できます。", price: 0, stay: 30, walk: 25, transit: 15, weatherProfile: "indoor", hours: "店舗により異なる（要確認）", tags: ["お買いもの"], category: "ショッピング", address: "横浜市西区みなとみらい", openingStatus: "unknown", homepage: "https://www.yokohama-landmark.jp/" },
    { id: "nippon-maru", city: "yokohama", name: "日本丸メモリアルパーク", area: "みなとみらい", genres: ["nature", "local"], description: "帆船日本丸と港の景色を楽しめる、散策にも立ち寄りやすいスポット。", price: 0, stay: 30, walk: 25, transit: 15, weatherProfile: "mixed", hours: "施設により異なる（要確認）", tags: ["帆船日本丸", "港の景色", "散策"], category: "歴史・散策", address: "横浜市西区みなとみらい", openingStatus: "unknown", homepage: "https://www.nippon-maru.or.jp/" },
    { id: "kishamichi", city: "yokohama", name: "汽車道", area: "新港", genres: ["nature", "local"], description: "海を眺めながら歩ける遊歩道。短い時間でも港らしい景色を楽しめます。", price: 0, stay: 20, walk: 25, transit: 15, weatherProfile: "outdoor", hours: "終日（要確認）", tags: ["散策", "港の景色"], category: "遊歩道", address: "横浜市中区新港", openingStatus: "unknown", homepageLabel: "OpenStreetMapで場所を確認", homepage: "https://www.openstreetmap.org/search?query=%E6%B1%BD%E8%BB%8A%E9%81%93%20%E6%A8%AA%E6%B5%9C" },
    { id: "cosmoworld", city: "yokohama", name: "よこはまコスモワールド", area: "みなとみらい", genres: ["nature"], description: "大観覧車やアトラクションが目を引く、港沿いの遊園地。入園は無料で、乗り物は別料金です。", price: 0, stay: 40, walk: 30, transit: 20, weatherProfile: "outdoor", hours: "日によって異なる（要確認）", tags: ["観覧車", "港の景色"], category: "遊園地", address: "横浜市中区新港", openingStatus: "unknown", homepage: "https://cosmoworld.jp/", officialGuide: "https://www.welcome.city.yokohama.jp/spot/details.php?bbid=199" },
    { id: "nogeyama-zoo", city: "yokohama", name: "野毛山動物園", area: "野毛山", genres: ["nature", "local"], description: "入園無料の動物園。時間に余裕がある日に、ゆっくり動物を見て回れます。", price: 0, stay: 60, walk: 30, transit: 20, weatherProfile: "mixed", hours: "9:30–16:30（休園日あり・要確認）", tags: ["動物", "無料"], category: "動物園", address: "横浜市西区老松町", openingStatus: "unknown", homepage: "https://www.hama-midorinokyokai.or.jp/zoo/nogeyama/" },
    { id: "art-museum", city: "yokohama", name: "横浜美術館", area: "みなとみらい", genres: ["local", "nature"], description: "企画展や建築を楽しめる美術館。展示内容や料金を確認してから訪れるのがおすすめです。", price: 1000, stay: 60, walk: 25, transit: 15, weatherProfile: "indoor", hours: "展覧会により異なる（要確認）", tags: ["アート"], category: "美術館", address: "横浜市西区みなとみらい", openingStatus: "unknown", homepage: "https://yokohama.art.museum/" },
    { id: "air-cabin", city: "yokohama", name: "YOKOHAMA AIR CABIN", area: "桜木町・新港", genres: ["nature", "local"], description: "桜木町駅前と新港地区を結ぶ都市型ロープウェイ。移動しながら港の景色を楽しめます。", price: 1000, stay: 25, walk: 30, transit: 10, weatherProfile: "mixed", hours: "運行時間は日・季節により異なる（要確認）", tags: ["港の景色", "乗りもの"], category: "観光体験", address: "横浜市中区桜木町", openingStatus: "unknown", homepage: "https://yokohama-air-cabin.jp/", officialGuide: "https://www.welcome.city.yokohama.jp/spot/details.php?bbid=872" },
    { id: "osanbashi", city: "yokohama", name: "横浜港大さん橋国際客船ターミナル", area: "山下町", genres: ["nature", "local"], description: "屋上デッキから港やベイブリッジを一望できる、散策にも人気のターミナル。", price: 0, stay: 30, walk: 40, transit: 25, weatherProfile: "mixed", hours: "屋上デッキは24時間（要確認）", tags: ["港の景色", "展望"], category: "港・展望", address: "横浜市中区海岸通", openingStatus: "unknown", homepage: "https://osanbashi.jp/", officialGuide: "https://www.welcome.city.yokohama.jp/spot/details.php?bbid=179" },
    { id: "sankeien", city: "yokohama", name: "三溪園", area: "本牧", genres: ["nature", "local"], description: "歴史的建造物と四季の草花を楽しめる、広大な日本庭園。", price: 900, stay: 90, walk: 90, transit: 45, weatherProfile: "outdoor", hours: "9:00–17:00（最終入園16:30・要確認）", tags: ["日本庭園", "歴史"], category: "日本庭園", address: "横浜市中区本牧三之谷", openingStatus: "unknown", homepage: "https://www.sankeien.or.jp/", officialGuide: "https://www.welcome.city.yokohama.jp/spot/details.php?bbid=87" },
    { id: "harbor-view-park", city: "yokohama", name: "港の見える丘公園", area: "元町・山手", genres: ["nature", "local"], description: "港を見下ろす高台の公園。季節の花やベイブリッジの眺めが楽しめます。", price: 0, stay: 35, walk: 50, transit: 25, weatherProfile: "outdoor", hours: "年中無休（一部区域は夜間閉門・要確認）", tags: ["公園", "港の景色"], category: "公園", address: "横浜市中区山手町", openingStatus: "unknown", homepage: "https://www.city.yokohama.lg.jp/kurashi/machizukuri-kankyo/midori-koen/koen/koen/daihyoteki/kouen007.html", officialGuide: "https://www.welcome.city.yokohama.jp/spot/details.php?bbid=182" },
    { id: "hakkeijima", city: "yokohama", name: "横浜・八景島シーパラダイス", area: "八景島", genres: ["nature"], description: "水族館やアトラクションが集まる海上レジャー施設。施設やチケットの種類は公式情報で確認してください。", price: 3500, stay: 180, walk: 120, transit: 65, weatherProfile: "mixed", hours: "施設・日程により異なる（要確認）", tags: ["水族館", "レジャー"], category: "水族館・レジャー", address: "横浜市金沢区八景島", openingStatus: "unknown", homepage: "https://www.seaparadise.co.jp/", officialGuide: "https://www.welcome.city.yokohama.jp/spot/details.php?bbid=115" },
    { id: "ramen-museum", city: "yokohama", name: "新横浜ラーメン博物館", area: "新横浜", genres: ["food", "local"], description: "昭和の街並みと全国のラーメン店を楽しめるフードミュージアム。入館料と飲食代は別です。", price: 450, stay: 75, walk: 60, transit: 35, weatherProfile: "indoor", hours: "日によって異なる（要確認）", tags: ["ラーメン"], category: "フードミュージアム", address: "横浜市港北区新横浜", openingStatus: "unknown", homepage: "https://www.raumen.co.jp/", officialGuide: "https://www.welcome.city.yokohama.jp/spot/details.php?bbid=17" },
    { id: "negishi-forest-park", city: "yokohama", name: "根岸森林公園", area: "根岸台", genres: ["nature", "local"], description: "旧競馬場跡に広がる芝生と木々が心地よい、広々とした公園。", price: 0, stay: 45, walk: 60, transit: 35, weatherProfile: "outdoor", hours: "終日（施設により異なる）", tags: ["公園", "散策"], category: "公園", address: "横浜市中区根岸台", openingStatus: "unknown", homepage: "https://www.hama-midorinokyokai.or.jp/park/negishi/", officialGuide: "https://www.welcome.city.yokohama.jp/spot/details.php?bbid=793" },
    { id: "tram-museum", city: "yokohama", name: "横浜市電保存館", area: "滝頭", genres: ["local"], description: "横浜を走っていた路面電車や歴史資料を見学できる屋内ミュージアム。", price: 300, stay: 60, walk: 75, transit: 40, weatherProfile: "indoor", hours: "平日10:00–16:00、土日祝9:30–17:00（要確認）", tags: ["鉄道"], category: "ミュージアム", address: "横浜市磯子区滝頭", openingStatus: "unknown", homepage: "https://www.shiden.yokohama/", officialGuide: "https://www.welcome.city.yokohama.jp/spot/details.php?bbid=12" },
    { id: "motomachi", city: "yokohama", name: "元町ショッピングストリート", area: "元町", genres: ["shopping", "food", "local"], description: "横浜らしいブティックやカフェが並ぶ通り。裏通りの散策も楽しめます。", price: 0, stay: 35, walk: 45, transit: 25, weatherProfile: "outdoor", hours: "店舗により異なる（要確認）", tags: ["街歩き", "カフェ"], category: "街歩き・ショッピング", address: "横浜市中区元町", openingStatus: "unknown", homepage: "https://www.motomachi.or.jp/", officialGuide: "https://www.welcome.city.yokohama.jp/spot/details.php?bbid=814" },
    { id: "port-symbol-tower", city: "yokohama", name: "横浜港シンボルタワー", area: "本牧ふ頭", genres: ["nature", "local"], description: "港を行き交う船を眺められる展望施設と緑地公園。バス移動が必要です。", price: 0, stay: 40, walk: 90, transit: 45, weatherProfile: "mixed", hours: "季節により異なる（要確認）", tags: ["展望", "港"], category: "展望・公園", address: "横浜市中区本牧ふ頭", openingStatus: "unknown", homepage: "https://y-stower.com/", officialGuide: "https://www.welcome.city.yokohama.jp/spot/details.php?bbid=195" },
    { id: "chinatown", city: "yokohama", name: "横浜中華街", area: "山下町", genres: ["food", "shopping", "local"], description: "気になる味を少しずつ。食べ歩きや街歩きを楽しめるエリア。", price: 1200, stay: 60, walk: 40, transit: 25, weatherProfile: "mixed", hours: "店舗により異なる（要確認）", tags: ["食べ歩き", "街歩き"], category: "街歩き・グルメ", address: "横浜市中区山下町", openingStatus: "unknown", homepage: "https://www.chinatown.or.jp/" },
    { id: "parco", city: "shibuya", name: "渋谷 PARCO", area: "宇田川町", genres: ["pop", "shopping", "food"], description: "ポップカルチャーやショップが集まる、推し活の寄り道候補。", price: 0, stay: 30, walk: 15, transit: 10, weatherProfile: "indoor", hours: "11:00–21:00（サンプル）", tags: ["推し活"], category: "ショッピング・カルチャー", address: "東京都渋谷区宇田川町", openingStatus: "unknown", homepage: "https://shibuya.parco.jp/", officialGuide: "https://www.gotokyo.org/en/destinations/western-tokyo/shibuya/index.html" },
    { id: "meiji", city: "shibuya", name: "明治神宮", area: "代々木", genres: ["nature", "local"], description: "木々に囲まれた参道を歩いて、街なかで静かな時間を。", price: 0, stay: 55, walk: 35, transit: 20, weatherProfile: "outdoor", hours: "日の出–日の入り（要確認）", tags: ["散策", "自然"], category: "神社・散策", address: "東京都渋谷区代々木神園町", openingStatus: "unknown", homepage: "https://www.meijijingu.or.jp/", officialGuide: "https://www.gotokyo.org/en/destinations/western-tokyo/harajuku/index.html" },
    { id: "miyashita", city: "shibuya", name: "MIYASHITA PARK", area: "神宮前", genres: ["food", "shopping", "nature"], description: "カフェやショップを見たり、屋上でひと休みしたりできる複合施設。", price: 0, stay: 50, walk: 15, transit: 10, weatherProfile: "mixed", hours: "施設により異なる（要確認）", tags: ["カフェ", "屋上"], category: "公園・ショッピング", address: "東京都渋谷区神宮前", openingStatus: "unknown", homepage: "https://www.miyashita-park.tokyo/", officialGuide: "https://www.gotokyo.org/en/destinations/western-tokyo/shibuya/index.html" },
    { id: "hachiko", city: "shibuya", name: "渋谷の街とハチ公前", area: "渋谷駅前", genres: ["local"], description: "街の定番スポットをめぐりながら、気になるお店を探してみよう。", price: 0, stay: 35, walk: 10, transit: 5, weatherProfile: "outdoor", hours: "終日（サンプル）", tags: ["街歩き", "写真"], category: "街歩き", address: "東京都渋谷区道玄坂", openingStatus: "unknown", homepageLabel: "GO TOKYO公式観光ガイドを見る", homepage: "https://www.gotokyo.org/en/spot/78/index.html" },
    { id: "hikarie", city: "shibuya", name: "渋谷ヒカリエ", area: "渋谷駅前", genres: ["food", "shopping"], description: "駅直結のショップやカフェを見て回れる、雨の日にも便利な複合施設。", price: 0, stay: 30, walk: 5, transit: 5, weatherProfile: "indoor", hours: "店舗により異なる（要確認）", tags: ["駅直結"], category: "ショッピング・カフェ", address: "東京都渋谷区渋谷", openingStatus: "unknown", homepage: "https://www.hikarie.jp/" },
    { id: "shibuya-stream", city: "shibuya", name: "渋谷ストリーム", area: "渋谷駅前", genres: ["food", "shopping", "local"], description: "飲食店やショップが並ぶ駅近の施設。食事やカフェ休憩の候補に。", price: 0, stay: 30, walk: 5, transit: 5, weatherProfile: "mixed", hours: "店舗により異なる（要確認）", tags: ["駅近", "カフェ"], category: "ショッピング・カフェ", address: "東京都渋谷区渋谷", openingStatus: "unknown", homepage: "https://shibuyastream.jp/" },
    { id: "sakura-stage", city: "shibuya", name: "Shibuya Sakura Stage", area: "桜丘町", genres: ["food", "shopping"], description: "渋谷駅西口側の新しい複合施設。ショップや飲食店を気軽にチェック。", price: 0, stay: 30, walk: 8, transit: 5, weatherProfile: "mixed", hours: "店舗により異なる（要確認）", tags: ["駅近", "新スポット"], category: "複合施設", address: "東京都渋谷区桜丘町", openingStatus: "unknown", homepage: "https://www.shibuya-sakura-stage.com/" },
    { id: "yoyogi-park", city: "shibuya", name: "代々木公園", area: "代々木神園町", genres: ["nature", "local"], description: "広い園内で木々や季節の景色を楽しめる、街なかの散策スポット。", price: 0, stay: 40, walk: 20, transit: 15, weatherProfile: "outdoor", hours: "終日（要確認）", tags: ["散策", "自然"], category: "公園", address: "東京都渋谷区代々木神園町", openingStatus: "unknown", homepage: "https://www.tokyo-park.or.jp/park/yoyogi/", officialGuide: "https://www.gotokyo.org/en/destinations/western-tokyo/harajuku/index.html" },
    { id: "omotesando-hills", city: "shibuya", name: "表参道ヒルズ", area: "神宮前", genres: ["food", "shopping"], description: "建築も印象的な複合施設。ショップやカフェを見ながら過ごせます。", price: 0, stay: 35, walk: 20, transit: 10, weatherProfile: "indoor", hours: "店舗により異なる（要確認）", tags: ["建築", "お買いもの"], category: "ショッピング", address: "東京都渋谷区神宮前", openingStatus: "unknown", homepage: "https://www.omotesandohills.com/" },
    { id: "shibuya-scramble-square", city: "shibuya", name: "渋谷スクランブルスクエア", area: "渋谷駅前", genres: ["food", "shopping"], description: "駅直結のショップや飲食店が充実。展望施設は別料金・要確認です。", price: 0, stay: 35, walk: 5, transit: 5, weatherProfile: "mixed", hours: "店舗により異なる（要確認）", tags: ["駅直結"], category: "ショッピング・展望", address: "東京都渋谷区渋谷", openingStatus: "unknown", homepage: "https://www.shibuya-scramble-square.com/" },
    { id: "togo-shrine", city: "shibuya", name: "東郷神社", area: "神宮前", genres: ["nature", "local"], description: "原宿のにぎわいから少し離れて、境内の緑の中で静かな時間を。", price: 0, stay: 25, walk: 20, transit: 10, weatherProfile: "outdoor", hours: "境内・施設により異なる（要確認）", tags: ["神社", "静かな時間"], category: "神社・散策", address: "東京都渋谷区神宮前", openingStatus: "unknown", homepage: "https://www.togojinja.or.jp/" },
    { id: "cat-street", city: "shibuya", name: "キャットストリート", area: "神宮前", genres: ["shopping", "pop"], description: "渋谷から原宿方面へ続く通りを散策しながら、個性的なショップを探せます。", price: 0, stay: 30, walk: 20, transit: 10, weatherProfile: "outdoor", hours: "店舗により異なる（要確認）", tags: ["街歩き", "お買いもの"], category: "街歩き・ショッピング", address: "東京都渋谷区神宮前", openingStatus: "unknown", homepageLabel: "OpenStreetMapで場所を確認", homepage: "https://www.openstreetmap.org/search?query=%E3%82%AD%E3%83%A3%E3%83%83%E3%83%88%E3%82%B9%E3%83%88%E3%83%AA%E3%83%BC%E3%83%88%20%E6%9D%B1%E4%BA%AC", officialGuide: "https://www.gotokyo.org/en/destinations/western-tokyo/harajuku/index.html" },
    { id: "takeshita", city: "shibuya", name: "竹下通り", area: "原宿", genres: ["food", "shopping", "pop"], description: "にぎやかな通りでスイーツやショップをチェック。", price: 800, stay: 50, walk: 30, transit: 15, weatherProfile: "outdoor", hours: "店舗により異なる（要確認）", tags: ["スイーツ", "お買いもの"], category: "街歩き・ショッピング", address: "東京都渋谷区神宮前", openingStatus: "unknown", homepage: "https://www.takeshita-street.com/", officialGuide: "https://www.gotokyo.org/en/spot/48/index.html" },
    { id: "shibuya-109", city: "shibuya", name: "SHIBUYA109", area: "道玄坂", genres: ["shopping", "pop"], description: "渋谷のファッションや若者文化を象徴するショッピングビル。入館無料です。", price: 0, stay: 30, walk: 5, transit: 5, weatherProfile: "indoor", hours: "店舗により異なる（要確認）", tags: ["ファッション"], category: "ショッピング", address: "東京都渋谷区道玄坂", openingStatus: "unknown", homepage: "https://www.shibuya109.jp/", officialGuide: "https://www.gotokyo.org/en/spot/66/index.html" },
    { id: "shibuya-sky", city: "shibuya", name: "SHIBUYA SKY", area: "渋谷駅前", genres: ["nature", "local"], description: "渋谷スクランブルスクエア最上部の展望施設。チケットは時間帯や販売状況で異なります。", price: 3400, stay: 60, walk: 5, transit: 5, weatherProfile: "mixed", hours: "10:00–22:30（最終入場21:20・要確認）", tags: ["展望", "写真"], category: "展望台", address: "東京都渋谷区渋谷", openingStatus: "unknown", homepage: "https://www.shibuya-scramble-square.com/sky/", officialGuide: "https://www.gotokyo.org/en/spot/1749/index.html" },
    { id: "laforet-harajuku", city: "shibuya", name: "ラフォーレ原宿", area: "神宮前", genres: ["shopping", "pop"], description: "ファッションやカルチャーのショップが集まる、原宿を代表する商業施設。", price: 0, stay: 35, walk: 25, transit: 15, weatherProfile: "indoor", hours: "店舗により異なる（要確認）", tags: ["ファッション", "カルチャー"], category: "ショッピング・カルチャー", address: "東京都渋谷区神宮前", openingStatus: "unknown", homepage: "https://www.laforet.ne.jp/en/", officialGuide: "https://www.gotokyo.org/en/spot/35/index.html" },
    { id: "omokado", city: "shibuya", name: "東急プラザ表参道「オモカド」", area: "神宮前", genres: ["shopping", "food", "nature"], description: "ショップやカフェに加えて、屋上の「おもはらの森」も楽しめる施設。", price: 0, stay: 30, walk: 25, transit: 15, weatherProfile: "mixed", hours: "店舗により異なる（要確認）", tags: ["ショッピング", "屋上庭園"], category: "ショッピング・カフェ", address: "東京都渋谷区神宮前", openingStatus: "unknown", homepage: "https://tokyu-plaza.com/omokado/", officialGuide: "https://www.gotokyo.org/en/spot/695/index.html" },
  ];

  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];
  const citySelect = $("#city");
  const placeInput = $("#current-place");
  const form = $("#planner-form");
  const state = {
    page: "home",
    conditions: {
      city: "yokohama",
      place: "横浜駅",
      available: null,
      budget: null,
      transport: "walk",
      weather: "unknown",
      energy: "normal",
      interests: [],
      eventPlace: "",
      coordinates: null,
    },
    selectedIds: [],
    excludedIds: [],
    visiblePage: 0,
    currentRouteIds: [],
    routeConfirmed: false,
    modified: false,
  };
  let latestPlan = null;
  let styledRouteMap = null;
  let toastTimer;
  let locationAttempted = false;

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, (character) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    })[character]);
  }

  function showToast(message) {
    const toast = $("#toast");
    toast.textContent = message;
    toast.classList.add("visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("visible"), 2800);
  }

  function showMessage(message, type = "info") {
    const element = $("#app-message");
    element.textContent = message;
    element.dataset.type = type;
    element.hidden = false;
  }

  function clearMessage() {
    $("#app-message").hidden = true;
  }

  function markConditionsModified() {
    state.modified = true;
    state.routeConfirmed = false;
    showMessage("条件が変更されています。再検索するとおすすめを更新します。");
    saveState();
  }

  function saveState() {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      showMessage(`入力内容を一時保存できませんでした: ${error.message}`, "error");
    }
  }

  function loadState() {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);
      if (!saved) return;
      const parsed = JSON.parse(saved);
      if (!parsed || typeof parsed !== "object") throw new Error("保存データの形式が正しくありません。");
      if (parsed.conditions && ["yokohama", "shibuya"].includes(parsed.conditions.city)) {
        Object.assign(state.conditions, parsed.conditions);
      }
      if (Array.isArray(parsed.selectedIds)) state.selectedIds = parsed.selectedIds.filter((id) => spots.some((spot) => spot.id === id));
      if (Array.isArray(parsed.excludedIds)) state.excludedIds = parsed.excludedIds.filter((id) => spots.some((spot) => spot.id === id));
      if (Number.isInteger(parsed.visiblePage) && parsed.visiblePage >= 0) state.visiblePage = parsed.visiblePage;
      if (Array.isArray(parsed.currentRouteIds)) state.currentRouteIds = parsed.currentRouteIds.filter((id) => spots.some((spot) => spot.id === id));
      if (typeof parsed.routeConfirmed === "boolean") state.routeConfirmed = parsed.routeConfirmed;
      if (typeof parsed.modified === "boolean") state.modified = parsed.modified;
      if (["home", "conditions", "recommendations", "route"].includes(parsed.page)) state.page = parsed.page;
    } catch (error) {
      showMessage(`保存した入力内容を読み込めませんでした: ${error.message}`, "error");
    }
  }

  function minutesLabel(minutes) {
    return `${Math.floor(minutes / 60) ? `${Math.floor(minutes / 60)}時間` : ""}${minutes % 60 ? `${minutes % 60}分` : ""}` || "0分";
  }

  function getConditions() {
    return state.conditions;
  }

  function makeShareUrl(route, conditions) {
    const url = new URL(window.location.href);
    url.search = "";
    url.hash = "";
    url.searchParams.set("share", route.map((spot) => spot.id).join(","));
    url.searchParams.set("city", conditions.city);
    url.searchParams.set("minutes", String(conditions.available));
    url.searchParams.set("transport", conditions.transport);
    return url.toString();
  }

  function applySharedRoute() {
    const params = new URLSearchParams(window.location.search);
    if (!params.has("share")) return false;

    const ids = params.get("share").split(",");
    const city = params.get("city");
    const minutes = Number(params.get("minutes"));
    const transport = params.get("transport");
    const route = ids.map((id) => spots.find((spot) => spot.id === id));
    const valid = ids.length > 0
      && ids.length <= spots.length
      && new Set(ids).size === ids.length
      && route.every((spot) => spot && spot.city === city)
      && ["yokohama", "shibuya"].includes(city)
      && [30, 60, 120, 180, 240, 480].includes(minutes)
      && ["walk", "transit"].includes(transport);
    if (!valid) {
      state.page = "home";
      state.currentRouteIds = [];
      state.routeConfirmed = false;
      showMessage("共有リンクを読み込めませんでした。リンクが正しいか確認してください。", "error");
      return true;
    }

    state.conditions = {
      city,
      place: cityDefaults[city],
      available: minutes,
      budget: null,
      transport,
      weather: "unknown",
      energy: "normal",
      interests: [],
      eventPlace: "",
      coordinates: null,
    };
    state.selectedIds = [...ids];
    state.currentRouteIds = [...ids];
    state.routeConfirmed = true;
    state.modified = false;
    state.page = "route";
    return true;
  }

  function toGenres(interests) {
    return [...new Set(interests.flatMap((interest) => interestGenres[interest] || []))];
  }

  function travelTime(spot, conditions) {
    return spot[conditions.transport];
  }

  function transferTime(conditions) {
    return conditions.transport === "walk" ? 15 : 10;
  }

  function routeStats(route, conditions, options = {}) {
    const timeChange = options.timeChange || 0;
    const eventTravel = conditions.eventPlace.trim() ? EVENT_TRAVEL_MINUTES : 0;
    const travel = route.reduce((sum, spot, index) => sum + travelTime(spot, conditions) + (index ? transferTime(conditions) : 0), 0);
    const visit = route.reduce((sum, spot) => sum + spot.stay, 0);
    const total = travel + visit + eventTravel;
    const available = Math.max(0, (Number(conditions.available) || 0) - timeChange);
    const usable = Math.max(0, available - BUFFER_MINUTES);
    const walkingLimitExceeded = conditions.transport === "walk"
      && route.some((spot) => spot.walk > MAX_WALK_MINUTES);
    return {
      travel,
      visit,
      eventTravel,
      total,
      buffer: BUFFER_MINUTES,
      available,
      usable,
      cost: route.reduce((sum, spot) => sum + spot.price, 0),
      feasible: route.length > 0
        && total <= usable
        && !walkingLimitExceeded,
      walkingLimitExceeded,
      stops: route.map((spot, index) => ({
        spot,
        travel: travelTime(spot, conditions) + (index ? transferTime(conditions) : 0),
      })),
    };
  }

  function recommendationReason(spot, conditions) {
    const matchingGenres = spot.genres.filter((genre) => toGenres(conditions.interests).includes(genre));
    if (matchingGenres.length) {
      const matchedLabels = [...new Set(matchingGenres.map((genre) => genreLabels[genre]))];
      return `${matchedLabels.join("・")}を楽しみたい気分に合いそうです。`;
    }
    if ((conditions.weather === "rain" || conditions.weather === "hot") && spot.weatherProfile === "indoor") {
      return "屋内で過ごせるため、天候が気になる日にも立ち寄りやすい候補です。";
    }
    if (conditions.energy === "low") return "移動と滞在が短めで、ゆっくり過ごしたい時に向いています。";
    if (conditions.transport === "walk" && spot.walk <= MAX_WALK_MINUTES) return "徒歩目安30分以内で立ち寄れる候補です。";
    return `${minutesLabel(spot.stay)}ほどの滞在で、その土地らしい時間を楽しめます。`;
  }

  function getCandidates(conditions, options = {}) {
    const excluded = new Set([...(options.excluded || state.excludedIds)]);
    const blocked = new Set(options.blocked || []);
    const weather = options.weather || conditions.weather;
    const remaining = Math.max(0, Number(conditions.available) - BUFFER_MINUTES - (conditions.eventPlace.trim() ? EVENT_TRAVEL_MINUTES : 0));
    const preferenceGenres = toGenres(conditions.interests);
    return spots
      .filter((spot) => spot.city === conditions.city && !excluded.has(spot.id) && !blocked.has(spot.id))
      .filter((spot) => spot.openingStatus !== "closed")
      .filter((spot) => conditions.budget === null || spot.price <= conditions.budget)
      .filter((spot) => conditions.energy !== "low" || spot.stay <= 60)
      .filter((spot) => conditions.transport !== "walk" || spot.walk <= MAX_WALK_MINUTES)
      .filter((spot) => !(weather === "rain" && options.includeOutdoor === false && spot.weatherProfile !== "indoor"))
      .filter((spot) => !(weather === "hot" && spot.weatherProfile !== "indoor"))
      .filter((spot) => travelTime(spot, conditions) + spot.stay <= remaining)
      .map((spot) => {
        const score = preferenceGenres.filter((genre) => spot.genres.includes(genre)).length * 5
          + (weather === "rain" && spot.weatherProfile === "indoor" ? 3 : 0)
          + (conditions.energy === "low" ? Math.max(0, 60 - spot.stay) / 20 : 0)
          + (conditions.transport === "walk" ? Math.max(0, 30 - spot.walk) / 20 : 0);
        return { spot, score };
      })
      .sort((a, b) => b.score - a.score || a.spot.stay - b.spot.stay)
      .map(({ spot }) => spot);
  }

  function spotLinks(spot) {
    const links = [`<a class="spot-link" href="${escapeHTML(spot.homepage)}" target="_blank" rel="noopener noreferrer">${escapeHTML(spot.homepageLabel || "公式サイトを見る")} ↗</a>`];
    const guideUrl = spot.officialGuide || (spot.city === "yokohama"
      ? "https://www.welcome.city.yokohama.jp/spot/"
      : "https://www.gotokyo.org/en/spot/index.html");
    const hasGuideHomepage = spot.homepageLabel && spot.homepageLabel.includes("公式観光ガイド");
    if (!hasGuideHomepage) {
      const guideLabel = spot.officialGuide
        ? (spot.city === "yokohama" ? "横浜公式観光ガイドを見る" : "GO TOKYO公式観光ガイドを見る")
        : (spot.city === "yokohama" ? "横浜公式観光スポット一覧を見る" : "GO TOKYO公式スポット一覧を見る");
      links.push(`<a class="spot-link" href="${escapeHTML(guideUrl)}" target="_blank" rel="noopener noreferrer">${guideLabel} ↗</a>`);
    }
    return `<div class="spot-links">${links.join("")}</div>`;
  }

  function spotKeywords(spot) {
    const tags = [...new Set(spot.tags.filter(Boolean))];
    const hasFoodTag = tags.some((tag) => /カフェ|グルメ|食べ歩き|ラーメン/.test(tag));
    const genreKeywords = spot.genres
      .filter((genre) => !(genre === "food" && hasFoodTag))
      .map((genre) => genreLabels[genre]);
    const keywords = [...new Set([...tags, ...genreKeywords].filter(Boolean))].slice(0, 3);
    return `<div class="spot-keywords" aria-label="スポットのキーワード">${keywords.map((keyword) => `<span class="spot-keyword">${escapeHTML(keyword)}</span>`).join("")}</div>`;
  }

  function spotCard(spot) {
    const selected = state.selectedIds.includes(spot.id);
    const movementLabel = getConditions().transport === "walk" ? "徒歩" : "移動";
    const priceLabel = spot.price === 0 ? "無料" : `約¥${spot.price.toLocaleString("ja-JP")}`;
    return `<article class="spot-card${selected ? " is-selected" : ""}" data-card="${spot.id}">
      <div class="spot-card-heading"><span class="spot-category">${escapeHTML(spot.category)}</span><span class="spot-area">${escapeHTML(spot.area)}</span></div>
      <button class="dismiss-spot" type="button" data-action="dismiss" data-spot="${spot.id}" aria-label="${escapeHTML(spot.name)}を候補から除外" title="候補を非表示">×</button>
      <h2>${escapeHTML(spot.name)}</h2>
      ${spotKeywords(spot)}
      <p class="recommendation-reason"><span aria-hidden="true">✳</span> ${escapeHTML(recommendationReason(spot, getConditions()))}</p>
      <div class="spot-facts" aria-label="滞在・移動・費用の目安">
        <span role="group" aria-label="滞在目安 約${spot.stay}分"><span class="spot-fact-icon" aria-hidden="true">◷</span>約${spot.stay}分</span>
        <span role="group" aria-label="${movementLabel}目安 約${travelTime(spot, getConditions())}分"><span class="spot-fact-icon" aria-hidden="true">↟</span>約${travelTime(spot, getConditions())}分</span>
        <span role="group" aria-label="費用目安 ${priceLabel}"><span class="spot-fact-icon" aria-hidden="true">¥</span>${priceLabel}</span>
      </div>
      <div class="spot-card-actions">
        <button class="select-spot${selected ? " selected" : ""}" type="button" data-action="select" data-spot="${spot.id}" aria-pressed="${selected}">${selected ? "✓ 行ってみたい" : "＋ 行ってみたい"}</button>
        <button class="detail-button" type="button" data-action="details" data-spot="${spot.id}">詳細を見る <span aria-hidden="true">→</span></button>
      </div>
    </article>`;
  }

  function visibleCandidates() {
    const candidates = getCandidates(getConditions());
    const maxPage = Math.max(0, Math.ceil(candidates.length / RESULTS_PER_PAGE) - 1);
    state.visiblePage = Math.min(state.visiblePage, maxPage);
    return candidates.slice(state.visiblePage * RESULTS_PER_PAGE, (state.visiblePage + 1) * RESULTS_PER_PAGE);
  }

  function renderSelectionStatus() {
    const count = state.selectedIds.length;
    $("#selection-status").textContent = count ? `${count}か所を選択中` : "行ってみたい場所を選んでください";
    $("#build-route").disabled = count === 0;
  }

  function renderSpots() {
    const candidates = getCandidates(getConditions());
    const visible = visibleCandidates();
    $("#result-count").textContent = `${candidates.length}件の候補`;
    $("#empty-guidance").textContent = getConditions().transport === "walk"
      ? `徒歩目安${MAX_WALK_MINUTES}分以内の候補がありません。安全のため時間・体力の条件は緩和していません。エリアや出発地点を確認するか、必要な場合だけ「電車・バスも使う」を選んでください。`
      : "安全のため、使える時間や体力の条件は緩和せずに検索しています。検索範囲を広げるか、任意条件を見直してください。";
    $("#spot-list").innerHTML = visible.map(spotCard).join("");
    $("#spot-list").hidden = visible.length === 0;
    $("#empty-state").hidden = visible.length > 0;
    $("#reset-excluded").hidden = state.excludedIds.length === 0;
    $("#show-more").hidden = candidates.length <= RESULTS_PER_PAGE;
    $("#show-more").textContent = state.visiblePage >= Math.ceil(candidates.length / RESULTS_PER_PAGE) - 1 ? "最初のおすすめを見る ↻" : "別のおすすめを見る ↻";
    renderSelectionStatus();
  }

  function updateSummary() {
    const conditions = getConditions();
    const labels = conditions.interests.map((interest) => interestLabels[interest]).filter(Boolean);
    $("#search-summary").innerHTML = `<span>${escapeHTML(cityLabel(conditions.city))}</span><i>·</i><span>あと${escapeHTML(minutesLabel(conditions.available))}</span>${labels.length ? `<i>·</i><span>${labels.map(escapeHTML).join("・")}</span>` : '<i>·</i><span>気分はおまかせ</span>'}`;
  }

  function cityLabel(city) {
    return city === "shibuya" ? "東京・渋谷" : "横浜";
  }

  function routeMapMarkup(route, city) {
    const legend = route.map((spot, index) => `<li>
        <span class="route-map-legend-number">${String(index + 1).padStart(2, "0")}</span>
        <span class="route-map-legend-text"><strong>${escapeHTML(spot.name)}</strong><small>${escapeHTML(spot.area)}</small></span>
      </li>`).join("");

    return `<section class="route-map-card" aria-label="カスタムルートマップ">
      <div class="route-map-heading">
        <div><p class="eyebrow">YOUR ROUTE MAP</p><h2>よりみちマップ</h2></div>
        <span class="route-map-city">${escapeHTML(cityLabel(city))}</span>
      </div>
      <div id="route-map" class="route-map-canvas" role="region" aria-label="${escapeHTML(cityLabel(city))}の地図"></div>
      <p id="route-map-error" class="route-map-error" role="status" hidden></p>
      <ol class="route-map-legend">${legend}</ol>
      <p class="route-map-note">水辺・緑地・幹線道路・鉄道を中心に、主要駅・ランドマークと訪問順を重ねています。弧線は訪問順を示すイメージで、実際の道順・所要時間とは異なります。</p>
    </section>`;
  }

  function landmarkDistance(left, right) {
    const latitudeDistance = (left[1] - right[1]) * 111000;
    const longitudeDistance = (left[0] - right[0]) * 111000 * Math.cos(left[1] * Math.PI / 180);
    return Math.hypot(latitudeDistance, longitudeDistance);
  }

  function curveRouteCoordinates(points) {
    const curvedPoints = [points[0]];
    for (let index = 1; index < points.length; index += 1) {
      const start = points[index - 1];
      const end = points[index];
      const deltaLongitude = end[0] - start[0];
      const deltaLatitude = end[1] - start[1];
      const control = [
        (start[0] + end[0]) / 2 - deltaLatitude * 0.1,
        (start[1] + end[1]) / 2 + deltaLongitude * 0.1,
      ];
      for (let step = 1; step <= 12; step += 1) {
        const progress = step / 12;
        const remaining = 1 - progress;
        curvedPoints.push([
          remaining ** 2 * start[0] + 2 * remaining * progress * control[0] + progress ** 2 * end[0],
          remaining ** 2 * start[1] + 2 * remaining * progress * control[1] + progress ** 2 * end[1],
        ]);
      }
    }
    return curvedPoints;
  }

  function renderStyledRouteMap(route, city) {
    const mapContainer = $("#route-map");
    const errorMessage = $("#route-map-error");
    const routePoints = route.map((spot) => {
      const coordinates = spotCoordinates[spot.id];
      return coordinates ? [coordinates[1], coordinates[0]] : null;
    });
    if (routePoints.some((coordinate) => !coordinate)) {
      errorMessage.textContent = "位置情報が登録されていないスポットがあるため、地図を表示できません。";
      errorMessage.hidden = false;
      return;
    }
    if (!window.maplibregl) {
      errorMessage.textContent = "地図ライブラリを読み込めませんでした。インターネット接続をご確認ください。";
      errorMessage.hidden = false;
      return;
    }

    errorMessage.hidden = true;
    errorMessage.textContent = "";
    styledRouteMap = new window.maplibregl.Map({
      container: mapContainer,
      style: "./map-style.json?v=2",
      center: routePoints[0],
      zoom: 14,
      attributionControl: true,
      scrollZoom: false,
      dragRotate: false,
      touchPitch: false,
      locale: {
        "NavigationControl.ZoomIn": "拡大",
        "NavigationControl.ZoomOut": "縮小",
        "NavigationControl.ResetBearing": "方位をリセット",
      },
    });
    styledRouteMap.addControl(new window.maplibregl.NavigationControl({ showCompass: false }), "top-left");
    styledRouteMap.addControl(new window.maplibregl.ScaleControl({ maxWidth: 76, unit: "metric" }), "bottom-left");
    const compass = document.createElement("div");
    compass.className = "route-map-compass";
    compass.setAttribute("aria-hidden", "true");
    compass.innerHTML = '<span>N</span><svg viewBox="0 0 24 24"><path d="M12 2 17 20l-5-3-5 3z" fill="#9c8062"/></svg>';
    mapContainer.append(compass);
    styledRouteMap.on("error", () => {
      errorMessage.textContent = "カスタム地図を読み込めませんでした。オンライン接続をご確認ください。";
      errorMessage.hidden = false;
    });

    const landmarks = mapLandmarks[city].filter((landmark) => (
      routePoints.some((point) => landmarkDistance(point, landmark.coordinates) < 1600)
      && routePoints.every((point) => landmarkDistance(point, landmark.coordinates) > 120)
    ));
    const stations = mapStations[city].filter((station) => {
      const nearestStopDistance = Math.min(...routePoints.map((point) => landmarkDistance(point, station.coordinates)));
      return nearestStopDistance < 1400 && nearestStopDistance > 450;
    });
    const bounds = new window.maplibregl.LngLatBounds();
    [...routePoints, ...landmarks.map((landmark) => landmark.coordinates), ...stations.map((station) => station.coordinates)].forEach((point) => bounds.extend(point));
    if (routePoints.length === 1 && landmarks.length === 0 && stations.length === 0) {
      styledRouteMap.setCenter(routePoints[0]);
      styledRouteMap.setZoom(16);
    } else {
      const padding = mapContainer.clientWidth < 440
        ? { top: 38, right: 36, bottom: 88, left: 36 }
        : { top: 38, right: 36, bottom: 50, left: 36 };
      styledRouteMap.fitBounds(bounds, { padding, maxZoom: 15.2, duration: 0 });
    }

    route.map((spot, index) => {
      const number = String(index + 1).padStart(2, "0");
      const element = document.createElement("button");
      element.type = "button";
      element.className = "route-map-marker";
      element.textContent = number;
      element.title = `${number} ${spot.name}`;
      element.setAttribute("aria-label", `${number} ${spot.name}`);
      const popup = document.createElement("div");
      popup.innerHTML = `<strong>${escapeHTML(number)} ${escapeHTML(spot.name)}</strong><br><span>${escapeHTML(spot.area)}</span>`;
      new window.maplibregl.Marker({ element, anchor: "center" })
        .setLngLat(routePoints[index])
        .setPopup(new window.maplibregl.Popup({ offset: 19 }).setDOMContent(popup))
        .addTo(styledRouteMap);
    });

    const landmarkIllustrations = {
      tree: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3 8 14h5L6 22h8v7h4v-7h8l-7-8h5z" fill="#6f9069"/><path d="M8 27h16" stroke="#9f815b" stroke-width="2" stroke-linecap="round"/></svg>',
      shrine: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 10h22M7 7h18M9 10v15m14-15v15M6 25h20" fill="none" stroke="#b66e59" stroke-width="2.5" stroke-linecap="round"/><path d="M4 7h24" stroke="#8f5848" stroke-width="3" stroke-linecap="round"/></svg>',
      ship: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 20h22l-5 7H11z" fill="#72939a"/><path d="M16 5v14m0-12 8 9h-8m-1-6-7 6h7" fill="none" stroke="#6b7b76" stroke-width="2" stroke-linejoin="round"/><path d="M7 29q3-2 6 0t6 0 6 0" fill="none" stroke="#76aeb6" stroke-width="1.5"/></svg>',
      harbor: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M8 28V12h16v16M5 12h22M11 8l5-5 5 5" fill="none" stroke="#648c96" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 24q4-3 8 0t8 0 8 0" fill="none" stroke="#76aeb6" stroke-width="1.5"/></svg>',
    };
    landmarks.forEach((landmark) => {
      const element = document.createElement("div");
      element.className = `route-map-landmark route-map-landmark-${landmark.icon}`;
      element.innerHTML = landmarkIllustrations[landmark.icon];
      const label = document.createElement("span");
      label.textContent = landmark.name;
      element.append(label);
      new window.maplibregl.Marker({ element, anchor: "bottom" })
        .setLngLat(landmark.coordinates)
        .setPopup(new window.maplibregl.Popup({ offset: 24 }).setText(landmark.name))
        .addTo(styledRouteMap);
    });
    stations.forEach((station) => {
      const element = document.createElement("button");
      element.type = "button";
      element.className = "route-map-station";
      element.setAttribute("aria-label", station.name);
      element.title = station.name;
      const dot = document.createElement("span");
      dot.className = "route-map-station-dot";
      const label = document.createElement("span");
      label.className = "route-map-station-label";
      label.textContent = station.name;
      const labelOnLeft = station.side === "left";
      const labelAbove = station.side === "top";
      const labelBelow = station.side === "bottom";
      element.dataset.side = station.side;
      element.append(...(labelOnLeft || labelAbove ? [label, dot] : [dot, label]));
      const anchor = labelOnLeft ? "right" : labelAbove ? "bottom" : labelBelow ? "top" : "left";
      new window.maplibregl.Marker({ element, anchor })
        .setLngLat(station.coordinates)
        .setPopup(new window.maplibregl.Popup({ offset: 12 }).setText(station.name))
        .addTo(styledRouteMap);
    });

    styledRouteMap.on("load", () => {
      if (routePoints.length < 2) return;
      styledRouteMap.addSource("route-sequence", {
        type: "geojson",
        data: {
          type: "Feature",
          properties: {},
          geometry: { type: "LineString", coordinates: curveRouteCoordinates(routePoints) },
        },
      });
      styledRouteMap.addLayer({
        id: "route-sequence",
        type: "line",
        source: "route-sequence",
        layout: { "line-cap": "round", "line-join": "round" },
        paint: { "line-color": "#c87559", "line-width": 2.8, "line-opacity": 0.95 },
      });
    });
  }

  function routeMarkup(route, conditions, options = {}) {
    const stats = routeStats(route, conditions, options);
    const showFeasibility = options.showFeasibility !== false;
    const appointment = conditions.eventPlace.trim()
      ? `<div class="appointment-note"><span>このあとの予定</span><strong>${escapeHTML(conditions.eventPlace)}</strong><small>会場までの移動約${EVENT_TRAVEL_MINUTES}分を含めて概算しています。</small></div>`
      : `<div class="appointment-note"><span>次の予定</span><strong>場所はまだ決まっていません</strong><small>会場までの移動時間は含まれていないので、開始時刻も忘れずに確認して、ゆとりを持ってお出かけくださいね。</small></div>`;
    const stops = stats.stops.map(({ spot, travel }, index) => `<li class="route-stop">
      <span class="route-index">${String(index + 1).padStart(2, "0")}</span>
      <div class="route-stop-info"><strong>${escapeHTML(spot.name)}</strong><span>${escapeHTML(spot.area)} ・ ${index === 0 ? "出発地点から" : "前のスポットから"}約${travel}分</span></div>
      <span class="route-duration">${conditions.transport === "walk" ? "徒歩" : "移動"}${travel}分<br />滞在${spot.stay}分</span>
    </li>`).join("");
    if (!stats.feasible && showFeasibility) {
      const shortage = stats.total - stats.usable;
      if (stats.walkingLimitExceeded) {
        return `<div class="route-warning"><span class="warning-icon">!</span><div><strong>徒歩中心では遠いスポットが含まれています</strong><p>徒歩目安${MAX_WALK_MINUTES}分以内の候補だけで検索し直してください。実際の距離はルート・交通検索では確認していないため、出発前に地図でご確認ください。</p></div></div>
          <div class="route-summary"><div><span>選択数</span><strong>${route.length}か所</strong></div><div><span>利用可能時間</span><strong>${minutesLabel(stats.available)}</strong></div><div><span>徒歩目安上限</span><strong>${MAX_WALK_MINUTES}分</strong></div></div>
          <p class="route-caveat">移動目安は横浜駅／渋谷駅を基準にしたサンプル値で、入力した出発地点からの実経路ではありません。</p>`;
      }
      return `<div class="route-warning"><span class="warning-icon">!</span><div><strong>この組み合わせでは時間が足りません</strong><p>移動・滞在${minutesLabel(stats.total)}に対し、安全のための余裕${stats.buffer}分を除いた時間は${minutesLabel(stats.usable)}です。${minutesLabel(shortage)}超過しています。おすすめ一覧に戻り、訪問先を減らしてください。</p></div></div>
        <div class="appointment-note"><span>出発地点</span><strong>${escapeHTML(conditions.place || cityDefaults[conditions.city])}</strong></div>
        ${appointment}
        <div class="route-summary"><div><span>選択数</span><strong>${route.length}か所</strong></div><div><span>利用可能時間</span><strong>${minutesLabel(stats.available)}</strong></div><div><span>確保する余裕</span><strong>${stats.buffer}分</strong></div></div>
        <p class="route-caveat">時間・料金はサンプルの目安です。実際の経路・運行状況・営業時間は未確認です。</p>`;
    }
    return `${showFeasibility ? '<div class="route-success"><span aria-hidden="true">✓</span> 余裕時間を含めて、設定時間内に収まる目安です</div>' : ""}
      ${appointment}
      <ol class="route-list">${stops}</ol>
    ${options.showMap ? routeMapMarkup(route, conditions.city) : ""}
      <div class="buffer-note"><span>＋</span><div><strong>余裕時間 ${stats.buffer}分</strong><small>移動の遅れや予定変更に備え、観光に使わず確保しています。</small></div></div>
      <div class="route-summary"><div><span>${conditions.transport === "walk" ? "徒歩時間" : "移動時間"}</span><strong>${minutesLabel(stats.travel + stats.eventTravel)}</strong></div><div><span>滞在時間</span><strong>${minutesLabel(stats.visit)}</strong></div><div><span>スポット料金</span><strong>約${stats.cost.toLocaleString("ja-JP")}円</strong></div><div><span>合計（余裕含む）</span><strong>${minutesLabel(stats.total + stats.buffer)}</strong></div></div>
      <div class="route-start"><span>出発地点</span><strong>${escapeHTML(conditions.place || cityDefaults[conditions.city])}</strong></div>
      <p class="route-caveat">時間・料金・営業時間はサンプルの目安で、リアルタイム情報ではありません。交通費・飲食代は含みません。実際の移動時間は地図・交通機関で確認してください。</p>`;
  }

  function renderRoute() {
    const conditions = getConditions();
    const route = state.currentRouteIds.map((id) => spots.find((spot) => spot.id === id)).filter(Boolean);
    if (styledRouteMap) {
      styledRouteMap.remove();
      styledRouteMap = null;
    }
    const feasible = routeStats(route, conditions).feasible;
    if (state.routeConfirmed && !feasible) {
      state.routeConfirmed = false;
      saveState();
    }
    const confirmed = state.routeConfirmed && feasible;
    latestPlan = route.length ? { route, conditions } : null;
    $("#route-result").innerHTML = route.length
      ? routeMarkup(route, conditions, { showMap: confirmed })
      : '<div class="route-warning"><strong>ルートを表示できません</strong><p>おすすめ一覧からスポットを選び直してください。</p></div>';
    if (confirmed) renderStyledRouteMap(route, conditions.city);
    $("#route-share").hidden = !confirmed;
    if (confirmed) $("#share-link").value = makeShareUrl(route, conditions);
    $("#confirm-route").disabled = !routeStats(route, conditions).feasible;
    $("#confirm-route").textContent = confirmed ? "✓ このルートで決定済み" : "このルートで決定 ✓";
    populateClosedSpotOptions(route);
    updateSummary();
  }

  function populateClosedSpotOptions(route) {
    const select = $("#closed-spot");
    select.innerHTML = route.map((spot) => `<option value="${spot.id}">${escapeHTML(spot.name)}</option>`).join("");
    $("#closed-spot-field").hidden = $("#change-type").value !== "closed";
  }

  function setPage(page) {
    state.page = page;
    for (const name of ["home", "conditions", "recommendations", "route"]) {
      $(`#${name}-page`).hidden = name !== page;
    }
    if (page === "recommendations") {
      updateSummary();
      renderSpots();
    } else if (page === "route") {
      renderRoute();
    }
    saveState();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function syncFormFromState() {
    const conditions = state.conditions;
    citySelect.value = conditions.city;
    placeInput.value = conditions.place || cityDefaults[conditions.city];
    $("#event-place").value = conditions.eventPlace || "";
    $("#transport").value = conditions.transport || "walk";
    $("#weather").value = conditions.weather || "unknown";
    $("#energy").value = conditions.energy || "normal";
    $$(".choice-button").forEach((button) => {
      button.setAttribute("aria-pressed", String(Number(button.dataset.minutes) === Number(conditions.available)));
    });
    $$('input[name="interest"]').forEach((input) => { input.checked = conditions.interests.includes(input.value); });
    $$(".mini-choice").forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.budget === (conditions.budget === null ? "any" : String(conditions.budget))));
    });
  }

  function collectForm() {
    state.conditions.city = citySelect.value;
    state.conditions.place = placeInput.value.trim();
    state.conditions.eventPlace = $("#event-place").value.trim();
    state.conditions.transport = $("#transport").value;
    state.conditions.weather = $("#weather").value;
    state.conditions.energy = $("#energy").value;
    state.conditions.interests = $$('input[name="interest"]:checked').map((input) => input.value);
    return state.conditions;
  }

  function locateUser() {
    const status = $("#location-status");
    if (!navigator.geolocation) {
      status.textContent = "このブラウザーでは位置情報を利用できません。エリアと場所を手入力して続けられます。";
      return;
    }
    status.textContent = "現在地を確認しています。許可しなくても手入力で続けられます。";
    navigator.geolocation.getCurrentPosition((position) => {
      const { latitude, longitude } = position.coords;
      const distances = Object.entries(cityCenters).map(([city, center]) => ({
        city,
        distance: Math.hypot(latitude - center.latitude, longitude - center.longitude),
      })).sort((a, b) => a.distance - b.distance);
      const nearest = distances[0];
      if (nearest.distance > 0.3) {
        status.textContent = "現在地は横浜・渋谷のサンプル対象エリア外です。エリアを選び直すか、場所を手入力してください。";
        return;
      }
      citySelect.value = nearest.city;
      state.conditions.city = nearest.city;
      state.conditions.place = `${cityDefaults[nearest.city]}周辺`;
      state.conditions.coordinates = { latitude, longitude };
      placeInput.value = state.conditions.place;
      status.textContent = `位置情報を取得しました（${cityLabel(nearest.city)}付近）。場所は編集できます。${movementEstimateNote}`;
      markConditionsModified();
    }, (error) => {
      const messages = {
        1: "位置情報の利用が許可されませんでした。エリアと場所を手入力して続けられます。",
        2: "現在地を取得できませんでした。エリアと場所を手入力して続けられます。",
        3: "現在地の確認がタイムアウトしました。エリアと場所を手入力して続けられます。",
      };
      status.textContent = messages[error.code] || `現在地を取得できませんでした: ${error.message}`;
    }, { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 });
  }

  function beginSearch(event) {
    event.preventDefault();
    collectForm();
    if (!state.conditions.place) {
      placeInput.focus();
      showMessage("今いる場所を入力してください。", "error");
      return;
    }
    if (!state.conditions.available) {
      $("#time-error").hidden = false;
      $(".time-section").scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    $("#time-error").hidden = true;
    clearMessage();
    const availableIds = new Set(getCandidates(state.conditions).map((spot) => spot.id));
    state.selectedIds = state.selectedIds.filter((id) => availableIds.has(id) && !state.excludedIds.includes(id));
    state.visiblePage = 0;
    state.routeConfirmed = false;
    state.modified = false;
    updateSummary();
    $("#loading-state").hidden = false;
    $("#spot-list").hidden = true;
    $("#empty-state").hidden = true;
    setPage("recommendations");
    $("#loading-state").hidden = false;
    window.setTimeout(() => {
      $("#loading-state").hidden = true;
      renderSpots();
      saveState();
      if (!getCandidates(getConditions()).length) showMessage("条件に合う候補がありません。条件を見直してください。", "info");
    }, 350);
  }

  function showSpotDetails(spot) {
    const dialog = $("#spot-dialog");
    const movementLabel = getConditions().transport === "walk" ? "徒歩目安" : "移動目安";
    $("#spot-dialog-content").innerHTML = `<p class="eyebrow">${escapeHTML(spot.category)} / ${escapeHTML(spot.area)}</p>
      <h2>${escapeHTML(spot.name)}</h2>
      <p>${escapeHTML(spot.description)}</p>
      ${spotKeywords(spot)}
      <p class="spot-weather-note"><span aria-hidden="true">☂</span> ${escapeHTML(weatherProfileLabels[spot.weatherProfile])}</p>
      <p class="detail-address">${escapeHTML(spot.address)}</p>
      ${spotLinks(spot)}
      <dl class="detail-facts"><div><dt>滞在目安</dt><dd>約${spot.stay}分</dd></div><div><dt>${movementLabel}</dt><dd>約${travelTime(spot, getConditions())}分</dd></div><div><dt>費用目安</dt><dd>約${spot.price.toLocaleString("ja-JP")}円</dd></div><div><dt>営業時間</dt><dd>${escapeHTML(spot.hours)}</dd></div><div><dt>営業状況</dt><dd>${spot.openingStatus === "closed" ? "休業" : "未確認（要確認）"}</dd></div></dl>
      <p class="route-caveat">${movementEstimateNote}</p>
      <p class="route-caveat">観光ガイドを参考にしています。料金、営業時間、営業状況、滞在・移動時間は未確認または概算のため、訪問前に公式情報をご確認ください。</p>
      <button class="primary-button detail-select" type="button" data-detail-select="${spot.id}">${state.selectedIds.includes(spot.id) ? "選択を解除する" : "行ってみたい"}</button>`;
    if (typeof dialog.showModal === "function") dialog.showModal();
    else showToast(`${spot.name}：${spot.description}`);
  }

  function buildRoute() {
    if (!state.selectedIds.length) return;
    state.currentRouteIds = [...state.selectedIds];
    state.routeConfirmed = false;
    latestPlan = { route: state.currentRouteIds.map((id) => spots.find((spot) => spot.id === id)), conditions: getConditions() };
    setPage("route");
  }

  function makePlanB() {
    if (!latestPlan) {
      showToast("先にルートを作成してください。");
      return;
    }
    const conditions = { ...latestPlan.conditions };
    const selected = [...latestPlan.route];
    const type = $("#change-type").value;
    let route = [...selected];
    let reason = "";
    let timeChange = 0;
    let blocked = [];
    let searchConditions = conditions;

    if (type === "rain") {
      reason = "雨天のため屋外・屋内外のスポットを外し、屋内中心の候補に置き換え";
      searchConditions = { ...conditions, weather: "rain" };
      const exposedSpots = route.filter((spot) => spot.weatherProfile !== "indoor");
      if (exposedSpots.length) {
        route = route.filter((spot) => spot.weatherProfile === "indoor");
        blocked = route.map((spot) => spot.id);
        while (route.length < selected.length) {
          const replacement = getCandidates(searchConditions, { weather: "rain", includeOutdoor: false, blocked, excluded: state.excludedIds })
            .find((spot) => routeStats([...route, spot], conditions).feasible);
          if (!replacement) break;
          route.push(replacement);
          blocked.push(replacement.id);
        }
      }
    } else if (type === "tired") {
      reason = "疲れを考慮して、短時間で過ごせる候補を優先";
      searchConditions = { ...conditions, energy: "low" };
      route = route.filter((spot) => spot.stay <= 60);
      while (route.length && !routeStats(route, conditions).feasible) route.pop();
      if (route.length < selected.length) {
        blocked = route.map((spot) => spot.id);
        const replacement = getCandidates(searchConditions, { blocked, excluded: state.excludedIds })
          .find((spot) => routeStats([...route, spot], conditions).feasible);
        if (replacement) route.push(replacement);
      }
    } else if (type === "time") {
      reason = "使える時間が30分短くなったため、短時間のルートに変更";
      timeChange = 30;
      while (route.length && !routeStats(route, conditions, { timeChange }).feasible) route.pop();
    } else {
      const closedId = $("#closed-spot").value;
      const closed = spots.find((spot) => spot.id === closedId);
      reason = `${closed ? closed.name : "選択したスポット"}の休業を想定し、別候補に変更`;
      route = route.filter((spot) => spot.id !== closedId);
      blocked = route.map((spot) => spot.id);
      const replacement = getCandidates(conditions, { blocked, excluded: [...state.excludedIds, closedId] })
        .find((spot) => routeStats([...route, spot], conditions).feasible);
      if (replacement) route.push(replacement);
    }

    const result = $("#planb-result");
    if (!route.length || !routeStats(route, conditions, { timeChange }).feasible) {
      result.innerHTML = `<div class="route-warning"><strong>条件に合う代替プランが見つかりません</strong><p>${escapeHTML(reason)}。無理なルートは提案しません。訪問先を減らすか、条件を見直してください。</p></div>`;
      return;
    }
    const originalNames = new Set(selected.map((spot) => spot.name));
    const newNames = new Set(route.map((spot) => spot.name));
    const differences = [
      ...[...originalNames].filter((name) => !newNames.has(name)).map((name) => `<span class="diff-removed">除外：${escapeHTML(name)}</span>`),
      ...[...newNames].filter((name) => !originalNames.has(name)).map((name) => `<span class="diff-added">追加：${escapeHTML(name)}</span>`),
    ];
    const explanation = `<div class="planb-reason"><strong>${escapeHTML(reason)}</strong>${differences.length ? `<div class="plan-diff">${differences.join("")}</div>` : '<span class="same-plan">訪問先の変更はありません。</span>'}</div>`;
    result.innerHTML = `${explanation}${routeMarkup(route, conditions, { timeChange, showFeasibility: true })}<button class="secondary-button use-planb" type="button">このPlan Bに変更する</button>`;
    result.querySelector(".use-planb").addEventListener("click", () => {
      state.currentRouteIds = route.map((spot) => spot.id);
      state.selectedIds = [...state.currentRouteIds];
      state.routeConfirmed = false;
      latestPlan = { route, conditions };
      renderRoute();
      $("#planb-result").innerHTML = '<p class="placeholder-copy">予定変更があったときに、代わりのルートを探せます。</p>';
      saveState();
      showToast("Plan Bを現在のルートに反映しました。");
    });
  }

  function setOnlineStatus() {
    const message = $("#network-message");
    if (navigator.onLine) {
      message.hidden = true;
    } else {
      message.textContent = "オフラインです。サンプルデータで検索できますが、外部サイトは開けない場合があります。";
      message.hidden = false;
    }
  }

  function initialize() {
    loadState();
    const hasSharedRoute = applySharedRoute();
    syncFormFromState();
    if (state.modified && !hasSharedRoute) showMessage("条件が変更されています。再検索するとおすすめを更新します。");
    setOnlineStatus();
    if (state.page === "recommendations" && !state.conditions.available) state.page = "conditions";
    if (state.page === "route" && !state.currentRouteIds.length) state.page = "recommendations";
    setPage(state.page);

    $("#start-planning").addEventListener("click", () => {
      setPage("conditions");
      if (!locationAttempted && !state.conditions.coordinates) {
        locationAttempted = true;
        locateUser();
      }
    });
    $("#home-link").addEventListener("click", (event) => {
      event.preventDefault();
      setPage("home");
    });
    $$("[data-go]").forEach((button) => button.addEventListener("click", () => setPage(button.dataset.go)));
    form.addEventListener("submit", beginSearch);

    citySelect.addEventListener("change", () => {
      const next = citySelect.value;
      state.conditions.city = next;
      if (!placeInput.value || Object.values(cityDefaults).includes(placeInput.value) || placeInput.value.endsWith("周辺")) placeInput.value = cityDefaults[next];
      state.conditions.place = placeInput.value;
      state.conditions.coordinates = null;
      $("#location-status").textContent = `エリアを変更しました。今いる場所を必要に応じて編集してください。${movementEstimateNote}`;
      markConditionsModified();
    });
    $$(".choice-button").forEach((button) => button.addEventListener("click", () => {
      state.conditions.available = Number(button.dataset.minutes);
      $$(".choice-button").forEach((option) => option.setAttribute("aria-pressed", String(option === button)));
      $("#time-error").hidden = true;
      markConditionsModified();
    }));
    $$(".mini-choice").forEach((button) => button.addEventListener("click", () => {
      state.conditions.budget = button.dataset.budget === "any" ? null : Number(button.dataset.budget);
      $$(".mini-choice").forEach((option) => option.setAttribute("aria-pressed", String(option === button)));
      markConditionsModified();
    }));
    form.addEventListener("change", (event) => {
      if (event.target !== citySelect) {
        collectForm();
        markConditionsModified();
      }
    });
    form.addEventListener("input", (event) => {
      if (event.target !== citySelect) {
        collectForm();
        markConditionsModified();
      }
    });
    $("#locate-me").addEventListener("click", locateUser);
    $("#show-more").addEventListener("click", () => {
      const count = getCandidates(getConditions()).length;
      state.visiblePage = state.visiblePage >= Math.ceil(count / RESULTS_PER_PAGE) - 1 ? 0 : state.visiblePage + 1;
      renderSpots();
      saveState();
    });
    $("#reset-excluded").addEventListener("click", () => {
      state.excludedIds = [];
      state.visiblePage = 0;
      renderSpots();
      saveState();
      showToast("除外した候補を戻しました。");
    });
    $("#spot-list").addEventListener("click", (event) => {
      const button = event.target.closest("button[data-action]");
      if (!button) return;
      const spot = spots.find((item) => item.id === button.dataset.spot);
      if (!spot) return;
      if (button.dataset.action === "details") {
        showSpotDetails(spot);
      } else if (button.dataset.action === "dismiss") {
        state.excludedIds = [...new Set([...state.excludedIds, spot.id])];
        state.selectedIds = state.selectedIds.filter((id) => id !== spot.id);
        renderSpots();
        saveState();
      } else {
        state.selectedIds = state.selectedIds.includes(spot.id)
          ? state.selectedIds.filter((id) => id !== spot.id)
          : [...state.selectedIds, spot.id];
        renderSpots();
        saveState();
      }
    });
    $("#spot-dialog").addEventListener("click", (event) => {
      const button = event.target.closest("[data-detail-select]");
      if (!button) return;
      const id = button.dataset.detailSelect;
      const selected = state.selectedIds.includes(id);
      state.selectedIds = selected
        ? state.selectedIds.filter((item) => item !== id)
        : [...state.selectedIds, id];
      saveState();
      renderSpots();
      button.textContent = selected ? "行ってみたい" : "選択を解除する";
    });
    $("#build-route").addEventListener("click", buildRoute);
    $("#change-spots").addEventListener("click", () => setPage("recommendations"));
    $("#change-type").addEventListener("change", () => populateClosedSpotOptions(latestPlan ? latestPlan.route : []));
    $("#make-planb").addEventListener("click", makePlanB);
    $("#confirm-route").addEventListener("click", () => {
      const route = state.currentRouteIds.map((id) => spots.find((spot) => spot.id === id)).filter(Boolean);
      if (!routeStats(route, getConditions()).feasible) {
        showToast("時間に収まらないため、このルートは決定できません。");
        return;
      }
      state.routeConfirmed = true;
      saveState();
      renderRoute();
      showToast("ルートを決定しました。お出かけ前に最新情報をご確認ください。");
    });
    $("#copy-share-link").addEventListener("click", async () => {
      const input = $("#share-link");
      input.focus();
      input.select();
      if (!navigator.clipboard || !window.isSecureContext) {
        showToast("自動コピーに対応していません。表示されたリンクを選択してコピーしてください。");
        return;
      }
      try {
        await navigator.clipboard.writeText(input.value);
        showToast("共有リンクをコピーしました。");
      } catch {
        showToast("リンクをコピーできませんでした。表示されたリンクを選択してコピーしてください。");
      }
    });
    window.addEventListener("online", setOnlineStatus);
    window.addEventListener("offline", setOnlineStatus);
  }

  initialize();
})();
