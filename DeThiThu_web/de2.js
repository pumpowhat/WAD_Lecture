(window.DE = window.DE || []).push({
id: 2, ten: "Cổng câu lạc bộ sinh viên", mota: "XSS lưu trữ, trang trắng sau khi triển khai, tự lưu ghi đè, suất cuối cùng, CSRF.", dokho: "Nhỉnh hơn đề mẫu",
cau: [
{ t: "Bài đăng chạy được mã lạ", goiy: "Escape đầu ra và XSS (tuần 9, 10, 11)",
ds: `<p>Bảng tin câu lạc bộ cho thành viên đăng bài. Cùng một nội dung được hiển thị ở ba nơi:</p>
<div class="tablewrap"><table><thead><tr><th>Nơi hiển thị</th><th>Cách đưa nội dung vào trang</th></tr></thead><tbody><tr><td>Trang bài viết (React)</td><td><code>&lt;p&gt;{baiViet.noiDung}&lt;/p&gt;</code></td></tr><tr><td>Trang xem trước (React)</td><td><code>dangerouslySetInnerHTML</code></td></tr><tr><td>Trang quản trị (EJS)</td><td><code>&lt;%- baiViet.noiDung %&gt;</code></td></tr></tbody></table></div>
<p>Người kiểm thử đăng bài chứa <code>&lt;script&gt;…&lt;/script&gt;</code>, mở <b>trang xem trước</b> thấy mã không chạy và kết luận trang này an toàn. Tuần sau, một bài chứa <code>&lt;img src=x onerror=…&gt;</code> khiến tài khoản quản trị tự đổi vai trò cho người lạ. Cookie phiên có <code>HttpOnly</code>. Nhóm định sửa bằng cách chặn dấu <code>&lt;</code> ở form React.</p>`,
a: "Với từng nơi hiển thị, cho biết đoạn mã img có chạy không và vì sao. Kết luận của người kiểm thử sai ở đâu?",
b: "Nhận xét cách sửa của nhóm. Đề xuất cách xử lý khi bài đăng chỉ là văn bản thuần, và khi bài đăng được phép có in đậm, liên kết. Các bài đã nằm trong CSDL được xử lý thế nào? HttpOnly đã giúp gì và không giúp gì?",
c: "Nêu cách kiểm chứng cả ba trang đã an toàn mà nội dung hợp lệ như “x < 5 && y > 2” vẫn hiển thị đúng.",
da: { a: [
"Trang bài viết: <b>không chạy</b>, React chèn chuỗi thành văn bản (escape) nên người đọc thấy nguyên chữ <code>&lt;img…</code>.",
"Trang xem trước và trang quản trị: <b>chạy</b>. <code>dangerouslySetInnerHTML</code> và <code>&lt;%- %&gt;</code> đưa chuỗi vào dưới dạng HTML thô; ảnh lỗi kích hoạt <code>onerror</code> trong origin của ứng dụng, với quyền của <em>người đang xem</em> là quản trị.",
"Trình duyệt không thực thi thẻ <code>&lt;script&gt;</code> được chèn qua <code>innerHTML</code>, nên thử bằng script cho kết quả “an toàn” giả. Còn nhiều đường khác: thuộc tính sự kiện, liên kết <code>javascript:</code>. Một mẫu thử không chạy không chứng minh trang an toàn."],
b: [
"Chặn <code>&lt;</code> ở form là sai tầng: gọi API trực tiếp bằng curl bỏ qua được, chặn nhầm nội dung hợp lệ, và không xử lý bài cũ. Phải xử lý ở <b>nơi xuất ra</b>, theo ngữ cảnh.",
"Văn bản thuần: dùng <code>{…}</code> trong React, <code>&lt;%= %&gt;</code> trong EJS. Cho phép định dạng: làm sạch HTML bằng thư viện với <b>danh sách cho phép</b> (vài thẻ, <code>href</code> chỉ http/https) trước khi đưa vào HTML. Dữ liệu cũ: vì escape/làm sạch lúc xuất nên tự an toàn; nếu làm sạch lúc lưu thì phải chạy lại cho toàn bộ bài cũ.",
"<code>HttpOnly</code> ngăn mã lạ <b>đọc</b> cookie, không ngăn mã đó <b>gửi request</b> từ trang quản trị (trình duyệt tự đính cookie, mã cùng origin còn đọc được CSRF token). Đây đúng là điều đã xảy ra. CSP là lớp bổ sung, không thay cho escape."],
c: [
"Đăng <b>qua API</b> (không qua form) bài chứa <code>&lt;img src=x onerror=\"document.title='XSS'\"&gt;</code> và một liên kết <code>javascript:</code>. Mở cả ba trang bằng tài khoản quản trị: tiêu đề tab không đổi, tab Elements không có thuộc tính <code>onerror</code>; mở thêm một bài độc hại cũ, kết quả như vậy.",
"Đăng “x &lt; 5 &amp;&amp; y &gt; 2”: cả ba trang hiện đúng từng ký tự, không mất chữ, không hiện <code>&amp;lt;</code> do escape hai lần. Nếu cho định dạng: chữ in đậm vẫn đậm."] },
bay: "“React tự chống XSS” chỉ đúng khi không dùng dangerouslySetInnerHTML.",
link: ["9#t4-6|T09 · Escape chống XSS", "11#fts|T11 · Hiển thị an toàn trong React", "10#csrf|T10 · HttpOnly và CSRF"] },

{ t: "Vừa phát hành xong thì trang trắng", goiy: "SPA fallback, tệp tĩnh và bộ nhớ đệm (tuần 8, 10, 11)",
ds: `<p>Mỗi lần build, tệp JS của SPA có tên chứa mã băm, ví dụ <code>/assets/su-kien.a1b2.js</code>. Khi triển khai, thư mục <code>dist</code> cũ bị xóa và thay bằng bản mới (tệp trên thành <code>su-kien.c3d4.js</code>). Web server trả <code>index.html</code> cho <b>mọi</b> URL không khớp tệp nào, và mọi tệp, kể cả <code>index.html</code>, có <code>Cache-Control: max-age=86400</code>.</p>
<p>Sau lần phát hành hôm nay:</p>
<ul><li><b>Người dùng X</b> mở lại trang: màn hình trắng, Console báo <code>Unexpected token '&lt;'</code> (hoặc sai kiểu MIME).</li><li><b>Người dùng Y</b> đã mở sẵn ứng dụng từ trước, nhấn mục “Sự kiện” (được tải theo nhu cầu): báo lỗi tương tự.</li><li>Giám sát không thấy lỗi nào: mọi request đều là <code>200</code>.</li></ul>`,
a: "Giải thích dấu < trong thông báo lỗi đến từ đâu. Trình bày đường đi dẫn tới lỗi của X và của Y; hai đường này khác nhau ở điểm nào?",
b: "Đề xuất quy tắc fallback và chính sách bộ nhớ đệm cho index.html và cho /assets. Biện pháp nào giúp X, biện pháp nào cần thêm cho Y?",
c: "Nêu hai kiểm tra trên tab Network sau khi triển khai: một cho tệp JS không còn tồn tại, một cho URL giao diện mở trực tiếp. Ghi mã trạng thái, Content-Type và Cache-Control liên quan.",
da: { a: [
"Trình duyệt xin <code>/assets/su-kien.a1b2.js</code>, tệp đã bị xóa, fallback trả <b>index.html với status 200</b>. Nội dung HTML bắt đầu bằng <code>&lt;!doctype</code>, bị đọc như JavaScript nên lỗi ở ký tự <code>&lt;</code>. Status 200 che lỗi khỏi giám sát.",
"<b>X:</b> trình duyệt dùng <code>index.html</code> <em>cũ trong bộ nhớ đệm</em> (còn hạn 24 giờ), tệp này trỏ tới tên JS cũ; tên cũ nào không có sẵn trong bộ nhớ đệm thì phải xin server và nhận HTML.",
"<b>Y:</b> không tải lại tài liệu; <em>mã đang chạy trong bộ nhớ</em> là bản cũ nên khi cần chunk “Sự kiện” nó xin tên cũ. Khác X: Y hỏng kể cả khi <code>index.html</code> không hề bị cache."],
b: [
"Fallback có ngoại lệ: <code>/api</code> → backend; <code>/assets/</code> → tệp thật hoặc <b>404 thật</b>; chỉ URL giao diện còn lại mới nhận <code>index.html</code>. Việc này làm lỗi lộ đúng bản chất, tự nó chưa làm trang chạy lại.",
"<code>index.html</code>: <b>no-cache</b> (được lưu nhưng phải hỏi lại server trước khi dùng). <code>/assets/*.[băm].*</code>: <b>public, max-age=1 năm, immutable</b> vì nội dung đổi thì tên đổi. Biện pháp này giúp X ở các lần phát hành sau.",
"Cho Y: <b>giữ lại assets của một vài bản trước</b> trong một thời gian khi triển khai; thêm lớp dự phòng ở client: tải chunk thất bại thì mời tải lại trang (hoặc tự tải lại đúng một lần, tránh vòng lặp)."],
c: [
"Mở <code>/assets/khong-ton-tai.js</code> → <b>404</b>, không phải 200 <code>text/html</code>. Tệp JS hiện hành → 200, <code>text/javascript</code>, <code>max-age=31536000, immutable</code>.",
"Mở thẳng <code>/su-kien/12</code> ở tab mới → document <b>200</b>, <code>text/html</code>, <code>Cache-Control: no-cache</code>, giao diện đúng. (Thêm: mở app bản cũ, triển khai bản mới, nhấn “Sự kiện” → vẫn chạy nhờ asset cũ được giữ.)"] },
bay: "Dặn người dùng Ctrl+F5 không phải cách sửa; còn đặt no-store cho mọi thứ thì bỏ phí lợi ích của tên băm.",
link: ["8#spa|T08 · Fallback có ngoại lệ", "10#cache|T10 · Cache-Control", "11#deploy|T11 · nginx, triển khai"] },

{ t: "Tự lưu ghi chú làm mất đoạn mới nhất", goiy: "Request ghi chồng nhau (tuần 6, 8, 10)",
ds: `<p>Trình soạn biên bản họp tự lưu sau mỗi lần ngừng gõ 500 ms bằng <code>PUT /api/bien-ban/7</code> với toàn bộ nội dung.</p>
<ol><li>10:00:00 gửi <b>L1</b>: “Họp lúc 8h”. Mạng chậm.</li><li>10:00:01 gửi <b>L2</b>: “Họp lúc 8h, phòng B2”. Server ghi L2 xong lúc 10:00:01,2.</li><li>10:00:03 server mới nhận và ghi <b>L1</b>.</li></ol>
<p>Màn hình vẫn hiện “Họp lúc 8h, phòng B2 · Đã lưu”. F5 thì chỉ còn “Họp lúc 8h”. Lập trình viên đã chép cách sửa lỗi tìm kiếm trước đây: dùng <code>AbortController</code> hủy L1 khi gửi L2 và bỏ qua response của L1; lỗi vẫn thỉnh thoảng xảy ra.</p>`,
a: "Vì sao “chỉ nhận response mới nhất” đủ cho màn hình tìm kiếm nhưng không đủ cho tự lưu? Vì sao hủy request ở client không bảo đảm L1 không được ghi?",
b: "Đề xuất một cơ chế bảo đảm L1 không ghi đè L2. Nói rõ phần việc của client, phần việc của server, và điều gì xảy ra khi cùng một biên bản được sửa ở hai máy.",
c: "Mô tả phép thử buộc L1 tới sau L2 và cách xác nhận kết quả không chỉ dựa vào màn hình đang mở.",
da: { a: [
"Tìm kiếm là request <b>đọc</b>: hậu quả của response cũ chỉ nằm ở giao diện, bỏ qua là xong. Tự lưu là request <b>ghi</b>: hậu quả nằm ở CSDL. Bỏ qua response L1 không hoàn tác việc L1 đã ghi.",
"<code>abort()</code> khiến trình duyệt ngừng chờ và đóng kết nối; nếu request đã tới proxy hoặc server thì handler vẫn có thể chạy và ghi. Hủy là nỗ lực tốt nhất, không phải thu hồi.",
"Server áp dụng theo thứ tự <b>đến</b>, người gửi cuối cùng tới nơi thì thắng, trong khi đúng phải là <b>phiên bản mới nhất</b>. Màn hình hiện bản trong bộ nhớ nên lỗi chỉ lộ khi F5."],
b: [
"Client <b>không gửi chồng</b>: mỗi lúc chỉ một PUT đang bay; gõ thêm thì đánh dấu “còn thay đổi”, xong mới gửi bản mới nhất. Chỉ hiện “Đã lưu” khi bản được xác nhận trùng bản đang hiển thị.",
"Server kiểm tra <b>phiên bản</b>: mỗi biên bản có <code>version</code>; PUT mang phiên bản gốc (trong body hoặc <code>If-Match</code>) và cập nhật có điều kiện <code>… WHERE id=7 AND version=gốc</code>, thành công thì tăng version. L1 đến muộn mang phiên bản cũ → 0 dòng → từ chối <b>409</b> (hoặc 412 nếu dùng If-Match).",
"Hai máy cùng sửa: người lưu sau nhận 409, <b>không tự ghi đè và không xóa chữ đang gõ</b>; hiện “đã có bản mới hơn”, cho xem bản server và chọn gộp/ghi lại. Chỉ xếp hàng ở client không xử lý được trường hợp này."],
c: [
"<b>Thiết lập:</b> proxy/hook giữ L1 lại, cho L2 ghi xong rồi mới thả L1. Để thử được lớp server, gửi hai PUT trực tiếp bằng công cụ API (client đúng sẽ không gửi chồng), cùng phiên bản gốc.",
"<b>Mong đợi:</b> L2 → 200, L1 → 409/412. F5 hoặc <code>GET /api/bien-ban/7</code> từ máy khác vẫn trả “Họp lúc 8h, phòng B2”, version chỉ tăng <b>một</b> lần. Kiểm tra dữ liệu ở server, không chỉ nhìn ô soạn thảo."] },
bay: "Dùng giờ của máy client làm phiên bản: đồng hồ hai máy lệch nhau thì sai.",
link: ["6#module-5|T06 · useEffect, race condition", "8#state|T08 · AbortController", "10#transactions|T10 · Cập nhật có điều kiện"] },

{ t: "Còn 1 suất, 3 người đăng ký thành công", goiy: "Transaction và cạnh tranh (tuần 10)",
ds: `<p>Chuyến dã ngoại giới hạn 40 suất. Khi nhận <code>POST /api/chuyen-di/3/dang-ky</code>, server làm lần lượt trên cùng PostgreSQL:</p>
<ol><li>Đọc <code>so_cho_con</code>.</li><li>Nếu lớn hơn 0: thêm một dòng vào bảng <code>dang_ky</code>.</li><li>Ghi <code>so_cho_con = giá trị đã đọc − 1</code>.</li><li>Gửi email xác nhận.</li></ol>
<p>Lúc còn 1 suất, ba request đến gần như cùng lúc và cả ba đều được báo thành công. CSDL sau đó: <code>so_cho_con = 0</code> nhưng có <b>42 dòng</b> đăng ký. Hôm trước còn có trường hợp bước 4 lỗi: người dùng nhận 500 nhưng vẫn có tên trong danh sách. Có người đề nghị: “Bọc cả bốn bước vào một transaction là xong.”</p>`,
a: "Trình bày một thứ tự đan xen của ba request giải thích được cả hai con số 0 và 42. Vì sao chỉ bọc transaction (mức cô lập mặc định READ COMMITTED) chưa giải quyết được?",
b: "Đề xuất cách giữ chỗ đúng, chỉ rõ thao tác nào phải nằm trong transaction, thao tác nào phải nằm ngoài. Người đến sau và người nhấn hai lần nhận mã trạng thái nào?",
c: "Thiết kế phép thử cạnh tranh và nêu những con số cần đối chiếu sau khi chạy.",
da: { a: [
"Cả ba request cùng đọc <code>so_cho_con = 1</code> <b>trước khi</b> request nào ghi. Cả ba đều qua phép kiểm tra và đều thêm dòng: 39 + 3 = <b>42</b>.",
"Mỗi request ghi giá trị tính từ bản đã đọc: 1 − 1 = 0, ba lần ghi <b>0</b> đè lên nhau. Vì vậy số chỗ không âm và nhìn qua tưởng đúng, che mất lỗi.",
"Transaction bảo đảm “tất cả hoặc không gì cả”, không tự làm các request xếp hàng. Ở READ COMMITTED, lệnh đọc thường không khóa dòng nên cả ba vẫn đọc 1. Lỗi nằm ở thuật toán <b>đọc rồi ghi</b>."],
b: [
"Gộp kiểm tra và trừ vào <b>một câu cập nhật có điều kiện</b>: <code>UPDATE chuyen_di SET so_cho_con = so_cho_con − 1 WHERE id=3 AND so_cho_con &gt; 0 RETURNING …</code>. CSDL khóa dòng, request sau đánh giá lại điều kiện; không có dòng trả về nghĩa là hết chỗ. (Khóa <code>SELECT … FOR UPDATE</code> cũng được.)",
"Trừ chỗ và thêm đăng ký nằm <b>cùng transaction</b>: thêm thất bại thì chỗ được hoàn. Email nằm <b>ngoài, sau commit</b>: email không rollback được, chậm thì giữ khóa lâu, lỗi thì ghi log/đưa vào hàng gửi lại chứ không biến đăng ký thành 500.",
"Hết chỗ: <b>409</b> kèm thông báo “đã hết chỗ”. Nhấn hai lần: ràng buộc <b>UNIQUE(chuyen_di_id, user_id)</b>, lần hai 409 “đã đăng ký” hoặc trả lại kết quả cũ, và transaction rollback nên không mất thêm chỗ."],
c: [
"<b>Thiết lập/thao tác:</b> đặt còn 1 chỗ, 39 đăng ký; 20 tài khoản khác nhau gửi POST đồng thời (script hoặc công cụ tải), lặp nhiều lượt vì lỗi cạnh tranh không phải lần nào cũng lộ.",
"<b>Mong đợi:</b> đúng <b>một</b> 201, 19 lần 409, không có 500; <code>so_cho_con = 0</code>, bảng có đúng 40 dòng và luôn thỏa <code>so_cho_con + số đăng ký = 40</code>. Cho dịch vụ email lỗi: đăng ký vẫn 201 và có đúng một dòng."] },
bay: "Chỉ kiểm tra “số chỗ không âm” sẽ bỏ sót chính lỗi trong đề, vì số chỗ vẫn là 0.",
link: ["10#transactions|T10 · Transaction & tồn kho", "10#errors|T10 · 409 xung đột"] },

{ t: "Điểm thưởng bị chuyển khi mở một trang lạ", goiy: "CSRF, CORS, SameSite (tuần 10)",
ds: `<p>Cổng <code>clb.example</code> dùng session cookie <code>HttpOnly; Secure; SameSite=None</code>. Hai thao tác:</p>
<ul><li><code>POST /diem/chuyen</code>: nhận dữ liệu form (urlencoded) gồm người nhận và số điểm.</li><li><code>GET /diem/huy-dang-ky?id=5</code>: hủy một đăng ký.</li></ul>
<p>Thành viên đang đăng nhập mở trang <code>qua-tang.example</code>, trang này chứa một form ẩn tự gửi tới <code>/diem/chuyen</code>. Điểm bị trừ. Trong lúc phân tích có ba ý kiến:</p>
<ol><li>“CORS của mình chỉ cho phép <code>clb.example</code> nên request từ trang lạ không thể tới server.”</li><li>“Cookie là HttpOnly, trang kia không đọc được, vậy chắc lộ mật khẩu.”</li><li>“Đổi sang <code>SameSite=Lax</code> là đủ cho cả hai thao tác.”</li></ol>`,
a: "Trình bày diễn biến của cuộc tấn công, nêu rõ cookie được gửi nhờ đâu. Chỉ ra chỗ sai của ý kiến 1 và ý kiến 2.",
b: "Đánh giá ý kiến 3 riêng cho từng thao tác. Đề xuất các lớp phòng thủ đầy đủ, nêu vì sao trang lạ không vượt qua được từng lớp.",
c: "Nêu hai kiểm tra: một chứng minh trang lạ bị chặn, một chứng minh người dùng thật không bị ảnh hưởng. Ghi rõ điều cần quan sát ở số điểm.",
da: { a: [
"Trang lạ tự gửi form POST tới <code>clb.example</code>. Vì <code>SameSite=None</code>, <b>trình duyệt tự đính cookie phiên</b> vào request khác site. Server thấy phiên hợp lệ và thực hiện; nó không phân biệt được ý định của người dùng.",
"Ý kiến 1 sai: CORS quản lý việc JavaScript khác origin <b>đọc response</b>. Form urlencoded là request đơn giản, không cần preflight, vẫn tới server. Trang lạ không đọc được kết quả nhưng điểm đã bị trừ.",
"Ý kiến 2 sai: kẻ tấn công không cần đọc cookie hay biết mật khẩu, chỉ cần <b>mượn</b> trình duyệt đang đăng nhập. HttpOnly chống đọc, không chống gửi."],
b: [
"Với <code>POST /diem/chuyen</code>: Lax khiến POST khác site không mang cookie → chặn được kịch bản này. Với <code>GET /diem/huy-dang-ky</code>: Lax <b>vẫn gửi cookie khi điều hướng cấp cao nhất bằng GET</b>, nên chỉ cần dụ nhấn liên kết là hủy được. Ý kiến 3 chỉ đúng một nửa.",
"GET chỉ được đọc: đổi hủy đăng ký thành <b>POST/DELETE</b>. Thêm <b>CSRF token</b> ngẫu nhiên gắn với phiên cho mọi thao tác ghi; trang lạ không đọc được trang của <code>clb.example</code> (chính sách cùng origin) nên không biết token → 403.",
"Lớp bổ sung: kiểm tra <code>Origin</code> ở server (trình duyệt đặt, trang lạ không giả được); <code>SameSite=Lax</code> nếu không cần nhúng khác site; xác nhận lại mật khẩu với thao tác nhạy cảm. Lưu ý Lax không bảo vệ trước subdomain cùng site, nên vẫn cần token."],
c: [
"Dựng trang thử ở <b>site khác</b>, đăng nhập <code>clb.example</code> với 100 điểm, mở trang thử để tự gửi form và nhấn liên kết GET cũ. Mong đợi: POST → 403 (hoặc 401 do không có cookie), GET cũ → 404/405; số điểm trong CSDL vẫn <b>100</b>, đăng ký 5 còn nguyên. Nên thử một lượt tắt SameSite để chứng minh riêng token cũng chặn được.",
"Từ giao diện thật chuyển 10 điểm: request có token, 200/303, còn <b>90</b>. Dùng công cụ gửi lại request đó nhưng bỏ token → 403, vẫn 90."] },
bay: "Chỉ nhìn Console thấy “blocked by CORS” rồi kết luận an toàn; phải kiểm tra dữ liệu.",
link: ["10#csrf|T10 · CSRF", "10#state|T10 · Cookie", "10#reliability|T10 · CORS"] }
]});
