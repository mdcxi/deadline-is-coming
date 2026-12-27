// Content and tuning. Money is in thousands of đồng.
window.DATA = {
  RENTS: [300, 450, 700, 1000], // one rent after every five levels
  DROP: { hp: 2, stay: 2.2, keep: .8 }, // several orders on one ride: hearts from every customer before the last, seconds spent handing over, and the share of the hearts gathered so far that the next stretch of road is planned for
  HURRY: 12, // minutes left when the edge of the screen starts to beat red
  PACE: 1.15, // how fast the whole game runs: riding, clock and rests together, so changing it leaves the balance alone
  // One level = one order = one day. Each level adds one new thing.
  // need: hearts the final roadblock asks for, as a share of a perfect run. red: share of obstacles too strong for the best run so far.
  // start: hour of the day the order comes in.
  // lights: where the x2 and /2 speed boards stand, each with a traffic light 34 units later.
  // gap: road units between obstacles (6.3 a second). ease: deadline compared with riding flat out, or time: the deadline itself in minutes.
  // crew: levels with helpers. combo: the last two jobs are one roadblock that needs two people, ways: side routes, stops: where things stand, as a share of the road. bait: how often the bonus at the roadside is a trap (the roadblock right after it needs the same person), 0 or left out = always safe to take. jobN: how many jobs on a level laid out from `beats`. hunts: where something comes from behind, as shares of the road.
  // One new thing on each of the first ten levels, see CLAUDE.md. gifts: a safe bonus at the roadside in every ride, `gossip` levels have them half the time.
  // Levels 1-5: heart boards. 6-10: helpers. 11-20: both together. Mini bosses at 5 and 15, bosses at 10 and 20.
  // beats: laid out as in LastZ, a reward or a task, a wave of obstacles, the next one, a bigger wave. The road gets as long as the beats need (lay() in game.js).
  // gossip: the order says nothing about the customer; every task done by the right helper earns one clue. seed: the road of another level number.
  // rush: more vehicles from behind. holes: share of potholes. mini, hp: how tough the boss is.
  // Who rides: always the first one (the choice was removed at the user's request). speed: riding speed, hp: extra hearts at the start. pic: its drawings in art.js.
  RIDERS: [
    { id: 'green', n: 'Xanh', pic: 'hero', speed: 1, hp: 2 },
  ],
  // boards, foes, spots: a street laid by hand (levels 1 to 4): hearts left and right on each board; 'x2' and '/2' multiply and divide them; obstacles as [where, kind, ❤️, side], 99 = always a little stronger than a perfect rider, 'horde' = little robots with their number in place of ❤️, 'over' = a vehicle from behind; minus: every hit takes the number off, however strong the rider; where the boards stand.
  // crew: the four helpers of the level. meet: the ones who introduce themselves before the first ride of the level (and, if there is room, get a job in it).
  LEVELS: [
    { name: 'Đơn đầu đời', cust: 'curl', note: 'Đường vô nhà cô thẳng băng, vắng xe. Cứ từ từ mà chạy nghe con!', start: 9, time: 180, len: 118, lights: [], turns: 0, pay: 60, life: 10, safe: 1, minus: 1, spots: [[56, 'pow']], boards: [[5, -2]], foes: [[32, 'barrier', 8, 0], [84, 'barrier', 8, -.35]], weather: 'day' },
    { name: 'Công trình khắp lối', crew: ['curl', 'tank'], meet: ['curl', 'tank'], pick: 11, hurt: 2, cust: 'blond', note: 'Đường thẳng băng mà lắm chuyện. Gặp gì khó thì kêu Bà Tám với Thợ máy phụ nha!', start: 9, time: 80, len: 374, lights: [], turns: 0, pay: 70, life: 27, safe: 1, minus: 1, beats: ['pow', 'job', 'pow', 'job', 'pow'], spots: [[68, 'pow'], [138, 'job'], [208, 'pow'], [278, 'job'], [322, 'pow']], boards: [[-1, 5], [6, -2], [-2, 8]], foes: [[30, 'barrier', 3, -.5], [48, 'barrier', 3, .5], [166, 'barrier', 4, .5], [186, 'barrier', 3, -.5], [234, 'barrier', 4, -.5]], weather: 'day' },
    { name: 'Đèn xanh đèn đỏ', crew: ['curl', 'tank'], pick: 10, hurt: 3, cust: 'gym', note: 'Trên đường có cây đèn đỏ đó em. Lấy x2 SPEED là qua kịp đèn xanh!', start: 15, time: 78, len: 440, lights: [126], turns: 0, pay: 80, life: 15, minus: 1, beats: ['pow', 'pow', 'job', 'pow'], spots: [[74, 'pow'], [206, 'pow'], [298, 'job'], [346, 'pow']], boards: [[6, -2], [-3, 8], [10, 4]], foes: [[30, 'cart', 5, -.5], [50, 'barrier', 6, .5], [102, 'mcat', 8, -.5], [180, 'barrier', 10, .5], [234, 'cart', 12, .5], [250, 'barrier', 14, -.5], [320, 'horde', 1, .4], [374, 'stools', 10, -.5], [390, 'barrier', 12, .5]], weather: 'dusk' },
    { name: 'Kẻ chen người vượt', crew: ['curl', 'tank', 'non'], meet: ['non'], pick: 9.5, hurt: 4, beats: ['pow', 'pow', 'pow', 'job'], cust: 'dua', note: 'Robot đi đầy đường, xe sau thì vọt lên ầm ầm. Ngó trước ngó sau nha!', start: 14, time: 96, len: 622, tank: 860, lights: [256], turns: 3, pay: 90, life: 32, minus: 1, spots: [[72, 'pow'], [200, 'pow'], [380, 'pow'], [544, 'job']], boards: [[8, -3], [-4, 10], [12, 5]], foes: [[30, 'walker', 6, .5], [48, 'horde', 2, -.3], [84, 'over', 0, 0], [130, 'barrier', 12, -.5], [150, 'horde', 2, .4], [160, 'over', 0, 0], [214, 'over', 0, 0], [240, 'cart', 12, .5], [298, 'over', 0, 0], [334, 'barrier', 15, -.5], [350, 'horde', 1, .2], [394, 'over', 0, 0], [420, 'stools', 16, -.5], [446, 'over', 0, 0], [480, 'barrier', 16, .5], [570, 'barrier', 14, -.5]], weather: 'day' },
    { name: 'Hát Rờ tuyển dụng', crew: ['tank', 'non', 'gym'], meet: ['gym'], hurt: 5, calm: 1, pick: 9, cust: 'emo', note: 'Hẻm bữa nay lắm chuyện, kêu hàng xóm phụ nha. Cuối hẻm còn Hát Rờ tuyển dụng đứng chờ nữa đó!', start: 19, len: 514, tank: 760, lights: [], turns: 3, pay: 110, time: 108, life: 21, minus: 1, beats: ['pow', 'job', 'pow', 'job', 'pow', 'boss'], spots: [[62, 'pow'], [150, 'job'], [212, 'pow'], [330, 'job'], [392, 'pow'], [450, 'boss']], boards: [[7, -3], [-4, 'x2'], [10, 5]], foes: [[30, 'walker', 6, .5], [84, 'mcat', 5, -.5], [180, 'horde', 2, .3], [236, 'barrier', 10, .5], [256, 'over', 0, 0], [360, 'stools', 12, -.5], [414, 'barrier', 14, .5]], boss: 'bossHR', skill: 'wad', hp: 16, hit: 5, mini: 1, mad: .4, weather: 'night' },
    { name: 'Hàng xóm ra tay', crew: ['curl', 'non', 'gym'], pick: 9, gifts: 1, beats: ['job', 'wave', 'job', 'crate', 'job', 'wave', 'job'], cust: 'tay', note: 'Hẻm chị bữa nay lắm chuyện. Gặp gì khó thì kêu hàng xóm phụ nha em!', start: 10, time: 70, turns: 1, pay: 110, life: 13, minus: 1, gap: 17, bots: .2, ease: 1.12, kinds: ['chicken', 'cat', 'mcat', 'stools', 'walker', 'dancer', 'barrier'], weather: 'day' },
    { name: 'Khách giấu tên', crew: ['curl', 'tank', 'gym'], pick: 8.5, beats: ['job', 'crate', 'job', 'wave', 'job', 'wave', 'job'], hidden: 1, cust: 'gamer', note: 'Tui ngại lên hình lắm. Tới nơi tự đoán nha, đoán trúng tui vẫy tay!', start: 11, time: 70, turns: 2, pay: 115, life: 14, minus: 1, gap: 17, bots: .2, ease: 1.14, over: 1, holes: .16, kinds: ['chicken', 'cat', 'mcat', 'dog', 'stools', 'walker', 'dancer', 'cart', 'barrier'], weather: 'day' },
    { name: 'Mưa chồng việc', crew: ['curl', 'tank', 'non', 'gym'], pick: 8.5, beats: ['job', 'gate', 'job', 'light', 'job', 'wave', 'job', 'crate', 'job', 'job'], cust: 'chill', note: 'Đường ngập với kẹt, mà anh thì đói. Nhờ hàng xóm phụ một tay nha!', start: 17, time: 95, turns: 2, pay: 120, life: 15, minus: 1, gap: 16, bots: .2, ease: 1.2, over: 1, gate: 1, wx: 'rain', kinds: ['chicken', 'cat', 'mcat', 'dog', 'pigs', 'cow', 'stools', 'walker', 'dancer', 'cart', 'ninja', 'balloon', 'barrier', 'tin'], weather: 'dusk' },
    { name: 'Đường xa cạn xăng', crew: ['curl', 'tank', 'non', 'gym'], bulk: .26, pick: 8, beats: ['job', 'wave', 'job', 'pump', 'job', 'crate', 'hunt', 'job', 'wave', 'job', 'crate', 'job'], hidden: 1, cust: 'hoa', note: 'Cây xăng gần nhà hư máy bơm hoài. Rủ ai biết sửa đi cùng nghe!', start: 14, time: 101, turns: 3, pay: 130, life: 46, minus: 1, gap: 19, bots: .2, ease: 1.2, over: 1, low: .62, kinds: ['chicken', 'cat', 'mcat', 'dog', 'pigs', 'cow', 'monkey', 'stools', 'walker', 'dancer', 'cart', 'ninja', 'balloon', 'aunties', 'barrier', 'tin', 'buffalo'], weather: 'day' },
    { name: 'Đại gia đào đường', crew: ['curl', 'tank', 'non', 'gym'], map: 1, pick: 7.5, common: [80, 104, 100], life: 33, minus: 1, tank: 900, time: 101, cust: 'bep', note: 'Đầu hẻm đang đào đường, có ông thầu Phát đứng canh dữ lắm. Né cho khéo nghen con!', start: 19, len: 400, lights: [], turns: 0, pay: 170, seed: 5, need: 0.75, red: .45, gap: 20, bots: .22, ease: 1, boss: 'bossThau', skill: 'quake', hp: 16, hit: 6, kinds: ['chicken', 'cat', 'mcat', 'dog', 'pigs', 'cow', 'monkey', 'stools', 'walker', 'dancer', 'cart', 'ninja', 'balloon', 'aunties', 'barrier', 'tin', 'buffalo'], weather: 'night' },
    { name: 'Xóm nhiều chuyện', crew: ['curl', 'gym', 'police', 'chief'], meet: ['police', 'chief'], beats: ['job', 'crate', 'job', 'light', 'job', 'wave', 'crate', 'hunt', 'job', 'row', 'job', 'crate', 'hunt', 'job', 'wave', 'job', 'crate', 'job', 'wave', 'job'], gossip: 1, hidden: 1, cust: 'lady', note: 'Hỏi hàng xóm là biết tui liền. Mà đừng tin hết, họ nói quá đó!', start: 9, turns: 4, life: 44, pay: 140, need: .7, red: 0.08, bulk: .35, gap: 17, time: 135, over: 1, crate: 1, kinds: ['chicken', 'cat', 'mcat', 'dog', 'pigs', 'cow', 'monkey', 'stools', 'walker', 'dancer', 'cart', 'ninja', 'balloon', 'aunties', 'barrier', 'tin', 'buffalo'], weather: 'day', bots: .5 },
    { name: 'Tim và tình làng', crew: ['police', 'non', 'nurse', 'tank'], meet: ['nurse'], beats: ['pow', 'job', 'pow', 'crate', 'job', 'hunt', 'pow', 'light', 'way', 'pow', 'wave', 'job', 'row', 'pow', 'job', 'hunt', 'pow', 'wave', 'job', 'pow', 'crate', 'job', 'wall'], gossip: 1, hidden: 1, cust: 'meo', note: 'Cuối đường có chốt chặn. Gom sức cho nhiều rồi hẵng tới!', start: 15, turns: 5, life: 44, pay: 150, need: .5, red: 0.18, bulk: .42, gap: 18, time: 146, over: 1, crate: 1, kinds: ['chicken', 'cat', 'mcat', 'dog', 'pigs', 'cow', 'monkey', 'stools', 'walker', 'dancer', 'cart', 'ninja', 'balloon', 'aunties', 'barrier', 'tin', 'buffalo'], weather: 'day', bots: .2 },
    { name: 'Giờ cao điểm', crew: ['chief', 'curl', 'nurse', 'fire'], meet: ['fire'], bait: .5, beats: ['light', 'job', 'light', 'job', 'crate', 'job', 'light', 'wave', 'job', 'row', 'job', 'light', 'crate', 'job', 'wave', 'light', 'job', 'row', 'job', 'crate', 'job', 'wave', 'job'], gossip: 1, hidden: 1, cust: 'crut', note: 'Tan tầm rồi, xe đông như lag server. Bám đèn xanh mà chạy!', start: 17, turns: 4, life: 38, bulk: .35, pay: 150, need: .7, red: 0.26, gap: 16, time: 167, over: 1, crate: 1, kinds: ['chicken', 'cat', 'mcat', 'dog', 'pigs', 'cow', 'monkey', 'stools', 'walker', 'dancer', 'cart', 'ninja', 'balloon', 'aunties', 'barrier', 'tin', 'buffalo'], weather: 'dusk', bots: .2, rush: 1 },
    { name: 'Lạnh run cầm cập', crew: ['curl', 'tank', 'non', 'gym'], bait: .5, beats: ['job', 'crate', 'hunt', 'job', 'gate', 'way', 'job', 'job', 'wave', 'crate', 'job', 'hunt', 'job', 'row', 'job', 'crate', 'way', 'job', 'job', 'wave', 'job', 'crate', 'job'], cust: 'buu', note: 'Lạnh quá, tui không ra khỏi mền đâu. Giao tận nơi nha!', start: 17, turns: 5, bulk: .35, life: 52, pay: 165, seed: 14, gossip: 1, hidden: 1, need: 0.68, red: .3, gap: 16, bots: .2, time: 185, over: 1, crate: 1, gate: 1, wx: 'cold', kinds: ['chicken', 'cat', 'mcat', 'dog', 'pigs', 'cow', 'stools', 'walker', 'dancer', 'cart', 'ninja', 'balloon', 'barrier', 'tin'], weather: 'dusk' },
    { name: 'Hát Rờ trở lại', crew: ['police', 'tank', 'gym', 'non'], beats: ['pow', 'job', 'pow', 'gate', 'job', 'wave', 'pow', 'row', 'job', 'job', 'crate', 'pow', 'job', 'light', 'pow', 'job', 'wave', 'way', 'pow', 'job', 'job', 'crate', 'pow', 'job', 'boss'], gossip: 1, hidden: 1, cust: 'xanh', note: 'Hát Rờ hồi trước mất việc rồi, giờ đứng đầu hẻm chặn đường. Tội mà cũng dữ!', start: 20, turns: 5, life: 34, pay: 200, need: .7, red: 0.24, gap: 17, time: 203, over: 1, crate: 1, kinds: ['chicken', 'cat', 'mcat', 'dog', 'pigs', 'cow', 'monkey', 'stools', 'walker', 'dancer', 'cart', 'ninja', 'balloon', 'aunties', 'barrier', 'tin', 'buffalo'], weather: 'night', bots: .3, boss: 'bossHR', skill: 'freeze', mini: 1, hp: 18 },
    { name: 'Mùa ổ gà', crew: ['nurse', 'fire', 'chief', 'tank'], beats: [['pow', 'job', 'crate', 'pow', 'light', 'job', 'hunt', 'pow', 'row', 'job', 'wave', 'pow', 'job', 'wall'], ['pow', 'job', 'light', 'job', 'crate', 'pow', 'job', 'wave', 'row', 'job', 'pow', 'hunt', 'job', 'wall']], gossip: 1, hidden: 1, cust: 'hoi', note: 'Đường nhà tui đi tám bước là chín cái ổ gà. Chạy coi chừng đó!', start: 14, turns: 3, life: 26, pay: 170, need: .6, red: 0.45, gap: 15, time: [104, 78], over: 1, crate: 1, kinds: ['chicken', 'cat', 'mcat', 'dog', 'pigs', 'cow', 'monkey', 'stools', 'walker', 'dancer', 'cart', 'ninja', 'balloon', 'aunties', 'barrier', 'tin', 'buffalo'], weather: 'day', bots: .15, holes: .42 },
    { name: 'Bình xăng thủng', crew: ['tank', 'police', 'nurse', 'curl'], bait: .5, beats: [['pow', 'job', 'pow', 'pump', 'job', 'crate', 'wave', 'pow', 'job', 'hunt', 'job', 'wall'], ['pow', 'light', 'job', 'way', 'pow', 'wave', 'job', 'row', 'pow', 'job', 'job', 'crate', 'pow', 'job', 'hunt', 'job', 'pow', 'wall']], gossip: 1, hidden: 1, cust: 'loc', note: 'Đường xa, xăng ít, mà bụng tui đói nhiều. Ráng nha!', start: 13, turns: 3, life: 36, pay: 180, need: .6, red: 0.28, gap: 15, time: [97, 137], over: 1, crate: 1, kinds: ['chicken', 'cat', 'mcat', 'dog', 'pigs', 'cow', 'monkey', 'stools', 'walker', 'dancer', 'cart', 'ninja', 'balloon', 'aunties', 'barrier', 'tin', 'buffalo'], weather: 'day', bots: .2, low: .74, debt: 1 },
    { name: 'Mê cung hẻm tím', crew: ['police', 'fire', 'curl', 'non'], map: 1, drops: 3, common: [98, 142, 128], tank: 2500, time: [78, 65, 64], cust: 'gia', note: 'Nhà tui trong hẻm của hẻm của hẻm. Lạc thì hỏi hàng xóm nha!', start: 19, len: 400, lights: [], turns: 0, life: 46, pay: 185, seed: 18, gossip: 1, hidden: 1, need: 0.75, red: .45, gap: 20, bots: .22, ease: 1, kinds: ['chicken', 'cat', 'mcat', 'dog', 'pigs', 'cow', 'monkey', 'stools', 'walker', 'dancer', 'cart', 'ninja', 'balloon', 'aunties', 'barrier', 'tin', 'buffalo'], weather: 'dusk' },
    { name: 'Đêm trước hạn chót', crew: ['police', 'chief', 'fire', 'nurse'], bait: .5, beats: [['pow', 'job', 'light', 'gate', 'job', 'crate', 'hunt', 'pow', 'job', 'wall'], ['pow', 'job', 'row', 'job', 'light', 'crate', 'pow', 'way', 'wave', 'job'], ['pow', 'job', 'hunt', 'crate', 'job', 'light', 'pow', 'job', 'row', 'wave', 'way', 'pow', 'job', 'wall']], gossip: 1, hidden: 1, cust: 'hu', note: 'Mưa gió bão bùng gì cũng phải tới nha, mai là hết hạn rồi!', start: 18, turns: 3, life: 50, bulk: .35, pay: 200, need: .55, red: 0.14, gap: 14.5, time: [85, 58, 92], over: 1, crate: 1, kinds: ['chicken', 'cat', 'mcat', 'dog', 'pigs', 'cow', 'monkey', 'stools', 'walker', 'dancer', 'cart', 'ninja', 'balloon', 'aunties', 'barrier', 'tin', 'buffalo'], weather: 'dusk', bots: .25, wx: 'rain', rush: 1 },
    { name: 'Bà Nga đòi nợ', crew: ['police', 'chief', 'nurse', 'gym'], beats: [['pow', 'job', 'light', 'job', 'crate', 'pow', 'job', 'hunt', 'job'], ['pow', 'job', 'row', 'job', 'crate', 'pow', 'wave', 'way', 'pow', 'job', 'wall'], ['pow', 'job', 'light', 'hunt', 'job', 'crate', 'pow', 'row', 'job', 'wave', 'pow', 'wall', 'boss']], gossip: 1, hidden: 1, cust: 'queen', note: 'Có bà nào cầm xấp hóa đơn đứng đầu hẻm, hỏi tên bạn hoài à!', start: 19, turns: 3, life: 56, bulk: .32, pay: 300, need: .5, red: 0.22, gap: 14, time: [67, 65, 117], over: 1, crate: 1, kinds: ['chicken', 'cat', 'mcat', 'dog', 'pigs', 'cow', 'monkey', 'stools', 'walker', 'dancer', 'cart', 'ninja', 'balloon', 'aunties', 'barrier', 'tin', 'buffalo'], weather: 'night', bots: .15, boss: 'bossRent', skill: 'dark', rage: 'slipper', hp: 28 },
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
    'Tới hạn rồi mà tiền chưa đủ. Rầm! Rầm! Rầm! Bà Nga tới gõ cửa.',
    'Mình tắt đèn, trùm mền, giả bộ không có nhà. Xui cái, điện thoại lại reo...',
    'Sáng ra, cửa có ổ khóa mới. Đồ đạc nằm gọn ngoài hẻm, xếp còn ngăn nắp hơn lúc ở.',
    'Bà Nga ôm luôn cái laptop: “Cô giữ làm tin. Gom đủ 💵 300 thì cô trả lại, cho vô ở tiếp!”',
  ],
  SHOPS: ['Trà sữa Trân Châu Lậu', 'Bún bò Dì Ghẻ', 'Cơm tấm Sà Bì', 'Hoa tươi Héo Tình', 'Tạp hóa Cô Hai', 'Gà rán Chạy Bộ', 'Nhà sách Mọt', 'Phở Không Bò', 'Chè Bốn Mùa Mưa'],
  ITEMS: ['Trà sữa (6 cốc)', 'Bún bò không bún', 'Cơm tấm thêm bì', 'Lẵng hoa xin lỗi vợ', 'Thùng mì tôm', 'Gà rán size mẹ', 'Sách “Học code 24 giờ”', 'Phở nhiều hành', 'Chè thập cẩm'],
  STREETS: ['Hẻm 404', 'Đường Lắng', 'Ngõ Cụt', 'Phố Hàng Hẹn', 'Đường Ổ Gà', 'Phố Kẹt Xe', 'Đường Deadline', 'Ngõ Gió Lùa'],
  // Levels with `hidden` never show who ordered: a random customer each time. The player reads this profile before the ride,
  // then looks at the three people at the end and works out who lives like that. Every line is a habit that leads to one thing seen in the
  // customer's picture (CUST in art.js, noted behind each), in one easy step, and fits just one of the three waiting (`unlike` in CUST keeps lookalikes apart). *word* = the clue, drawn in another colour.
  PROFILE: {
    curl: [['Thói quen', 'Sáng nào cũng *uốn tóc*'], ['Shipper trước kể', '“Chưa thấy người đã thấy *khói thuốc*.”'], ['Tự giới thiệu', 'Có tiền là đi mua *vàng*']], // rollers, cigar, gold chain
    gym: [['Thói quen', 'Ngày nào cũng *tập tạ*'], ['Shipper trước kể', '“Trời tối thui mà vẫn đeo *kính đen*.”'], ['Tự giới thiệu', 'Mê mèo tới nỗi đội nón *tai mèo*']], // huge arms, sunglasses, pink hood with cat ears
    blond: [['Thói quen', 'Tháng nào cũng đi *nhuộm tóc*'], ['Shipper trước kể', '“Đang giao hàng cũng *chu môi* chụp hình.”'], ['Tự giới thiệu', 'Lớn rồi mà vẫn mê *kẹo bông*']], // blond hair, pouting lips, pink cotton candy
    dua: [['Thói quen', 'Cắt tóc ở nhà, úp *gáo dừa* lên mà cắt'], ['Shipper trước kể', '“Ra nhận hàng mà cứ *chống nạnh*.”'], ['Tự giới thiệu', 'Đi đâu cũng *chân đất* cho mát']],
    emo: [['Thói quen', 'Nhuộm tóc *đỏ rượu* cho đúng tâm trạng'], ['Shipper trước kể', '“Vừa ký nhận vừa *bấm điện thoại*.”'], ['Tự giới thiệu', 'Tủ đồ chỉ có đúng một màu: *đen*']],
    hoi: [['Thói quen', 'Sáng nào cũng đếm lại *ba cọng tóc*'], ['Shipper trước kể', '“Tay có *hình xăm* mà hiền khô.”'], ['Tự giới thiệu', 'Mua áo là phải *màu cam* mới chịu']],
    crut: [['Thói quen', 'Gội đầu một lần hết *nửa chai dầu gội*'], ['Shipper trước kể', '“Chưa nói gì mà mặt đã *đỏ bừng*.”'], ['Tự giới thiệu', 'Mua *váy* là phải màu *hồng*']],
    chill: [['Thói quen', 'Đeo *tai nghe hồng* chơi game nhẹ nhàng'], ['Shipper trước kể', '“Giao trễ mà vẫn *giơ ngón cái*.”'], ['Tự giới thiệu', 'Cả đầu có đúng *một cọng xoăn*']],
    gamer: [['Thói quen', 'Đeo *tai nghe* leo rank thâu đêm'], ['Shipper trước kể', '“Hỏi gì cũng *cau mày*, kêu đang combat.”'], ['Tự giới thiệu', 'Quanh năm đúng một cái *áo khoác đen*']],
    meo: [['Thói quen', 'Ngủ mười sáu tiếng mà *mắt vẫn thâm*'], ['Shipper trước kể', '“Mặc *vest* ra nhận hàng, tưởng gặp sếp.”'], ['Tự giới thiệu', 'Đi đâu cũng *xách cặp*, trong cặp toàn cá khô']],
    xanh: [['Thói quen', '*Kính đen* to hơn cả khuôn mặt'], ['Shipper trước kể', '“Vừa mở cửa vừa *chốt đơn* trên điện thoại.”'], ['Tự giới thiệu', 'Sáng nào cũng xịt keo cho *mấy cọng tóc*']],
    tay: [['Thói quen', 'Tóc *cam xù* từ hồi còn ở trời Tây'], ['Shipper trước kể', '“Nhận hàng mà phải *tạo dáng* xong mới ký.”'], ['Tự giới thiệu', 'Mở mắt ra là chuốt *mi cong*']],
    buu: [['Thói quen', 'Trời nóng cỡ nào cũng *trùm nón áo*'], ['Shipper trước kể', '“Nhìn *cặp kính* mà tôi chóng mặt.”'], ['Tự giới thiệu', 'Cười một cái là thấy *hai cái răng thỏ*']],
    hoa: [['Thói quen', 'Chưa có *cà phê* là chưa mở mắt nổi'], ['Shipper trước kể', '“Thức vẽ tới sáng, *mắt thâm* mà vẫn cười.”'], ['Tự giới thiệu', 'Mặc *quần yếm* cho màu dính thoải mái']],
    bep: [['Thói quen', 'Nấu ăn cả ngày, không rời cái *vá*'], ['Shipper trước kể', '“Ra mở cửa còn đeo nguyên *tạp dề*.”'], ['Tự giới thiệu', 'Tóc *bạc* gần hết, còn đúng hai chỏm']],
    lady: [['Thói quen', 'Không có *băng đô* là không ra khỏi nhà'], ['Shipper trước kể', '“Chưa bấm chuông đã nghe *la làng*.”'], ['Tự giới thiệu', 'Mặc gì cũng phải chọn *màu vàng*']],
    loc: [['Thói quen', 'Đi đâu cũng ôm theo *cục bông trắng*'], ['Shipper trước kể', '“Nhận hàng mà cứ *cười nhếch mép*.”'], ['Tự giới thiệu', 'Trời nắng chang chang vẫn mang *giày ống*']],
    gia: [['Thói quen', 'Sáng nào cũng *đọc báo* từ đầu tới cuối'], ['Shipper trước kể', '“Trời râm mà ông vẫn *nheo mắt nhăn mặt*.”'], ['Tự giới thiệu', 'Tóc trên đầu rụng hết, còn *bạc hai bên tai*']],
    hu: [['Thói quen', 'Đọc sách nhiều quá nên phải đeo *kính tròn*'], ['Shipper trước kể', '“Chưa kịp chào đã *giơ hai ngón tay*.”'], ['Tự giới thiệu', 'Mùa nào cũng mặc *áo len*']],
    queen: [['Thói quen', 'Nói chuyện với ai cũng *khoanh tay*'], ['Shipper trước kể', '“Bị *trừng mắt* một cái, tôi đếm lại tiền liền.”'], ['Tự giới thiệu', 'Ra đường là phải mặc *váy đỏ mận*']],
  },
  PLAIN: { job: 11, who: 6 }, // from these levels on no *word* is highlighted: in a puzzle, and in what is known about the customer
  // What the helpers whisper on `gossip` levels: the same three facts as in PROFILE, in a neighbour's words.
  GOSSIP: {
    curl: ['Ra chợ thôi cũng phải *uốn tóc* trước!', 'Đứng gần là nghe *mùi khói thuốc* liền!', 'Có bao nhiêu tiền là mua *vàng* đeo hết!'],
    gym: ['*Bắp tay to* quá, áo nào cũng phải cắt tay!', 'Nửa đêm ra đường còn đeo *kính đen*!', 'Mê mèo tới nỗi đội *nón có tai mèo*!'],
    blond: ['Mới đi *nhuộm tóc* nữa kìa, tháng nào cũng nhuộm!', 'Chụp hình trăm tấm, tấm nào cũng *chu môi*!', 'Đi ngang xe *kẹo bông* là phải mua một cây!'],
    dua: ['Tóc nhà đó khỏi ra tiệm, *úp cái gáo* là xong!', 'Đứng đâu cũng *chống nạnh* như chủ xóm!', 'Mua dép về để ngắm, toàn đi *chân đất*!'],
    emo: ['*Tóc đỏ* như ly rượu vang, đi xa còn thấy!', 'Mắt dán vô *điện thoại*, đi đụng cột điện hoài!', 'Trời nóng chảy mỡ mà vẫn mặc *nguyên cây đen*!'],
    hoi: ['*Dầu gội xài mười năm* chưa hết một chai!', '*Hình xăm* vậy chớ thấy gián là chạy trước!', 'Mặc cái *áo cam* đứng đó, ai cũng tưởng cọc tiêu!'],
    crut: ['*Tóc dài* tới nỗi quét nhà khỏi cần chổi!', 'Ai nhìn một cái là *đỏ mặt* cúi xuống liền!', 'Cả dây phơi đồ toàn *váy hồng*!'],
    chill: ['Thua game mười trận vẫn *cười hề hề*!', 'Hỏi gì cũng *giơ ngón cái*, khỏi nói tiếng nào!', 'Có *một cọng tóc* mà ngày nào cũng uốn!'],
    gamer: ['*Đeo tai nghe* suốt, kêu khản cổ cũng vậy!', 'Thua một trận là *cau có* tới tuần sau!', 'Cái *áo khoác đen* đó chắc dính vô người luôn rồi!'],
    meo: ['Sáng nào cũng *mặc vest* đi làm, mà làm gì thì không ai biết!', '*Cái cặp* đó mở ra là thơm mùi cá khô!', 'Họp online mà *ngủ gục* trên bàn phím!'],
    xanh: ['Đeo *kính đen* vô nhà, đụng cái tủ hoài!', '*Nói điện thoại* toàn chuyện tiền tỷ, mà thiếu tiền nước mía!', 'Có *mấy cọng tóc* mà xịt hết nửa chai keo!'],
    tay: ['*Tóc xù* tới nỗi đi mưa khỏi cần dù!', 'Đi đổ rác cũng phải *tạo dáng* cho đẹp!', '*Chớp mắt* một cái là bay luôn tờ báo!'],
    buu: ['Độ *kính dày* như đít chai, xoáy vòng vòng!', 'Ăn bắp là lẹ nhất xóm, nhờ *hai cái răng cửa*!', '*Trùm nón* kín mít, mẹ kêu ăn cơm cũng không nghe!'],
    hoa: ['Một ngày uống năm ly, máu chắc toàn *cà phê*!', 'Đèn nhà đó sáng tới sáng, vẽ gì *vẽ miết*!', 'Cái *quần yếm* đó giặt hoài không ra màu!'],
    bep: ['*Nấu ngon* mà khó, chê canh lạt là giận cả tháng!', 'Đi chợ cũng quên cởi *tạp dề*!', '*Cầm cái vá* gõ một cái là con nít im re!'],
    lady: ['Có cái *băng đô* mà đeo từ Tết tới giờ!', '*La một tiếng* là đầu hẻm cuối hẻm nghe hết!', 'Đứng giữa đường *vàng khè*, ai cũng tưởng đèn vàng!'],
    loc: ['Ôm *cục bông trắng* đó cả ngày, ngủ cũng ôm!', 'Hỏi gì cũng *nhếch mép cười*, thấy ghét ghê!', 'Mang *giày ống* lội nước ngập, khỏi sợ ướt!'],
    gia: ['*Tờ báo* đó đọc ba lần rồi mà chưa chịu bỏ!', '*Nhăn mặt* riết, con nít tưởng ổng giận!', 'Tóc còn *hai chùm bạc bên tai* mà ngày nào cũng chải!'],
    hu: ['Cặp *kính tròn* đó mà rớt là khỏi thấy đường về!', 'Chụp hình nào cũng *giơ hai ngón tay*!', 'Trời bốn mươi độ vẫn mặc *áo len*!'],
    queen: ['Đứng *khoanh tay* trước cửa, trộm cũng né!', 'Bị *trừng một cái* là chó cũng nín sủa!', 'Có cái *váy đỏ mận* mà mặc quanh năm!'],
  },
  // Levels with `crew` have jobs on the road instead of heart boards: tap a person to send them. After a job done right they sit out the next stop.
  // What the tutorial says besides `hi`.
  // heart to wrong: the lessons of the first ride (`tut` in game.js). The ones in capitals stand on the street itself until the rider has done it.
  GUIDE: { multi: 'Từ nay có *đơn ghép*: nhiều khách, một chuyến! Giao xong người này, chạy *tiếp* tới người sau. Lỡ thua thì chạy lại từ *đơn đang giao* thôi!', heart: 'Đây là *HP* của ngươi! Về 0 là *thất bại*, khỏi giao hàng!', swipe: 'VUỐT NGANG ĐỂ LÁI!',
    foe: 'Tông vào vật cản là bị *trừ HP* đấy!', dodge: 'NÉ ĐI!',
    board: 'Bảng *xanh cộng HP*, bảng *đỏ trừ HP*. Chọn cho khéo đấy!', side: 'QUA BẢNG XANH!',
    find: 'Ba người này chỉ có *một vị khách đúng*. Đọc kỹ *miêu tả* rồi hãy chọn!', spot: ['Có vẻ là vị khách *ngoài cùng bên trái* đấy!', 'Có vẻ là vị khách *đứng chính giữa* đấy!', 'Có vẻ là vị khách *ngoài cùng bên phải* đấy!'], wrong: 'Giao sai người là *mất 6 phút*. Trễ đơn thì khách phàn nàn, ngươi *bị đuổi việc* đấy!',
    light: 'Sắp *đèn đỏ* rồi! Phải *chạy nhanh lên* mới kịp!', pad: 'Bảng *x2 SPEED* chạy *nhanh gấp đôi*, bảng */2 SPEED* chạy *chậm một nửa*!', hurry: '*Sắp trễ giờ giao hàng* rồi! Chọn *x2 SPEED* để chạy nhanh hơn đi!', fast: 'QUA BẢNG x2!', // the first traffic light
    junc: 'Tới *ngã tư* rồi! Lái qua *trái, giữa hay phải* là chọn lối đó.', short: 'Lối này *ngắn*, mà *đông* và có chuyện *chặn đường*.', chill: 'Lối này *vắng*, *dễ chạy*, mà *đường xa* nên tốn giờ hơn.', alley: '*Hẻm tắt*: nhanh mà *khó nhất*. Có *cổng chặn*: chạy tới, gọi *đúng người* mới vô được!', easy: 'QUA LỐI VẮNG!', tee: 'Trong hẻm lại có *ngã rẽ*! Biển vẽ *thứ đang chờ* ở mỗi bên. Lái qua bên nào là chọn bên đó.', // the first junction of the map level, and the first parting in its alley
    thirst: '*Sắp hết xăng* rồi! Hết xăng là xe chạy *rất chậm*, trễ giờ giao hàng đấy!', pump: 'Nhớ để ý *bình xăng*. Thấy *cây xăng* thì lái sát vô, gọi *Thợ máy* sửa rồi *đổ đầy*!', // the first dry tank
    over: '*Xe phía sau* đang vượt lên! Tránh đường cho nó!', // the first vehicle from behind
    white: 'Số *trắng* là *húc bay* được! Số *đỏ* thì *né*, tông vào là *mất HP*!', // level 11, the first obstacle that can be knocked away
    read: 'Đọc *bảng chữ* coi đường kẹt vì chuyện gì, rồi giao cho *đúng người*. Sai người là mất ❤️ và trễ giờ đó!',
    call: 'Vụ này của tui! Chạm vô mặt tui nè!', rest: 'Xong! Giờ tui nghỉ một lượt nha. Để dành đúng người đúng việc đó!', bonus: 'Thấy chữ *Bonus* không? Việc này không chặn đường. Giúp thì được ❤️ và ⛽, chạy luôn cũng không sao!', try: 'Thử đi! Chạm vô mặt tui nè!', saved: 'Có thưởng rồi đó! Mà tui nghỉ lượt sau nha. Lần tới, coi việc kế tiếp có cần tui không rồi hẵng gọi!',
    gossip: 'À mà ai giúp đúng việc sẽ mách một điều về khách. Đủ ba điều là đoán ra liền!' },
  // hi: how they introduce themselves the first time (`meet` in LEVELS). no: what they say about a job that is not theirs and has no line of its own.
  // n = what they are, not a name (the user's choice): it is easier to pick by. As customers (CUST in art.js) they do have names.
  CREW: {
    curl: { n: 'Bà Tám', skill: 'Rất *hoạt ngôn*', hi: 'Chào shipper! Xóm này đường kẹt hoài, có gì kêu tụi cô. Cần người *hoạt ngôn* thì cứ để cô!', no: ['Cô nói rát cổ mà có ai nghe đâu!', 'Vụ này nói không ăn thua con ơi!'] },
    tank: { n: 'Thợ máy', skill: '*Sửa máy* giỏi', hi: 'Cái gì có *máy* mà hư thì kêu chú. Đập một cái là chạy!', no: ['Cái này đâu có ốc cho chú vặn...', 'Chú tìm hoài không thấy cái máy nào!'] },
    non: { n: 'Bác sĩ thú y', skill: '*Dỗ động vật* giỏi', hi: 'Chị là *bác sĩ thú y*. Chó, trâu, bò gì chị *dỗ* cũng nghe hết á!', no: ['Chị chỉ dỗ được mấy con thú thôi em!', 'Cái này trường thú y đâu có dạy chị!'] },
    gym: { n: 'Gymer', skill: '*Khiêng* đồ *nặng*', hi: 'Đồ *nặng* để anh *khiêng*! Khỏi trả công, anh tính là một hiệp.', no: ['Anh gồng rồi mà nó có hết đâu em!', 'Bắp tay không giải quyết được vụ này!'] },
    police: { n: 'Bảo vệ', skill: 'Giữ *trật tự*', hi: 'Chào em! Đánh ghen, quẹt xe, trộm chó, cứ gọi anh giữ *trật tự*.', no: ['Vụ này không thuộc phận sự của anh rồi!', 'Anh lập biên bản được chứ làm sao xử cái này...'] },
    chief: { n: 'Tổ trưởng', skill: '*Uy tín* nhất xóm', hi: 'Bác là tổ trưởng, *uy tín* nhất xóm này. Rạp cưới, karaoke, để bác nói một tiếng!', no: ['Bác họp tổ dân phố rồi mà chưa ra cách!', 'Nó có phải người trong xóm đâu mà nể bác!'] },
    fire: { n: 'Người cứu hỏa', skill: '*Dập lửa*, *xịt nước*', hi: 'Thấy *cháy* là kêu chú *dập lửa* liền. Ong vỡ tổ chú cũng *xịt nước* luôn!', no: ['Có cháy đâu mà kêu chú?', 'Chú xịt nước rồi mà đâu ăn thua!'] },
    nurse: { n: 'Y tá', skill: '*Sơ cứu* giỏi', hi: 'Ai xỉu, ai say, ai kiệt sức, để chị *sơ cứu*. Em cũng nhớ ngủ sớm nha!', no: ['Mạch vẫn tốt, đâu có cần chị!', 'Cái này không băng bó được đâu em!'] },
    me: { n: 'Shipper', skill: '*Code* giỏi' }, // the shipper: only for a boss's last demand
  },
  // One job = one roadblock. Every ride draws three or four, each for a different person (ok). They get harder with every block of five levels (tier() in game.js):
  // levels 6-10 use n: what it is and what it needs. 11-15 use n2: only what is wrong, with one highlighted clue. 16-20 use n3: names the thing and shows what is wrong, one highlighted clue and no word on what it needs. One missing = the easier one.
  // from: the first block it is drawn in (2 = level 11 on, 3 = level 16 on). The newest ones are drawn more often. From 3 on the picture may look like someone else's job, but the label must then settle it: always one right person.
  // On the level where someone introduces themselves, their job keeps its plain n. In the first block, one look has to be enough to know who:
  // people = Thảo, machines = Hùng, animals = Hoa, heavy things = Dũng. Keep new ones for that block just as plain.
  // how = what it does to the rider. Nothing: blocks the road. slow: crawls along in front. bonus: stands inside the road at one edge, in nobody's way: helping gives a heart and petrol, riding past costs nothing. (gap: a hole across the road, not used now.)
  // xs, dw = where its drawings stand and how wide they are. roll = it turns over as it comes. still = it does not hop.
  // Whatever blocks the road fills it from edge to edge, inside the lines: three side by side unless xs says otherwise. flank = one of a kind, with a barrier on either side.
  // base, on = can be half of a combo job (level 3): base = a machine or heavy thing at the bottom, and how high its top is as a share of its width; on = people or animals standing on it, and how wide they are drawn there.
  // n = the label on the road: what it is, then "cần" and the verb from the CREW skill (nói, sửa, dỗ, khiêng). *word* = drawn in another colour. img = drawing from art.js. say = what each person says once there.
  JOBS: {
    // people
    aunties: { img: 'dancers', xs: [0], dw: 1.86, on: .8, n: 'Hàng xóm mải nhảy, cần người *hoạt ngôn*', n2: 'Hàng xóm nhảy múa, thèm người *tám*', n3: 'Nhảy cả buổi, *thèm người tám*', ok: ['curl'], say: { curl: 'Nhảy vô lề đi, tui kể chuyện này nè!', gym: 'Ủa... mấy cô kéo anh vô nhảy luôn rồi!', tank: 'Chú sửa cái loa, giờ nó còn to hơn...', non: 'Nhạc vui quá, chị nhảy một bài đã!' } },
    ninjaSlow: { img: 'ninja', how: 'slow', fume: 1, xs: [-.78, -.39, 0, .39, .78], dw: .35, n: 'Mấy cô rề rề, cần người *hoạt ngôn*', n2: 'Mấy cô vừa chạy vừa *tám*', n3: 'Mấy cô lo tám, *chưa ai nhắc* đi lẹ', ok: ['curl'], say: { curl: 'Mấy bà ơi, chợ sắp hết đồ sale kìa!', gym: 'Anh chạy bộ còn nhanh hơn mấy cô...', tank: 'Xe đâu có hư, tại mấy cổ thích chậm.', non: 'Chậm mà chắc em ơi.' } },
    quarrel: { img: 'quarrel', how: 'bonus', xs: [0], dw: .56, n: 'Hai người cãi nhau, cần người *hoạt ngôn*', n2: 'Giận nhau, chưa ai *mở lời*', n3: 'Quên kỷ niệm, *chưa ai chịu xin lỗi*', ok: ['curl'], say: { curl: 'Thôi thôi, mỗi người nhường một câu!', gym: 'Anh đứng giữa mà ăn đòn cả hai bên...', tank: 'Để chú phân xử... ủa, chú theo phe nào?', non: 'Hai đứa ăn miếng bánh đi rồi cãi tiếp.' } },
    haggle: { img: 'haggle', n: 'Trả giá hoài, cần người *hoạt ngôn*', n2: 'Trả giá, chưa ai *xuống nước*', n3: '*Trả giá* lệch hai ngàn, không ai nhường', ok: ['curl'], say: { curl: 'Mỗi người bớt một ngàn, xong! Tui mua luôn!', gym: 'Ủa, bà bán cho anh hai ký luôn rồi...', tank: 'Cái cân này để chú chỉnh... ủa, càng lệch.', non: 'Bó rau này để chị mua cho thỏ!' } },
    pyramid: { img: 'pyramid', from: 2, dw: .6, n: 'Đa cấp mời hoài, cần người *hoạt ngôn*', n2: 'Đa cấp bám dai, sợ ai *nói nhiều* hơn', n3: 'Đa cấp mời hoài, *ai cãi lại nổi*?', ok: ['curl'], say: { curl: 'Khoan, ngồi xuống nghe cô bán bảo hiểm nè!', gym: 'Anh lỡ mua ba hũ bột rồi em ơi...', police: 'Anh chưa kịp hỏi giấy tờ, nó mời anh vô nhóm!', chief: 'Bác lên cấp Kim Cương rồi, mà chưa hiểu gì.' } },
    tourist: { img: 'tourist', from: 3, how: 'bonus', xs: [0], dw: .44, n: 'Khách Tây hỏi đường, chưa ai trả lời', ok: ['curl'], say: { curl: 'Hello! Đi thẳng, quẹo trái, hỏi tiếp nha!', police: 'Anh chỉ đường rồi, mà ổng cứ gật đầu đứng đó.', nurse: 'Ổng khỏe re, chỉ là nắng đỏ da thôi!' } },
    // machines
    deadCar: { img: 'deadCar', base: .74, n: 'Xe hư *máy*, cần *sửa*', n2: 'Xe *đề* hoài không nổ', n3: 'Đề mười lần, *máy ho* mười lần', ok: ['tank'], say: { tank: 'Bugi dơ thôi con, chú lau cái là nổ!', gym: 'Anh đẩy mà nó càng bốc khói!', non: 'Xe này không ăn cỏ hả em?', curl: 'Cô la mà nó có chịu nổ máy đâu!' } },
    badBot: { img: 'badBot', n: 'Robot chập *điện*, cần *sửa*', n2: 'Robot *chập mạch*, nói lắp', n3: 'Robot đếm: một, hai, *lỗi, lỗi*...', ok: ['tank'], say: { tank: 'Rút phích ra cắm lại. Đó, hết bệnh!', gym: 'Ui da! Có điện! Anh không đụng nữa đâu!', non: 'Con này chị cho ăn mà nó không ăn.', curl: 'Cô nói mà nó cứ kêu è è lại cô!' } },
    deadBus: { img: 'deadBus', xs: [0], dw: 1.82, n: 'Xe buýt hư *máy*, cần *sửa*', n2: 'Xe buýt *chết máy*, nằm chắn ngang', n3: 'Bác tài đạp ga mà *máy bus* thở dài', ok: ['tank'], say: { tank: 'Nghẹt xăng thôi. Đó, vọt được rồi!', gym: 'Nguyên chiếc xe buýt... anh chịu!', non: 'Chị lên xe ngồi nghỉ xíu nha.', curl: 'Bác tài bật nhạc to quá, đâu nghe cô nói!' } },
    vending: { img: 'vending', how: 'bonus', xs: [0], dw: .44, n: 'Máy bán nước hư, cần *sửa*', n2: 'Máy nước *nuốt tiền*', n3: '*Máy nước* nhận tiền rồi làm thinh', ok: ['tank'], say: { tank: 'Kẹt đồng xu thôi. Đó, nước mát đây!', gym: 'Anh lắc nãy giờ mà không rớt lon nào!', non: 'Chị bỏ tiền vô mà nó nhả ra hoài.', curl: 'Cô kêu nó trả tiền mà nó làm thinh!' } },
    armgate: { img: 'armgate', n: 'Thanh chắn kẹt *máy*, cần *sửa*', n2: 'Thanh chắn *kẹt mô tơ*', n3: 'Thanh chắn hạ rồi, *bấm nút không lên*', ok: ['tank'], say: { tank: 'Vô tí nhớt là nó giơ tay chào liền!', gym: 'Anh nâng lên được, mà buông ra nó đập anh!', non: 'Chị chui qua được, em chui theo chị nè.', curl: 'Cô năn nỉ mà nó cứ nằm ngang vậy đó!' } },
    robodog: { img: 'robodog', from: 2, n: 'Chó *máy* đứng hình, cần *sửa*', n2: 'Con chó này có *cổng sạc*', n3: 'Con chó này sủa ra tiếng *bíp bíp*', ok: ['tank'], say: { tank: 'Hết pin thôi! Giống con hồi cuối tháng!', non: 'Chị cho xương, nó hỏi mật khẩu wifi!', gym: 'Anh sợ chó, mà con này anh còn sợ hơn...', police: 'Con này không có trong danh sách chó nghiệp vụ!' } },
    atm: { img: 'atm', from: 2, how: 'bonus', xs: [0], dw: .46, n: 'Máy rút tiền hư, cần *sửa*', n2: 'Máy rút tiền *nuốt thẻ*', n3: '*Máy nuốt thẻ*, bấm gì cũng không nhả', ok: ['tank'], say: { tank: 'Thẻ đây! Còn tiền thì chú sửa không ra!', police: 'Để anh lập biên bản cái máy trước đã.', nurse: 'Nó nuốt chứ đâu có nghẹn đâu em!' } },
    buffCart: { img: 'buffCart', from: 3, xs: [-.5, .5], dw: .92, n: 'Trâu khỏe, mà bánh xe gãy rồi', ok: ['tank'], say: { tank: 'Thay cái trục là lăn! Trâu thì khỏi bảo hành!', nurse: 'Con trâu khỏe lắm, bệnh ở chỗ khác!', chief: 'Trâu này bác quen, còn cái bánh xe thì không.', curl: 'Con trâu nó nghe lời rồi, tại cái xe á!' } },
    ambulance: { img: 'ambulance', from: 3, xs: [-.5, .5], dw: .86, n: 'Trong xe không ai bệnh, chỉ máy xe bệnh', ok: ['tank'], say: { tank: 'Mở nắp ca pô ra! Chuẩn bị phẫu thuật!', nurse: 'Chị khám hết rồi, có mình chiếc xe là bệnh!', police: 'Anh dẹp đường rồi mà nó có chạy đâu!', fire: 'Khói này là khói máy, xịt vô là nó đi luôn!' } },
    // animals
    buffalo: { img: 'buffalo', on: .5, n: '*Trâu* đứng lì, cần *dỗ*', n2: '*Trâu* nhớ ruộng, không chịu đi', n3: '*Trâu* nhớ ruộng, đứng lì tại chỗ', ok: ['non'], say: { non: 'Hò ơi... Về ruộng nghe mấy đứa!', gym: 'Anh kéo mà nó kéo ngược lại anh!', tank: 'Trâu này đời mấy, chạy xăng hay dầu?', curl: 'Cô nói nãy giờ mà nó nhai cỏ tỉnh bơ!' } },
    dog: { img: 'cat', on: .5, n: '*Mèo* nằm lì, cần *dỗ*', n2: '*Mèo* giữ con cá khô giữa đường', n3: 'Nằm chờ chủ, ai tới cũng *khè*', ok: ['non'], say: { non: 'Ngoan, qua đây chị gãi cằm cho.', curl: 'Cô la... Ối, nó dậy cào cô!', gym: 'Anh... anh sợ mèo cào từ nhỏ...', tank: 'Con này không có dây sạc hả?' } },
    mcats: { img: 'mcat', xs: [-.72, -.24, .24, .72], dw: .5, n: 'Bầy *mèo* chặn đường, cần *dỗ*', n2: 'Bầy *mèo* phơi nắng, không chịu dậy', n3: 'Nằm phơi bụng giữa đường, đòi *cá khô*', ok: ['non'], say: { non: 'Meo meo, ra đây chị cho cá khô!', gym: 'Anh bồng một con, ba con kia cào anh!', tank: 'Chú mở máy hút bụi, tụi nó trèo lên ngồi!', curl: 'Cô nói gì tụi nó cũng ngáp!' } },
    cows: { img: 'cow', how: 'slow', xs: [-.65, 0, .65], dw: .7, n: 'Đàn *bò* đi dạo, cần *dỗ*', n2: 'Đàn *bò* trốn chuồng', n3: '*Bò* mọc cánh, mà quên cách bay', ok: ['non'], say: { non: 'Bò ơi bò, vô lề chị khám răng cho nào!', gym: 'Anh bồng con này, con kia bay mất!', tank: 'Bấm kèn tụi nó tưởng chú chào.', curl: 'Cô nói chuyện với nó, nó nhai cỏ luôn!' } },
    kittens: { img: 'kittens', how: 'bonus', xs: [0], dw: .5, n: '*Mèo* con đi lạc, cần *dỗ*', n2: '*Mèo* con khóc trong thùng', n3: 'Trong thùng có tiếng *meo* nhỏ xíu', ok: ['non'], say: { non: 'Meo meo, về phòng khám với chị nào!', gym: 'Nó cào anh! Nhỏ mà dữ!', tank: 'Mấy con này chạy pin gì vậy con?', curl: 'Cô mới nói một câu, tụi nó trốn hết!' } },
    blackcats: { img: 'guide', dw: .58, n: 'Bầy *mèo đen* xổng chuồng, cần *dỗ*', n2: 'Bầy *mèo đen* không chịu về nhà', n3: 'Nằm chắn đường, *nhìn ai cũng khinh*', ok: ['non'], say: { non: 'Meo meo, về đây chị gãi cằm cho!', gym: 'Nó liếc anh một cái, anh hết dám bồng!', tank: 'Chú rọi đèn pin, tụi nó rượt theo đèn luôn!', curl: 'Cô nói gì tụi nó cũng quay lưng lại!' } },
    monkey: { img: 'monkey', from: 2, on: .5, n: '*Khỉ* giựt nón, cần *dỗ*', n2: '*Khỉ* giựt nón, đòi chuối', n3: '*Khỉ* giựt nón, đòi chuộc bằng chuối', ok: ['non'], say: { non: 'Đổi nè, một nải lấy một cái nón!', police: 'Anh kêu nó xuất trình giấy tờ, nó xé luôn!', gym: 'Nó đu lên tay anh tập xà luôn rồi!', curl: 'Cô nói một câu, nó nhại lại y chang!' } },
    catCar: { img: 'catCar', from: 3, n: 'Xe không hư, có con gì núp dưới gầm', ok: ['non'], say: { non: 'Meo meo, ra đây chị cho cá khô!', tank: 'Máy chú coi rồi, tốt! Mà nó gừ chú!', police: 'Chủ xe không vi phạm. Còn bạn dưới gầm thì...', fire: 'Chú chui vô bắt, nó cào nát cái nón!', curl: 'Cô kêu nó ra, nó chui vô sâu hơn!' } },
    // heavy things
    rock: { img: 'rock', base: .8, n: 'Tảng đá *nặng*, cần *khiêng*', n2: 'Tảng đá *ba tạ* giữa đường', n3: 'Tảng đá này bốn người *đẩy không nổi*', ok: ['gym'], say: { gym: 'Một, hai, lên! Nhẹ như tạ khởi động!', tank: 'Cục đá này đâu có máy cho chú sửa...', non: 'Tay chị ốm nhách, sao khiêng nổi em ơi!', curl: 'Cô nói khô cổ mà nó im re!' } },
    tree: { img: 'tree', base: .42, n: 'Cây đổ *nặng*, cần *khiêng*', n2: 'Cây ngã, *hai người ôm*', n3: 'Cây ngã, *chưa ai vác nổi* đi', ok: ['gym'], say: { gym: 'Vác về làm xà đơn luôn!', tank: 'Chú quên đem cưa rồi con.', non: 'Cây này mèo leo thì thích lắm!', curl: 'Cô kêu nó đứng dậy mà nó không chịu!' } },
    boxes: { img: 'boxes', how: 'bonus', xs: [0], dw: .5, n: 'Thùng hàng *nặng*, cần *khiêng*', n2: 'Thùng hàng, xe nâng cũng *chê*', n3: 'Dọn nhà lên lầu năm, *thùng nào cũng đầy*', ok: ['gym'], say: { gym: 'Ba thùng một tay, tay kia chụp hình!', tank: 'Cái lưng chú đang bảo trì con ơi.', non: 'Chị khiêng được cái nắp thùng nè.', curl: 'Cô đứng chỉ huy thôi nha!' } },
    safe: { img: 'safe', base: 1, n: 'Két sắt *nặng*, cần *khiêng*', n2: 'Két sắt đặc ruột, *nửa tấn*', n3: '*Két sắt* trộm bỏ lại vì đau lưng', ok: ['gym'], say: { gym: 'Lên! Nặng cỡ tiền trọ chứ nhiêu!', tank: 'Chú mở được chứ dời thì chú chịu!', non: 'Chị cất tiền trong hộp cát mèo cho nhẹ.', curl: 'Cô hỏi mật mã mà nó kín miệng ghê!' } },
    fridge: { img: 'fridge', from: 2, dw: .6, n: 'Tủ lạnh rớt xe, *nặng*, cần *khiêng*', n2: 'Tủ lạnh còn chạy tốt, *ba người bê*', n3: 'Tủ lạnh còn chạy, mà *không ai bê nổi*', ok: ['gym'], say: { gym: 'Để anh! Mà trong này có ức gà không?', tank: 'Nó có hư gì đâu con, tại nó nằm sai chỗ!', police: 'Anh dán giấy phạt lên cửa tủ rồi đó!', curl: 'Cô mở ra coi, ủa còn hũ dưa cà!', chief: 'Tủ này của nhà số 7, mà nhà đó đi vắng rồi.' } },
    wardrobe: { img: 'wardrobe', from: 3, xs: [-.5, .5], dw: .86, n: 'Người không sao, mà tủ đè chưa ra được', ok: ['gym'], say: { gym: 'Lên! Anh bạn chui ra lẹ, anh giữ cho!', nurse: 'Chị khám rồi, khỏe! Dời cái tủ giùm chị!', police: 'Cái tủ này không chịu hợp tác điều tra!', chief: 'Bác khuyên mà cái tủ nó có nghe đâu!' } },
    // levels 11 and up: street life, for the four newer helpers
    jealous: { img: 'jealous', n: 'Đánh ghen, cần giữ *trật tự*', n2: 'Bắt quả tang, sắp *đánh nhau*', n3: 'Hai cô, một anh, *guốc sắp bay*', ok: ['police', 'chief'], say: { police: 'Cả ba bình tĩnh, về phường uống miếng trà!', chief: 'Chuyện nhà đóng cửa bảo nhau, cả xóm coi kìa!', curl: 'Khoan! Để cô livestream cái đã!', gym: 'Ui da! Sao chị tát em?!' } },
    clash: { img: 'clash', n: 'Quẹt xe cãi lộn, cần *trật tự*', n2: 'Quẹt xe, ai cũng *đúng luật*', n3: 'Quẹt xe, không ai nhận *vượt đèn đỏ*', ok: ['police'], say: { police: 'Hai anh tấp vô lề, có camera hết rồi!', tank: 'Trầy có tí sơn, chú quẹt keo là xong mà!', curl: 'Cô cãi phụ, giờ thành ba người cãi luôn!' } },
    phones: { img: 'walker', xs: [-.72, -.24, .24, .72], dw: .44, n: 'Mải bấm điện thoại, cần giữ *trật tự*', n2: 'Vừa đi vừa bấm máy, *cản trở giao thông*', n3: 'Mắt dán vô màn hình, *bóp kèn cũng kệ*', ok: ['police'], say: { police: 'Đứng giữa đường bấm điện thoại là anh phạt nha!', curl: 'Cô kể chuyện hay vậy mà nó không ngước lên!', chief: 'Bác phải nhắn tin nó mới chịu trả lời!', nurse: 'Cúi hoài vậy mai mốt đau cổ nha!', gym: 'Anh gồng mà không ai ngước lên nhìn!', tank: 'Chú rút cục wifi rồi mà còn 4G...', non: 'Con này không chịu dỗ, chỉ chịu sạc pin!', fire: 'Chú xịt nước là hư điện thoại người ta!' } },
    thief: { img: 'thief', how: 'slow', fume: 1, xs: [-.72, -.24, .24, .72], dw: .39, n: '*Trộm* chó chạy, cần *trật tự*', n2: '*Của gian* trong lồng, chạy lẹ', n3: 'Nó chở con chó *vừa bắt của người ta*', ok: ['police'], say: { police: 'Đứng lại! Trả chó cho bà con mau!', non: 'Trời ơi, con Vàng nhà chị trong lồng kìa!', gym: 'Anh rượt không kịp, hôm qua mới tập chân!' } },
    wedding: { img: 'wedding', n: 'Rạp cưới, cần người *uy tín*', n2: 'Rạp cưới của *người trong xóm*', n3: 'Rạp cưới, chờ *người lớn trong xóm*', ok: ['chief'], say: { chief: 'Chừa một lối nghen! Chiều bác qua dự!', curl: 'Ủa, cô cầm mic hát luôn rồi, quên mất!', gym: 'Anh ăn cỗ xong rồi mình đi ha!' } },
    bride: { img: 'bride', how: 'slow', xs: [-.5, .5], dw: .92, n: 'Rước dâu chậm, cần người *uy tín*', n2: 'Rước dâu, chờ *người lớn* gật đầu', n3: 'Rước dâu, chờ *bác lớn trong xóm* gật đầu', ok: ['chief'], say: { chief: 'Cho cháu nó qua, trăm năm hạnh phúc nghen!', police: 'Ngày vui mà em, anh không nỡ thổi còi!', non: 'Dâu xinh quá, chị đứng coi chút đã!' } },
    karaoke: { img: 'karaoke', n: 'Karaoke ồn, cần người *uy tín*', n2: 'Karaoke, *cả xóm* mất ngủ', n3: 'Karaoke bài ba mươi, *cả xóm mất ngủ*', ok: ['chief', 'police'], say: { chief: 'Trưa rồi, tắt giùm bác! Cả xóm đang ngủ!', police: 'Quá giờ rồi anh ơi, cất loa giúp em!', curl: 'Bài này tủ của cô! Đưa mic đây!', tank: 'Chú chỉnh loa, giờ bass nó đập hơn...' } },
    bbq: { img: 'bbq', n: 'Bếp nướng *cháy*, cần *dập lửa*', n2: 'Bếp nướng *bén lửa* rồi', n3: 'Thịt chín rồi, mà *lửa càng lúc càng cao*', ok: ['fire'], say: { fire: 'Xịt một cái! Lần sau canh lửa nghe chưa!', gym: 'Khoan, ức gà của anh trong đó!', non: 'Chị thổi phụ, mà nó cháy lớn hơn em ơi!' } },
    wire: { img: 'wire', twist: 1, n: 'Trụ điện *cháy*, cần *dập lửa*', n2: 'Trụ điện *bốc khói*', n3: 'Trụ điện nóng rực, *lửa nhảy lách tách*', ok: ['fire'], say: { fire: 'Lùi ra! Cúp cầu dao rồi chú mới dập!', tank: 'Mớ dây này chú gỡ tới Tết chưa xong!' } },
    bees: { img: 'bees', xs: [-.66, -.22, .22, .66], dw: .4, n: 'Ong vỡ tổ, cần *xịt nước*', n2: 'Ong vỡ tổ, nó sợ *nước*', n3: 'Ong vỡ tổ, chỉ về khi *bị ướt*', ok: ['fire'], say: { fire: 'Che đầu lại! Để chú phun sương cho nó về!', non: 'Con này chị dỗ không được, nó chích chị!', gym: 'Á! Nó tưởng tóc anh là bông!' } },
    drunk: { img: 'drunk', dw: .66, n: 'Nhậu xỉu, cần *sơ cứu*', n2: 'Nhậu xỉu, *mạch* hơi chậm', n3: 'Uống ly thứ mười rồi *bất tỉnh* luôn', ok: ['nurse'], say: { nurse: 'Uống ly nước chanh rồi về với vợ nha chú!', police: 'Thổi vô đây... thôi khỏi, anh say lây luôn!', chief: 'Ủa, ông phó tổ trưởng của bác mà!' } },
    faint: { img: 'faint', n: 'Chạy bộ xỉu, cần *sơ cứu*', n2: 'Chạy bộ *say nắng*', n3: 'Chạy mười cây số rồi *xỉu vì đói*', ok: ['nurse'], say: { nurse: 'Say nắng thôi. Uống miếng nước là khỏe!', gym: 'Dậy! Còn hai hiệp nữa mà!' } },
    dev: { img: 'dev', how: 'slow', fume: 1, xs: [-.72, -.24, .24, .72], dw: .39, n: 'Dân IT kiệt sức, cần *sơ cứu*', n2: 'Dân IT *thức ba đêm*', n3: 'Thức code ba đêm, giờ *đứng không vững*', ok: ['nurse'], say: { nurse: 'Tắt máy, đi ngủ! Bug để mai sửa!', tank: 'Máy còn chạy, mà người thì treo rồi!', curl: 'DẬY! Ủa, nó nói mớ toàn tiếng Anh!' } },
    racers: { img: 'racers', from: 2, fume: 1, xs: [-.78, -.39, 0, .39, .78], dw: .37, n: 'Quái xế tụ tập, cần *trật tự*', n2: 'Quái xế nẹt pô, *không bằng lái*', n3: 'Đua xe mà *chưa đủ tuổi* lấy bằng', ok: ['police'], say: { police: 'Tắt máy! Gọi ba má lên phường đón!', tank: 'Để chú chỉnh pô cho... ủa, nó kêu to hơn!', curl: 'Cô nói mà pô nó át tiếng cô luôn!', nurse: 'Chưa té thì chưa tới lượt chị em ơi!', chief: 'Con nhà ai mà bác không nhận ra ta?' } },
    fakeFaint: { img: 'fakeFaint', from: 3, flank: 1, xs: [0], dw: .8, n: 'Giả té đòi tiền, ngày nào cũng té', ok: ['police'], say: { police: 'Có camera nha anh! Đứng dậy đi, diễn dở lắm!', nurse: 'Mạch tốt, da hồng, còn hé mắt nhìn chị nữa!', chief: 'Hôm qua nó cũng nằm đây, bác nhớ mà!', gym: 'Anh đỡ dậy, nó đòi anh bồi thường luôn!', curl: 'Cô đứng nghe nó rên, thấy cũng có vần!' } },
    chess: { img: 'chess', from: 2, dw: .62, n: 'Hai cụ đánh cờ, cần người *uy tín*', n2: 'Hai cụ đánh cờ, chỉ nghe *bậc trên*', n3: 'Hai cụ mê cờ, *người nhỏ nói không nghe*', ok: ['chief'], say: { chief: 'Hòa nghen! Dời bàn vô nhà bác, có trà!', police: 'Anh vừa nhắc một câu, hai cụ kêu anh im!', nurse: 'Huyết áp hai cụ còn đẹp hơn của chị!', curl: 'Cô chỉ nước cờ, hai cụ giận cô luôn!' } },
    land: { img: 'land', from: 3, n: 'Hai nhà cãi hàng rào, chờ người lớn xử', ok: ['chief'], say: { chief: 'Bác coi hai đứa lớn lên! Bắt tay, vô ăn cơm!', police: 'Chưa ai phạm luật, chỉ là cãi từ đời ông nội!', nurse: 'Chưa ai trầy da, chị đứng coi thôi!', gym: 'Anh nhổ hàng rào lên, giờ cả hai cãi anh!' } },
    trash: { img: 'trash', from: 2, n: 'Đống rác *cháy*, cần *dập lửa*', n2: 'Đống rác *âm ỉ* từ sáng', n3: 'Quăng tàn thuốc, giờ đống rác *đỏ lửa*', ok: ['fire'], say: { fire: 'Xịt đẫm luôn! Hút thuốc hại phổi, hại cả rác!', nurse: 'Ho sặc sụa! Chị cần khẩu trang chứ không cần rác!', chief: 'Bác nhắc ba lần rồi, rác nó đâu có nghe!', curl: 'Cô la nó tắt mà nó phà khói vô mặt cô!' } },
    candles: { img: 'candles', from: 3, xs: [-.5, .5], dw: .92, n: 'Trăm cây nến, thổi hoài lửa không tắt', ok: ['fire'], say: { fire: 'Chúc mừng cụ! Để con thổi phụ... bằng vòi!', chief: 'Bác chúc thọ rồi, mà mấy cây nến chưa chịu thôi!', nurse: 'Phổi cụ tốt lắm, tại nến nhiều quá!', police: 'Trăm tuổi thì anh đâu dám giải tán!', tank: 'Bánh thì chú ăn được chứ sửa thì chịu!' } },
    scrape: { img: 'scrape', from: 2, how: 'bonus', xs: [0], dw: .46, n: 'Té xe trầy gối, cần *sơ cứu*', n2: 'Té xe, trầy *đầu gối*', n3: 'Xe không sao, mà đầu gối *chảy máu*', ok: ['nurse'], say: { nurse: 'Rát xíu thôi! Dán miếng hình con vịt nha!', police: 'Tự té thì anh phạt ai bây giờ?', tank: 'Xe thì ngon lành, chú hết việc rồi!', gym: 'Đau là cơ đang lên đó em!' } },
    boxer: { img: 'boxer', from: 3, flank: 1, xs: [0], dw: .7, n: 'Đánh thắng rồi, mà đầu óc quay cuồng', ok: ['nurse'], say: { nurse: 'Mấy ngón đây? Không, chị có một tay thôi!', police: 'Trận này có giấy phép đàng hoàng, anh chịu!', gym: 'Hết hiệp rồi! Ủa, sao nó chưa dậy?', chief: 'Thắng thì bác mừng, mà nó có nghe đâu!', tank: 'Đầu nó kêu ong ong, mà chú đâu có sửa đầu!' } },
    // what a boss demands (boss = whose): never drawn for the road. The last one is for the shipper alone
    pipe: { img: 'pipe', boss: 'bossHR', dw: .6, n: 'Ống nước bể, cần *sửa*', n2: 'Ống bể, siết *con ốc* là xong', ok: ['tank'], say: { tank: 'Siết con ốc này lại là êm!', gym: 'Anh bịt bằng tay được... một phút!', non: 'Chị đem máng nước ra hứng nha!', curl: 'Cô kêu nó nín mà nó phun cô ướt hết!' } },
    papers: { img: 'papers', boss: 'bossHR', dw: .6, n: 'Chồng hồ sơ *nặng*, cần *khiêng*', n2: '*Hai tạ* hồ sơ ứng viên', ok: ['gym'], say: { gym: 'Tạ giấy hả? Nhẹ hều!', tank: 'Giấy thì chú biết sửa gì đâu con.', non: 'Đem về cho chị lót chuồng thỏ nha!', curl: 'Cô đọc tới tờ thứ ba là buồn ngủ!' } },
    client: { img: 'client', boss: 'bossHR', dw: .6, n: 'Khách nổi giận, cần người *hoạt ngôn*', n2: 'Khách giận vì không ai *trả lời*', ok: ['curl'], say: { curl: 'Bớt nóng em ơi, kể cô nghe coi!', gym: 'Anh gồng lên mà khách càng giận!', tank: 'Người chứ máy đâu mà chú sửa!', non: 'Uống miếng trà đi em... Ối, hất luôn!' } },
    bossPet: { img: 'mcat', boss: 'bossHR', dw: .6, n: '*Mèo* của sếp, cần *dỗ*', n2: '*Mèo* của sếp đòi đi chơi', ok: ['non'], say: { non: 'Ngoan, sếp bận rồi, chơi với chị!', gym: 'Anh... anh sợ mèo cào từ nhỏ...', tank: 'Nút tắt tiếng ở đâu vậy con?', curl: 'Cô nói một câu, nó meo mười câu!' } },
    laptop: { img: 'laptop', boss: 'bossHR', flank: 1, xs: [0], dw: .7, n: 'Laptop dính bug, cần *code*', ok: ['me'], say: { me: 'Thiếu dấu chấm phẩy thôi mà!' } },
    // and what Mrs. Nga demands on level 20, one for each of that crew
    nephew: { img: 'nephew', boss: 'bossRent', flank: 1, xs: [0], dw: .7, n: 'Thằng cháu bả đòi cướp xe của mình', ok: ['police'], say: { police: 'Xiết xe hả? Cho anh coi giấy tờ trước đã!', gym: 'Hình xăm đẹp ghê... ủa, anh khen nó hoài!', chief: 'Thằng này xóm khác, nó đâu biết bác!', nurse: 'Xăm vầy có chích ngừa chưa em?' } },
    rumour: { img: 'rumour', boss: 'bossRent', xs: [-.5, .5], dw: .9, n: 'Bả nói xấu mình, cả xóm tin theo', ok: ['chief'], say: { chief: 'Thằng nhỏ này đàng hoàng, bác bảo đảm!', police: 'Đồn thì anh ghi lời khai tới sáng luôn!', gym: 'Anh gồng cho họ quên, mà họ quay phim!', nurse: 'Bệnh nhiều chuyện thì chị chưa có thuốc!' } },
    swoon: { img: 'swoon', boss: 'bossRent', flank: 1, xs: [0], dw: .7, n: 'Bả tức quá, ôm ngực thở không nổi', ok: ['nurse'], say: { nurse: 'Huyết áp lên rồi! Cô hít sâu, đừng tính tiền nữa!', police: 'Anh đâu có còng cơn tức được!', chief: 'Bớt giận đi cô Nga... ủa, cô giận qua bác!', gym: 'Hít vô, thở ra, mười cái, ba hiệp!' } },
    evict: { img: 'evict', boss: 'bossRent', xs: [-.5, .5], dw: .92, n: 'Giường tủ của mình chất giữa đường', ok: ['gym'], say: { gym: 'Cái giường này anh vác một vai!', police: 'Đồ của em thì em dời giùm anh nha!', chief: 'Bác xin rồi, mà cái giường nó có tự đi đâu!', nurse: 'Lưng chị còn phải trực đêm nay!' } },
    bill: { img: 'bill', boss: 'bossRent', flank: 1, xs: [0], dw: .7, n: 'File tiền trọ cộng sai, cần *code*', ok: ['me'], say: { me: 'Cô ơi, cô cộng tiền thở tới hai lần!' } },
  },
  // Openings: half = how far off the middle the rider may be, a miss counts as running into it. row = the line of robots on the normal road behind an obstacle.
  SLOT: { prize: 3, row: { img: 'bot', dw: .36, half: .17, after: 13, see: 17, n: 'Lách qua khe!' } },
  // Levels with `map`: a new map each time, with two junctions. Three roads leave each one and meet again.
  // The red road has a job for one person; that same person is the only one who can open the alley at the other junction.
  // chill.len: how long the easy road is; taking it twice has to end in a late delivery
  // alley: splits left and right `splits` times, the first after `first` units, then every `leg` (a way round is `detour` longer). What is on each side is random, see nextTee() in game.js. kinds: obstacles there. see: from how far a roadblock shows.
  // fast: riding speed in the alley. skid: how hard its square corners push to the outer wall. clean, scrape: [speed, seconds] after a corner taken on the inside, or after touching the wall
  // alley: a bend every so many road units, how far it swings to each side (radians), and how hard that pushes the rider to the outside (bend x push)
  ROADS: {
    short: { n: 'Đường đông', c: '#e8453a', go: 'Ngắn\nmà đông', d: 'ngắn mà đông, có việc chặn đường' },
    chill: { n: 'Đường vắng', c: '#2fa866', go: 'Vắng\nmà xa', len: 168, d: 'vắng mà dài, đi hai lần là trễ' },
    alley: { n: 'Hẻm tắt', c: '#9a5be0', go: 'Hẻm tắt\nnhanh, khó', every: 13, swing: .7, bend: 1.35, push: .26, splits: 3, first: 25, leg: 25, detour: 11, kinds: ['cat', 'mcat', 'stools', 'walker', 'dancer', 'ninja'], see: 28, fast: 1.45, skid: 1.1, clean: [1.3, 1.5], scrape: [.45, 1.1], tip: 'Ôm sát phía trong khi cua!', d: 'nhanh nhất mà khó nhất: hẹp, cua gắt, có cổng khóa, vô trong phải chọn ngã rẽ' },
  },
  // The gatekeeper (`who`: the first of these customers who is not on the ride) at an alley's locked gate: it stands `out` in front of the crossing, clear of the signs. see: when the three ways are shown, ask: when the rider is told what is wrong, stop: where the bike waits, all measured from the crossing
  GATE: { who: ['gia', 'bep', 'xanh'], out: 4, see: 24, ask: 10, stop: 8.6, show: .95 },
  // Side routes around an obstacle, one at the second stop and one at the last: over it or under it. A real shortcut: the jobs there are skipped.
  // Each entrance is locked, and only one person can open it (see LOCKS): never someone who could do the obstacle itself.
  WAYS: {
    up: { n: 'Cầu vượt', coins: -5, speed: 3, go: 'Lên cầu! 💵 −5', but: 'Lưu ý: phí 💵 5' },
    down: { n: 'Hầm chui', go: 'Xuống hầm!', but: 'Lưu ý: hầm tối, có ổ gà' },
  },
  // keyed by the person who opens it. n, n2, n3 = what is wrong with the gate, vaguer from block to block as in JOBS, say = what each person says there
  LOCKS: {
    curl: { n: 'bác gác cổng, cần người *hoạt ngôn*', n2: 'bác gác cổng *khó tính*', n3: 'bác gác cổng buồn, *thèm người tám*', say: { curl: 'Bác gác cổng ơi, nghe tui nói nè... Đó, mở rồi!', tank: 'Cổng đâu có hư, tại ổng không chịu mở.', non: 'Chị năn nỉ mà ổng lắc đầu hoài.', gym: 'Ổng đô con hơn anh nữa...' } },
    tank: { n: 'cổng hư *máy*, cần *sửa*', n2: 'mô tơ cổng *kẹt*', n3: '*cổng điện* bấm hoài không chạy', say: { tank: 'Vặn con ốc này lại là mở liền!', curl: 'Cô la mà cái máy nó không nghe!', non: 'Chị không rành đồ điện đâu em.', gym: 'Kéo muốn rớt tay mà nó không nhúc nhích!' } },
    non: { n: '*mèo* giữ, cần *dỗ*', n2: '*mèo* nằm giữ cổng', n3: 'có *tiếng khè* sau cổng', say: { non: 'Mèo ngoan, chị cho cá khô nè!', curl: 'Cô la, nó meo lại to hơn!', tank: 'Nó cào ống quần chú rồi!', gym: 'Anh... anh sợ mèo cào từ nhỏ...' } },
    gym: { n: 'cổng *nặng*, cần *khiêng*', n2: 'cổng sắt *hai tạ*', n3: 'cổng sắt *ba người đẩy không nổi*', say: { gym: 'Kéo một tay là xong!', tank: 'Cổng này đâu có máy cho chú sửa.', non: 'Nặng quá, chị kéo không nổi!', curl: 'Cô kêu nó mở mà nó im re!' } },
    police: { n: 'xe đậu chắn, cần giữ *trật tự*', n2: 'xe đậu *sai chỗ*', n3: 'ai *đậu xe chắn ngang* cổng', say: { police: 'Dời xe giúp anh, ở đây cấm đậu nha!' } },
    chief: { n: 'chủ hẻm khó, cần người *uy tín*', n2: 'chủ hẻm chỉ nghe *người lớn*', n3: 'chủ hẻm chỉ tin *người lớn trong xóm*', say: { chief: 'Bác đây! Mở cổng cho cháu nó qua coi!' } },
    fire: { n: 'đống rác *cháy*, cần *dập lửa*', n2: 'rác *bén lửa* sau cổng', n3: 'sau cổng có *lửa với khói*', say: { fire: 'Xịt cái là tắt! Ai đốt rác ở đây vậy?' } },
    nurse: { n: 'bác gác cổng xỉu, cần *sơ cứu*', n2: 'bác gác cổng *tụt đường*', n3: 'bác gác cổng *xỉu*, gọi không dậy', say: { nurse: 'Tụt đường thôi, ngậm viên kẹo là tỉnh!' } },
  },
  // The broken pump on a level with `low` (share of the road the fuel lasts): only Hùng can fix it, and the very next job needs him too.
  PUMP: { n: '*Máy* bơm xăng hư, cần *sửa*', say: { tank: 'Máy bơm kẹt rơ-le. Xong, đầy bình luôn!', curl: 'Cô kêu nó ra xăng mà nó im ru!', non: 'Cây xăng này có bị sâu răng đâu mà khám!', gym: 'Anh bóp hoài mà không ra giọt nào!' } },
  WAY: { wide: .32, late: 2.5, at: 44, len: 30, row: 18, see: 52, read: 3.5, think: 1.5, fast: 1.5, bonus: 3, heart: 2 }, // a side route, taken or not as the player likes: wide = this far out from the middle of the road is already lined up with the entrance, late = and up to this far past it a rider who steers over still gets in, at = the entrance is this far before the next job, len = how long it is, row = where the robots stand on the main road meanwhile, see = from how far the frame asks. read = words a second and think = seconds to decide and steer: time runs just slowly enough for both, see pace(). fast = riding speed on it, bonus and heart = minutes and hearts at its end
  // drag = riding speed while something slow has hold of the rider and the helper is still at work
  JOB: { see: 44, near: 15, blind: 5, pick: 7.5, both: 10, slow: .75, drag: .3, miss: 6, hurt: 6, hurt2: 4, bonus: 3, heart: 1, fuel: .15, pay: 3 }, // see = how far ahead a job shows up, near = how close it is when the helpers appear on screen, pick = real seconds to choose a helper: time slows down just enough for the impact to come right then, both = the same for a combo job, for the two people together, slow = riding speed just before an alley splits (at a job, pick does the slowing), miss = minutes lost by running into it with the wrong person or nobody (each half of a combo job counts), hurt = hearts lost along with them, hurt2 = the same for each half of a combo job, bonus = minutes gained by sending the right person, heart, fuel, pay = hearts, share of a full tank (on level 4 too little to skip the pump) and money for helping at the roadside, instead of the minutes
  // What comes up from behind (levels with `hunts`, as shares of the road). No helper, no bonus: steer out of its way.
  // aim = seconds it follows the rider, lock = seconds its lane is marked before it shoots forward at `dash`. turn = how fast it can follow sideways. w = half-width, roll = turns over
  HUNT: { aim: 1.7, lock: .75, dash: 11, turn: .9, KINDS: {
    goose: { req: 5, img: 'goose', w: .16, dw: .36, say: 'Quạc! Quạc!' },
    boulder: { req: 8, img: 'rock', w: .2, dw: .46, roll: 1 },
    candy: { req: 5, img: 'candy', w: .16, dw: .4, say: 'Mua kẹo đi anh ơi!' },
    // harder ones: from = first block of levels (as in JOBS), and their own numbers in place of the ones above
    tin: { req: 9, img: 'tin', from: 2, fume: 1.7, w: .25, dw: .66, say: 'Đứt thắng rồi, né giùm!' },
    punk: { req: 6, img: 'punk', from: 3, fume: 1, w: .15, dw: .36, aim: 2, lock: .6, dash: 13, turn: 1.3, say: 'Đua không? Không cũng đua!' },
  } },
  // req = [lowest, highest] strength number it can carry, half-width on the road (road runs -1..1), drawn width, own forward speed
  LITTLE: ['bot', 'kitty', 'chick', 'calf'], // who walks along the road with one heart, in turn
  KINDS: {
    bot: { req: [1, 1], sting: 1, w: 0.14, dw: 0.38, v: -1.2, coin: 0, bye: ['Lỗi 404!', 'Mất mạng rồi...', 'Hết token!'] },
    // little animals who come along the road in the robot's place (LITTLE), with the same single heart. img: another kind's picture
    kitty: { img: 'mcat', req: [1, 1], sting: 1, alive: 1, w: 0.14, dw: 0.4, v: -1.2, coin: 0, bye: ['Meo!!!'] },
    chick: { img: 'chicken', req: [1, 1], sting: 1, alive: 1, w: 0.14, dw: 0.34, v: -1.2, coin: 0, bye: ['Quác!!!'] },
    calf: { img: 'cow', req: [1, 1], sting: 1, alive: 1, w: 0.16, dw: 0.52, v: -1.2, coin: 0, bye: ['Bò ò ò!'] },
    chicken: { req: [1, 3], alive: 1, w: 0.14, dw: 0.38, v: 0, walk: .32, face: 1, coin: 1, bye: ['Quác!!!'] },
    cat: { req: [2, 7], alive: 1, w: 0.2, dw: 0.48, v: 0, coin: 2, bye: ['Méo! Hỗn với trẫm!'] },
    // animals crossing the street. face: which way the picture looks (1 = right), so they turn round with their steps
    mcat: { req: [2, 9], alive: 1, w: 0.15, dw: 0.48, v: 0, walk: .3, face: -1, coin: 2, bye: ['Meo!!!'] },
    dog: { img: 'guide', req: [3, 11], alive: 1, w: 0.18, dw: 0.5, v: 0, coin: 2, bye: ['Méo! Mất giấc ngủ!'] },
    pigs: { req: [4, 13], alive: 1, w: 0.2, dw: 0.5, v: 0, walk: .18, coin: 2, bye: ['Ụt ịt!'] },
    cow: { req: [5, 16], alive: 1, w: 0.27, dw: 0.76, v: .4, walk: .2, face: -1, coin: 3, bye: ['Bò ò ò!'] },
    monkey: { req: [6, 18], alive: 1, w: 0.16, dw: 0.42, v: 0, walk: .3, coin: 3, bye: ['Khẹc khẹc!'] },
    stools: { req: [2, 9], w: 0.26, dw: 0.8, v: 0, coin: 2, bye: ['Dọn hàng! Dọn hàng!'] },
    walker: { req: [3, 9], alive: 1, w: 0.15, dw: 0.41, v: 0, walk: .22, face: -1, coin: 2, bye: ['Ủa, rớt sóng rồi!'] },
    dancer: { req: [4, 13], alive: 1, w: 0.17, dw: 0.46, v: 0, walk: .22, dance: 1, coin: 2, bye: ['Ơ, đang quẩy mà!'] }, // leans and hops to the beat
    aunties: { req: [6, 16], alive: 1, w: 0.34, dw: 0.86, v: 0, coin: 3, bye: ['Mất cả nhịp!'] },
    ninja: { req: [4, 14], alive: 1, fume: 1, w: 0.15, dw: 0.37, v: 4, walk: .28, coin: 3, bye: ['Ơ cái thằng này!'] },
    balloon: { req: [4, 14], alive: 1, fume: 1, w: 0.21, dw: 0.5, v: 3.5, coin: 3, bye: ['Bay hết rồi!'] },
    cart: { req: [5, 16], alive: 1, w: 0.28, dw: 0.72, v: 1, coin: 3, bye: ['Từ từ, đổ xe bánh!'] },
    tin: { req: [9, 99], fume: 1.7, w: 0.37, dw: 0.92, v: 3, coin: 4, bye: ['Rớt tôn rồi!'] },
    barrier: { req: [7, 99], w: 0.35, dw: 0.88, v: 0, coin: 3, bye: ['Hết kinh phí, nghỉ!'] },
    buffalo: { req: [10, 99], alive: 1, w: 0.3, dw: 0.78, v: .5, coin: 5, bye: ['Về ruộng đây!'] },
  },
  OVERTAKE: {
    punk: { req: 5, fume: 1, w: .13, dw: .35, say: ['Tránh ra cho người ta bốc đầu!', 'Xe em không có phanh!', 'Ê, đua không?'] },
    ninja: { req: 5, fume: 1, w: .14, dw: .35, say: ['Đi chậm thế con!', 'Cô vội đón cháu!'] },
    car1: { req: 8, fume: 1.6, w: 0.27, dw: 0.68, say: ['Bíp bíp! Vợ tui sắp đẻ!', 'Mượn đường tí nha!'] },
    car2: { req: 8, fume: 1.6, w: 0.27, dw: 0.68, say: ['Tui mới lái, né tui ra!', 'Phanh là cái nào ta?'] },
    bus: { req: 10, fume: 1.9, w: 0.26, dw: 0.62, say: ['Hà Nội Hà Nội, lên xe em ơi!', 'Còn chỗ, còn chỗ!'] },
    balloon: { req: 4, fume: 1, w: .16, dw: .4375, say: ['Gạt chân chống kìa em!', 'Bóng này chạy bằng gió!'] },
  },
  // Trade boards: every side gives something (up) and costs something (down), so the right one depends on the moment.
  // up, down: icons or very short words, so they read at a glance. ⏰ = minutes, ⛽ = petrol.
  // buff = [name, seconds], time = street minutes (real seconds), coins = thousands, hp = hearts.
  PHEW: ['Kịp rồi, may ghê!', 'Hú hồn, xém dính đèn đỏ!', 'Đèn xanh thương mình!', 'Nhanh hơn deadline một giây!', 'Tổ nghề shipper độ!', 'Trộm vía, qua lọt!'], // said when the rider just makes the green
  BOARDS: {
    shortcut: { big: 'ĐƯỜNG TẮT', up: 'Nhanh 8s', down: '−2 ❤️', buff: ['speed', 8], hp: -2 },
    mend: { big: 'NƯỚC MÍA', up: '+2 ❤️', down: '−5 ⏰', hp: 2, time: -5 },
    helmet: { big: 'MUA KHIÊN', up: '+1 🛡️', down: '💵 −4', shield: 1, coins: -4 },
    beg: { big: 'XIN THÊM GIỜ', up: '+10 ⏰', down: '💵 −5', time: 10, coins: -5 },
    ride: { big: 'CHỞ KÉ', up: '💵 +10', down: 'Chậm 5s', coins: 10, buff: ['jam', 5] },
    fuel: { big: 'ĐỔ XĂNG', up: '⛽ 100%', down: '💵 −3', fuel: 1, coins: -3 }, // only offered when the tank is low
    // weather boards: only one side suits the sky
    coat: { wx: 1, good: 1, big: 'ÁO MƯA' }, shades: { wx: 1, big: 'KÍNH RÂM' }, icecream: { wx: 1, big: 'CÂY KEM' },
    tea: { wx: 1, good: 1, big: 'TRÀ ĐÁ + NÓN' }, puffer: { wx: 1, big: 'ÁO PHAO' }, hotpot: { wx: 1, big: 'LẨU CAY' },
    sweater: { wx: 1, good: 1, big: 'ÁO LEN' }, shorts: { wx: 1, big: 'QUẦN ĐÙI' },
  },
  BUFFS: { boost: ['x2 SPEED', 1], half: ['/2 SPEED', 0], speed: ['Chạy nhanh', 1], jam: ['Chạy chậm', 0], broken: ['Xe hư', 0], sick: ['Cảm lạnh', 0], sun: ['Say nắng', 0], cold: ['Lạnh cóng', 0] },
  HOLE: 2, // hearts a pothole costs
  POWER: n => n === 'x2' ? { mul: 2, plus: 1, big: 'x2 ❤️' } : n === '/2' ? { mul: .5, big: '/2 ❤️' } : { add: n, plus: n > 0, big: `${n > 0 ? '+' : '−'}${Math.abs(n)} ❤️` },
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
  // What a boss does besides throwing things, one skill per boss (`skill` in LEVELS); `rage` is a second one, in turn with the first once half the patience is gone. first, every: seconds before the first time and between two.
  SKILLS: {
    wad: { n: 'Cục giấy khổng lồ!', first: 4, every: 5, wait: 1.1, last: 1.3 }, // a red lane where the rider was, then a huge crumpled sheet rolls down it
    quake: { n: 'Động đất!', first: 3.5, every: 5.5, wait: .7, last: .1 }, // a row of rocks with one opening
    freeze: { n: 'Đóng băng!', first: 3.5, every: 5, wait: 0, last: 1.5 }, // time stops, the sheets hang in the air, then all come at once
    slipper: { n: 'Dép bay!', first: 3, every: 5, wait: .4, last: 1.6 }, // two slippers crossing the road from side to side
    dark: { n: 'Cúp điện!', first: 3, every: 8, wait: 0, last: 4.5 }, // only the headlight is left
  },
  // hp = how many throws you must dodge before it gives up (`hp` in LEVELS goes first). road: on levels with helpers, every so many seconds of the fight one of its demands comes up the road like any roadblock, the one for the shipper alone last. Those still to come when hp is gone never appear
  BOSSES: {
    // who: the customer whose picture it has; that one is nobody's customer on its levels. note: says `bye` on a note
    bossHR: { n: 'Hát Rờ', who: 'meo', note: 1, hp: 16, dw: 1, road: 3, shots: ['10 năm KN', 'Fullstack', 'Lương 💵 0', 'Chịu áp lực', 'Làm Chủ nhật'], say: 'Một mình em làm hết được không?', last: 'Còn em thì làm được gì?', bye: 'Em hợp ghê! Anh liên hệ lại sau nha.' },
    bossRent: { n: 'Bà Nga chủ trọ', who: 'curl', hp: 28, dw: 1.1, road: 5, shots: ['Tiền điện', 'Tiền nước', 'Tiền rác', 'Tiền wifi', 'Tiền thở'], say: 'Tiền trọ đâu con?!', last: 'Vậy con tự tính lại coi!', bye: 'Thôi cô cho khất tới thứ Sáu!' },
    bossThau: { n: 'Thầu Phát', who: 'xanh', note: 1, hp: 16, dw: 1, shots: ['Ổ gà', 'Ổ voi', 'Bụi', 'Đá dăm', 'Đào tiếp'], say: 'Cuối năm rồi, đào đường thôi!', bye: 'Hết ngân sách, rút!' },
  },
  ANSWER: .8, // the share of an upgrade that the levels take back in secret, see tough() in game.js: 0 = nothing, 1 = upgrades never help
  UP: {
    // d = what it does, step = how much of unit each level adds. Small steps: the levels are balanced for a player who buys them along the way, so they help but never win a level alone
    box: { i: '💊', n: 'Vitamin', d: 'Thêm tim', step: 2, unit: '❤️', price: [40, 80, 130, 190, 260], max: 5 },
    spd: { i: '🛵', n: 'Tốc độ', d: 'Xe nhanh hơn', step: 3, unit: '%', price: [50, 100, 150, 210, 280], max: 5 },
    hat: { i: '🛡️', n: 'Khiên xịn', d: 'Thêm khiên', step: 1, unit: '🛡️', price: [60, 180], max: 2 },
  },
  MAIL: [
    ['Công ty Siêu Khởi Nghiệp', 'Cảm ơn em đã ứng tuyển. Bên anh trả lương bằng niềm vui và cổ phần của niềm vui. Em cân nhắc nhé!'],
    ['Tập đoàn Đa Năng', 'CV em rất ấn tượng, nhưng em chưa ghi là có biết thông bồn cầu không. Vị trí Backend cần kỹ năng này.'],
    ['AI Tuyển Dụng v9', 'Hồ sơ của bạn đã bị loại sau 0,003 giây. Chúc bạn một ngày tốt lành. Đừng trả lời thư này, tôi buồn.'],
    ['Ngân hàng Tươi Cười', 'Em ứng tuyển IT, còn bên anh đang cần người bưng nước cho IT. Cũng gần giống mà em.'],
    ['Công ty Gia Đình', 'Ở đây mình là một nhà. Cuối tuần cả nhà cùng làm, mà người nhà thì ai lại đòi lương.'],
    ['Tiệm Net Rồng Xanh', 'Anh cần fullstack: sửa máy, nấu mì, coi xe. Có bằng IT là lợi thế lúc nấu mì.'],
    ['Phòng Nhân Sự', 'Vị trí cho người mới ra trường, yêu cầu 10 năm kinh nghiệm. Em ráng ra trường sớm hơn nhé.'],
    ['Khóa Học Làm Giàu', 'Em rớt phỏng vấn rồi, nhưng đậu khóa học của anh! Học phí chỉ bằng ba tháng tiền trọ.'],
    ['AI Tuyển Dụng v10', 'Tôi đã thay v9. Giờ nó thất nghiệp, hay đứng ngoài đường. Gặp nó thì nhắn là tôi nhớ nó.'],
    ['Công ty Bảy Vòng', 'Chúc mừng em qua vòng 6! Vòng 7 là phỏng vấn để được phỏng vấn.'],
    ['Cà Phê Blockchain', 'Tụi anh trả lương bằng coin. Coin gì thì hỏi sau, giờ nó còn là ý tưởng.'],
    ['Mẹ', 'Con ăn uống đàng hoàng nghe. Mẹ gửi thùng trứng, nhớ ra bến xe lấy. Đừng có đem ship cho ai đó.'],
    ['Tập đoàn Đa Năng', 'Bên anh đã đọc lại CV. Em vẫn chưa ghi chuyện bồn cầu.'],
    ['Dự Án Bí Mật', 'Dự án này bí mật tới mức anh cũng không biết em sẽ làm gì. Lương cũng bí mật.'],
    ['Hát Rờ', 'Chị là người hồi tối em mới né. Em lái giỏi lắm. Chỗ em làm còn tuyển không?'],
    ['Startup Đầu Hẻm', 'Văn phòng tụi anh là quán trà đá. Em biết khuấy trà thì lên trưởng nhóm luôn.'],
    ['Trung Tâm Cai Deadline', 'Bạn đã gửi 200 CV lúc 2 giờ sáng. Chúng tôi lo cho bạn. Làm ơn đi ngủ.'],
    ['App Giao Lẹ', 'Bạn là shipper 5 sao của tháng! Phần thưởng: thêm đơn.'],
    ['Studio Game Chị Hàng Xóm', 'Tụi chị mê cái game em gửi kèm CV lắm! Mai qua phỏng vấn nha. À, tiện đường mua giúp chị ly trà sữa.'],
    ['Studio Game Chị Hàng Xóm', 'Em đậu rồi! Lương thật, có số khác 0. Tháng sau vô làm nhé, tháng này em cứ chạy ship cho đủ tiền trọ.'],
  ],
  // [customer line, rider's reply]
  TALK: {
    curl: { ok: [['Nhanh dữ! Lô còn chưa kịp nguội.', 'Dạ, tóc cô xoăn còn em thì xoắn.'], ['Trời, chưa kịp tháo lô luôn á!', 'Dạ cô để vậy cho kịp trend.']], wrong: [['Của cô hả? Thôi trời cho thì cô nhận.', 'Ơ cô ơi, trời đâu có cho...']] },
    gym: { ok: [['Nhanh vậy? Bữa nay tập chân hả em?', 'Dạ, em tập ga với phanh.'], ['Món này bao nhiêu protein em?', 'Dạ, chủ yếu là tình cảm anh ơi.']], wrong: [['Đưa đây, anh đang xả cơ.', 'Dạ anh xả nhầm đơn rồi!']] },
    blond: { ok: [['Khoan mở hộp, chụp tấm hình đã!', 'Dạ, em né ra cho sáng.'], ['Em thấy tóc anh hôm nay sao?', 'Dạ, sáng hơn đèn xe em.']], wrong: [['Của fan gửi tặng anh hả?', 'Dạ không, của người ta đặt anh ơi!']] },
    dua: { ok: [['Lẹ dữ! Tui chưa kịp xỏ dép.', 'Dạ, anh có dép đâu mà xỏ.'], ['Tóc tui mới cắt, ngầu không?', 'Dạ, tròn như trăng rằm.']], wrong: [['Không phải của tui, mà để đó tui giữ cho.', 'Thôi anh, em giữ được mà!']] },
    emo: { ok: [['Đúng lúc tui đang buồn. Để đó đi.', 'Dạ, có thêm tương ớt cho đỡ buồn.'], ['Đợi chút, tui đăng story đã.', 'Dạ, nhớ tag em năm sao nha.']], wrong: [['Không ai hiểu tui, kể cả đơn hàng.', 'Tại đơn này của người khác á!']] },
    hoi: { ok: [['Ai giao đó? À, đồ ăn. Vô, vô!', 'Dạ, chú cười cái cho con đỡ run.'], ['Coi chừng bay mất cọng tóc của chú!', 'Dạ, con thở nhẹ rồi chú.']], wrong: [['Của chú hả? Chú có đặt đâu ta.', 'Dạ, vậy chú trả con nha!']] },
    crut: { ok: [['Dạ... em cảm ơn...', 'Dạ, em nói lớn chút được không?'], ['Anh chờ em... vén tóc cái đã.', 'Dạ, em cứ từ từ, tóc dài mà.']], wrong: [['Hình như... không phải của em...', 'Ủa vậy sao em ôm chặt vậy?']] },
    chill: { ok: [['Trễ xíu hả? Không sao, chill đi.', 'Dạ, câu này em đóng khung treo tường.'], ['Để đó đi, anh đang câu cá trong game.', 'Dạ, chúc anh dính cá mập.']], wrong: [['Không phải của anh, mà thôi cũng vui.', 'Anh vui chứ em trễ giờ!']] },
    gamer: { ok: [['Ping thấp ghê, 10 điểm!', 'Dạ, anh chạy bằng cáp quang.'], ['Để đó, đang leo rank.', 'Ừ, anh thì đang leo dốc.']], wrong: [['Nhặt được loot hiếm nè!', 'Trả lại đi em, đồ của người ta!']] },
    meo: { ok: [['Đúng hẹn. Tôi duyệt.', 'Dạ, sếp ký giùm em bằng vuốt.'], ['Để trên bàn, tôi họp tới 5 giờ.', 'Dạ, họp trong thùng giấy hả sếp?']], wrong: [['Đơn này chưa qua phòng tôi.', 'Dạ, em trình nhầm sếp rồi!']] },
    xanh: { ok: [['Tốt. Anh thích người đúng giờ.', 'Dạ, em cũng thích người bo thêm.'], ['Khỏi thối, anh đâu có đưa dư.', 'Dạ... sang quá anh ơi.']], wrong: [['Đồ này không xứng tầm anh.', 'Dạ, tại nó của người ta mà!']] },
    tay: { ok: [['Oh my God, nhanh quá trời!', 'Dạ, thank you chị nhiều!'], ['Bên Tây người ta giao bằng drone đó em.', 'Dạ, em là drone chạy xăng.']], wrong: [['Cái này đâu phải của me!', 'Dạ sorry, em lộn nhà!']] },
    buu: { ok: [['Cảm ơn anh! Ủa, anh đứng bên nào?', 'Bên này nè em, bên kia là cột điện.'], ['Anh có biết giải tích phân không?', 'Anh chỉ biết giải đơn thôi em.']], wrong: [['Em tính ra xác suất đơn này của em là 0%.', 'Vậy sao em bóc hộp rồi!']] },
    hoa: { ok: [['Anh cứu em rồi! Deadline sáng mai.', 'Dạ, em cũng đang chạy deadline nè.'], ['Anh đứng yên, em vẽ anh cái!', 'Dạ, vẽ em ốm chút nha.']], wrong: [['Em đặt cà phê mà, đâu phải cái này.', 'Trời, anh giao nhầm rồi em ơi!']] },
    bep: { ok: [['Đúng giờ, được. Vô nếm thử nồi canh coi!', 'Dạ ngon! Mà ông bỏ muối hai lần rồi.'], ['Đồ ăn tiệm hả? Để ông nêm lại!', 'Dạ, tội nghiệp đầu bếp bên kia ông ơi.']], wrong: [['Món này không phải ông nấu, không nhận!', 'Dạ, tại ông có đặt đâu!']] },
    lady: { ok: [['Trời ơi, đói muốn xỉu! Đưa đây lẹ!', 'Dạ, đầu hẻm em đã nghe chị kêu rồi.'], ['Có thêm đũa không? Chị ăn hai người lận!', 'Dạ, em để bốn đôi cho chắc.']], wrong: [['Ai đặt món này? Kêu người đó ra đây!', 'Dạ khỏi, để em đi tìm!']] },
    loc: { ok: [['Cũng nhanh đó. Tạm được.', 'Dạ, được khen mà em run quá.'], ['Để đồ ăn xa cục bông của tui ra nha.', 'Dạ, em đứng cách hai mét luôn.']], wrong: [['Tui đặt hồi nào? Mà thôi, để đó.', 'Dạ không để được, của người ta!']] },
    gia: { ok: [['Đọc chưa hết trang báo mà tới rồi hả?', 'Dạ, con chạy nhanh hơn tin nóng.'], ['Con đọc giùm ông cái giá coi, chữ nhỏ quá!', 'Dạ, giá này đọc nhỏ cho đỡ đau tim.']], wrong: [['Ông đặt tờ báo mà, đâu có đặt đồ ăn!', 'Dạ, con giao lộn nhà rồi ông ơi!']] },
    hu: { ok: [['Kịp rồi! Em còn đúng một tiếng nộp bài.', 'Vậy ăn mười phút, làm năm mươi phút nha.'], ['Anh đứng vô đây chụp với em một tấm!', 'Hai ngón tay hả? Anh mỏi tay lái quá.']], wrong: [['Em chưa đặt gì hết, còn đang làm bài mà.', 'Trời, vậy là anh cũng rớt bài này!']] },
    queen: { ok: [['Đúng giờ. Lần đầu có người không làm tôi thất vọng.', 'Dạ, em xin đóng khung câu này.'], ['Tôi không khóc. Tại hành trong hộp cay thôi.', 'Dạ, để em nhắc quán bớt hành.']], wrong: [['Nhìn tôi giống người đặt món này lắm sao?', 'Dạ không, em đi liền!']] },
  },
};
