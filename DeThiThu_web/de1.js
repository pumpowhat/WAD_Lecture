(window.DE = window.DE || []).push({
id: 1, ten: "Một ngày ở phòng đào tạo", mota: "Tệp riêng tư, bộ lọc trên URL, gửi trùng, long polling đến muộn, thu hồi quyền.", dokho: "Tương đương đề mẫu",
cau: [
{ t: "Bảng điểm PDF ai có link cũng mở được", goiy: "Phục vụ tệp riêng tư và kiểm tra chủ sở hữu (tuần 10, 11)",
ds: `<p>Phòng đào tạo cho sinh viên tải bảng điểm. Server sinh tệp PDF, lưu tại <code>uploads/bangdiem/2212001.pdf</code> (tên tệp là mã sinh viên), và cả thư mục <code>uploads</code> được phục vụ bằng <code>express.static</code>. Nút “Tải bảng điểm” chỉ hiện sau khi đăng nhập.</p>
<p>Một sinh viên phát hiện chỉ cần đổi số trong URL là xem được bảng điểm người khác, kể cả trong cửa sổ ẩn danh. Hai lập trình viên đề xuất:</p>
<ul><li><b>Phương án 1:</b> ẩn hẳn URL, chỉ gắn vào nút bằng JavaScript sau khi kiểm tra đăng nhập ở React.</li><li><b>Phương án 2:</b> đổi tên tệp thành UUID ngẫu nhiên, vẫn để trong thư mục tĩnh.</li></ul>`,
a: "Chỉ ra request tải tệp hiện đi qua những thành phần nào và bước kiểm tra nào bị thiếu. Đánh giá từng phương án: nó chặn được gì và còn hở chỗ nào?",
b: "Đề xuất nơi lưu tệp và trình tự kiểm tra ở server khi một request tải bảng điểm đến. Nêu mã trạng thái cho ba trường hợp: chưa đăng nhập, đăng nhập nhưng không phải chủ bảng điểm, và hợp lệ.",
c: "Nêu hai phép kiểm chứng bằng hai tài khoản sinh viên khác nhau và một cửa sổ ẩn danh, ghi rõ mã trạng thái và nội dung nhận được.",
da: { a: [
"Request <code>GET /uploads/bangdiem/…pdf</code> được <code>express.static</code> trả ngay từ đĩa. Nó <b>không đi qua</b> bước xác thực (là ai) lẫn bước kiểm tra chủ sở hữu (có phải bảng điểm của mình không). Đăng nhập chỉ quyết định nút có được vẽ ra hay không.",
"Phương án 1 chỉ đổi giao diện: URL vẫn thấy trong tab Network, mã JS, lịch sử trình duyệt; gõ thẳng URL hoặc dùng <code>curl</code> vẫn tải được. Không chặn được lỗi gốc.",
"Phương án 2 chặn được việc <em>đoán</em> URL bằng cách đổi số, nhưng ai <em>có</em> URL (được chuyển tiếp, nằm trong log, lịch sử máy dùng chung) vẫn tải được mãi, không thể thu hồi theo người. Tên khó đoán không phải là kiểm tra quyền."],
b: [
"Chuyển tệp sang thư mục/bucket <b>riêng tư</b>, nằm ngoài mọi thư mục tĩnh; CSDL lưu quan hệ bảng điểm ↔ sinh viên ↔ tên tệp. Chỉ một endpoint backend, ví dụ <code>GET /api/bang-diem/:id/tep</code>, đọc được kho này. Các tệp cũ phải được chuyển khỏi thư mục tĩnh.",
"Trình tự: xác thực → tìm bảng điểm với điều kiện <b>id VÀ chủ sở hữu = người đang đăng nhập</b> (danh tính lấy từ phiên/token, không lấy từ URL hay body) → mới đọc và gửi tệp.",
"Chưa đăng nhập: <b>401</b>. Không phải chủ: <b>404</b> (giấu sự tồn tại) hoặc <b>403</b>, miễn nhất quán và có lý do. Hợp lệ: <b>200</b> <code>application/pdf</code>, kèm <code>Cache-Control: private, no-store</code> và <code>Content-Disposition: attachment</code>."],
c: [
"Đăng nhập An, tải bảng điểm của An → 200, <code>application/pdf</code>, mở ra đúng tên An. Chép <b>đúng URL đó</b> sang phiên đăng nhập của Bình → 404/403, body là JSON lỗi, không có byte PDF nào.",
"Cửa sổ ẩn danh mở cùng URL → 401. Mở URL tĩnh cũ <code>/uploads/bangdiem/2212001.pdf</code> → 404 (nếu web server có SPA fallback thì phải chắc chắn thứ nhận được không phải PDF)."] },
bay: "Chỉ viết “đổi tên thành UUID” là đáp án hay gặp nhất và thiếu ý quan trọng nhất: quyền phải được kiểm tra ở mỗi request.",
link: ["11#upload-safety|T11 · Tệp công khai và riêng tư", "10#auth|T10 · Xác thực, IDOR"] },

{ t: "Bộ lọc sách biến mất khi F5", goiy: "URL là nguồn sự thật của màn hình (tuần 8)",
ds: `<p>Trang <code>/sach</code> của thư viện (SPA) có ô tìm kiếm, bộ lọc thể loại và phân trang. Cả ba giá trị được giữ trong <code>useState</code>. SPA fallback của web server đã đúng. Thủ thư ghi lại bốn phàn nàn:</p>
<ol><li>Lọc “Lịch sử”, sang trang 3, nhấn F5: về lại trang 1, không còn lọc.</li><li>Gửi link cho đồng nghiệp: đồng nghiệp thấy danh sách mặc định.</li><li>Đang ở trang 3, nhấn nút Back của trình duyệt: rời hẳn khỏi <code>/sach</code>.</li><li>Đang ở trang 5 của “Tất cả”, đổi sang thể loại chỉ có 2 trang: danh sách trống.</li></ol>`,
a: "Giải thích phàn nàn 1, 2 và 3 bằng một nguyên nhân chung. Vì sao phàn nàn 4 là một lỗi khác?",
b: "Đề xuất dữ liệu nào nên nằm trên URL và quy tắc cập nhật khi đổi thể loại, đổi trang, và khi gõ từng ký tự vào ô tìm kiếm. Khi nào nên thêm mục lịch sử mới, khi nào nên thay mục hiện tại?",
c: "Viết một kịch bản kiểm chứng gồm F5, mở tab mới và Back/Forward. Ghi URL mong đợi sau từng bước.",
da: { a: [
"State trong <code>useState</code> chỉ sống trong bộ nhớ của tài liệu đang mở, còn URL luôn là <code>/sach</code>. URL không mô tả màn hình đang xem.",
"Vì vậy: F5 tạo tài liệu mới và state về mặc định (1); link chỉ mang <code>/sach</code> nên người nhận thấy mặc định (2); đổi trang không tạo mục lịch sử nào nên Back đi tới trang trước <code>/sach</code> (3).",
"Phàn nàn 4 là lỗi <b>quan hệ giữa hai giá trị</b>: đổi thể loại nhưng giữ <code>trang=5</code> trong khi kết quả mới chỉ có 2 trang. Đưa state lên URL mà không đặt lại trang thì lỗi này vẫn còn."],
b: [
"Đưa <code>q</code>, <code>theloai</code>, <code>trang</code> lên query string, ví dụ <code>/sach?theloai=lich-su&trang=3</code>. Component <b>đọc từ URL</b> (<code>useSearchParams</code>) và gọi API theo đó; không giữ thêm bản sao trong state để khỏi phải đồng bộ hai nơi. State tạm như “menu đang mở” vẫn ở <code>useState</code>.",
"Đổi thể loại hoặc từ khóa: <b>đặt lại trang về 1</b> trong cùng một lần cập nhật URL. Giá trị lạ trên URL (<code>trang=abc</code>, <code>trang=-1</code>) đưa về mặc định.",
"Đổi trang/thể loại là bước người dùng muốn quay lại: <b>push</b>. Gõ từng ký tự: giữ chữ đang gõ ở state cục bộ, debounce rồi cập nhật URL bằng <b>replace</b>, để Back không phải lùi qua từng chữ cái."],
c: [
"Mở <code>/sach</code> → chọn Lịch sử → <code>/sach?theloai=lich-su</code> (trang 1) → sang trang 3 → <code>…&trang=3</code>. F5 và dán URL vào tab mới: cùng bộ lọc, cùng trang 3, request API mang đúng hai tham số.",
"Back → <code>/sach?theloai=lich-su</code>, danh sách trang 1; Back → <code>/sach</code> mặc định; Forward đi ngược lại. Thêm: từ trang 5 “Tất cả” chọn thể loại 2 trang → URL không còn <code>trang=5</code>, danh sách có dữ liệu."] },
bay: "Lưu bộ lọc vào localStorage chữa được phàn nàn 1 nhưng không chữa được 2 và 3.",
link: ["8#router|T08 · URL, params, search", "8#state|T08 · Năm loại state", "8#spa|T08 · push / replace"] },

{ t: "Một lần nộp học phí, hai giao dịch", goiy: "Tính lũy đẳng và thử lại an toàn (tuần 10)",
ds: `<p>Sinh viên nhấn “Nộp học phí”. Nhật ký thu được:</p>
<div class="tablewrap"><table><thead><tr><th>Thời điểm</th><th>Nơi ghi</th><th>Sự kiện</th></tr></thead><tbody><tr><td>09:00:00</td><td>Client</td><td>Gửi <code>POST /api/giao-dich</code>, vô hiệu hóa nút</td></tr><tr><td>09:00:02</td><td>Server</td><td>Ghi giao dịch #501 vào CSDL, gửi <code>201</code></td></tr><tr><td>09:00:02</td><td>Mạng</td><td>Wi-Fi rớt, response không tới client</td></tr><tr><td>09:00:10</td><td>Client</td><td>Báo “Lỗi kết nối”, bật lại nút</td></tr><tr><td>09:00:14</td><td>Client</td><td>Sinh viên nhấn lại, gửi <code>POST</code> lần hai</td></tr><tr><td>09:00:15</td><td>Server</td><td>Ghi giao dịch #502, gửi <code>201</code></td></tr></tbody></table></div>
<p>Một thành viên đề nghị: “Server cứ từ chối nếu cùng sinh viên gửi cùng số tiền trong 5 phút.”</p>`,
a: "Vì sao việc vô hiệu hóa nút không ngăn được sự cố? Tại thời điểm 09:00:10, client biết chắc điều gì và không thể biết điều gì? Nhận xét đề nghị của thành viên trên.",
b: "Đề xuất một cơ chế để server nhận ra lần gửi lại. Nêu rõ: ai tạo khóa, khi nào dùng lại khóa cũ, khi nào tạo khóa mới, và server phản hồi thế nào khi hai request cùng khóa đến gần như đồng thời.",
c: "Mô tả cách tái hiện đúng tình huống “đã ghi nhưng mất response” trong môi trường thử và kết quả cần quan sát ở cả client lẫn CSDL.",
da: { a: [
"Vô hiệu hóa nút chỉ chặn nhấn đúp trong lúc chờ. Ở đây hai lần nhấn cách nhau 14 giây và lần hai là thao tác <em>thử lại hợp lệ</em> sau khi giao diện báo lỗi.",
"Lúc 09:00:10 client chỉ biết <b>không nhận được response</b>. Nó không phân biệt được request chưa tới server, đang xử lý, hay đã ghi xong. “Lỗi kết nối” không đồng nghĩa “chưa nộp”, mà <code>POST</code> mặc định không lũy đẳng nên gửi lại tạo thêm giao dịch.",
"Đề nghị “cùng số tiền trong 5 phút” đoán ý định qua nội dung: chặn nhầm hai khoản hợp lệ có cùng số tiền, và bỏ lọt lần gửi lại sau phút thứ 6. Hai request giống nhau về nội dung chưa chắc là cùng một thao tác."],
b: [
"Client sinh <b>Idempotency-Key</b> ngẫu nhiên cho mỗi <em>ý định nộp</em>. Thử lại sau lỗi mạng: <b>dùng lại khóa cũ</b>. Đổi khoản nộp hoặc bắt đầu lần nộp mới: khóa mới. Khóa nên được giữ (ví dụ <code>sessionStorage</code>) để F5 không làm mất.",
"Server lưu (người dùng, khóa, dấu vân tay body, kết quả) với ràng buộc <b>UNIQUE(user_id, key)</b>, ghi <b>cùng transaction</b> với giao dịch. Khóa đã xong và cùng body → trả lại status/body cũ, không ghi thêm. Cùng khóa khác body → 422.",
"Hai request đồng thời: kiểm tra “khóa có chưa?” rồi mới insert là chưa đủ vì cả hai đều thấy “chưa”. UNIQUE bảo đảm chỉ một bên thắng; bên kia nhận <b>409</b> (đang xử lý, thử lại sau) hoặc đợi rồi nhận lại kết quả cũ."],
c: [
"<b>Thiết lập/thao tác:</b> dùng hook hoặc proxy thử nghiệm để server commit xong thì <em>cắt kết nối</em> trước khi gửi response. Nhấn nộp → client báo chưa rõ kết quả → bỏ chế độ cắt → nhấn thử lại. (Bật Offline trước khi nhấn là sai kịch bản vì request chưa hề tới server.)",
"<b>Mong đợi:</b> Network cho thấy hai POST có <b>cùng</b> Idempotency-Key; lần hai nhận kết quả của #501; giao diện hiện một giao dịch thành công; CSDL có đúng <b>một</b> dòng. Bắn hai request đồng thời cùng khóa: vẫn một dòng."] },
bay: "Sinh khóa mới ở mỗi lần nhấn nút khiến cơ chế vô tác dụng.",
link: ["10#reliability|T10 · Idempotency", "10#rest|T10 · Method an toàn / lũy đẳng"] },

{ t: "Thông báo lúc tức thì, lúc trễ đúng 25 giây", goiy: "Long polling và con trỏ after (tuần 11)",
ds: `<p>Hệ thống báo “đã có điểm” bằng long polling: <code>GET /thong-bao/cho?after=N</code>. Mỗi thông báo có id tăng dần và <b>luôn được ghi vào CSDL trước</b>, sau đó server phát tín hiệu nội bộ. Với mỗi request chờ, server hiện làm theo thứ tự:</p>
<ol><li>Đọc CSDL các thông báo có <code>id &gt; N</code>; nếu có thì trả ngay.</li><li>Nếu không có, đăng ký lắng nghe tín hiệu nội bộ.</li><li>Có tín hiệu thì đọc lại CSDL và trả <code>200</code>; sau 25 giây không có gì thì trả <code>204</code>.</li></ol>
<p>Client nhận <code>204</code> thì gọi lại ngay với cùng <code>after</code>. Đo thực tế: đa số thông báo đến dưới 100 ms, nhưng khoảng 1% đến trễ <b>gần đúng 25 giây</b>. Không thông báo nào mất hẳn.</p>`,
a: "Dựng lại chuỗi sự kiện khiến một thông báo (ví dụ id 42, client đang gửi after=41) bị trễ gần 25 giây. Vì sao nó trễ chứ không mất?",
b: "Sắp xếp lại các bước để loại bỏ khoảng hở. Cách sắp xếp mới có thể khiến một request bị trả lời hai lần: nêu cách tránh và những thứ phải dọn khi request kết thúc hoặc client đóng tab.",
c: "Thiết kế phép thử làm lỗi 1% xảy ra ở mọi lần chạy, và nêu số đo phân biệt bản cũ với bản đã sửa.",
da: { a: [
"Bước 1 đọc CSDL: chưa có 42. <b>Ngay sau đó</b>, trước bước 2, thông báo 42 được ghi và tín hiệu được phát. Chưa có ai lắng nghe nên tín hiệu rơi vào khoảng trống. Bước 2 đăng ký xong thì tín hiệu đã qua.",
"Tín hiệu nội bộ chỉ phát một lần, không lưu lại, nên request ngồi chờ hết 25 giây rồi trả 204, dù 42 đã nằm trong CSDL.",
"Không mất vì client gọi lại với <code>after=41</code> (con trỏ chưa đổi) và bước 1 của request mới đọc thấy 42. Dữ liệu bền nằm ở CSDL; tín hiệu chỉ là lời nhắc. Khoảng hở rất ngắn nên chỉ khoảng 1% rơi trúng."],
b: [
"<b>Đăng ký lắng nghe trước, đọc CSDL sau.</b> Ghi trước lúc đọc thì lần đọc thấy; ghi sau lúc đọc thì tín hiệu đã có người nghe. Hai nguồn chồng lên nhau thay vì hở.",
"Khi đó lần đọc đầu và lần đọc do tín hiệu có thể cùng thấy 42. Cần cờ “đã kết thúc”: đường nào xong trước thì trả lời, đường sau kiểm tra cờ (<code>res.headersSent</code>) và bỏ qua. Mỗi request đúng một response.",
"Mọi đường kết thúc (có dữ liệu, hết giờ, lỗi, client đóng kết nối) đều <b>gỡ listener và hủy timer</b>, nếu không bộ nhớ tăng dần. Thời gian chờ 25 giây phải ngắn hơn timeout của reverse proxy (thường 60 giây)."],
c: [
"<b>Thiết lập:</b> chèn hook thử nghiệm tạm dừng 1 giây <em>ngay sau lần đọc CSDL đầu tiên</em>. Client gửi <code>after=41</code>; trong 1 giây đó ghi thông báo 42 và phát tín hiệu.",
"<b>Mong đợi:</b> bản cũ: 204 sau khoảng 25 giây rồi request kế tiếp mới có 42. Bản mới: chính request đầu trả <b>200 chứa 42</b> trong khoảng 1 giây, đúng một response, số listener sau request trở về như trước."] },
bay: "Rút 25 giây xuống 5 giây chỉ làm triệu chứng nhẹ hơn và tốn thêm request, khoảng hở vẫn còn.",
link: ["11#polling|T11 · Long polling", "11#realtime|T11 · Pull vs push"] },

{ t: "Đã gỡ quyền nhưng vẫn sửa được điểm", goiy: "JWT, vai trò và thu hồi quyền (tuần 10)",
ds: `<p>Hệ thống nhập điểm dùng access token JWT hạn <b>8 giờ</b>, payload có <code>sub</code> và <code>role</code>. API <code>PUT /api/lop/:maLop/diem</code> chỉ kiểm tra chữ ký, hạn dùng và <code>role === "giangvien"</code>.</p>
<ul><li>08:00: cô Hà đăng nhập, nhận token có <code>role: "giangvien"</code>.</li><li>09:00: phòng đào tạo gỡ cô Hà khỏi lớp WEB01 và chuyển tài khoản thành <code>nhanvien</code> trong CSDL.</li><li>10:00: từ tab đang mở, cô Hà vẫn sửa được điểm lớp WEB01, và khi thử thì sửa được cả lớp WEB02 vốn chưa từng dạy.</li></ul>
<p>Một ý kiến cho rằng: “Token bị lộ khóa bí mật rồi, phải đổi khóa.”</p>`,
a: "Giải thích vì sao server chấp nhận request lúc 10:00 dù token không hề bị giả mạo. Tách riêng hai lỗ hổng: một liên quan đến thời điểm, một liên quan đến phạm vi quyền.",
b: "Đề xuất cách kiểm tra quyền cho API sửa điểm để việc gỡ quyền có hiệu lực ngay ở request kế tiếp. So sánh với cách chỉ rút hạn token xuống 15 phút. Với cô Hà lúc 10:00, server nên trả 401 hay 403 và client nên làm gì?",
c: "Nêu hai phép kiểm tra tương ứng hai lỗ hổng. Mỗi phép ghi rõ token dùng, thao tác, mã trạng thái và dữ liệu điểm sau đó.",
da: { a: [
"Chữ ký chỉ chứng minh payload <b>do server cấp và chưa bị sửa</b>, không chứng minh nội dung còn đúng ở hiện tại. Không có dấu hiệu lộ khóa; đổi khóa chỉ làm mọi người bị đăng xuất.",
"<b>Lỗ hổng thời điểm:</b> <code>role</code> là bản chụp lúc 08:00. CSDL đổi lúc 09:00 nhưng API không đọc lại, nên bản chụp cũ được tin tới 16:00.",
"<b>Lỗ hổng phạm vi:</b> API chỉ hỏi “có phải giảng viên?” mà không hỏi “có dạy <em>lớp này</em> không?”. Đây là thiếu kiểm tra trên tài nguyên (IDOR), nên WEB02 cũng sửa được, và lỗi này tồn tại ngay cả khi role còn đúng."],
b: [
"Token chỉ dùng để biết <b>ai</b> (<code>sub</code>). Quyền lấy từ CSDL ở mỗi request ghi: tài khoản còn là giảng viên <b>và</b> có phân công với <code>maLop</code>; lý tưởng là đưa điều kiện phân công vào chính truy vấn/transaction cập nhật.",
"Token 15 phút chỉ <b>thu hẹp</b> cửa sổ rủi ro (vẫn tới 15 phút) và không chữa lỗi phạm vi; bù lại rẻ, không cần truy vấn. Có thể kết hợp, hoặc dùng số phiên bản/denylist token, nhưng khi đó cũng phải tra dữ liệu ở server.",
"Trả <b>403</b>: danh tính vẫn hợp lệ, chỉ thiếu quyền. Client giữ phiên, báo “Bạn không còn được phân công lớp này”, giữ nguyên điểm đã lưu trên server và tải lại danh sách lớp. Không đăng xuất, vì đăng nhập lại cũng không tạo ra quyền."],
c: [
"<b>Thời điểm:</b> đăng nhập giảng viên dạy WEB01, sửa điểm → 200. Gỡ phân công trong CSDL, <b>không đăng nhập lại</b>, gửi lại bằng <em>cùng token</em> → 403; đọc CSDL thấy điểm không đổi; mở trang cá nhân vẫn 200.",
"<b>Phạm vi:</b> giảng viên đang dạy WEB01 gửi <code>PUT /api/lop/WEB02/diem</code> → 403 (hoặc 404 nếu chọn giấu lớp), điểm WEB02 không đổi; cùng token gửi cho WEB01 → 200."] },
bay: "Nói “JWT không an toàn, chuyển sang session” mà vẫn chỉ kiểm tra role thì lỗ hổng phạm vi còn nguyên.",
link: ["10#tokens|T10 · JWT", "10#auth|T10 · RBAC, ownership"] }
]});
