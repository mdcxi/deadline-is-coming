# Deadline is coming

Game màn hình dọc: bạn sinh viên IT ra trường thất nghiệp vì AI, chuyển sang chạy ship để đóng tiền trọ, tối về gửi CV.

- 20 level, mỗi level là một đơn trong một ngày. Qua level này mới mở level sau, màn hình chính hiện từng cụm 5 level, bấm ‹ › để lật.

  | Level | Kiểu chơi |
  |---|---|
  | 1 tới 5 | Bảng tim: đường thẳng, khúc cua, mưa, cạn xăng, mini boss Robot Tuyển Dụng |
  | 6 | Làm quen người giúp: tự giới thiệu, rồi bàn tay chỉ vào đúng người ở việc đầu tiên |
  | 7 tới 10 | Người giúp: ba việc lẻ, bốn việc trong mưa, cạn xăng, bản đồ ngẫu nhiên với boss Xe Lu |
  | 11 tới 20 | Trộn bảng tim và người giúp, thêm bốn người mới và chuyện ngoài phố. Mini boss level 15, boss Bà Nga level 20 |

- Nhịp level 11 trở đi theo LastZ (`beats` trong `LEVELS`, xếp bằng `lay()`): thứ để gom hoặc việc phải giải, một đợt vật cản, rồi đợt sau đông hơn. Sau boss là một level dễ thở.
- **Hàng xóm mách (`gossip`, level 11 trở đi):** đơn không cho biết gì về khách. Ai làm đúng việc thì mách một điều (`GOSSIP`), đủ ba điều mới chỉ ra một người. Sai người hoặc bỏ lỡ thì mất manh mối đó.
- **Người mới:** Minh (công an) giữ trật tự (đánh ghen, quẹt xe, trộm chó), Phúc (tổ trưởng) cả xóm nể (rạp cưới, rước dâu, karaoke), Long (cứu hỏa) dập và xịt (bếp nướng, trụ điện, ong), Ngọc (y tá) sơ cứu (say xỉn, xỉu, dân IT kiệt sức). Mỗi level chọn bốn người (`crew`), ai mới gặp thì tự giới thiệu trước khi chạy (`meet`).
- **Trước khi chạy**, level nào có người giúp hoặc khách bí ẩn (từ level 6) thì hiện một thẻ ngay trên đường: tối đa ba điều đáng chú ý có ghi tên, ai giúp được, và chọn shipper. Chọn ai thì xe trên đường đổi theo. Xanh trâu hơn (+2 ❤️), Vàng chạy nhanh hơn 7%. Chỉnh hoặc thêm shipper ở `RIDERS`.
- **Mỗi boss một kỹ năng** (`SKILLS`): level 5 quét laser theo làn, level 10 động đất văng đá chừa một khe, level 15 đóng băng thời gian rồi thả giấy ra cùng lúc, level 20 cúp điện chỉ còn đèn xe, và khi còn nửa máu thì xen thêm dép bay (`rage`).
- Tên nhân vật đổi theo ngôn ngữ: tiếng Việt là Thảo, My, Hùng..., tiếng Anh là Ms. Rosa, Ms. Lily, Mr. Bob...
- Tiền trọ đóng sau mỗi 5 level: 300, 450, 700, 1000 (`RENTS`).
- Màn hình chính: chọn level, mua đồ nghề, đọc hộp thư xin việc (phong bì bên trái, chấm đỏ là có thư mới), đóng trọ, bấm Play để mở app Giao Lẹ nhận đơn.
- Kéo ngang để lái. Số tim trên đầu vừa là sức húc vừa là máu: vật cản có số bằng hoặc nhỏ hơn thì húc bay, lớn hơn thì phải né, húc vào là mất gần 1/3 số tim và hư xe.
- Chọn bảng tim (xanh là +, đỏ là −) để đủ tim phá chốt chặn cuối đường. Thiếu tim hoặc hết tim thì chơi lại đúng level đó.
- Đèn giao thông: trước đèn có bảng x2 SPEED và /2 SPEED. Chọn x2 thì kịp đèn xanh, chọn /2 thì xe tự dừng chờ hết đèn đỏ trong khi hạn giao vẫn chạy.
- **Level 6 tới 10, "đúng người đúng việc":** không có bảng tim. Đội bốn người chỉ hiện ở cuối màn hình khi đã tới gần chỗ cần giúp (`near` trong `JOB`), lúc đó chạm vào một người để giao. Đúng người thì đường thông và thêm 3 phút, sai người hoặc chưa giao ai mà đã đụng vào thì trễ thêm 6 phút (`miss`), rồi chạy tiếp, không mất ❤️. Lúc cần chọn người thì thời gian chạy chậm lại (`tempo`), thanh đếm ngược phía trên đội cho biết còn bao lâu là đụng. Làm đúng việc xong thì người đó nghỉ 20 phút rồi mới giúp tiếp được; gửi nhầm thì đụng xong là rảnh lại ngay, nên một lần nhầm không kéo theo việc sau. Mở `index.html?thu=N` (N từ 2 tới 20) để vào thẳng (dùng save riêng).
  - Level 7 có ba việc lẻ. Level 8 có mưa, hai việc lẻ rồi hai việc cùng lúc, và có đường tránh. Chỉnh bằng `jobN`, `two`, `ways`, `stops` trong `LEVELS`. Khi có hai việc cùng lúc, lái về phía việc nào thì giao việc đó, mỗi lần gửi được một người.
  - Vật cản có bốn kiểu (`how` trong `JOBS`): chặn đường; hố hoặc nước ngập (`gap`, làm xong thì chạy qua); đi rề rề phía trước (`slow`); bám theo từ phía sau (`chase`). Bốn kiểu đều phạt như nhau khi đụng. Hai việc đầu luôn khác kiểu nhau.
  - Đường tránh ở Level 8 (`WAYS`): trước việc thứ hai và trước hai việc cuối có cầu vượt (phí 💵 5, xuống dốc chạy nhanh) hoặc hầm chui (miễn phí, tối, có ổ gà và xe). Cổng nào cũng khóa: lái sát mép đường về phía cổng rồi chạm đúng người để mở (`LOCKS`, người mở cổng chỉ nghỉ 10 phút), sau đó chạy vô là né luôn việc đó, chạy nhanh hơn và thêm 3 phút (chỉnh ở `WAY`). Người mở được cổng không bao giờ là người làm được việc bị né, nên hết người này thì còn cách khác. Đường tránh lời hơn đứng đợi người nghỉ xong, và lời hơn hẳn sai người.
  - Lách không cần người giúp: trâu đứng lì, hội nhảy, đàn vịt và cầu gãy (`slot` trong `JOBS`) có một khe hở trượt qua trượt lại, canh đúng lúc thì chui lọt, được 💵 3 nhưng không được cộng phút. Hụt thì bị phạt phút như thường, không mất ❤️. Chỉ có khi việc đó chiếm cả đường. Ở Level 8, đường thường có thêm một hàng robot phải lách, thấy được từ xa; đi đường tránh thì khỏi gặp. Độ khó nằm ở `SLOT` và `slotX()`.
  - Không bao giờ kẹt cứng: hết người giúp thì đụng, chịu phạt phút rồi đi tiếp.
  - Level 9, tính trước (`low`, `rest: 32`): nghỉ lâu hơn, nên có chỗ cần lại một người khi người đó chưa nghỉ xong. Xăng chỉ đủ khoảng 3/4 đường; cây xăng hư máy bơm, chỉ Hùng sửa được (`PUMP`), mà việc ngay sau cũng cần Hùng. Người mở đường tránh đầu cũng là người làm được việc cuối, và cũng không kịp nghỉ. Còn người làm việc đầu thì vừa kịp nghỉ để mở đường tránh cuối. Luôn có một cách xếp người giải được hết; xếp dở thì trễ chứ không kẹt.
  - Level 10, chọn đường (`map: 1`): mỗi lần mở đơn là một bản đồ mới, luôn vẽ từ dưới lên nên trái trên bản đồ là trái trên đường, xem trước được trên đơn, trên bản đồ nhỏ và trong điện thoại. Có hai ngã ba, lái sang trái, giữa hoặc phải để chọn. Đường đỏ ngắn mà đông và có việc chặn; đường xanh dài mà vắng; hẻm tím tắt, hẹp, nhiều ngã rẽ và có cổng khóa. Bảng ở ngã ba chỉ ghi hướng, muốn biết đường nào thì coi bản đồ. Loại đường nằm ở `ROADS`, hình dạng ở `makeMap()`, đồ trên đường ở `roadside()`.
  - Level 10, hẻm tím luôn là đường ở giữa; đường đỏ và đường xanh nằm hai bên, đổi bên ngẫu nhiên.
  - Level 10, hẻm tím là đường nhanh nhất mà khó nhất: chạy nhanh hơn (`fast`). Bên trong có ba ngã rẽ (`splits`), mỗi lần chọn trái hoặc phải, bảng cho biết bên nào có gì: việc chặn đường cần người giúp, hai vật cản mạnh, hoặc đường vòng thêm hai góc cua. Tất cả ngẫu nhiên mỗi lần chạy (`nextTee()`, `takeTee()` trong `game.js`). Làm việc trong hẻm chỉ nghỉ 10 phút (`rest`). Góc cua đẩy xe ra tường ngoài (`skid`): ôm phía trong thì vọt lên (`clean`), quẹt tường thì chậm lại (`scrape`), không mất ❤️.
  - Level 10, đường xanh: đi một lần thì vừa kịp, đi hai lần là trễ dù làm đúng hết (`len` trong `ROADS.chill`, `time` của level).
  - Chạm trễ vẫn tính: đúng người mà xe đã tới cổng thì cổng mở liền; việc chặn đường thì chỉ cần gửi trước lúc đụng, người đó làm xong mới tính.
  - Level 10, nghỉ 30 phút (`rest: 30`): người làm việc ở đường đỏ 1 chưa kịp nghỉ để mở hẻm 2; người mở hẻm 1 thì kịp nghỉ để làm việc ở đường đỏ 2. Đường xanh lúc nào cũng đi được.
  - Có việc bẫy: nhìn giống việc khác nhưng cần người khác, ví dụ trâu đứng lì cần Hoa, trâu ngủ say cần Thảo. Dũng luôn làm được việc ngay trước việc cần đúng ảnh, nên gọi sớm thì lát nữa phải đợi ảnh nghỉ xong hoặc gửi đại người khác.
  - Mỗi lần mở đơn là một bộ việc và một khách khác, trên cùng một con đường. Nội dung nằm ở `CREW`, `JOBS`, `JOB` trong `data.js`, cách xáo nằm ở `mix()` trong `game.js`.
