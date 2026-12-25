# Website Cửa hàng học liệu

Trang bán hàng công khai (đồng phục, vở, sách, túi ngủ). Mua không cần đăng nhập; phụ huynh đăng nhập bằng số điện thoại thì chọn được con và xem lại đơn (`src/lib/account.ts`). Bản vẽ: Figma «School Shop».

- Máy chủ: `erp.api.erp_sis.shop_website` (repo frappe-erp), hợp đồng ở `docs/shop-website.md` của repo đó.
- Trang chỉ gọi đường dẫn tương đối `/api/method/erp.api.erp_sis.shop_website.*`; nginx chuyển tiếp (`nginx.production.conf`).
- Giỏ hàng nằm ở `localStorage` (chỉ mã hàng và số lượng). Thông tin đang điền nằm ở `sessionStorage`, đóng tab là mất. Khoá của lần đặt đang chờ trả (`shop.pending`) nằm ở `localStorage` cùng giỏ, giữ 2 giờ, để mở tab mới không trả tiền hai lần.

## Chạy

    npm ci
    npm run dev        # cổng 5191, API lấy từ VITE_DEV_BACKEND
    npm run demo       # cổng 5192, dữ liệu mẫu và OnePay giả, không cần backend
    npm run lint
    npm run build
    npm run e2e        # tự dựng bản test; API giả ở e2e/fake.ts. Trình duyệt có sẵn: đặt PW_CHROMIUM=<đường dẫn>

## Nội dung

Chữ và ảnh (ba khung đầu trang chủ, Set nam, Set nữ, trang Thông tin, trang Giới thiệu, điện thoại, giờ, địa chỉ, năm học) cửa hàng tự sửa ở WIS, Cửa hàng học liệu > Website. Mục Đổi size lấy theo Chính sách đổi trả, email lấy theo Email và tin nhắn website, đều ở Cài đặt. Trong mã chỉ còn tên cửa hàng, tiêu đề các khối trang chủ và chân trang. `e2e/content.json` là chữ mặc định của máy chủ, chỉ dùng cho test và bản demo.

## Xem trước trong WIS

WIS nhúng website trong khung, gửi bản nháp qua `postMessage`; website hiện bản nháp và báo lại chỗ vừa bấm (`src/lib/preview.ts`, `src/components/Preview.tsx`). Chỉ chạy khi dựng với `VITE_WIS_ORIGINS=https://<địa chỉ WIS>` và nginx cho địa chỉ đó nhúng. Khối sửa được gắn `data-edit`, ô chữ gắn `data-field`; tên phải trùng `ZONES` ở `websiteUi.ts` của WIS.
