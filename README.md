# Deadline is coming

Game màn hình dọc: bạn sinh viên IT ra trường thất nghiệp vì AI, chuyển sang chạy ship để đóng tiền trọ, tối về gửi CV.

- 20 level, mỗi level là một đơn trong một ngày. Qua level này mới mở level sau, màn hình chính hiện từng cụm 5 level, bấm ‹ › để lật.

  | Level | Kiểu chơi |
  |---|---|
  | 1 tới 5 | Bảng tim: đường thẳng, khúc cua, mưa, cạn xăng, mini boss Robot Tuyển Dụng |
  | 6 | Làm quen người giúp: tự giới thiệu, rồi bàn tay chỉ vào đúng người ở việc đầu tiên |
  | 7 tới 10 | Người giúp: bốn việc lẻ, việc cần hai người trong mưa, cạn xăng, bản đồ ngẫu nhiên với boss Xe Lu |
  | 11 tới 20 | Trộn bảng tim và người giúp, thêm bốn người mới và chuyện ngoài phố. Mini boss level 15, boss Bà Nga level 20 |

- Nhịp level 11 trở đi theo LastZ (`beats` trong `LEVELS`, xếp bằng `lay()`): thứ để gom hoặc việc phải giải, một đợt vật cản, rồi đợt sau đông hơn. Sau boss là một level dễ thở.
- **Hàng xóm mách (`gossip`, level 11 trở đi):** đơn không cho biết gì về khách. Ai làm đúng việc thì mách một điều (`GOSSIP`), đủ ba điều mới chỉ ra một người. Sai người hoặc bỏ lỡ thì mất manh mối đó.
- **Người mới:** Minh (công an) giữ trật tự (đánh ghen, quẹt xe, trộm chó), Phúc (tổ trưởng) cả xóm nể (rạp cưới, rước dâu, karaoke), Long (cứu hỏa) dập và xịt (bếp nướng, trụ điện, ong), Ngọc (y tá) sơ cứu (say xỉn, xỉu, dân IT kiệt sức). Mỗi level chọn bốn người (`crew`), ai mới gặp thì tự giới thiệu trước khi chạy (`meet`).
- **Trước khi chạy**, level nào có người giúp hoặc khách bí ẩn (từ level 6) thì hiện một thẻ ngay trên đường: tối đa ba điều đáng chú ý có ghi tên, ai giúp được, và chọn shipper. Chọn ai thì xe trên đường đổi theo. Xanh trâu hơn (+2 ❤️), Vàng chạy nhanh hơn 7%. Chỉnh hoặc thêm shipper ở `RIDERS`.
- **Mỗi boss một kỹ năng** (`SKILLS`): level 5 quét laser theo làn, level 10 động đất văng đá chừa một khe, level 15 đóng băng thời gian rồi thả giấy ra cùng lúc (không bao giờ trong lúc đang đòi việc), level 20 cúp điện chỉ còn đèn xe, và khi còn nửa máu thì xen thêm dép bay (`rage`).
- Tên nhân vật đổi theo ngôn ngữ: tiếng Việt là Thảo, My, Hùng..., tiếng Anh là Ms. Rosa, Ms. Lily, Mr. Bob...
- Tiền trọ đóng sau mỗi 5 level: 300, 450, 700, 1000 (`RENTS`).
- Màn hình chính: chọn level, mua đồ nghề, đọc hộp thư xin việc (phong bì bên trái, chấm đỏ là có thư mới), đóng trọ, bấm Play để mở app Giao Lẹ nhận đơn.
- Kéo ngang để lái. Số tim trên đầu vừa là sức húc vừa là máu: vật cản có số bằng hoặc nhỏ hơn thì húc bay, lớn hơn thì phải né, húc vào là mất gần 1/3 số tim và hư xe.
- Chọn bảng tim (xanh là +, đỏ là −) để đủ tim phá chốt chặn cuối đường (level 1 tới 5 và một số level từ 11). Thiếu tim hoặc hết tim thì chơi lại đúng level đó.
- Đèn giao thông: trước đèn có bảng x2 SPEED và /2 SPEED. Chọn x2 thì kịp đèn xanh, chọn /2 thì xe tự dừng chờ hết đèn đỏ trong khi hạn giao vẫn chạy.
- **Từ level 6, "đúng người đúng việc":** mỗi level có đội bốn người (`crew`). Level 6 tới 10 không có bảng tim, level 11 tới 20 trộn cả hai. Đội chỉ hiện khi đã tới gần chỗ cần giúp, nằm ngay phía trên vật cản (`near` trong `JOB`), lúc đó chạm vào một người để giao. Đúng người thì đường thông và được thêm 3 phút (`bonus`), kể cả từng nửa của việc hai người và việc robot đòi. Sai người hoặc chưa giao ai mà đã đụng vào thì trễ thêm 6 phút (`miss`), rồi chạy tiếp, không mất ❤️. Riêng việc bên lề đường (kiểu `bonus`, bảng vàng có ❤️⛽) thì thưởng khác: đúng người được thêm 1 ❤️ (`heart`), 15% bình xăng (`fuel`, ở Level 9 vẫn chưa đủ để bỏ qua cây xăng) và 💵 3 (`pay`), không thêm phút; chạy ngang luôn hoặc gọi sai cũng không bị phạt, chỉ mất phần thưởng. Lúc cần chọn người thì thời gian chạy chậm lại, mỗi lần chọn có đúng 5 giây thật (`pick`); thanh đếm ngược ngay dưới đội hết là đụng. Làm đúng việc xong thì người đó nghỉ đúng một lượt (chặng kế tiếp có hiện đội), rồi giúp tiếp được. Một lượt là mọi thứ hiện ra cùng lúc: cổng đường tránh và việc phía sau, hay hai nửa của việc chung, đều tính là một. Đếm bằng lượt vì đội không hiện suốt nên không ai canh phút được; gửi nhầm thì đụng xong là rảnh lại ngay, nên một lần nhầm không kéo theo việc sau. Mở `index.html?thu=N` (N từ 2 tới 20) để vào thẳng (dùng save riêng).
  - Level 7 có bốn việc lẻ. Level 8 và 14 có mưa hoặc lạnh, ba việc lẻ rồi một việc cần hai người, và có một đường tránh. Chỉnh bằng `combo`, `ways`, `stops` trong `LEVELS`. Việc cần hai người là một vật cản chồng hai thứ: người hoặc con vật (`on`) đứng trên máy móc hoặc đồ nặng (`base`), ví dụ chó nằm trên xe hư. Phải gọi đủ cả hai, ai trước cũng được, chung một thanh 7 giây (`both`); nửa nào chưa xong thì trễ thêm 6 phút.
  - Nhìn hình là biết gọi ai: người thì Thảo, máy móc thì Hùng, con vật thì Hoa, đồ nặng thì Dũng; bốn người mới ở trên. Mỗi việc chỉ một người làm được (riêng đánh ghen và karaoke thì Minh và Phúc đều được). Việc có ba kiểu (`how` trong `JOBS`): chặn đường; đi rề rề phía trước (`slow`); đứng bên lề đường, không cản ai (`bonus`): hai người cãi nhau, máy bán nước hư, mèo con đi lạc, thùng hàng nặng. Level 11 trở đi có thể có tối đa một việc bên lề. Hai kiểu đầu đụng vào là bị phạt phút, kiểu bên lề thì chỉ có thưởng.
  - Thứ rượt theo từ phía sau (`HUNT`, từ Level 7; đặt bằng `hunts` trong `LEVELS`): ngỗng, đá lăn, người bán kẹo. Không cần ai giúp, không có thưởng, chỉ cần né: nó canh theo xe, làn của nó hiện vệt đỏ khoảng nửa giây rồi lao tới. Trúng thì mất ❤️ như tông xe. Nó chỉ tới lúc đường trống, không bao giờ trùng với lúc phải chọn người hay chọn bảng.
  - Đường tránh (`WAYS`): ở Level 8 trước việc thứ ba, ở Level 9 trước việc thứ ba và việc cuối, có cầu vượt (phí 💵 5, xuống dốc chạy nhanh) hoặc hầm chui (miễn phí, tối, có ổ gà và xe). Cổng nào cũng khóa: lái sát mép đường về phía cổng rồi chạm đúng người để mở (`LOCKS`, mở xong cũng nghỉ một lượt), sau đó chạy vô là né luôn việc đó, được thêm 3 phút, chạy nhanh hơn (chỉnh ở `WAY`). Người mở được cổng không bao giờ là người làm được việc bị né, nên hết người này thì còn cách khác. Đường tránh lời hơn hẳn sai người.
  - Lách không cần người giúp: trâu đứng lì, mấy bà nhảy và đàn vịt (`slot` trong `JOBS`) có một khe hở trượt qua trượt lại, canh đúng lúc thì chui lọt, được 💵 3. Hụt thì bị phạt phút như thường, không mất ❤️. Chỉ có khi việc đó chiếm cả đường. Ở Level 8, đường thường có thêm một hàng robot phải lách, thấy được từ xa; đi đường tránh thì khỏi gặp. Độ khó nằm ở `SLOT` và `slotX()`.
  - Không bao giờ kẹt cứng: hết người giúp thì đụng, chịu phạt phút rồi đi tiếp.
  - Việc bên lề đường (Level 7 tới 9, mỗi level một việc) phần lớn là lời thật: vật cản kế tiếp cần người khác, nên cứ giúp là được thêm ❤️, xăng và tiền. Chỉ một số là bẫy "giúp bây giờ hay để dành": vật cản ngay sau cần đúng người đó, lấy thưởng thì người đó nghỉ, trễ 6 phút. Tỉ lệ bẫy là `bait` trong `LEVELS`: Level 7 không bao giờ, Level 8 và 9 khoảng một nửa số lần mở đơn. Nếu lần nào cũng là bẫy thì không ai muốn giúp nữa. Riêng Level 8 lần nào cũng có thêm đường tránh mà người mở cổng lại là một trong hai người của việc cuối. Bẫy nào cũng tránh được: bỏ qua phần thưởng hoặc đường tránh. Màn hình tạm dừng (không phải đơn hàng) liệt kê việc theo thứ tự và ghi "+1 ❤️ +⛽" để tính trước.
  - Level 9, tính trước (`low`): có chỗ cần lại một người đúng lượt người đó nghỉ. Xăng chỉ đủ khoảng 3/4 đường; cây xăng hư máy bơm, chỉ Hùng sửa được (`PUMP`), mà việc ngay sau cũng cần Hùng. Người mở đường tránh đầu cũng là người làm được việc cuối, và cũng không kịp nghỉ. Còn người làm việc thứ hai thì vừa kịp nghỉ để mở đường tránh cuối. Luôn có một cách xếp người giải được hết; xếp dở thì trễ chứ không kẹt.
  - Level 10, chọn đường (`map: 1`): mỗi lần mở đơn là một bản đồ mới, luôn vẽ từ dưới lên nên trái trên bản đồ là trái trên đường, xem trước được trên đơn, trên bản đồ nhỏ và trong điện thoại. Có hai ngã ba, lái sang trái, giữa hoặc phải để chọn. Đường đỏ ngắn mà đông và có việc chặn; đường xanh dài mà vắng; hẻm tím tắt, hẹp, nhiều ngã rẽ và có cổng khóa. Bảng ở ngã ba chỉ ghi hướng, muốn biết đường nào thì coi bản đồ. Loại đường nằm ở `ROADS`, hình dạng ở `makeMap()`, đồ trên đường ở `roadside()`.
  - Level 10, hẻm tím luôn là đường ở giữa; đường đỏ và đường xanh nằm hai bên, đổi bên ngẫu nhiên.
  - Level 10, hẻm tím là đường nhanh nhất mà khó nhất: chạy nhanh hơn (`fast`). Bên trong có ba ngã rẽ (`splits`), mỗi lần chọn trái hoặc phải, bảng cho biết bên nào có gì: việc chặn đường cần người giúp, hai vật cản mạnh, hoặc đường vòng thêm hai góc cua. Tất cả ngẫu nhiên mỗi lần chạy (`nextTee()`, `takeTee()` trong `game.js`). Góc cua đẩy xe ra tường ngoài (`skid`): ôm phía trong thì vọt lên (`clean`), quẹt tường thì chậm lại (`scrape`), không mất ❤️.
  - Level 10, đường xanh: đi một lần thì vừa kịp, đi hai lần là trễ dù làm đúng hết (`len` trong `ROADS.chill`, `time` của level).
  - Chạm trễ vẫn tính: đúng người mà xe đã tới cổng thì cổng mở liền; việc chặn đường thì chỉ cần gửi trước lúc đụng, người đó làm xong mới tính.
  - Level 10, nghỉ một lượt: người làm việc ở đường đỏ 1 nghỉ ở việc đường chung, tới ngã ba 2 là mở hẻm được. Đường xanh lúc nào cũng đi được.
  - Level 15, boss: Robot Tuyển Dụng ném giấy (né) rồi đòi từng việc một (gọi đúng người): ống nước bể, chồng hồ sơ nặng, khách nổi giận, chó của sếp. Mỗi trận ba việc cho ba người khác nhau (chỉ đòi người có trong đội), người còn đang nghỉ thì không bị đòi trước. Việc cuối là cái laptop dính bug: cả đội đều nghỉ, hiện thêm nút "Mình", chỉ shipper làm được. Sai hoặc bỏ lỡ thì trễ 6 phút như mọi việc, trận đấu vẫn đi tiếp. Chỉnh `asks` (số việc) và `papers` (số giấy trước mỗi việc) trong `BOSSES`.
  - Level 10 không có việc bên lề đường: đường nào cũng nói về thứ chặn đường.
  - Không có việc bẫy: hình nào gọi người nấy.
  - Mỗi lần mở đơn là một bộ việc và một khách khác, trên cùng một con đường. Nội dung nằm ở `CREW`, `JOBS`, `JOB` trong `data.js`, cách xáo nằm ở `mix()` trong `game.js`.
