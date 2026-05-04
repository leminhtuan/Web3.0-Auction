# 🏛️ RWA Auction Platform on Algorand (Testnet)
**Product Documentation & Technical Guide**

Chào mừng bạn đến với hệ thống đấu giá tài sản thực (Real World Assets - RWA) được xây dựng trên nền tảng Blockchain Algorand. Dự án này cung cấp giải pháp trọn gói từ việc số hoá tài sản (Tokenization) cho đến việc tổ chức đấu giá minh bạch thông qua Smart Contract.

---

## 🏗️ 1. Cấu trúc dự án (Architecture)

Dự án được chia thành 3 thành phần cốt lõi:

### 🌐 A. Auctioneer Portal (`/auctioneer-web`)
*   **Công nghệ**: Next.js 14+, TailwindCSS, Algosdk, Pera Connect.
*   **Vai trò**: Dành cho chủ tài sản. 
    *   **Mint NFT (ARC-3)**: Token hoá tài sản (Xe hơi, Bất động sản...) với Metadata chuẩn xác lưu trên IPFS.
    *   **Tạo phiên đấu giá**: Triển khai Smart Contract (TEAL) lên Testnet.
    *   **Quản lý Real-time**: Theo dõi lượt trả giá trực tiếp từ Blockchain thông qua cơ chế Polling Global State.

### 📱 B. Bidder App (`/bidder_app`)
*   **Công nghệ**: Flutter (Multi-platform), Algorand Dart SDK.
*   **Vai trò**: Dành cho người tham gia đấu giá.
    *   **Quét QR**: Nhận diện thông tin phiên đấu giá từ Portal.
    *   **Trả giá (Bidding)**: Gửi giao dịch `Application Call` trực tiếp lên Smart Contract.
    *   **Xác thực tài sản**: Xem hình ảnh và thông tin minh bạch từ IPFS.

### 📜 C. Smart Contracts (`/smart-contracts`)
*   **Công nghệ**: PyTeal / TEAL.
*   **Vai trò**: Logic nghiệp vụ chạy trên chuỗi.
    *   Lưu trữ giá cao nhất (`HB_A`) và địa chỉ ví dẫn đầu (`HB_W`).
    *   Đảm bảo tính bất biến và minh bạch của mọi lượt trả giá.

---

## 🛠️ 2. Hướng dẫn Cài đặt & Khởi chạy

### 📦 Yêu cầu hệ thống
*   Node.js 18+ & npm/yarn.
*   Flutter SDK (phiên bản mới nhất).
*   Ví **Pera Wallet** (đã chuyển sang chế độ Testnet) trên điện thoại.

### 🚀 Bước 1: Khởi chạy Auctioneer Portal
1.  Di chuyển vào thư mục: `cd auctioneer-web`
2.  Cài đặt thư viện: `npm install`
3.  Cấu hình `.env.local`: Đảm bảo có `NEXT_PUBLIC_PINATA_JWT` để upload IPFS.
4.  Chạy ứng dụng: `npm run dev`
5.  Truy cập: `http://localhost:3000`

### 🚀 Bước 2: Khởi chạy Bidder App
1.  Di chuyển vào thư mục: `cd bidder_app`
2.  Cài đặt thư viện: `flutter pub get`
3.  Chạy ứng dụng (trên Chrome để test nhanh): `flutter run -d chrome`
    *   *Lưu ý*: Trên Web, trình quét QR sẽ ở chế độ giả lập để thuận tiện cho việc Demo.

---

## 📝 3. Quy trình Trải nghiệm (User Flow)

1.  **Kết nối ví**: Tại Portal, kết nối với Pera Wallet (Testnet).
2.  **Tokenize & Mint**: Chọn một mẫu tài sản, hệ thống sẽ tạo NFT chuẩn ARC-3 (có tích xanh xác thực trên Explorer).
3.  **Tạo phiên**: Nhập giá khởi điểm và thời gian. Ký giao dịch để deploy Smart Contract.
4.  **Chia sẻ QR**: Màn hình Portal sẽ hiện mã QR và bảng theo dõi giá trực tiếp.
5.  **Tham gia**: Mở Bidder App, quét QR (hoặc dùng nút giả lập). Nhập số ALGO muốn trả và nhấn "TRẢ GIÁ".
6.  **Theo dõi**: Quay lại Portal, bạn sẽ thấy mức giá và địa chỉ ví của mình tự động cập nhật sau vài giây.

---

## 💡 4. Điểm nhấn Kỹ thuật (Technical Highlights)

*   **ARC-3 Compliance**: NFT được đúc kèm SHA-256 hash của metadata, giúp Algorand Explorer xác thực dữ liệu là "Verified".
*   **Decentralized Storage**: Sử dụng IPFS (qua Pinata) để lưu trữ hình ảnh và metadata, loại bỏ sự phụ thuộc vào server tập trung.
*   **Atomic Transactions**: Logic trả giá được thiết kế để ghi nhận trực tiếp vào Global State của Smart Contract, đảm bảo không ai có thể gian lận kết quả.
*   **Web Compatibility**: Bidder App được xử lý lỗi `platformViewRegistry` để có thể chạy mượt mà trên cả trình duyệt Chrome.

---
*Tài liệu được biên soạn bởi Product Director - Hệ thống Đấu giá Web3 RWA.*