- **Level 7 và 9, "khách giấu tên":** đơn không hiện tên và mặt khách, chỉ có hồ sơ mơ hồ để đọc trước. Tới nơi có ba người, người chơi nhìn từng người, so với hồ sơ rồi đoán. Hồ sơ nằm ở `PROFILE`: mỗi dòng riêng lẻ nên hợp hai, ba người, cả ba dòng mới chỉ ra một người, và không gọi thẳng tên chi tiết nhìn thấy được.
- Bảng tím là đồ theo thời tiết, bảng xanh đậm là đánh đổi: được một thứ, mất một thứ.
- Tới nơi có ba người đứng chờ: lái vào đúng người đã đặt món, trước hạn. Ở mọi level, cuối đường hiện lại ba dòng hồ sơ của khách (`clues` trong `game.js`).
- Tới nơi mà hỏi nhầm người: lần đầu chỉ trễ 6 phút và mất một sao, xe lùi lại cho chọn trong hai người còn lại; nhầm lần hai mới thua.
- Thua một level từ lần thứ hai: chạy lại được +2 ❤️, thêm mỗi lần thua, tối đa +6. Thắng thì hết.
- Độ khó: level 1, 2 gần như ai cũng qua, khó dần tới boss rồi thả lỏng một level, level 19 và 20 khó nhất. Level khó khó ở chỗ lấy 3 sao, không phải ở chỗ qua màn.
- Mỗi level tối đa 3 sao: giao đúng người, đúng giờ, không va chạm. Cứ hết 5 level là tới hạn tiền trọ: thiếu thì có đoạn truyện bị Bà Nga khóa cửa, phải chạy lại level cũ để kiếm đủ.

