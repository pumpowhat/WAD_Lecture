(window.DE = window.DE || []).push({
id: 5, ten: "Đêm mở bán vé", mota: "Server đứng hình, F5 bị đẩy về đăng nhập, một khối lỗi kéo sập cả trang, sơ đồ ghế trực tiếp, triển khai không gián đoạn.", dokho: "Khó nhất",
cau: [
{ t: "Một người xuất báo cáo, cả hệ thống đứng", goiy: "Event loop và tác vụ CPU (tuần 9, 11)",
ds: `<p>Server Node.js chạy <b>một tiến trình</b>. Ban tổ chức nhấn “Xuất báo cáo”: server đọc 300.000 dòng từ CSDL (2 giây), rồi tính toán và ghép chuỗi bằng một vòng lặp đồng bộ (12 giây), sau đó gửi tệp. Đo khi chạy báo cáo:</p>
<div class="tablewrap"><table><thead><tr><th>Request khác gửi trong lúc đó</th><th>Bình thường</th><th>Khi đang đọc CSDL (2 s đầu)</th><th>Khi đang tính toán (12 s sau)</th></tr></thead><tbody><tr><td><code>GET /healthz</code> (không dùng CSDL)</td><td>3 ms</td><td>4 ms</td><td>tới 12.000 ms</td></tr><tr><td><code>GET /api/su-kien</code></td><td>30 ms</td><td>45 ms</td><td>tới 12.000 ms</td></tr></tbody></table></div>
<p>Hệ thống giám sát thấy <code>/healthz</code> quá 5 giây nên khởi động lại container, báo cáo không bao giờ xong. Hai ý kiến: (i) “Thêm <code>async</code> vào hàm tính toán.” (ii) “Bỏ kiểm tra <code>/healthz</code>.”</p>`,
a: "Giải thích vì sao 2 giây đọc CSDL không ảnh hưởng ai còn 12 giây tính toán chặn cả /healthz. Nhận xét ý kiến (i).",
b: "Đề xuất cách tổ chức lại chức năng xuất báo cáo để request khác không bị chặn và người dùng không phải giữ một request dài. Mô tả các request, mã trạng thái và cách giao diện biết báo cáo đã xong. Nhận xét ý kiến (ii).",
c: "Nêu phép đo trước và sau khi sửa, gồm số liệu cần so sánh và một tình huống lỗi giữa chừng.",
da: { a: [
"Đọc CSDL là I/O: Node gửi truy vấn rồi <b>trả luồng chính về event loop</b>, trong lúc chờ vẫn phục vụ request khác. Người đang làm việc lúc đó là máy chủ CSDL.",
"Vòng lặp đồng bộ là việc CPU <b>chạy trên chính luồng chính</b>. JavaScript không bị ngắt giữa chừng nên event loop phải đợi 12 giây; mọi request, kể cả <code>/healthz</code> không làm gì, đều xếp hàng.",
"(i) Không có tác dụng: <code>async</code> chỉ làm hàm trả về Promise, phần thân đồng bộ vẫn chạy liền mạch trên luồng chính. Không có điểm chờ I/O thật thì không nhường chỗ cho ai."],
b: [
"Đưa phần tính toán ra <b>worker thread hoặc tiến trình/hàng đợi riêng</b>. (Để CSDL tự tổng hợp cũng giảm nhiều việc; chia nhỏ vòng lặp là giải pháp tạm.) Giới hạn số báo cáo chạy cùng lúc.",
"<code>POST /api/bao-cao</code> → <b>202 Accepted</b> kèm mã việc và địa chỉ theo dõi, trả về ngay. <code>GET /api/bao-cao/:ma</code> → 200 với trạng thái <code>dang-chay | xong | loi</code>. Client hỏi định kỳ (hẹn lần sau khi lần trước xong, dừng ở trạng thái cuối) hoặc nhận SSE. Xong thì tải tệp qua endpoint có kiểm tra quyền. Trạng thái lưu ở CSDL để còn sau khi khởi động lại.",
"(ii) Sai hướng: <code>/healthz</code> chậm là <b>dấu hiệu đúng</b> rằng tiến trình không phản hồi, người dùng thật cũng đang bị treo. Sau khi sửa, nó tự nhanh trở lại. Bỏ đi thì mất khả năng phát hiện treo thật."],
c: [
"Gửi <code>/healthz</code> và <code>/api/su-kien</code> mỗi 100 ms trong suốt lúc xuất báo cáo, ghi thời gian lớn nhất/p95. Trước: khoảng 12.000 ms. Sau: xấp xỉ bình thường (vài ms và vài chục ms), POST trả 202 trong dưới 1 giây, container không bị khởi động lại, tệp có đủ số dòng.",
"Tắt worker giữa chừng: trạng thái chuyển sang <code>loi</code> (hoặc được chạy lại), giao diện báo và cho tạo lại, không chờ mãi; các request khác vẫn nhanh. Người không có quyền mở địa chỉ báo cáo → 403/404."] },
bay: "“Node đơn luồng nên không chịu được nhiều người dùng” là kết luận sai; bảng số liệu cho thấy I/O không gây chặn.",
link: ["9#t1-3|T09 · Event loop", "9#t1-4|T09 · I/O-bound và CPU-bound", "11#polling|T11 · Polling an toàn", "11#deploy|T11 · healthz / readyz"] },

{ t: "Đã đăng nhập mà F5 vẫn bị đẩy về /dang-nhap", goiy: "Guard phía client và trạng thái chưa biết (tuần 7, 8, 10)",
ds: `<p>SPA dùng session cookie <code>HttpOnly</code>. <code>AuthContext</code> khởi tạo <code>nguoiDung = null</code>, sau đó một <code>useEffect</code> gọi <code>GET /api/toi</code> để lấy người dùng. Component bảo vệ route: nếu <code>nguoiDung === null</code> thì chuyển tới <code>/dang-nhap</code>. Trang đăng nhập: nếu đã có người dùng thì chuyển về <code>/</code>.</p>
<p>Mai đã đăng nhập, đang xem <code>/ve-cua-toi/88</code> và nhấn F5. Màn hình đăng nhập nháy lên khoảng nửa giây rồi Mai thấy mình ở <b>trang chủ</b>, không phải vé 88. Nhấn liên kết trong ứng dụng thì không bao giờ bị. Tab Network cho thấy <code>GET /api/toi</code> trả <code>200</code>.</p>
<p>Đề xuất: “Lưu <code>daDangNhap=true</code> vào localStorage và cho guard đọc giá trị đó.”</p>`,
a: "Lập dòng thời gian từ lúc nhấn F5 tới lúc Mai ở trang chủ, ghi giá trị nguoiDung ở mỗi mốc. Giá trị null đang mang hai nghĩa nào?",
b: "Đề xuất mô hình trạng thái đăng nhập và hành vi của guard ở từng trạng thái, kể cả khi GET /api/toi lỗi mạng hoặc 500. Đánh giá đề xuất localStorage: được gì, hở gì, có phải lỗ hổng bảo mật không nếu API vẫn kiểm tra phiên?",
c: "Nêu phép kiểm chứng làm lỗi luôn nhìn thấy được ở bản cũ và ba kết quả mong đợi ở bản mới (còn phiên, hết phiên, lỗi mạng).",
da: { a: [
"F5 → tài liệu mới, bộ nhớ React mất → lần vẽ đầu <code>nguoiDung = null</code> → guard kết luận chưa đăng nhập, chuyển <code>/dang-nhap</code> <b>trước khi</b> <code>/api/toi</code> kịp trả lời.",
"Khoảng 500 ms sau <code>/api/toi</code> trả 200 → <code>nguoiDung = Mai</code> → trang đăng nhập thấy đã có người dùng nên chuyển về <code>/</code>. Địa chỉ <code>/ve-cua-toi/88</code> đã mất vì không được ghi lại.",
"<code>null</code> vừa là “<b>chưa biết</b>, đang hỏi” vừa là “<b>đã biết là chưa đăng nhập</b>”. Nhấn liên kết nội bộ không tải lại tài liệu nên Context vẫn giữ Mai, không gặp khoảng “chưa biết”."],
b: [
"Dùng trạng thái tường minh: <code>dang-kiem-tra | da-dang-nhap | khach | loi</code>, khởi đầu là <b>đang kiểm tra</b>. Guard: đang kiểm tra → khung chờ, <b>không chuyển hướng</b>; đã đăng nhập → vẽ trang; khách (401) → <code>/dang-nhap</code> kèm địa chỉ hiện tại, chuyển bằng replace.",
"Lỗi mạng/500: <b>không kết luận là khách</b>, vì phiên có thể còn. Hiện “không kiểm tra được phiên” + nút thử lại, giữ nguyên URL. Sau đăng nhập quay về địa chỉ đã ghi nếu cùng origin, thay vì luôn về <code>/</code>.",
"localStorage giúp hết nháy nhưng là bản sao dễ lệch: phiên hết hạn hoặc đã đăng xuất nơi khác vẫn ghi true → vẽ khung trang rồi mọi API trả 401. Ai cũng sửa được giá trị này, nhưng <b>không lộ dữ liệu</b> nếu API kiểm tra phiên ở từng request. Chỉ nên coi là gợi ý, <code>/api/toi</code> mới là nguồn đúng."],
c: [
"Làm chậm <code>/api/toi</code> 3 giây (chặn bằng mock hoặc giới hạn mạng), đăng nhập, mở <code>/ve-cua-toi/88</code>, F5. Bản cũ: màn đăng nhập hiện rõ 3 giây rồi về <code>/</code>. Bản mới: khung chờ 3 giây, sau đó <b>vé 88</b>, URL không đổi lúc nào.",
"Xóa cookie phiên rồi F5: 401 → <code>/dang-nhap</code>, đăng nhập xong về đúng <code>/ve-cua-toi/88</code>. Cho <code>/api/toi</code> trả 500/ngắt mạng: vẫn ở URL cũ, có nút thử lại, không hiện màn đăng nhập."] },
bay: "Thêm setTimeout 1 giây trước khi chuyển hướng: mạng chậm hơn 1 giây thì lỗi quay lại.",
link: ["7#ctx-provider|T07 · AuthContext", "8#nested|T08 · Guard, quay lại đâu", "7#red-fetch-test|T07 · Máy trạng thái"] },

{ t: "Một khối lỗi, cả bảng điều khiển trắng", goiy: "Promise, fetch và trạng thái giao diện (tuần 4, 6)",
ds: `<p>Bảng điều khiển tối mở bán gồm ba khối độc lập, tải cùng lúc bằng <code>Promise.all</code>; vòng xoay chung chỉ tắt khi có đủ ba kết quả. Mã gọi <code>fetch</code> rồi đọc JSON ngay, không kiểm tra gì thêm.</p>
<div class="tablewrap"><table><thead><tr><th>Khối</th><th>API</th><th>Tối nay</th></tr></thead><tbody><tr><td>Doanh thu</td><td><code>/api/doanh-thu</code></td><td>200 sau 0,3 s</td></tr><tr><td>Vé còn</td><td><code>/api/ve-con</code></td><td>500 sau 0,2 s, body <code>{"title":"Internal Server Error"}</code></td></tr><tr><td>Bình luận mới</td><td><code>/api/binh-luan</code></td><td>Không trả lời, treo tới 60 s</td></tr></tbody></table></div>
<p>Ban tổ chức nhìn vòng xoay suốt một phút, sau đó cả trang báo lỗi. Một hôm khác, bình luận nhanh nhưng <code>/api/ve-con</code> vẫn 500: khối “Vé còn” hiện <b>“undefined vé”</b> chứ không báo lỗi. Đề xuất: “Đổi <code>Promise.all</code> thành <code>Promise.allSettled</code> là xong.”</p>`,
a: "Giải thích vì sao tối nay vòng xoay kéo dài tới 60 giây dù /api/ve-con đã lỗi từ 0,2 giây, và vì sao hôm khác lại hiện “undefined vé”. Hai hiện tượng này có chung một hiểu lầm nào về fetch?",
b: "Đề xuất chuyển sang allSettled giải quyết được và chưa giải quyết được phần nào? Trình bày thiết kế để mỗi khối có vòng đời riêng, gồm các trạng thái hiển thị, giới hạn thời gian và cách thử lại.",
c: "Nêu phép kiểm chứng tái hiện đúng tình trạng tối nay và mô tả từng khối tại các mốc 0,5 giây, và khi hết giới hạn thời gian.",
da: { a: [
"<code>fetch</code> chỉ reject khi <b>lỗi mạng/bị hủy</b>. HTTP 500 vẫn là Promise thành công với <code>ok = false</code>. Không ai kiểm tra <code>response.ok</code> nên body lỗi được coi là dữ liệu.",
"Tối nay: với <code>Promise.all</code>, khối vé “thành công” (theo nghĩa trên) nên không có gì reject sớm; nó phải đợi bình luận. Tới 60 giây kết nối bình luận đứt, lúc đó mới có reject và <b>cả ba kết quả</b>, kể cả doanh thu có từ 0,3 giây, bị bỏ.",
"Hôm khác: cả ba đều hoàn tất, giao diện đọc trường số vé từ body lỗi <code>{title: …}</code>, trường đó không có nên thành <code>undefined</code>. Hiểu lầm chung: coi “fetch hoàn tất” là “nghiệp vụ thành công”."],
b: [
"<code>allSettled</code> giữ được kết quả của khối tốt khi khối khác lỗi. Nhưng nó <b>vẫn đợi khối chậm nhất</b> (vẫn 60 giây) và vẫn coi 500 là <code>fulfilled</code>. Chưa xong. (Nếu chỉ thêm kiểm tra <code>ok</code> mà giữ Promise.all thì trang hỏng ngay ở 0,2 giây.)",
"Ba khối độc lập nên <b>tải và lưu trạng thái riêng</b>: mỗi khối có <code>đang tải | có dữ liệu | rỗng | lỗi</code>, tới đâu hiện tới đó, không có vòng xoay chung. Hàm gọi API dùng chung: <code>!response.ok</code> thì ném lỗi kèm status; kiểm tra dữ liệu có đúng dạng trước khi vẽ.",
"Mỗi request có giới hạn, ví dụ 8 giây, bằng <code>AbortController</code>/<code>AbortSignal.timeout</code>; hết giờ là lỗi của riêng khối đó. Nút “Thử lại” chỉ gọi lại API của khối; GET nên thử lại an toàn. Rời trang thì hủy request còn bay và không báo lỗi vì việc hủy này."],
c: [
"<b>Thiết lập:</b> mock ba API: doanh thu 200 sau 0,3 s, vé 500 sau 0,2 s, bình luận không bao giờ trả lời. Tại <b>0,5 giây</b>: doanh thu hiện số; vé hiện “Không tải được” + Thử lại, không có chữ undefined; bình luận vẫn đang tải.",
"Tại <b>8 giây</b>: bình luận chuyển sang lỗi quá thời gian, request <code>(canceled)</code> trong Network, hai khối kia không đổi. Cho API vé trả 200 rồi nhấn Thử lại ở khối vé: chỉ có <b>một</b> request <code>/api/ve-con</code> mới, khối hiện số vé."] },
bay: "Bọc try/catch quanh Promise.all: vẫn không bắt được 500 và vẫn mất cả ba khối.",
link: ["4#part6-async|T04 · Promise, async/await", "4#part7-ajax|T04 · Fetch, bốn trạng thái UI", "6#module-5|T06 · Công thức fetch"] },

{ t: "Sơ đồ ghế sai sau khi mất mạng lâu", goiy: "Ảnh chụp trạng thái và sự kiện thay đổi (tuần 11)",
ds: `<p>Sơ đồ ghế được cập nhật bằng luồng sự kiện đánh số liên tiếp. Mỗi sự kiện đổi trạng thái <b>một</b> ghế, ví dụ “#41: ghế A5 → đã bán”. Cơ chế nối lại theo số cuối đã áp dụng vốn chạy tốt: client gửi <code>after=N</code>, server gửi bù các sự kiện sau N. Tuy nhiên để tiết kiệm bộ nhớ, server <b>chỉ giữ 100 sự kiện gần nhất</b>.</p>
<ul><li>Tab của Phúc áp dụng tới sự kiện <b>40</b> thì máy ngủ.</li><li>Khi máy thức, server đã phát tới sự kiện <b>180</b>.</li><li>Client gửi <code>after=40</code>, server trả các sự kiện còn giữ, client áp dụng tất cả và báo “Đã đồng bộ”. Nhiều ghế đã bán vẫn hiện trống.</li></ul>
<p>Server có thể cung cấp thêm API ảnh chụp: <code>GET /so-do</code> trả trạng thái <b>toàn bộ</b> ghế. Luồng trực tiếp chuyển mọi sự kiện phát sau khi đăng ký có hiệu lực, và có thể tới trước response của ảnh chụp.</p>`,
a: "Tính khoảng sự kiện server còn giữ và khoảng bị mất. Viết điều kiện tổng quát (theo N và số nhỏ nhất server còn giữ) để biết gửi bù là đủ hay không đủ. Vì sao client không tự nhận ra lỗi nếu chỉ kiểm tra các sự kiện nhận được có tăng dần?",
b: "Đề xuất quy trình đồng bộ lại khi gửi bù không đủ, dùng ảnh chụp kết hợp luồng trực tiếp. Ảnh chụp cần kèm thông tin gì? Xử lý thế nào khi ảnh chụp ứng với sự kiện 182 còn bộ đệm trực tiếp có 181, 182, 183?",
c: "Thiết kế phép thử nhỏ hơn thực tế (không cần 100 sự kiện) tái hiện lỗi, và nêu cách khẳng định sơ đồ đúng hoàn toàn.",
da: { a: [
"Còn giữ 100 sự kiện gần nhất: <b>81…180</b>. Phúc cần 41…180 nên mất <b>41…80</b> (40 sự kiện). Ghế đổi trạng thái trong khoảng này và không đổi lại về sau sẽ sai mãi.",
"Gọi m là số nhỏ nhất còn giữ. Gửi bù đủ khi và chỉ khi <b>N + 1 ≥ m</b> (tức N ≥ m − 1). Ở đây 41 &lt; 81 → không đủ. Trường hợp N = 80 thì vừa đủ. (Nếu N đã bằng số mới nhất thì không cần bù.)",
"Dãy 81, 82, …, 180 vẫn tăng dần và liên tiếp <em>trong nội bộ</em>. Phải so phần tử <b>đầu tiên</b> với N + 1: 81 ≠ 41 là có lỗ hổng. Tốt nhất server nói rõ “không đủ lịch sử” (ví dụ 410 hoặc sự kiện <code>can-dong-bo-lai</code>) thay vì im lặng trả phần còn lại."],
b: [
"Thứ tự: <b>đăng ký luồng trực tiếp trước</b>, đưa sự kiện vào bộ đệm → <b>sau đó</b> xin ảnh chụp → <b>thay toàn bộ</b> sơ đồ bằng ảnh chụp → áp dụng bộ đệm. Xin ảnh trước rồi mới đăng ký sẽ hở đúng khoảng giữa hai việc.",
"Ảnh chụp phải kèm <b>số sự kiện cuối đã phản ánh</b> (V), và trạng thái ghế cùng V phải được đọc <b>nhất quán trong một lần</b>. Không có V thì không biết sự kiện nào trong bộ đệm đã nằm trong ảnh.",
"V = 182: đặt mốc = 182, <b>bỏ 181 và 182</b> (đã có trong ảnh; áp lại 181 có thể đưa ghế về trạng thái cũ), <b>áp dụng 183</b> vì đúng bằng mốc + 1, rồi tiếp tục trực tiếp. Nếu thiếu số kế tiếp thì lại đồng bộ. Trong lúc đồng bộ hiện “đang cập nhật”, và server vẫn là nơi quyết định khi bấm mua."],
c: [
"<b>Thiết lập:</b> cho server thử chỉ giữ <b>3</b> sự kiện. Client áp dụng tới 2 rồi ngắt mạng; phát 3…8, trong đó sự kiện <b>3 bán ghế A5</b> và A5 không đổi lại. Nối lại, làm chậm ảnh chụp để phát sự kiện 9 chen vào. Bản cũ: chỉ nhận 6, 7, 8, A5 vẫn trống.",
"<b>Mong đợi:</b> có request ảnh chụp; A5 hiện đã bán; sự kiện 9 được phản ánh đúng một lần. Khẳng định bằng cách so <b>toàn bộ</b> trạng thái ghế trên client với <code>GET /so-do</code> tại cùng số sự kiện, không chỉ nhìn A5. Đối chứng: ngắt ngắn (mất 2 sự kiện) → chỉ gửi bù, không tải ảnh chụp."] },
bay: "Tăng số sự kiện giữ lại lên 1000 chỉ dời giới hạn; máy ngủ qua đêm vẫn hỏng.",
link: ["11#sse|T11 · Gửi bù theo id", "11#websocket|T11 · Tải lại qua REST khi nối lại", "11#polling|T11 · Con trỏ after"] },

{ t: "Đổi tên một cột, mất 40 giây bán vé", goiy: "Triển khai, migration và tắt máy êm (tuần 11)",
ds: `<p>Hai container API chạy bản <b>1.4</b> sau bộ cân bằng tải, chung một CSDL. Bản <b>1.5</b> đổi tên cột <code>sdt</code> thành <code>so_dien_thoai</code>. Nhật ký triển khai:</p>
<div class="tablewrap"><table><thead><tr><th>Mốc</th><th>Sự kiện</th></tr></thead><tbody><tr><td>20:00:00</td><td>Chạy migration đổi tên cột, thành công</td></tr><tr><td>20:00:05</td><td>Dừng container A (1.4), khởi động A (1.5); vài người đang thanh toán ở A bị đứt kết nối</td></tr><tr><td>20:00:20</td><td>A (1.5) sẵn sàng, bắt đầu thay container B</td></tr><tr><td>20:00:40</td><td>B (1.5) sẵn sàng</td></tr><tr><td>20:05:00</td><td>Phát hiện 1.5 tính sai phí, chạy lại image 1.4: <b>mọi</b> đơn hàng lỗi 500</td></tr></tbody></table></div>
<p>Trong 40 giây đầu, log của 1.4 đầy lỗi <code>column "sdt" does not exist</code>. Có người đề nghị: “Lần sau chạy migration <b>sau</b> khi thay container.”</p>`,
a: "Giải thích ba sự cố: lỗi 500 trong khoảng 20:00:00–20:00:40, kết nối bị đứt lúc 20:00:05, và lỗi khi quay lại 1.4. Đề nghị đổi thứ tự migration có giải quyết được không?",
b: "Chia thay đổi này thành nhiều bản phát hành để luôn có thể chạy song song hai phiên bản kề nhau và quay lui được. Nêu cách bảo đảm dữ liệu ghi bởi bản cũ trong lúc chuyển tiếp không bị thiếu ở cột mới. Container cần xử lý tín hiệu dừng ra sao?",
c: "Nêu phép kiểm chứng ở môi trường thử cho việc triển khai không gián đoạn và cho việc quay lui.",
da: { a: [
"Ngay khi cột bị đổi tên, bản 1.4 <b>vẫn đang chạy</b> và vẫn truy vấn <code>sdt</code> → 500, cho tới khi container 1.4 cuối cùng được thay. Mã và schema không thể đổi cùng một thời điểm khi có nhiều container.",
"20:00:05: tiến trình bị dừng khi còn request dở; không ngừng nhận request mới, không chờ request đang chạy xong. Quay lui 1.4: image chỉ đưa <b>mã</b> về, <b>schema vẫn là bản mới</b> nên 1.4 lại không thấy <code>sdt</code>.",
"Chạy migration sau chỉ <b>đảo phía lỗi</b>: container 1.5 lên trước sẽ báo không có cột <code>so_dien_thoai</code>. Vấn đề là thay đổi không tương thích ngược, không phải thứ tự."],
b: [
"<b>Mở rộng rồi thu hẹp.</b> 1.5: migration chỉ <b>thêm</b> cột mới cho phép NULL (1.4 không bị ảnh hưởng); mã ghi <b>cả hai cột</b>, vẫn đọc cột cũ. 1.6: đọc cột mới, vẫn ghi cả hai. 1.7: chỉ dùng cột mới; <b>xóa cột cũ</b> ở bản sau nữa, khi không còn mã nào dùng và không cần quay lui về bản dùng nó.",
"Trong lúc thay container, 1.4 còn ghi mỗi <code>sdt</code>. Vì vậy <b>chép dữ liệu cũ sang cột mới sau khi container 1.4 cuối cùng đã dừng</b>, trước khi phát hành 1.6; chép theo lô và chạy lại được. Kiểm tra không còn dòng lệch giữa hai cột. (Trigger đồng bộ ở CSDL là cách khác.) Migration chạy một lần, trước mã mới, không để mỗi container tự chạy.",
"Khi nhận <b>SIGTERM</b>: báo chưa sẵn sàng/ngừng nhận request mới → chờ request đang chạy → đóng luồng realtime và pool CSDL → thoát, có giới hạn thời gian ngắn hơn hạn bị buộc dừng. Bộ cân bằng tải chỉ gửi request tới container có <code>/readyz</code> tốt; chỉ thay B khi A đã sẵn sàng."],
c: [
"<b>Không gián đoạn:</b> gửi tải đặt vé liên tục (gồm vài request dài 2 giây) trong suốt lúc nâng 1.4 → 1.5. Mong đợi: <b>0</b> lỗi 5xx và 0 kết nối đứt; số đơn trong CSDL bằng số response 201; sau khi chép dữ liệu, số dòng có <code>sdt</code> khác <code>so_dien_thoai</code> bằng 0 (tính cả đơn do 1.4 ghi trong lúc chuyển).",
"<b>Quay lui:</b> tạo đơn trên 1.5, chạy lại image 1.4 <b>không đụng vào schema</b>: đọc được đơn vừa tạo, tạo đơn mới → 201, không có 500. Lặp cho cặp 1.6 → 1.5."] },
bay: "“Dừng hệ thống 1 phút lúc nửa đêm” xử lý được lỗi chuyển tiếp nhưng không giúp quay lui.",
link: ["11#compose|T11 · Migration, expand → contract", "11#deploy|T11 · readyz, SIGTERM, rollback"] }
]});
