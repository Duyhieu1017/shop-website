# Website Cửa hàng học liệu

Trang bán hàng công khai (đồng phục, vở, sách, túi ngủ). Khách không đăng nhập. Bản vẽ: Figma «School Shop».

- Máy chủ: `erp.api.erp_sis.shop_website` (repo frappe-erp), hợp đồng ở `docs/shop-website.md` của repo đó.
- Trang chỉ gọi đường dẫn tương đối `/api/method/erp.api.erp_sis.shop_website.*`; nginx chuyển tiếp (`nginx.production.conf`).
- Giỏ hàng nằm ở `localStorage` (chỉ mã hàng và số lượng). Thông tin đang điền nằm ở `sessionStorage`, đóng tab là mất.

## Chạy

    npm ci
    npm run dev        # cổng 5191, API lấy từ VITE_DEV_BACKEND
    npm run demo       # cổng 5192, dữ liệu mẫu và OnePay giả, không cần backend
    npm run lint
    npm run build
    npm run e2e        # cần build trước; API giả ở e2e/fake.ts. Trình duyệt có sẵn: đặt PW_CHROMIUM=<đường dẫn>

## Nội dung

Chữ và thông tin (điện thoại, giờ, địa chỉ, năm học, ba khung đầu trang chủ, trang Thông tin, trang Giới thiệu) cửa hàng tự sửa ở WIS, Cửa hàng học liệu > Cài đặt > Nội dung website; mục Đổi size lấy theo Chính sách đổi trả ở cùng màn. Trong mã chỉ còn tên cửa hàng, tiêu đề các khối trang chủ và chân trang. `e2e/content.json` là chữ mặc định của máy chủ, chỉ dùng cho test và bản demo.

Ảnh đầu trang chủ (3), Set nam, Set nữ, trang Giới thiệu: cửa hàng tự tải ở WIS, Cửa hàng học liệu > Cài đặt > Ảnh website. Chưa có thì hiện nền xám.