## Quy ước

- Cài đặt (nút bánh răng ở màn hình chính): nhạc nền, âm thanh, ngôn ngữ ENG/VN. Viết chữ mới bằng tiếng Việt, rồi thêm bản tiếng Anh vào `lang.js`; câu nào chưa có thì vẫn hiện tiếng Việt. Nhạc nền là file `music.m4a` (bài `game_track` của BMWRacing, đã cắt đúng nhịp để lặp lại mượt); muốn đổi bài thì thay file này.
- Tiền: icon rồi tới số, ví dụ `💵 110`. Trong chữ cứ viết 💵, game tự vẽ thành đồng xu. Không viết "đ" hay "k".
- Giờ: một giây chạy xe là một phút trên đồng hồ trong game (cả game chạy nhanh hơn 15%, chỉnh ở `PACE`). Lúc xe tự chậm lại cho người chơi suy nghĩ thì đồng hồ cũng chậm theo; kẹt, bị cản, té xe hay hết xăng thì không. Đồng hồ hiện "Bây giờ" và "Giao trước".
- Khúc cua là góc phố thật: đường có hình dạng thật (`shape`, `spot` trong `game.js`), máy quay quay theo. Góc cua tự dời tới chỗ không có việc, bảng, đèn hay đường tránh (`corners`). Ngã ba ở level 10 và 18 có đủ các nhánh phố, chọn nhánh nào thì quẹo vô nhánh đó.
- Hiệu ứng: hình hoạt hình viền đậm giống nét vẽ (`puff`, `ring`, `glow`, `drawScreenFx` trong `game.js`): sao và giấy màu khi đúng người, mỗi vật cản văng ra đồ của nó (`BITS`: lông vịt, ốc vít, bánh mì, nốt nhạc...), mỗi người giúp có hiệu ứng riêng lúc làm việc (`CREWFX`), sao quay quanh nón khi vừa tông, vết bánh xe khi cua, lửa ống xả khi chạy nhanh, đổ mồ hôi khi sắp trễ, khói khi sai, tia lửa khi quẹt tường, vệt tốc độ khi chạy nhanh, viền đỏ đập theo nhịp khi còn dưới 12 phút (`HURRY`). Máy bật "giảm chuyển động" thì không có hạt bay.
- Tim (`❤️`): một số duy nhất, vừa là sức húc vừa là máu. Người chơi và vật cản đều hiện icon + số, không có thanh. Cả game dùng chung một hình tim (`ICONS` trong `game.js`), khiên vẽ cùng kiểu.
- Hình vật cản, xe và shipper không có chữ.
- Chữ lúc đang chạy: càng ít càng tốt. Câu nhắc chỉ vài từ, và không nhắc lại thứ đã thấy trên màn hình (tên việc, số bay lên, đếm ngược, thẻ trạng thái). Người đi đường chỉ thỉnh thoảng mới nói (`murmur` trong `game.js`).

Chơi tại: https://mdcxi.github.io/deadline-is-coming/

Hình shipper là ảnh PNG nhúng trong `art.js` (`HERO`); áo mưa, nón lá, khăn được vẽ đè lên trên.

Thùng gỗ lăn lấy từ hoạt hình Spine `barrel` của LastZ, đã xuất sẵn thành ảnh và toạ độ từng mảnh trong `art.js` (`barrel`), nên không cần thư viện Spine.

Web thuần, không cần build: `index.html`, `art.js` (hình vẽ SVG), `data.js` (nội dung, thông số), `lang.js` (bản tiếng Anh), `game.js` (luật chơi, vẽ đường, giao diện).

Trước khi commit nhớ chạy `./stamp.sh`: gắn mã phiên bản cho các file `.js` để trình duyệt không dùng lẫn file cũ và mới.