- **Level 7 và 9, "khách giấu tên":** đơn không hiện tên và mặt khách, chỉ có hồ sơ thói quen để đọc trước. Tới nơi có ba người, nhìn ngoại hình rồi đoán ai có thói quen đó. Hồ sơ nằm ở `PROFILE`: mỗi dòng là một thói quen, suy một bước là ra một thứ nhìn thấy được trên người khách (tập tạ thì tay to), và chỉ hợp với một người.
- Bảng tím là đồ theo thời tiết, bảng xanh đậm là đánh đổi: được một thứ, mất một thứ.
- Tới nơi có ba người đứng chờ: lái vào đúng người đã đặt món, trước hạn. Ở mọi level, cuối đường hiện lại ba dòng hồ sơ của khách (`clues` trong `game.js`).
- Tới nơi mà hỏi nhầm người: lần đầu chỉ trễ tối đa 6 phút (luôn chừa đủ giờ để chọn lại) và mất một sao, xe lùi lại cho chọn trong hai người còn lại; nhầm lần hai mới thua.
- Thua một level từ lần thứ hai: chạy lại được +2 ❤️ và +4 phút, thêm mỗi lần thua, tối đa +6 ❤️ và +12 phút. Thắng thì hết.
- Độ khó: level 1, 2 gần như ai cũng qua, khó dần tới boss rồi thả lỏng một level, level 19 và 20 khó nhất. Level khó khó ở chỗ lấy 3 sao, không phải ở chỗ qua màn.
- Hết giờ mà chưa giao xong là thua ngay, phải chơi lại level đó.
- Mỗi level tối đa 3 sao: không va chạm và không hỏi nhầm ai là 3 sao, một hai lần là 2 sao, nhiều hơn là 1 sao. Cứ hết 5 level là tới hạn tiền trọ: thiếu thì có đoạn truyện bị Bà Nga khóa cửa, phải chạy lại level cũ để kiếm đủ.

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
