// Content and tuning. Money is in thousands of đồng.
window.DATA = {
  RENT: 300,
  HURRY: 12, // minutes left when the edge of the screen starts to beat red
  PACE: 1.15, // how fast the whole game runs: riding, clock and rests together, so changing it leaves the balance alone
  // One level = one order = one day. Each level adds one new thing.
  // need: hearts the final roadblock asks for, as a share of a perfect run. red: share of obstacles too strong for the best run so far.
  // start: hour of the day the order comes in.
  // lights: where the x2 and /2 speed boards stand, each with a traffic light 34 units later.
  // gap: road units between obstacles (6.3 a second). ease: deadline compared with riding flat out, or time: the deadline itself in minutes.
  // crew: levels with helpers instead of heart boards. combo: the last two are one roadblock that needs two people, ways: side routes, stops: where things stand, as a share of the road. bait: how often the bonus at the roadside is a trap (the roadblock right after it needs the same person), 0 or left out = always safe to take. easy: one plain roadblock for each helper, and nobody has to rest.
  LEVELS: [
    { name: 'Đơn đầu đời', tip: 'Kéo ngang để lái. Số lớn hơn thì né!', crew: ['tank', 'non'], easy: 1, stops: { job: [.36, .74] }, cust: 'curl', note: 'Đường vô nhà cô thẳng băng, vắng xe. Cứ từ từ mà chạy nghe con!', start: 9, len: 230, lights: [], turns: 0, pay: 60, need: 0.6, red: .25, gap: 24, bots: 0, ease: 1.25, kinds: ['chicken', 'cat', 'stools', 'barrier'], weather: 'day' },
    { name: 'Qua khúc cua', tip: 'Ai vừa giúp thì nghỉ lượt sau. Gọi đúng người!', crew: ['curl', 'tank', 'non', 'gym'], stops: { job: [.142, .477, .63, .8], crate: .716 }, hidden: 1, cust: 'gamer', note: 'Qua một khúc cua là tới. Thấy bảng x2 SPEED thì lấy, kẻo dính đèn đỏ!', start: 11, len: 430, lights: [104], turns: 1, pay: 70, need: 0.64, red: .38, gap: 20, bots: .2, time: 73, over: 1, hunts: [.64, .81], crate: 1, kinds: ['chicken', 'cat', 'stools', 'uncle', 'cart', 'barrier'], weather: 'day' },
    { name: 'Trời đổ mưa', tip: 'Giúp bây giờ, hay để dành cho lát nữa?', crew: ['curl', 'tank', 'non', 'gym'], combo: 1, bait: .5, ways: 1, stops: { job: [.118, .353, .578, .784], gate: .441, crate: .657 }, cust: 'gym', note: 'Chiều nay có mưa đó. Nhớ mặc áo mưa nha em, cảm lạnh là teo cơ!', start: 17, len: 510, lights: [90], turns: 2, pay: 80, need: 0.68, red: .43, gap: 19, bots: .2, time: 85, over: 1, hunts: [.25, .59, .8], crate: 1, gate: 1, wx: 'rain', kinds: ['chicken', 'cat', 'stools', 'uncle', 'cart', 'ninja', 'balloon', 'barrier', 'tin'], weather: 'dusk' },
    { name: 'Kim xăng chạm đáy', tip: 'Xăng gần hết! Ai vừa giúp thì nghỉ lượt sau.', crew: ['curl', 'tank', 'non', 'gym'], bait: .5, ways: 1, stops: { job: [.114, .363, .622, .816], pump: .5, crate: .694, debt: .75 }, hidden: 1, cust: 'non', note: 'Nhà hơi xa, nhớ đổ xăng nha. Đừng dắt bộ như bạn hôm qua!', start: 14, len: 490, lights: [90], turns: 3, pay: 90, need: 0.72, red: .48, gap: 18, bots: .2, time: 78, over: 1, hunts: [.25, .63, .82], crate: 1, low: .78, debt: 1, kinds: ['chicken', 'cat', 'stools', 'uncle', 'cart', 'ninja', 'balloon', 'aunties', 'barrier', 'tin', 'buffalo'], weather: 'day' },
    { name: 'Robot Tuyển Dụng', tip: 'Chọn đường trước, gọi người sau!', crew: ['curl', 'tank', 'non', 'gym'], map: 1, tank: 900, time: 109, cust: 'tank', note: 'Đầu hẻm có con robot tuyển dụng. Né giấy nó ném, nó đòi gì thì gọi đúng người!', start: 19, len: 400, lights: [], turns: 0, pay: 110, need: 0.75, red: .45, gap: 20, bots: .22, ease: 1, boss: 'bossHR', kinds: ['chicken', 'cat', 'stools', 'uncle', 'cart', 'ninja', 'balloon', 'aunties', 'barrier', 'tin', 'buffalo'], weather: 'night' },
  ],
  STORY: [
    'Ra trường! Bằng Cử nhân IT, bốn năm thức đêm sửa bug. Tương lai rực rỡ đang chờ...',
    'Công ty đầu tiên trả lời: “Vị trí của em có AI làm rồi. Nó không ăn trưa, cũng không xin nghỉ ốm.”',
    'Thôi xin thực tập vậy. Họ cần fullstack: từ viết code tới sửa ống nước, sửa điều hòa. Lương: 0 đồng.',
    'Trong khi đó, tiền trọ thì không thực tập. Còn 5 ngày.',
    'Mẹ gọi hỏi có cần tiền không. Mình không muốn nhà phải lo thêm.',
    'Thế là: ngày chạy ship, đêm gửi CV. Mở app Giao Lẹ lên, đi làm thôi!',
  ],
  LATE: [
    'Tới hạn rồi mà tiền chưa đủ. Rầm! Rầm! Rầm! Bà Sáu tới gõ cửa.',
    'Mình tắt đèn, trùm mền, giả bộ không có nhà. Xui cái, điện thoại lại reo...',
    'Sáng ra, cửa có ổ khóa mới. Đồ đạc nằm gọn ngoài hẻm, xếp còn ngăn nắp hơn lúc ở.',
    'Bà Sáu ôm luôn cái laptop: “Cô giữ làm tin. Gom đủ 💵 300 thì cô trả lại, cho vô ở tiếp!”',
  ],
  SHOPS: ['Trà sữa Trân Châu Lậu', 'Bún bò Dì Ghẻ', 'Cơm tấm Sà Bì', 'Hoa tươi Héo Tình', 'Tạp hóa Cô Hai', 'Gà rán Chạy Bộ', 'Nhà sách Mọt', 'Phở Không Bò', 'Chè Bốn Mùa Mưa'],
  ITEMS: ['Trà sữa (6 cốc)', 'Bún bò không bún', 'Cơm tấm thêm bì', 'Lẵng hoa xin lỗi vợ', 'Thùng mì tôm', 'Gà rán size mẹ', 'Sách “Học code 24 giờ”', 'Phở nhiều hành', 'Chè thập cẩm'],
  STREETS: ['Hẻm 404', 'Đường Lắng', 'Ngõ Cụt', 'Phố Hàng Hẹn', 'Đường Ổ Gà', 'Phố Kẹt Xe', 'Đường Deadline', 'Ngõ Gió Lùa'],
  // Levels with `hidden` never show who ordered: a random customer each time. The player reads this profile before the ride,
  // then looks at the three people at the end and works out who lives like that. Every line is a habit that leads to one thing seen in the
  // customer's picture (CUST in art.js, noted behind each), in one easy step, and fits just one of the six. *word* = the clue, drawn in another colour.
  PROFILE: {
    gamer: [['Thói quen', 'Thức trắng đêm cày *game*'], ['Shipper trước kể', '“Kêu hoài không nghe, đang bận *nghe nhạc*.”'], ['Tự giới thiệu', 'Thắng trận nào cũng hô *GG*']], // dark eyes, headphones, GG shirt
    curl: [['Thói quen', 'Sáng nào cũng *uốn tóc*'], ['Shipper trước kể', '“Chưa thấy người đã thấy *khói thuốc*.”'], ['Tự giới thiệu', 'Có tiền là đi mua *vàng*']], // rollers, cigar, gold chain
    mask: [['Thói quen', 'Tối nào cũng *dưỡng da*'], ['Shipper trước kể', '“Mua *dưa leo* mà không phải để ăn.”'], ['Tự giới thiệu', 'Vừa *tắm gội* xong là đặt hàng']], // face mask, cucumber eyes, towel and robe
    tank: [['Thói quen', 'Cả năm không tốn tiền *cắt tóc*'], ['Shipper trước kể', '“Ra nhận hàng mà mặc như đi *tắm biển*.”'], ['Tự giới thiệu', 'Ngày nào cũng chải *râu*']], // bald, flowery shorts, moustache
    gym: [['Thói quen', 'Ngày nào cũng *tập tạ*'], ['Shipper trước kể', '“Thùng nước hai người khiêng, khách *xách một tay*.”'], ['Tự giới thiệu', '*Mồ hôi trán* chảy hoài, phải cột lại']], // GYM shirt, big arms, headband
    non: [['Thói quen', 'Sáng nào cũng ra *đồng* cấy lúa'], ['Shipper trước kể', '“Đi đâu cũng sợ *nắng*, phải che đầu.”'], ['Tự giới thiệu', 'Có *cháu nội* đi học rồi']], // farmer's clothes, palm-leaf hat, grey hair
  },
  // Levels with `crew` have jobs on the road instead of heart boards: tap a person to send them. After a job done right they sit out the next stop.
  CREW: {
    curl: { n: 'Cô Ba', skill: '*Nói* chuyện giỏi' },
    tank: { n: 'Chú Tám', skill: '*Sửa máy* giỏi' },
    non: { n: 'Bà Năm', skill: '*Dỗ thú* giỏi' },
    gym: { n: 'Anh Gym', skill: '*Khiêng* đồ *nặng*' },
    me: { n: 'Mình', skill: '*Code* giỏi' }, // the shipper: only for the robot's last demand
  },
  // One job = one roadblock. Every ride draws three or four, each for a different person (ok). One look has to be enough to know who:
  // people = Cô Ba, machines = Chú Tám, animals = Bà Năm, heavy things = Anh Gym. Keep new ones that plain: no two readings, no job that looks like someone else's.
  // how = what it does to the rider. Nothing: blocks the road. slow: crawls along in front. bonus: stands at the roadside, in nobody's way: helping gives a heart and petrol, riding past costs nothing. (gap: a hole across the road, not used now.)
  // xs, dw = where its drawings stand and how wide they are. roll = it turns over as it comes. still = it does not hop.
  // slot = has a small opening that slides from side to side: hard, but it can be ridden through without any help (only where it fills the whole road).
  // base, on = can be half of a combo job (level 3): base = a machine or heavy thing at the bottom, and how high its top is as a share of its width; on = people or animals standing on it, and how wide they are drawn there.
  // n = the label on the road: what it is, then "cần" and the verb from the CREW skill (nói, sửa, dỗ, khiêng). *word* = drawn in another colour. img = drawing from art.js. say = what each person says once there.
  JOBS: {
    // people
    aunties: { img: 'aunties', slot: 1, on: .56, n: 'Mấy bà nhảy, cần *nói* chuyện', ok: ['curl'], say: { curl: 'Mấy bà ơi, vô đây tui kể chuyện này!', gym: 'Ủa... mấy cô kéo anh vô nhảy luôn rồi!', tank: 'Chú sửa cái loa, giờ nó còn to hơn...', non: 'Nhạc vui quá, bà nhảy một bài đã!' } },
    drunks: { img: 'uncle', on: .3, n: 'Mấy ông say, cần *nói* chuyện', ok: ['curl'], say: { curl: 'Vợ mấy ông đang kiếm kìa! Về lẹ đi!', gym: 'Mấy ổng rủ anh nâng ly thay nâng tạ...', tank: 'Thôi chú làm một ly với mấy ổng nha.', non: 'Bà nấu cháo giải rượu, chờ bà xíu.' } },
    ninjaSlow: { img: 'ninja', how: 'slow', xs: [-.5, 0, .5], dw: .42, n: 'Mấy cô rề rề, cần *nói* chuyện', ok: ['curl'], say: { curl: 'Mấy bà ơi, chợ sắp hết đồ sale kìa!', gym: 'Anh chạy bộ còn nhanh hơn mấy cô...', tank: 'Xe đâu có hư, tại mấy cổ thích chậm.', non: 'Chậm mà chắc con ơi.' } },
    quarrel: { img: 'quarrel', how: 'bonus', xs: [0], dw: .56, n: 'Hai người cãi nhau, cần *nói* chuyện', ok: ['curl'], say: { curl: 'Thôi thôi, mỗi người nhường một câu!', gym: 'Anh đứng giữa mà ăn đòn cả hai bên...', tank: 'Để chú phân xử... ủa, chú theo phe nào?', non: 'Hai đứa ăn miếng bánh đi rồi cãi tiếp.' } },
    // machines
    deadCar: { img: 'deadCar', base: .74, n: 'Xe hư *máy*, cần *sửa*', ok: ['tank'], say: { tank: 'Bugi dơ thôi con, chú lau cái là nổ!', gym: 'Anh đẩy mà nó càng bốc khói!', non: 'Xe này không ăn cỏ hả con?', curl: 'Cô la mà nó có chịu nổ máy đâu!' } },
    badBot: { img: 'badBot', n: 'Robot chập *điện*, cần *sửa*', ok: ['tank'], say: { tank: 'Rút phích ra cắm lại. Đó, hết bệnh!', gym: 'Ui da! Có điện! Anh không đụng nữa đâu!', non: 'Con này bà cho cơm mà nó không ăn.', curl: 'Cô nói mà nó cứ kêu è è lại cô!' } },
    deadBus: { img: 'deadBus', how: 'slow', still: 1, xs: [0], dw: .8, n: 'Xe buýt hư *máy*, cần *sửa*', ok: ['tank'], say: { tank: 'Nghẹt xăng thôi. Đó, vọt được rồi!', gym: 'Nguyên chiếc xe buýt... anh chịu!', non: 'Bà lên xe ngồi nghỉ xíu nha.', curl: 'Bác tài bật nhạc to quá, đâu nghe cô nói!' } },
    vending: { img: 'vending', how: 'bonus', xs: [0], dw: .44, n: 'Máy bán nước hư, cần *sửa*', ok: ['tank'], say: { tank: 'Kẹt đồng xu thôi. Đó, nước mát đây!', gym: 'Anh lắc nãy giờ mà không rớt lon nào!', non: 'Bà bỏ tiền giấy vô mà nó nhả ra hoài.', curl: 'Cô kêu nó trả tiền mà nó làm thinh!' } },
    // animals
    buffalo: { img: 'buffalo', slot: 1, on: .5, n: '*Trâu* đứng lì, cần *dỗ*', ok: ['non'], say: { non: 'Hò ơi... Về ruộng nghe mấy đứa!', gym: 'Anh kéo mà nó kéo ngược lại anh!', tank: 'Trâu này đời mấy, chạy xăng hay dầu?', curl: 'Cô nói nãy giờ mà nó nhai cỏ tỉnh bơ!' } },
    dog: { img: 'dog', on: .5, n: '*Chó* nằm lì, cần *dỗ*', ok: ['non'], say: { non: 'Ngoan, qua đây bà cho cục xương.', curl: 'Cô la... Ối, nó dậy rượt cô!', gym: 'Anh... anh sợ chó từ nhỏ...', tank: 'Con này không có dây sạc hả?' } },
    ducks: { img: 'duck', slot: 1, how: 'slow', xs: [-.6, -.3, 0, .3, .6], dw: .3, n: 'Đàn *vịt* đi dạo, cần *dỗ*', ok: ['non'], say: { non: 'Vịt vịt vịt... theo bà vô lề nào!', gym: 'Anh bồng con này, con kia chạy mất!', tank: 'Bấm kèn tụi nó tưởng chú chào.', curl: 'Cô nói chuyện với nó, nó cãi lại cô!' } },
    kittens: { img: 'kittens', how: 'bonus', xs: [0], dw: .5, n: '*Mèo* con đi lạc, cần *dỗ*', ok: ['non'], say: { non: 'Meo meo, về nhà với bà nào!', gym: 'Nó cào anh! Nhỏ mà dữ!', tank: 'Mấy con này chạy pin gì vậy con?', curl: 'Cô mới nói một câu, tụi nó trốn hết!' } },
    // heavy things
    rock: { img: 'rock', base: .8, n: 'Tảng đá *nặng*, cần *khiêng*', ok: ['gym'], say: { gym: 'Một, hai, lên! Nhẹ như tạ khởi động!', tank: 'Cục đá này đâu có máy cho chú sửa...', non: 'Bà già rồi, sao khiêng nổi con ơi!', curl: 'Cô nói khô cổ mà nó im re!' } },
    tree: { img: 'tree', base: .42, n: 'Cây đổ *nặng*, cần *khiêng*', ok: ['gym'], say: { gym: 'Vác về làm xà đơn luôn!', tank: 'Chú quên đem cưa rồi con.', non: 'Củi này nấu được cả tháng cơm!', curl: 'Cô kêu nó đứng dậy mà nó không chịu!' } },
    boxes: { img: 'boxes', how: 'bonus', xs: [0], dw: .5, n: 'Thùng hàng *nặng*, cần *khiêng*', ok: ['gym'], say: { gym: 'Ba thùng một tay, tay kia chụp hình!', tank: 'Cái lưng chú đang bảo trì con ơi.', non: 'Bà khiêng được cái nắp thùng nè.', curl: 'Cô đứng chỉ huy thôi nha!' } },
    // what the recruiting robot demands (boss): never drawn for the road. The last one is for the shipper alone
    pipe: { img: 'pipe', boss: 1, xs: [0], dw: .62, n: 'Ống nước bể, cần *sửa*', ok: ['tank'], say: { tank: 'Siết con ốc này lại là êm!', gym: 'Anh bịt bằng tay được... một phút!', non: 'Bà đem thau ra hứng nha!', curl: 'Cô kêu nó nín mà nó phun cô ướt hết!' } },
    papers: { img: 'papers', boss: 1, xs: [0], dw: .56, n: 'Chồng hồ sơ *nặng*, cần *khiêng*', ok: ['gym'], say: { gym: 'Tạ giấy hả? Nhẹ hều!', tank: 'Giấy thì chú biết sửa gì đâu con.', non: 'Đem về cho bà gói xôi nha!', curl: 'Cô đọc tới tờ thứ ba là buồn ngủ!' } },
    client: { img: 'client', boss: 1, xs: [0], dw: .46, n: 'Khách nổi giận, cần *nói* chuyện', ok: ['curl'], say: { curl: 'Bớt nóng em ơi, kể cô nghe coi!', gym: 'Anh gồng lên mà khách càng giận!', tank: 'Người chứ máy đâu mà chú sửa!', non: 'Uống miếng trà đi con... Ối, hất luôn!' } },
    bossPet: { img: 'dog', boss: 1, xs: [0], dw: .62, n: '*Chó* của sếp, cần *dỗ*', ok: ['non'], say: { non: 'Ngoan, sếp con bận, chơi với bà!', gym: 'Anh... anh sợ chó từ nhỏ...', tank: 'Nút tắt tiếng ở đâu vậy con?', curl: 'Cô nói một câu, nó sủa mười câu!' } },
    laptop: { img: 'laptop', boss: 1, xs: [0], dw: .66, n: 'Laptop dính bug, cần *code*', ok: ['me'], say: { me: 'Thiếu dấu chấm phẩy thôi mà!' } },
  },
  // Openings: half = how far off the middle the rider may be, a miss counts as running into it. row = the line of robots on the normal road behind an obstacle.
  SLOT: { half: .13, prize: 3, row: { img: 'bot', dw: .36, half: .17, after: 13, n: 'Lách qua khe!' } },
  // Levels with `map`: a new map each time, with two junctions. Three roads leave each one and meet again.
  // The red road has a job for one person; that same person is the only one who can open the alley at the other junction.
  // chill.len: how long the easy road is; taking it twice has to end in a late delivery
  // alley: splits left and right `splits` times, the first after `first` units, then every `leg` (a way round is `detour` longer). What is on each side is random, see nextTee() in game.js. kinds: obstacles there. see: from how far a roadblock shows.
  // fast: riding speed in the alley. skid: how hard its square corners push to the outer wall. clean, scrape: [speed, seconds] after a corner taken on the inside, or after touching the wall
  // alley: a bend every so many road units, how far it swings to each side (radians), and how hard that pushes the rider to the outside (bend x push)
  ROADS: {
    short: { n: 'Đường đỏ', c: '#e8453a', d: 'ngắn mà đông, có việc chặn đường' },
    chill: { n: 'Đường xanh', c: '#2fa866', len: 168, d: 'vắng mà dài, đi hai lần là trễ' },
    alley: { n: 'Hẻm tím', c: '#9a5be0', every: 13, swing: .7, bend: 1.35, push: .26, splits: 3, first: 25, leg: 25, detour: 11, kinds: ['cat', 'stools', 'uncle', 'ninja'], see: 28, fast: 1.45, skid: 1.1, clean: [1.3, 1.5], scrape: [.45, 1.1], tip: 'Ôm sát phía trong khi cua!', d: 'nhanh nhất mà khó nhất: hẹp, cua gắt, có cổng khóa, vô trong phải chọn ngã rẽ' },
  },
  // Side routes around an obstacle, one at the second stop and one at the last: over it or under it. A real shortcut: the jobs there are skipped.
  // Each entrance is locked, and only one person can open it (see LOCKS): never someone who could do the obstacle itself.
  WAYS: {
    up: { n: 'Cầu vượt', arrow: '▲', sign: '▲ Cầu vượt 💵 −5', coins: -5, speed: 3, go: 'Lên cầu! 💵 −5' },
    down: { n: 'Hầm chui', arrow: '▼', sign: '▼ Hầm chui', go: 'Xuống hầm!' },
  },
  // keyed by the person who opens it. n = what is wrong with the gate, say = what each person says there
  LOCKS: {
    curl: { n: 'bảo vệ, cần *nói* giùm', say: { curl: 'Chú bảo vệ ơi, nghe tui nói nè... Đó, mở rồi!', tank: 'Cổng đâu có hư, tại ổng không chịu mở.', non: 'Bà năn nỉ mà ổng lắc đầu hoài.', gym: 'Ổng đô con hơn anh nữa...' } },
    tank: { n: 'cổng hư *máy*, cần *sửa*', say: { tank: 'Vặn con ốc này lại là mở liền!', curl: 'Cô la mà cái máy nó không nghe!', non: 'Bà không rành đồ điện đâu con.', gym: 'Kéo muốn rớt tay mà nó không nhúc nhích!' } },
    non: { n: '*chó* giữ, cần *dỗ*', img: 'dog', say: { non: 'Cún ngoan, bà cho cục xương nè!', curl: 'Cô la, nó sủa lại to hơn!', tank: 'Nó cắn ống quần chú rồi!', gym: 'Anh... anh sợ chó từ nhỏ...' } },
    gym: { n: 'cổng *nặng*, cần *khiêng*', say: { gym: 'Kéo một tay là xong!', tank: 'Cổng này đâu có máy cho chú sửa.', non: 'Nặng quá, bà kéo không nổi!', curl: 'Cô kêu nó mở mà nó im re!' } },
  },
  // The broken pump on a level with `low` (share of the road the fuel lasts): only Chú Tám can fix it, and the very next job needs him too.
  PUMP: { n: '*Máy* bơm xăng hư, cần *sửa*', say: { tank: 'Máy bơm kẹt rơ-le. Xong, đầy bình luôn!', curl: 'Cô kêu nó ra xăng mà nó im ru!', non: 'Hồi xưa xăng bán bằng chai không hà.', gym: 'Anh bóp hoài mà không ra giọt nào!' } },
  WAY: { at: 14, len: 30, fast: 1.5, bonus: 3 }, // fast = riding speed on it; bonus = minutes gained when it skips a job; the entrance is this far before the obstacle; how long the side route is
  // drag = riding speed while something slow has hold of the rider and the helper is still at work
  JOB: { see: 44, near: 15, pick: 5, both: 7, slow: .75, drag: .3, miss: 6, bonus: 3, heart: 1, fuel: .15, pay: 3 }, // see = how far ahead a job shows up, near = how close it is when the helpers appear on screen, pick = real seconds to choose a helper: time slows down just enough for the impact to come right then, both = the same for a combo job, for the two people together, slow = riding speed until someone is sent, miss = minutes lost by running into it with the wrong person or nobody (each half of a combo job counts), bonus = minutes gained by sending the right person, heart, fuel, pay = hearts, share of a full tank (on level 4 too little to skip the pump) and money for helping at the roadside, instead of the minutes
  // What comes up from behind (levels with `hunts`, as shares of the road). No helper, no bonus: steer out of its way.
  // aim = seconds it follows the rider, lock = seconds its lane is marked before it shoots forward at `dash`. turn = how fast it can follow sideways. w = half-width, roll = turns over
  HUNT: { aim: 1.7, lock: .75, dash: 11, turn: .9, KINDS: {
    goose: { img: 'goose', w: .16, dw: .36, say: 'Quạc! Quạc!' },
    boulder: { img: 'rock', w: .2, dw: .46, roll: 1 },
    candy: { img: 'candy', w: .16, dw: .4, say: 'Mua kẹo đi anh ơi!' },
  } },
  // req = [lowest, highest] strength number it can carry, half-width on the road (road runs -1..1), drawn width, own forward speed
  KINDS: {
    bot: { req: [1, 1], w: 0.14, dw: 0.38, v: -1.2, coin: 1, say: ['Tôi viết code miễn phí!', 'Bạn đã bị tối ưu hóa.', 'Tôi không cần ăn trưa.'], bye: ['Lỗi 404!', 'Mất mạng rồi...', 'Hết token!'] },
    chicken: { req: [1, 3], alive: 1, w: 0.14, dw: 0.38, v: 0, walk: .32, coin: 1, say: ['Cục tác!'], bye: ['Quác!!!'] },
    cat: { req: [2, 7], alive: 1, w: 0.2, dw: 0.48, v: 0, coin: 2, say: ['Nhìn gì? Đường của trẫm!'], bye: ['Méo! Hỗn với trẫm!'] },
    stools: { req: [2, 9], w: 0.26, dw: 0.68, v: 0, coin: 2, say: ['Trà đá không em?'], bye: ['Dọn hàng! Dọn hàng!'] },
    uncle: { req: [3, 9], alive: 1, w: 0.16, dw: 0.44, v: 0, walk: .22, coin: 2, say: ['Dzô! Trăm phần trăm!', 'Anh chưa có xỉn...'], bye: ['Thôi anh về nha!'] },
    aunties: { req: [6, 16], alive: 1, w: 0.34, dw: 0.86, v: 0, coin: 3, say: ['Hai ba, lắc hông!'], bye: ['Mất cả nhịp!'] },
    ninja: { req: [4, 14], alive: 1, w: 0.18, dw: 0.45, v: 4, walk: .28, coin: 3, say: ['Xi nhan trái, rẽ phải!', 'Nắng quá không thấy đường!'], bye: ['Ơ cái thằng này!'] },
    balloon: { req: [4, 14], alive: 1, w: 0.21, dw: 0.5, v: 3.5, coin: 3, say: ['Bóng bay đê!'], bye: ['Bay hết rồi!'] },
    cart: { req: [5, 16], alive: 1, w: 0.28, dw: 0.72, v: 1, coin: 3, say: ['Bánh mì nóng giòn đây!'], bye: ['Từ từ, đổ xe bánh!'] },
    tin: { req: [9, 99], w: 0.37, dw: 0.92, v: 3, coin: 4, say: ['Tôn sắc lắm nha!'], bye: ['Rớt tôn rồi!'] },
    barrier: { req: [7, 99], w: 0.35, dw: 0.88, v: 0, coin: 3, say: ['Đào lên rồi lấp lại.'], bye: ['Hết kinh phí, nghỉ!'] },
    buffalo: { req: [10, 99], alive: 1, w: 0.3, dw: 0.78, v: .5, coin: 5, say: ['Bòooo... à không, trâu.'], bye: ['Về ruộng đây!'] },
  },
  OVERTAKE: {
    punk: { w: .13, dw: .35, say: ['Tránh ra cho người ta bốc đầu!', 'Xe em không có phanh!', 'Ê, đua không?'] },
    ninja: { w: .14, dw: .35, say: ['Đi chậm thế con!', 'Cô vội đón cháu!'] },
    car1: { w: 0.27, dw: 0.68, say: ['Bíp bíp! Vợ tui sắp đẻ!', 'Mượn đường tí nha!'] },
    car2: { w: 0.27, dw: 0.68, say: ['Tui mới lái, né tui ra!', 'Phanh là cái nào ta?'] },
    bus: { w: 0.26, dw: 0.62, say: ['Hà Nội Hà Nội, lên xe em ơi!', 'Còn chỗ, còn chỗ!'] },
    balloon: { w: .16, dw: .4375, say: ['Gạt chân chống kìa em!', 'Bóng này chạy bằng gió!'] },
  },
  // Trade boards: every side gives something (up) and costs something (down), so the right one depends on the moment.
  // buff = [name, seconds], time = street minutes (real seconds), coins = thousands, hp = hearts.
  PHEW: ['Kịp rồi, may ghê!', 'Hú hồn, xém dính đèn đỏ!', 'Đèn xanh thương mình!', 'Nhanh hơn deadline một giây!', 'Tổ nghề shipper độ!', 'Trộm vía, qua lọt!'], // said when the rider just makes the green
  BOARDS: {
    shortcut: { big: 'ĐƯỜNG TẮT', up: 'Chạy nhanh 8 giây', down: 'Mất 2 ❤️', buff: ['speed', 8], hp: -2 },
    mend: { big: 'NƯỚC MÍA', up: 'Thêm 2 ❤️', down: 'Bớt 5 phút', hp: 2, time: -5 },
    helmet: { big: 'MUA MŨ', up: '+1 🛡️', down: '💵 −4', shield: 1, coins: -4 },
    beg: { big: 'XIN THÊM GIỜ', up: 'Thêm 10 phút', down: '💵 −5', time: 10, coins: -5 },
    ride: { big: 'CHỞ KÉ', up: '💵 +10', down: 'Chạy chậm 5 giây', coins: 10, buff: ['jam', 5] },
    fuel: { big: 'ĐỔ XĂNG', up: 'Đầy bình xăng', down: '💵 −3', fuel: 1, coins: -3 }, // only offered when the tank is low
    // weather boards: only one side suits the sky
    coat: { wx: 1, good: 1, big: 'ÁO MƯA' }, shades: { wx: 1, big: 'KÍNH RÂM' }, icecream: { wx: 1, big: 'CÂY KEM' },
    tea: { wx: 1, good: 1, big: 'TRÀ ĐÁ + NÓN' }, puffer: { wx: 1, big: 'ÁO PHAO' }, hotpot: { wx: 1, big: 'LẨU CAY' },
    sweater: { wx: 1, good: 1, big: 'ÁO LEN' }, shorts: { wx: 1, big: 'QUẦN ĐÙI' },
  },
  BUFFS: { boost: ['x2 SPEED', 1], half: ['/2 SPEED', 0], speed: ['Chạy nhanh', 1], jam: ['Chạy chậm', 0], broken: ['Xe hư', 0], sick: ['Cảm lạnh', 0], sun: ['Say nắng', 0], cold: ['Lạnh cóng', 0] },
  POWER: n => ({ add: n, big: `${n > 0 ? '+' : '−'}${Math.abs(n)} ❤️` }),
  WALLS: {
    buffalo: { n: 'Đàn trâu', win: 'Bòoo. Đường này của tụi tui.' },
    tin: { n: 'Đoàn xe tôn', win: 'Húc nữa đi em, tôn dày lắm.' },
    barrier: { n: 'Rào công trình', win: 'Công trình này tới 2045 mới xong.' },
  },
  WEATHER: {
    rain: { n: 'có mưa', right: 'coat', wrong: ['shades', 'icecream', 'shorts'], wear: 'Rain', ill: 'sick', say: 'Trời mưa! Chọn đồ.', ok: 'Khô ráo! 💵 +2', bad: 'Cảm lạnh rồi!', moan: ['Hắt xì!', 'Hắt... hắt... XÌ!', 'Sụt sịt... biết vậy mặc áo mưa.'] },
    heat: { n: 'nắng gắt', right: 'tea', wrong: ['puffer', 'hotpot'], wear: 'Heat', ill: 'sun', say: 'Nắng gắt! Chọn đồ.', ok: 'Mát rượi! 💵 +2', bad: 'Say nắng rồi!', moan: ['Nóng quá... quay quay...', 'Ủa sao có hai con đường?', 'Mình tan chảy rồi...'] },
    cold: { n: 'trở lạnh', right: 'sweater', wrong: ['shorts', 'icecream', 'shades'], wear: 'Cold', ill: 'cold', say: 'Trời lạnh! Chọn đồ.', ok: 'Ấm áp! 💵 +2', bad: 'Lạnh cóng rồi!', moan: ['Cầm... cập... cầm... cập...', 'Răng đánh nhịp luôn rồi!', 'Lạnh hơn tin nhắn của HR...'] },
  },
  // hp = how many throws you must dodge before it gives up. With `asks`: before each of that many demands it throws `papers` sheets, then the last demand is for the shipper alone
  BOSSES: {
    bossHR: { n: 'Robot Tuyển Dụng', hp: 6, dw: .95, asks: 3, papers: 2, shots: ['10 năm KN', 'Fullstack', 'Lương 💵 0', 'Chịu áp lực', 'Làm Chủ nhật'], say: 'Một mình em làm hết được không?', last: 'Còn em thì làm được gì?', bye: 'Em hợp ghê! Chị liên hệ lại sau nha.', nope: 'Bên chị sẽ liên hệ lại sau!' },
    bossRent: { n: 'Bà Sáu Chủ Trọ', hp: 7, dw: .95, shots: ['Tiền điện', 'Tiền nước', 'Tiền rác', 'Tiền wifi', 'Tiền thở'], say: 'Tiền trọ đâu con?!', bye: 'Thôi cô cho khất tới thứ Sáu!' },
    bossRoller: { n: 'Xe Lu Thi Công', hp: 8, dw: 1.0, shots: ['Ổ gà', 'Ổ voi', 'Bụi', 'Đá dăm', 'Đào tiếp'], say: 'Cuối năm rồi, đào đường thôi!', bye: 'Hết ngân sách, rút!' },
  },
  UP: {
    box: { i: '💊', n: 'Vitamin', d: '+1 ❤️', price: [40, 80], max: 2 },
    dmg: { i: '💪', n: 'Tập gym', d: ['Giảm 25% ❤️ mất', 'Giảm 50% ❤️ mất'], price: [50, 90], max: 2 },
    hat: { i: '⛑️', n: 'Mũ xịn', d: '+1 🛡️', price: [60], max: 1 },
  },
  MAIL: [
    ['Công ty Siêu Khởi Nghiệp', 'Cảm ơn em đã ứng tuyển. Bên anh trả lương bằng niềm vui và cổ phần của niềm vui. Em cân nhắc nhé!'],
    ['Tập đoàn Đa Năng', 'CV em rất ấn tượng, nhưng em chưa ghi là có biết thông bồn cầu không. Vị trí Backend cần kỹ năng này.'],
    ['AI Tuyển Dụng v9', 'Hồ sơ của bạn đã bị loại sau 0,003 giây. Chúc bạn một ngày tốt lành. Đừng trả lời thư này, tôi buồn.'],
    ['Studio Game Chị Hàng Xóm', 'Tụi chị mê cái game em gửi kèm CV lắm! Mai qua phỏng vấn nha. À, tiện đường mua giúp chị ly trà sữa.'],
    ['Studio Game Chị Hàng Xóm', 'Em đậu rồi! Lương thật, có số khác 0. Tháng sau vô làm nhé, tháng này em cứ chạy ship cho đủ tiền trọ.'],
  ],
  // [customer line, rider's reply]
  TALK: {
    curl: { ok: [['Nhanh dữ! Lô còn chưa kịp nguội.', 'Dạ, tóc cô xoăn còn em thì xoắn.'], ['Trời, chưa kịp tháo lô luôn á!', 'Dạ cô để vậy cho kịp trend.']], late: [['Cô cuốn lô ba lần rồi đó, con chạy xe hay dắt xe?', 'Dạ dắt cho an toàn cô ơi.'], ['Con đi đường nào? Đường ra Bắc hả?', 'Dạ app chỉ, con chỉ là nạn nhân.'], ['Tóc cô xoăn xong duỗi lại luôn rồi nè!', 'Dạ em có mã giảm giá uốn tóc.']], wrong: [['Của cô hả? Thôi trời cho thì cô nhận.', 'Ơ cô ơi, trời đâu có cho...']] },
    mask: { ok: [['Suỵt, đừng làm chị cười, nứt mặt nạ!', 'Dạ em khóc giùm chị nha.'], ['Có dưa leo không em?', 'Dạ chị đang đeo hai lát rồi.']], late: [['Dưa trên mặt chị thành dưa muối rồi đó em!', 'Dạ, vậy chị có thêm món ăn kèm.'], ['Em giao hàng hay giao lưu dọc đường?', 'Dạ giao lưu với ổ gà chị ơi.'], ['Chờ em mà chị già thêm hai tuổi!', 'Dạ nhìn chị vẫn như chưa đắp mặt nạ.']], wrong: [['Chị không thấy gì, nhưng chị nhận.', 'Chị ơi, chị gỡ dưa ra đã!']] },
    tank: { ok: [['Giỏi! Vô làm ly với chú!', 'Dạ con còn chạy, chú cho nợ.'], ['Chú có thằng cháu cũng IT nè.', 'Dạ ảnh đang chạy ship quận nào chú?']], late: [['Hồi chú đặt, áo này còn tay đó con!', 'Dạ con xin lỗi hai cái tay áo.'], ['Con ship bằng niềm tin hả?', 'Dạ, niềm tin cũng vừa hết xăng.'], ['Chú đói tới mức khen vợ nấu ngon rồi!', 'Dạ vậy con cứu cả gia đình chú.']], wrong: [['Không phải của chú, nhưng thơm quá.', 'Chú trả con đi chú ơi!']] },
    gamer: { ok: [['Ping thấp ghê, 10 điểm!', 'Dạ, anh chạy bằng cáp quang.'], ['Anh để đó, em đang leo rank.', 'Ừ, anh thì đang leo dốc.']], late: [['Anh lag hả? Ping 999 luôn!', 'Ừ, rớt mạng ở ổ gà.'], ['Em thua ba trận, tại anh hết!', 'Ừ, tại anh đi rừng dở.'], ['Rùa ship nhanh hơn anh á!', 'Rùa nó không bị kẹt xe em ơi.']], wrong: [['Em nhặt được loot hiếm nè!', 'Trả lại đi em, đồ của người ta!']] },
    gym: { ok: [['Nhanh vậy? Bữa nay tập chân hả em?', 'Dạ, em tập ga với phanh.'], ['Món này bao nhiêu protein em?', 'Dạ, chủ yếu là tình cảm anh ơi.']], late: [['Trễ quá, anh teo mất hai ký cơ rồi!', 'Dạ, anh vẫn che hết cửa mà.'], ['Em vừa chạy vừa hít đất hả?', 'Dạ, tại xe em hết hơi trước.'], ['Anh nhịn ăn thành siết cơ luôn rồi!', 'Dạ khỏi cảm ơn em anh ơi.']], wrong: [['Đưa đây, anh đang xả cơ.', 'Dạ anh xả nhầm đơn rồi!']] },
    non: { ok: [['Giỏi quá, bà gả cháu gái cho nè!', 'Dạ bà cho con xin năm sao trước.'], ['Con ăn cơm chưa con?', 'Dạ rồi bà... hồi hôm qua.']], late: [['Bà tưởng con đi bộ từ quê lên.', 'Dạ, gần đúng rồi bà.'], ['Hồi bà đặt, cháu bà còn học mẫu giáo!', 'Dạ con chúc mừng em tốt nghiệp.'], ['Trễ vầy sao có vợ có chồng được con?', 'Bà ơi, trách một chuyện thôi bà!']], wrong: [['Của bà hả? Để bà cất cho cháu bà.', 'Bà ơi, cho con xin lại với!']] },
  },
};
