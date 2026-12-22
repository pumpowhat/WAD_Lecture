(window.DE = window.DE || []).push({
id: 4, ten: "Nền tảng tình nguyện", mota: "Tự phong quản trị, ba kiểu “không tìm thấy”, số lượng sai, lộ dữ liệu qua bộ nhớ đệm, hết phiên khi đang viết đơn.", dokho: "Tương đương đề mẫu",
cau: [
{ t: "Sửa hồ sơ rồi thành quản trị viên", goiy: "Kiểm tra dữ liệu ở server (tuần 7, 10)",
ds: `<p>Trang “Hồ sơ của tôi” có form React với hai ô: họ tên và số điện thoại; form kiểm tra bằng Zod trước khi gửi. API <code>PATCH /api/nguoi-dung/:id</code> yêu cầu đăng nhập, sau đó <b>lấy toàn bộ body cập nhật thẳng</b> vào dòng có id trên URL.</p>
<p>Tình nguyện viên Khoa (id 31) dùng công cụ gửi request, gửi hai lần:</p>
<ol><li><code>PATCH /api/nguoi-dung/31</code> với body <code>{"hoTen":"Khoa","vaiTro":"admin"}</code></li><li><code>PATCH /api/nguoi-dung/8</code> với body <code>{"soDienThoai":""}</code></li></ol>
<p>Cả hai trả <code>200</code>. Lập trình viên thắc mắc: “Form đâu có ô vai trò, và Zod đã bắt buộc số điện thoại rồi mà?”</p>`,
a: "Trả lời thắc mắc của lập trình viên. Phân tích riêng hai request: mỗi request khai thác thiếu sót nào của API?",
b: "Đề xuất các bước kiểm tra ở server theo thứ tự và mã trạng thái cho từng trường hợp bị từ chối. Nếu body có trường lạ thì nên bỏ qua hay từ chối? Kiểm tra ở form React còn giá trị gì?",
c: "Nêu hai phép kiểm tra lặp lại đúng hai request của Khoa sau khi sửa, kèm cách xác nhận dữ liệu trong CSDL.",
da: { a: [
"Form và Zod ở React chạy <b>trong trình duyệt của người dùng</b>. Gửi request bằng công cụ khác thì không đi qua form nào. Server nhận byte tùy ý, nên không được giả định body “giống form”.",
"Request 1: server đúng người (Khoa sửa hồ sơ Khoa) nhưng nhận <b>cả trường không được phép sửa</b> (<code>vaiTro</code>) vì đổ nguyên body vào CSDL (mass assignment) → leo thang đặc quyền.",
"Request 2: server chỉ kiểm tra <b>đã đăng nhập</b>, không kiểm tra id 8 có phải của Khoa (IDOR); đồng thời không kiểm tra giá trị nên lưu được số điện thoại rỗng."],
b: [
"Thứ tự: xác thực (<b>401</b>) → quyền sở hữu, <code>:id</code> phải là người đang đăng nhập (<b>403/404</b>), gọn hơn là dùng <code>PATCH /api/toi</code> và lấy id từ phiên → kiểm tra body bằng schema ở server (<b>422</b>) → cập nhật chỉ bằng <b>dữ liệu đã qua schema</b>.",
"Schema là <b>danh sách cho phép</b>: chỉ <code>hoTen</code>, <code>soDienThoai</code>. Trường lạ: bỏ qua hoặc từ chối 422 đều được nếu nhất quán và <b>không bao giờ ghi</b>; từ chối giúp lộ lỗi sớm. Danh sách cấm (“xóa vaiTro”) dễ sót khi thêm cột mới. Đổi vai trò là endpoint riêng cho quản trị.",
"Kiểm tra ở React vẫn nên giữ: phản hồi tức thì, đỡ tốn request. Đó là <b>trải nghiệm</b>, không phải bảo mật. Có thể dùng chung một schema cho hai phía."],
c: [
"Gửi lại request 1 bằng công cụ API → 422, hoặc 200 nhưng chỉ đổi họ tên. Dù chọn cách nào, <code>vaiTro</code> trong CSDL vẫn là <code>tinhnguyenvien</code>, và Khoa gọi API quản trị vẫn 403.",
"Gửi lại request 2 → 403/404, số điện thoại của người dùng 8 không đổi (so giá trị trước/sau). Gửi <code>{\"soDienThoai\":\"\"}</code> cho chính mình → 422 có lỗi theo trường. Dùng form thật sửa hợp lệ → 200."] },
bay: "Ẩn ô vai trò trên giao diện không phải biện pháp, vì trong đề ô đó vốn không tồn tại.",
link: ["10#auth|T10 · IDOR, phân quyền", "10#errors|T10 · Validate với Zod", "7#form-zod|T07 · Zod"] },

{ t: "Ba kiểu “không tìm thấy”", goiy: "Route, loader và 400/404 (tuần 8, 9)",
ds: `<p>SPA tình nguyện có route <code>/chien-dich/:id</code> và web server đã cấu hình SPA fallback đúng. Người kiểm thử mở trực tiếp bốn địa chỉ và ghi nhận màn hình hiện tại:</p>
<div class="tablewrap"><table><thead><tr><th></th><th>Địa chỉ mở trong tab mới</th><th>Màn hình hiện tại</th></tr></thead><tbody><tr><td>U1</td><td><code>/chien-dich/12</code> (có thật)</td><td>Hiển thị đúng</td></tr><tr><td>U2</td><td><code>/chien-dich/999</code> (id không tồn tại)</td><td>Vòng xoay chờ mãi</td></tr><tr><td>U3</td><td><code>/chien-dich/abc</code></td><td>“Lỗi máy chủ”, API trả <code>500</code></td></tr><tr><td>U4</td><td><code>/chien-dihc/12</code> (gõ sai)</td><td>Trang trắng</td></tr></tbody></table></div>
<p>Một thành viên thấy cả bốn request tài liệu đều <code>200</code> nên đề nghị: “Web server phải trả 404 cho U2, U3, U4.” API liên quan là <code>GET /api/chien-dich/:id</code>.</p>`,
a: "Với U2, U3, U4, xác định tầng nào phát hiện vấn đề (web server, router phía client, API) và có request API nào được gửi không. Vì sao web server trả 200 cho cả bốn là hợp lý với kiến trúc này?",
b: "Đề xuất cách xử lý cho từng địa chỉ ở API và ở giao diện. Phân biệt màn hình cho U2 với màn hình khi API trả 500 do sự cố.",
c: "Lập bảng kiểm chứng cho U2, U3, U4 gồm: mã của request tài liệu, mã và kiểu nội dung của request API (nếu có), nội dung hiển thị.",
da: { a: [
"U4: <b>router phía client</b> không có route khớp và cũng không có route <code>*</code> → không vẽ gì, <b>không có request API</b>. U2: route khớp, <b>API</b> mới biết id 999 không có trong dữ liệu (404), giao diện không xử lý nhánh lỗi nên xoay mãi.",
"U3: route <code>:id</code> khớp cả chuỗi <code>abc</code>; API nhận tham số sai kiểu, không kiểm tra mà đưa thẳng xuống CSDL nên lỗi thành 500. Đây là lỗi của <b>đầu vào</b>, không phải sự cố máy chủ.",
"Web server chỉ biết tệp, không biết danh sách route của React hay dữ liệu chiến dịch. Nó trả <code>index.html</code> 200 để ứng dụng khởi động rồi tự quyết định. Muốn trả status tài liệu đúng cho từng URL thì cần server hiểu route/dữ liệu (SSR), nằm ngoài kiến trúc này."],
b: [
"API: kiểm tra <code>:id</code> là số nguyên dương trước khi truy vấn → U3 <b>400</b>; truy vấn không có dòng → U2 <b>404</b>. Cả hai là JSON lỗi. 500 chỉ dành cho lỗi ngoài dự kiến.",
"Router: thêm route <code>*</code> cho U4: “Trang không tồn tại” và liên kết về trang chủ. U3: loader/màn hình có thể chặn id sai ngay, hiển thị như không tìm thấy, không cần gọi API; API vẫn phải tự kiểm tra.",
"U2: “Chiến dịch không tồn tại hoặc đã kết thúc” + về danh sách; <b>không có nút thử lại</b> vì thử lại vẫn 404. Sự cố 500: “Có lỗi, vui lòng thử lại” + <b>nút thử lại</b> và mã yêu cầu. Trạng thái chờ phải kết thúc ở mọi nhánh, và <code>fetch</code> không tự ném lỗi khi 404 nên phải kiểm tra <code>response.ok</code>."],
c: [
"U2: tài liệu 200 <code>text/html</code>; API <code>/api/chien-dich/999</code> <b>404</b> <code>application/json</code> (hoặc problem+json); hiện “Chiến dịch không tồn tại”, hết vòng xoay. U4: tài liệu 200, <b>không có</b> request API chiến dịch nào; hiện “Trang không tồn tại”.",
"U3: tài liệu 200; gọi thẳng <code>/api/chien-dich/abc</code> → <b>400</b> JSON, không phải 500; giao diện báo địa chỉ không hợp lệ/không tìm thấy. Đối chứng U1 vẫn 200 + 200."] },
bay: "Cấu hình web server trả 404 cho U2–U4 bằng cách bỏ fallback sẽ làm hỏng luôn U1.",
link: ["8#data-router|T08 · Hai kiểu không tìm thấy", "8#router|T08 · Router", "9#t3-3|T09 · 400 hay 404"] },

{ t: "Nhấn “+2 áo” chỉ tăng 1, tổng tiền còn sai", goiy: "State, batching và dữ liệu suy ra (tuần 6, 7, 8)",
ds: `<p>Trang gây quỹ bán áo giá 50.000đ. Component có hai state: <code>soLuong</code> (ban đầu 1) và <code>tongTien</code> (ban đầu 50.000). Hàm xử lý nút “+2 áo” làm đúng ba dòng, theo thứ tự:</p>
<ol><li><code>setSoLuong(soLuong + 1)</code></li><li><code>setSoLuong(soLuong + 1)</code></li><li><code>setTongTien(soLuong * 50000)</code></li></ol>
<p>Người dùng nhấn “+2 áo” <b>hai lần</b>, lần sau cách lần trước vài giây. Đồng nghiệp đề xuất thêm một <code>useEffect</code> theo dõi <code>soLuong</code> để cập nhật <code>tongTien</code>.</p>
<p>Khi nhấn “Đặt mua”, client gửi <code>{ soLuong, tongTien }</code> và server lưu nguyên <code>tongTien</code>.</p>`,
a: "Lập bảng giá trị soLuong và tongTien hiển thị sau từng lần nhấn, so với giá trị đúng. Giải thích từng sai lệch.",
b: "Đề xuất cách sửa cả hai sai lệch. Nhận xét đề xuất useEffect. Vì sao server không nên lưu tongTien do client gửi, kể cả khi giao diện đã tính đúng?",
c: "Nêu một phép kiểm tra giao diện và một phép kiểm tra gửi request trực tiếp, kèm con số mong đợi.",
da: { a: [
"Ban đầu 1 / 50.000. Sau lần 1: hiện <b>2 / 50.000</b> (đúng: 3 / 150.000). Sau lần 2: hiện <b>3 / 100.000</b> (đúng: 5 / 250.000).",
"Số lượng: trong một lần chạy hàm, <code>soLuong</code> là <b>hằng số của lần render đó</b>. Hai dòng đầu cùng nghĩa là “đặt thành 2”; React gộp các cập nhật rồi mới vẽ lại nên chỉ tăng 1.",
"Tổng tiền: dòng 3 cũng dùng <code>soLuong</code> <b>cũ</b>, nên tổng luôn chậm hơn số lượng một nhịp. Gốc rễ: lưu hai state cho một sự thật, dễ lệch nhau."],
b: [
"Số lượng: dùng dạng hàm <code>setSoLuong(n =&gt; n + 1)</code> hai lần, hoặc <code>n =&gt; n + 2</code>: mỗi cập nhật nhận kết quả của cập nhật trước trong hàng đợi. Tổng tiền: <b>bỏ state</b>, tính khi render <code>tongTien = soLuong * 50000</code>.",
"<code>useEffect</code> cho kết quả cuối đúng nhưng thừa: vẽ một lần với tổng cũ rồi vẽ lại lần nữa, vẫn giữ hai nguồn phải đồng bộ. Effect dành cho việc đồng bộ với bên ngoài React; giá trị tính được từ state thì tính ngay.",
"Body do người dùng kiểm soát: sửa <code>tongTien</code> thành 1 đồng là được. Giá cũng có thể đã đổi từ lúc mở trang. Client chỉ gửi mã hàng và số lượng; server kiểm tra số lượng, <b>lấy giá từ CSDL và tự tính</b>, trả tổng về để hiển thị."],
c: [
"Giao diện: từ 1 áo, nhấn “+2 áo” → <b>3 / 150.000đ</b>; nhấn tiếp → <b>5 / 250.000đ</b>; số và tiền luôn khớp ở mọi thời điểm, kể cả nhấn nhanh liên tiếp.",
"Gửi trực tiếp <code>{\"soLuong\":3,\"tongTien\":1}</code> → đơn lưu trong CSDL và response có tổng <b>150.000</b> (hoặc 422 vì trường lạ); gửi <code>soLuong: -2</code> → 422, không tạo đơn."] },
bay: "Giải thích “setState bất đồng bộ nên phải chờ” rồi thêm setTimeout: hàm trong setTimeout vẫn đọc giá trị soLuong cũ.",
link: ["6#module-2|T06 · Batching, hàng đợi cập nhật", "8#state|T08 · Derived state", "7#red-bat-bien|T07 · Cập nhật bất biến"] },

{ t: "Bình đăng nhập nhưng thấy lịch trực của An", goiy: "HTTP cache và dữ liệu cá nhân (tuần 10)",
ds: `<p>Ứng dụng dùng session cookie. Phía trước backend có một reverse proxy bật bộ nhớ đệm chung, <b>khóa đệm là phương thức + URL</b>. Để tăng tốc, nhóm thêm một middleware đặt <code>Cache-Control: public, max-age=60</code> cho mọi response <code>GET /api/…</code>. Sau đó:</p>
<ul><li>10:00:00 An mở <code>GET /api/toi/lich-truc</code>: thấy lịch của An.</li><li>10:00:20 Bình, ở máy khác, mở cùng trang: thấy <b>lịch của An</b>. Log backend <b>không có</b> request của Bình.</li><li>10:01:30 Bình tải lại: thấy lịch của Bình.</li><li>Ở máy dùng chung, An đăng xuất; người kế tiếp nhấn Back vẫn có lúc thấy lịch của An.</li></ul>
<p>Đề xuất trong nhóm: (i) “Đổi thành <code>no-cache</code> thì không ai lưu nữa.” (ii) “Có ETag rồi nên backend không phải truy vấn CSDL.”</p>`,
a: "Giải thích ba mốc thời gian đầu theo vai trò của bộ nhớ đệm chung. Vì sao việc backend kiểm tra phiên đúng cũng không cứu được Bình?",
b: "Đề xuất chính sách bộ nhớ đệm cho ba loại: lịch trực cá nhân, danh sách chiến dịch công khai, ảnh có tên băm. Nhận xét đề xuất (i) và (ii).",
c: "Nêu phép kiểm chứng bằng hai tài khoản trong vòng 60 giây, chỉ rõ header và log cần xem. Cần làm gì với những bản đã nằm trong bộ nhớ đệm trước khi sửa?",
da: { a: [
"10:00:00: proxy chuyển request của An tới backend, response ghi <code>public, max-age=60</code> nên proxy <b>lưu lại</b> dưới khóa “GET + URL”. Khóa không chứa danh tính.",
"10:00:20: request của Bình có cùng khóa, bản lưu còn tươi (20 &lt; 60 giây) → proxy <b>trả ngay bản của An</b>. 10:01:30: đã quá 60 giây, proxy hỏi lại backend nên Bình thấy đúng lịch mình (và từ lúc đó tới lượt An có thể thấy lịch của Bình).",
"Kiểm tra phiên nằm ở backend, mà request của Bình <b>không hề tới backend</b> (log trống). Backend đã tự cho phép chia sẻ khi ghi <code>public</code>."],
b: [
"Lịch cá nhân: <b>private, no-store</b> (xử lý cả bộ nhớ đệm chung lẫn máy dùng chung). Danh sách công khai, giống nhau cho mọi người: <code>public, max-age=60</code>. Ảnh tên băm: <code>public, max-age=31536000, immutable</code>. Mặc định an toàn cho <code>/api</code> là không lưu; route công khai mới bật riêng.",
"(i) Sai: <code>no-cache</code> nghĩa là <b>được lưu nhưng phải xác nhận lại</b> trước khi dùng; muốn không lưu phải là <code>no-store</code>. Đi một mình, <code>no-cache</code> cũng không cấm bộ nhớ đệm chung giữ dữ liệu cá nhân.",
"(ii) Không hẳn: Express tính ETag từ body đã tạo, nên backend <b>vẫn truy vấn</b> rồi mới trả 304; ETag tiết kiệm băng thông. Muốn bớt truy vấn cần bộ nhớ đệm phía server, với khóa có mã người dùng nếu là dữ liệu cá nhân."],
c: [
"An mở lịch, trong 60 giây Bình mở cùng URL: Bình thấy lịch của Bình; response có <code>Cache-Control: private, no-store</code>, không có dấu hiệu trúng đệm (<code>Age</code>, <code>X-Cache: HIT</code> nếu proxy có ghi); log backend có <b>cả hai</b> request. Đối chứng: danh sách công khai vẫn trúng đệm. An đăng xuất, nhấn Back → không thấy lịch.",
"Header mới <b>không thu hồi</b> bản đã lưu: phải xóa bộ nhớ đệm của proxy khi triển khai (hoặc chờ quá 60 giây) rồi mới kiểm chứng, nếu không kết quả thử bị nhiễu."] },
bay: "Thêm ?user=… vào URL để tách khóa đệm: dữ liệu riêng vẫn nằm ở nơi chung và ai đoán được URL thì lấy được.",
link: ["10#cache|T10 · Cache-Control, ETag", "10#sessions|T10 · Session"] },

{ t: "Viết đơn 40 phút, nhấn Gửi thì bị đăng xuất", goiy: "Hết phiên khi đang ghi dữ liệu (tuần 7, 8, 10)",
ds: `<p>Đơn đăng ký trưởng nhóm là form dài. SPA dùng access token JWT hạn 30 phút, chưa có refresh token. Khi nhận <code>401</code> ở bất kỳ request nào, client xóa token và chuyển ngay tới <code>/dang-nhap?tiep=/don/moi</code>. Ba phản ánh:</p>
<ol><li>Lan viết 40 phút, nhấn Gửi, bị chuyển sang đăng nhập; quay lại thì form trống.</li><li>Bản vá thử nghiệm lưu nháp vào <code>localStorage</code> với khóa cố định <code>nhap-don</code> và <b>tự gửi lại</b> sau khi đăng nhập. Ở máy dùng chung, Minh đăng nhập ngay sau Lan, và đơn do Lan viết được gửi <b>dưới tên Minh</b>.</li><li>Ai đó gửi liên kết <code>/dang-nhap?tiep=https://trang-gia.example</code>; đăng nhập thật xong thì người dùng bị đưa tới trang giả.</li></ol>`,
a: "Giải thích phản ánh 1 và 2: thông tin nào bị mất, thông tin nào bị gán sai và tại bước nào? Request bị 401 đã tạo đơn trên server chưa?",
b: "Đề xuất luồng xử lý 401 cho form này từ lúc nhấn Gửi tới lúc đơn được gửi thành công, gồm cách lưu nháp, khôi phục, và kiểm tra tham số tiep. Vì sao không nên tự gửi lại?",
c: "Nêu hai phép kiểm tra: cùng một người đăng nhập lại, và người khác đăng nhập trên cùng máy. Ghi trạng thái form và số đơn trên server.",
da: { a: [
"Phản ánh 1: nội dung chỉ nằm trong state của form. Chuyển sang trang đăng nhập làm component bị gỡ, state mất; URL chỉ nhớ <b>nơi quay lại</b>, không nhớ <b>nội dung</b>. Token hết hạn từ phút 30 nhưng chỉ lộ ra ở request đầu tiên sau đó.",
"Request nhận 401 bị từ chối ở bước xác thực, <b>chưa tạo đơn</b>, nên gửi lại sau khi đăng nhập là an toàn về mặt trùng lặp (khác với trường hợp mất response).",
"Phản ánh 2: bản nháp không ghi <b>chủ nhân</b>; server lấy người nộp từ token hiện tại (đúng) nên nội dung của Lan được gắn với Minh. Sai ở bước client coi “vừa đăng nhập xong” là “vẫn người cũ”."],
b: [
"Khi soạn: lưu nháp định kỳ kèm <b>mã người dùng</b> và thời điểm (hoặc lưu nháp ở server). Khi 401: <b>lưu nháp trước</b>, rồi mới xóa token và chuyển sang đăng nhập với thông báo phiên hết hạn, nói rõ bản nháp đã được giữ.",
"Sau đăng nhập: so mã người dùng của nháp với tài khoản mới. Trùng → điền lại form và <b>chờ người dùng xem, nhấn Gửi</b>. Khác → không hiển thị, không gửi; nên xóa nháp khi đăng xuất chủ động. Không tự gửi vì tài khoản có thể khác, nội dung có thể đã lỗi thời, và gửi đơn là hành động cần chủ ý.",
"<code>tiep</code> là dữ liệu không tin cậy: phân tích thành URL, chỉ nhận <b>cùng origin</b>, còn lại về trang chủ; chú ý <code>//trang-gia.example</code> cũng là địa chỉ ngoài dù bắt đầu bằng <code>/</code>. Gửi thành công thì xóa nháp. (Tốt thêm: cảnh báo trước khi hết hạn.)"],
c: [
"Cấp token hạn 1 phút, Lan điền form, chờ hết hạn, nhấn Gửi → 401, màn đăng nhập. Lan đăng nhập lại → về <code>/don/moi</code>, form <b>đủ nội dung</b>, server <b>0 đơn</b>; nhấn Gửi → 201, đúng <b>1 đơn</b> của Lan, nháp bị xóa.",
"Lặp lại nhưng <b>Minh</b> đăng nhập → form trống, không thấy chữ nào của Lan, server 0 đơn mới, Network không có POST tự động. (Thêm: <code>tiep=https://trang-gia.example</code> và <code>tiep=//trang-gia.example</code> → về trang chủ nội bộ.)"] },
bay: "Chỉ sửa phản ánh 1 bằng localStorage là đúng cách tạo ra phản ánh 2.",
link: ["10#tokens|T10 · JWT hết hạn", "8#nested|T08 · redirectTo an toàn", "7#forms|T07 · Forms"] }
]});
