(window.DE = window.DE || []).push({
id: 3, ten: "Ứng dụng tìm phòng trọ", mota: "Tệp ngụy trang, API luôn trả 200, tin nhắn nhân đôi, cuộn vô hạn lệch dòng, hai máy chủ.", dokho: "Nhỉnh hơn đề mẫu",
cau: [
{ t: "Ảnh phòng trọ là một trang HTML", goiy: "Upload an toàn (tuần 11)",
ds: `<p>Chủ trọ đăng ảnh phòng. Cấu hình hiện tại chỉ chấp nhận tệp khi <code>Content-Type</code> mà client khai trong phần tệp là <code>image/*</code>; tệp được lưu với <b>tên gốc</b> vào thư mục tĩnh, cùng origin với ứng dụng. Chuỗi middleware:</p>
<p class="mono">multer (ghi tệp xuống đĩa) → requireAuth → controller (kiểm tra phòng, ghi CSDL)</p>
<p>Đội vận hành phát hiện:</p>
<ul><li>Tệp <code>phong-dep.html</code> nằm trong thư mục ảnh; mở URL của nó thì JavaScript bên trong chạy.</li><li>Hai chủ trọ cùng đăng <code>IMG_0001.jpg</code>: phòng của người này hiện ảnh của người kia.</li><li>Đĩa đầy dù số ảnh trong CSDL rất ít; log có nhiều request <code>401</code> dung lượng lớn.</li></ul>`,
a: "Nối từng hiện tượng với đúng quyết định thiết kế gây ra nó. Vì sao tệp .html vượt qua được bước kiểm tra kiểu ảnh?",
b: "Đề xuất lại thứ tự xử lý và quy tắc đặt tên, kiểm tra nội dung, phục vụ tệp. Với mỗi bước từ chối, cho biết mã trạng thái và tệp đã ghi được xử lý ra sao.",
c: "Nêu hai phép thử bằng công cụ gửi request (không qua giao diện): tệp giả ảnh và người gửi chưa đăng nhập. Ghi kết quả ở response lẫn trên đĩa.",
da: { a: [
"Tệp HTML: <code>Content-Type</code> của phần tệp <b>do client tự khai</b>, kẻ gửi ghi <code>image/png</code> cho tệp HTML là qua. Giữ tên gốc nên đuôi <code>.html</code> còn nguyên, server tĩnh trả <code>text/html</code> và script chạy <b>trong origin của ứng dụng</b>.",
"Ảnh lẫn: tên gốc không duy nhất, tệp sau <b>ghi đè</b> tệp trước; hai dòng CSDL trỏ cùng một URL.",
"Đĩa đầy: multer ghi tệp <b>trước</b> khi kiểm tra đăng nhập, request 401 vẫn để lại tệp không ai tham chiếu, không ai xóa. Request bị controller từ chối cũng vậy."],
b: [
"Thứ tự: <b>requireAuth → kiểm tra quyền với phòng → multer có giới hạn dung lượng/số tệp → kiểm tra nội dung → controller</b>. Người lạ nhận 401, sai chủ 403/404 trước khi có byte nào được ghi. Quá dung lượng 413.",
"Kiểm tra <b>magic bytes</b> trên nội dung thật, chỉ nhận JPEG/PNG/WebP, không nhận SVG/HTML; sai → <b>415</b> và xóa tệp vừa ghi. Tốt hơn nữa: mã hóa lại ảnh bằng thư viện ảnh.",
"Tên lưu = <b>UUID + đuôi suy từ loại thật</b>; tên gốc chỉ là dữ liệu hiển thị. Phục vụ kèm <code>X-Content-Type-Options: nosniff</code>, lý tưởng ở origin riêng. Controller lỗi (404, 500) → xóa tệp đã ghi rồi mới chuyển lỗi. Tệp độc cũ phải được quét và gỡ."],
c: [
"Đăng nhập, gửi tệp HTML tên <code>phong-dep.html</code> nhưng khai <code>image/png</code> → <b>415</b> JSON; số tệp trong thư mục trước và sau <b>bằng nhau</b>; CSDL không thêm dòng.",
"Không gửi token/cookie, tải ảnh thật 1,9 MB → <b>401</b> và không có tệp mới trên đĩa. (Thêm: hai tài khoản cùng gửi <code>IMG_0001.jpg</code> → hai URL khác nhau, mỗi phòng đúng ảnh.)"] },
bay: "Chỉ kiểm tra đuôi tệp hoặc thuộc tính accept của ô chọn tệp: cả hai đều do client quyết định.",
link: ["11#upload-safety|T11 · Bốn lớp kiểm soát", "11#upload|T11 · multer"] },

{ t: "Mọi thứ đều 200 OK", goiy: "Hợp đồng lỗi của REST API (tuần 4, 9, 10)",
ds: `<p>API đặt lịch xem phòng luôn trả status <code>200</code>, kết quả thật nằm trong body:</p>
<div class="tablewrap"><table><thead><tr><th>#</th><th>Tình huống</th><th>Body hiện tại</th></tr></thead><tbody><tr><td>1</td><td>Body gửi lên không phải JSON hợp lệ</td><td><code>{"success":false,"msg":"loi"}</code></td></tr><tr><td>2</td><td>JSON đọc được nhưng ngày xem ở quá khứ</td><td><code>{"success":false,"msg":"loi"}</code></td></tr><tr><td>3</td><td>Khung giờ vừa có người khác đặt</td><td><code>{"success":false,"msg":"loi"}</code></td></tr><tr><td>4</td><td>Mã phòng không tồn tại</td><td><code>{"success":true,"data":null}</code></td></tr><tr><td>5</td><td>Mất kết nối CSDL</td><td><code>{"success":false,"msg":"connect ECONNREFUSED 10.0.0.5:5432"}</code></td></tr></tbody></table></div>
<p>Hệ quả: giao diện hiện “Đặt lịch thành công” cho người bị trùng giờ vì mã client chỉ kiểm tra <code>response.ok</code>; CSDL hỏng 20 phút mà hệ thống giám sát tỉ lệ 5xx không báo động.</p>`,
a: "Giải thích hai hệ quả trên theo cách client, tầng giám sát và bộ nhớ đệm đọc một response HTTP. Body ở tình huống 5 còn gây vấn đề gì khác?",
b: "Lập bảng mã trạng thái cho cả năm tình huống, mỗi mã kèm một câu lý do. Mô tả body lỗi thống nhất để giao diện phân biệt được “sửa lại ngày” với “chọn giờ khác”.",
c: "Nêu cách kiểm chứng tình huống 3 và 5 sau khi sửa, gồm quan sát ở response, giao diện và log.",
da: { a: [
"<code>fetch</code> đặt <code>response.ok</code> theo status 200–299, không đọc body. Status 200 nói “thành công” nên client đi nhánh thành công dù body ghi <code>success:false</code>.",
"Giám sát, proxy, công cụ thử lại, bộ nhớ đệm chung đều làm việc trên <b>status</b>: CSDL hỏng vẫn là 200 nên tỉ lệ 5xx bằng 0; response lỗi của GET còn có thể bị lưu đệm như dữ liệu đúng.",
"Tình huống 5 lộ địa chỉ và cổng CSDL nội bộ cho người ngoài. Chi tiết này chỉ nên nằm trong log server. Ngoài ra <code>msg: \"loi\"</code> giống nhau khiến client không thể phân biệt cách xử lý."],
b: [
"1 → <b>400</b>: không đọc được request. 2 → <b>422</b>: đọc được nhưng vi phạm quy tắc dữ liệu (chấp nhận 400 nếu nhất quán). 3 → <b>409</b>: dữ liệu hợp lệ nhưng xung đột trạng thái hiện tại.",
"4 → <b>404</b>: tài nguyên được chỉ đích danh không tồn tại. 5 → <b>503</b> (hoặc 500): lỗi phía server, không phải lỗi người dùng; 503 gợi ý thử lại sau. Thành công tạo lịch → <b>201</b>.",
"Body thống nhất kiểu Problem Details (<code>application/problem+json</code>): <code>type/title/status/detail</code>, thêm <b>mã máy đọc</b> như <code>SLOT_TAKEN</code>, <code>errors</code> theo từng trường cho 422 và <code>requestId</code>. 422 → báo đỏ dưới ô ngày; 409 → giữ form, tải lại khung giờ trống."],
c: [
"<b>Trùng giờ:</b> hai tài khoản cùng mở khung 9h, A đặt trước (201), B đặt sau → <b>409</b>, <code>application/problem+json</code>, mã <code>SLOT_TAKEN</code>; giao diện B báo giờ đã có người đặt, không có chữ “thành công”, CSDL có một lịch.",
"<b>CSDL hỏng:</b> dừng CSDL ở môi trường thử, gửi yêu cầu → <b>503/500</b>, body chỉ có thông báo chung và <code>requestId</code>, không có IP; log server có chi tiết với cùng <code>requestId</code>; biểu đồ 5xx tăng."] },
bay: "Đổi mọi lỗi thành 400 hoặc 500 vẫn bắt client phải đoán.",
link: ["10#errors|T10 · Lỗi có đường đi riêng", "10#rest|T10 · REST", "4#part7-ajax|T04 · Fetch API"] },

{ t: "Vào phòng chat thứ ba thì mỗi tin hiện ba lần", goiy: "useEffect và cleanup (tuần 6, 11)",
ds: `<p>Màn hình chat với chủ trọ có cột danh sách phòng bên trái và khung tin nhắn bên phải. Khung tin nhắn dùng một <code>useEffect</code>: mở kết nối nhận tin của <code>phongId</code>, mỗi tin đến thì thêm vào danh sách. Effect <b>không trả về hàm nào</b>. Quan sát:</p>
<ul><li>Mở phòng 1, sang phòng 2, rồi sang phòng 3: đang ở phòng 3 vẫn thấy tin mới của phòng 1 và 2 chen vào.</li><li>Mở phòng 1, sang phòng 2, quay lại phòng 1: mỗi tin mới của phòng 1 hiện <b>hai lần</b>.</li><li>Ở chế độ phát triển với <code>StrictMode</code>, chỉ mới mở phòng 1 đã thấy tin hiện hai lần; bản production thì không.</li></ul>
<p>Một bạn đề nghị xóa <code>StrictMode</code>; bạn khác đề nghị đổi mảng phụ thuộc thành <code>[]</code>.</p>`,
a: "Giải thích ba quan sát bằng số kết nối đang mở tại từng thời điểm. StrictMode gây ra lỗi hay làm lộ lỗi?",
b: "Nhận xét hai đề nghị. Trình bày cách sửa, nêu thứ tự React thực hiện dọn dẹp và thiết lập khi phongId đổi từ 1 sang 2. Danh sách tin cũ trên màn hình nên được xử lý thế nào?",
c: "Nêu phép kiểm chứng dựa trên số kết nối trong tab Network và dựa trên tin nhắn hiển thị.",
da: { a: [
"Mỗi lần <code>phongId</code> đổi, effect mở kết nối mới nhưng không ai đóng kết nối cũ. Ở phòng 3 đang có <b>3 kết nối</b> (1, 2, 3), tất cả cùng thêm tin vào danh sách đang hiện.",
"1 → 2 → 1: có <b>hai kết nối cùng tới phòng 1</b> và một tới phòng 2, nên mỗi tin phòng 1 được thêm hai lần.",
"StrictMode ở môi trường phát triển cố ý chạy thiết lập → dọn dẹp → thiết lập thêm một vòng. Không có dọn dẹp thì còn 2 kết nối ngay từ đầu. Nó <b>làm lộ</b> lỗi thiếu cleanup; production vẫn hỏng khi đổi phòng."],
b: [
"Bỏ StrictMode chỉ giấu triệu chứng. Mảng <code>[]</code> khiến effect chỉ chạy một lần: đổi sang phòng 2 vẫn nghe phòng 1, tức đổi lỗi này lấy lỗi khác, và khi rời màn hình kết nối vẫn không đóng.",
"Giữ phụ thuộc <code>[phongId]</code>, <b>trả về hàm cleanup</b> đóng kết nối/gỡ listener và chặn tự kết nối lại. Khi 1 → 2: React chạy cleanup của lần trước (<b>đóng phòng 1</b>) rồi mới thiết lập lần mới (<b>mở phòng 2</b>). Rời màn hình cũng chạy cleanup.",
"Danh sách tin thuộc về phòng: khi đổi phòng phải đặt lại (ví dụ đặt <code>key={phongId}</code> cho khung chat, hoặc lưu tin theo từng phòng) rồi tải lịch sử phòng mới, bỏ qua lịch sử của phòng cũ về muộn. Khử trùng theo id tin là lớp bổ sung, không thay cho cleanup."],
c: [
"Mở tab Network (lọc WS/EventStream), đi 1 → 2 → 1 → 3: sau mỗi bước chỉ <b>một</b> kết nối còn mở, các kết nối trước đã đóng. Rời màn hình: 0 kết nối.",
"Đang ở phòng 3, dùng tài khoản khác gửi một tin có nội dung đánh dấu vào phòng 1 và một tin vào phòng 3: màn hình chỉ thêm <b>đúng một</b> tin của phòng 3. Lặp lại khi <b>vẫn bật StrictMode</b>, kết quả như vậy."] },
bay: "Chỉ khử trùng theo id tin: hết hiện đôi nhưng tin của phòng khác vẫn lọt vào và kết nối vẫn rò rỉ.",
link: ["6#module-5|T06 · Cleanup", "6#module-4|T06 · StrictMode", "11#websocket|T11 · WebSocket trong React"] },

{ t: "Cuộn vô hạn: phòng lặp lại, phòng biến mất", goiy: "Phân trang offset và cursor (tuần 10)",
ds: `<p>Danh sách phòng mới đăng sắp theo thời điểm đăng giảm dần, mỗi lần cuộn tải <b>3</b> phòng bằng <code>?page=n&limit=3</code>. Ban đầu, danh sách theo id là: <b>20, 19, 18, 17, 16, 15, 14, …</b>. Client đã tải trang 1 và đang hiển thị 20, 19, 18.</p>
<ul><li><b>Kịch bản P:</b> trước khi tải trang 2, có hai phòng mới 22 và 21 được đăng.</li><li><b>Kịch bản Q:</b> (bắt đầu lại từ danh sách ban đầu) trước khi tải trang 2, phòng 20 bị gỡ.</li></ul>
<p>Nhóm chuyển sang cursor: “lấy các phòng có <code>thoi_diem_dang</code> nhỏ hơn thời điểm của phòng cuối cùng đang hiển thị”. Kiểm thử lại thì phòng <b>17</b> không bao giờ xuất hiện. Được biết phòng 18 và 17 được nhập hàng loạt nên có <b>cùng thời điểm đăng</b>.</p>`,
a: "Tính chính xác các id mà trang 2 trả về trong kịch bản P và Q khi dùng page/limit. Nêu phòng nào bị lặp, phòng nào bị mất và nguyên nhân chung.",
b: "Giải thích vì sao cursor đầu tiên của nhóm làm mất phòng 17. Đề xuất thứ tự sắp xếp và nội dung cursor đúng. Khi đó phòng mới 21, 22 nên được đưa tới người dùng thế nào?",
c: "Thiết kế dữ liệu thử và phép kiểm tra tự động khẳng định “không lặp, không sót” cho cả P, Q và trường hợp trùng thời điểm.",
da: { a: [
"P: danh sách thành 22, 21, 20, <b>19, 18, 17</b>, 16… Trang 2 bỏ 3 dòng đầu → trả <b>19, 18, 17</b>. Phòng 19 và 18 bị <b>lặp</b>.",
"Q: danh sách thành 19, 18, 17, <b>16, 15, 14</b>… Trang 2 trả <b>16, 15, 14</b>. Phòng <b>17 bị mất</b> (đã trượt lên trang 1 mà client không tải lại).",
"Nguyên nhân chung: offset là <b>vị trí đếm từ đầu</b> tại thời điểm truy vấn. Thêm/xóa phía trước làm cả danh sách dịch chuyển, còn client giả định nó đứng yên."],
b: [
"Phòng cuối đang hiện là 18, thời điểm T. Điều kiện <code>thoi_diem &lt; T</code> loại <b>mọi</b> dòng có thời điểm đúng bằng T, trong đó có 17. Đổi thành <code>≤ T</code> thì 18 bị lặp. Cột sắp xếp không duy nhất thì một mình nó không xác định được vị trí.",
"Sắp theo <b>(thoi_diem_dang DESC, id DESC)</b>, cursor mang <b>cả hai</b> giá trị của dòng cuối: lấy dòng có <code>thoi_diem &lt; T</code> hoặc (<code>thoi_diem = T</code> và <code>id &lt; 18</code>). Lấy thừa một dòng (limit + 1) để biết còn trang sau; index khớp thứ tự sắp xếp.",
"Cursor đi về phía cũ nên 21, 22 không tự xuất hiện, và như vậy là đúng: không chen vào giữa. Hiện nút “Có 2 phòng mới”, nhấn thì tải lại từ đầu. Đánh đổi: cursor không nhảy thẳng tới trang bất kỳ."],
c: [
"<b>Dữ liệu:</b> 9 phòng, trong đó 18 và 17 cùng thời điểm và <b>nằm đúng ranh giới trang</b> (18 là dòng cuối trang 1). Test tải trang 1 → thực hiện thay đổi P hoặc Q trên CSDL → tải tiếp tới hết.",
"<b>Khẳng định:</b> gộp id mọi trang: số id = số id phân biệt (không lặp); tập id chứa mọi phòng tồn tại từ đầu và chưa bị gỡ (không sót, gồm 17); thứ tự không tăng. Chạy cùng test trên bản page/limit phải <b>thất bại</b> để chứng minh test bắt được lỗi."] },
bay: "Khử trùng ở client che được kịch bản P nhưng không thể khôi phục phòng bị mất ở Q.",
link: ["10#rest|T10 · Offset vs cursor", "4#part3-es6|T04 · Set, Map"] },

{ t: "Thêm máy chủ thứ hai, một nửa thông báo biến mất", goiy: "Realtime trên nhiều instance (tuần 11)",
ds: `<p>Thông báo “chủ trọ đã trả lời” được gửi bằng SSE. Mỗi tiến trình Node giữ trong bộ nhớ một bảng <code>userId → các kết nối đang mở</code>; khi có sự kiện, tiến trình ghi thông báo vào CSDL rồi tra bảng này để gửi. Với một tiến trình, mọi thứ đúng.</p>
<p>Để chịu tải, nhóm chạy hai tiến trình <b>S1</b>, <b>S2</b> sau bộ cân bằng tải chia request luân phiên. Từ đó khoảng một nửa thông báo không hiện ngay, nhưng <b>F5 thì thấy đủ</b>. Log không có lỗi. Hai đề nghị:</p>
<ol><li>Bật “phiên dính” (sticky session) để mỗi người dùng luôn vào một tiến trình.</li><li>Khi cập nhật phiên bản, khởi động lại cả hai tiến trình cùng lúc cho nhanh.</li></ol>`,
a: "An giữ kết nối SSE ở S1, chủ trọ gửi trả lời qua request rơi vào S2. Theo dõi sự kiện này từng bước để giải thích vì sao An không thấy, vì sao không có lỗi, và vì sao F5 lại thấy.",
b: "Vì sao đề nghị 1 không giải quyết được? Đề xuất kiến trúc để sự kiện sinh ở tiến trình nào cũng tới đúng người nhận, và chỉ rõ thành phần nào giữ dữ liệu bền. Nếu tín hiệu giữa hai tiến trình bị rơi thì người dùng nhận bù bằng cách nào?",
c: "Nêu phép thử chứng minh thông báo đi được chéo tiến trình, và phép thử cho lúc khởi động lại (liên quan đề nghị 2).",
da: { a: [
"S2 nhận request, ghi thông báo vào CSDL thành công, rồi tra bảng kết nối <b>trong bộ nhớ của S2</b>. Kết nối của An nằm trong bộ nhớ S1 nên S2 không thấy ai để gửi.",
"“Không có kết nối nào của An” là trạng thái bình thường (người dùng ngoại tuyến) nên không ném lỗi, log im lặng. S1 thì không hề biết có sự kiện.",
"F5 đọc danh sách từ <b>CSDL dùng chung</b> nên đủ. Tỉ lệ khoảng một nửa vì sự kiện và kết nối rơi vào cùng tiến trình với xác suất khoảng 1/2."],
b: [
"Phiên dính chỉ cố định <b>mỗi người</b> vào một tiến trình. Người tạo sự kiện (chủ trọ) và người nhận (An) là hai người, vẫn có thể ở hai tiến trình khác nhau.",
"Thêm kênh <b>pub/sub dùng chung</b> (Redis hoặc LISTEN/NOTIFY của PostgreSQL): ghi CSDL và commit trước → phát tín hiệu lên kênh → <b>mọi tiến trình</b> đăng ký kênh, mỗi tiến trình tra bảng cục bộ và gửi cho kết nối mình giữ. CSDL là nơi bền; bảng kết nối vẫn ở bộ nhớ từng tiến trình.",
"Pub/sub thường không lưu lại tin. Bù bằng id tăng dần: client nối lại gửi <code>Last-Event-ID</code>, server đọc CSDL các thông báo sau id đó; client bỏ id đã có. Nếu kết nối không đứt mà tín hiệu rơi thì cần đối chiếu định kỳ (client hoặc tiến trình đọc lại theo id cuối)."],
c: [
"<b>Chéo tiến trình:</b> ghi tên tiến trình vào log/header, nối SSE của An <em>trực tiếp</em> vào S1 và gửi trả lời <em>trực tiếp</em> vào S2 (bỏ qua bộ cân bằng tải để không phụ thuộc may rủi). Mong đợi: An thấy đúng <b>một</b> thông báo trong khoảng một giây, không F5; lặp chiều ngược lại.",
"<b>Khởi động lại:</b> tắt S1 khi An đang nối, tạo thông báo trong lúc đứt → client nối sang S2 kèm <code>Last-Event-ID</code> và nhận đủ, không trùng. Khởi động lại <b>lần lượt</b>, thời gian nối lại có độ trễ ngẫu nhiên; khởi động cùng lúc thì mọi client đứt và dồn vào một thời điểm."] },
bay: "Đưa bảng kết nối vào Redis: đối tượng kết nối (socket) không thể lưu sang máy khác, chỉ sự kiện mới chuyển được.",
link: ["11#sse|T11 · SSE, Last-Event-ID", "11#websocket|T11 · Nhiều instance, pub/sub"] }
]});
