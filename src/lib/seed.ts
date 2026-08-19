import type { Faq } from './types';

export function todayStr(): string {
  const d = new Date();
  return (
    d.getDate().toString().padStart(2, '0') +
    '/' +
    (d.getMonth() + 1).toString().padStart(2, '0') +
    '/' +
    d.getFullYear()
  );
}

// Phase-1 mock data — mirrors the design prototype's defaults(). Will be
// replaced by real rows fetched from the database in Phase 2.
export function seedFaqs(): Faq[] {
  const now = todayStr();
  const mk = (id: number, category: Faq['category'], question: string, answer: string, pinned = false): Faq => ({
    id,
    category,
    question,
    answer,
    updated: now,
    pinned,
  });
  return [
    mk(1, 'bnpl', 'Chi phí trả góp?', 'AFTEE không thu phí nếu bạn thanh toán đúng hạn trong vòng 45 ngày. Với hình thức trả góp nhiều lần, mức phí sẽ hiển thị rõ trước khi bạn xác nhận đơn hàng.', true),
    mk(2, 'about', 'Làm sao để sử dụng AFTEE?', 'Chỉ cần chọn AFTEE khi thanh toán tại nhà bán, xác thực bằng số điện thoại là hoàn tất. Không cần trả trước, không cần thẻ tín dụng, không cần tải App.', true),
    mk(3, 'app', 'Tôi được lợi gì khi đăng ký thành viên App?', 'Thành viên App có thể theo dõi toàn bộ hoá đơn, lịch sử đơn hàng, nhận thông báo nhắc hạn thanh toán và các ưu đãi khuyến mãi dành riêng.', true),
    mk(4, 'order', 'Làm sao để mua hàng qua AFTEE?', 'Tiến hành đặt hàng tại nhà bán và chọn AFTEE để thanh toán. Nhập SĐT để xác nhận đơn hàng mà không cần phải trả tiền ngay lúc này.', true),
    mk(5, 'order', 'Có thể mua tối đa bao nhiêu đơn hàng?', 'Số lượng đơn hàng phụ thuộc vào hạn mức mua sắm của bạn. Hạn mức được đánh giá tự động dựa trên lịch sử thanh toán.'),
    mk(6, 'order', 'Sau khi nhà bán xác nhận đơn hàng, thì bao lâu sau tôi nhận được hàng?', 'Thời gian giao hàng do nhà bán quyết định, thông thường từ 2–5 ngày làm việc. Vui lòng kiểm tra thông tin vận chuyển tại trang của nhà bán.'),
    mk(7, 'order', 'Làm sao để kiểm tra tình trạng giao hàng?', 'Bạn có thể kiểm tra tình trạng giao hàng trong email xác nhận của nhà bán hoặc trên App AFTEE, mục Đơn hàng.'),
    mk(8, 'bill', 'Thời hạn thanh toán hoá đơn AFTEE là bao lâu?', 'Bạn có thể thanh toán hoá đơn trong vòng 45 ngày kể từ khi đặt hàng, với các phương thức: thẻ ATM, chuyển khoản, QR code, ví điện tử hoặc tại điểm thu hộ.'),
    mk(9, 'bill', 'AFTEE hỗ trợ những phương thức thanh toán nào?', 'Thẻ ATM, chuyển khoản ngân hàng, QR code, ví điện tử và thanh toán tại các điểm thu hộ trên toàn quốc.'),
    mk(10, 'refund', 'Tôi huỷ đơn hàng thì hoá đơn AFTEE xử lý thế nào?', 'Khi nhà bán xác nhận huỷ đơn, hoá đơn AFTEE tương ứng sẽ tự động được huỷ. Nếu bạn đã thanh toán, số tiền sẽ được hoàn trong 5–7 ngày làm việc.'),
    mk(11, 'account', 'Tôi có cần đăng ký tài khoản để dùng AFTEE không?', 'Không cần. Chỉ cần một số điện thoại đang hoạt động để xác thực khi đặt hàng. Đăng ký thành viên App là tuỳ chọn để quản lý hoá đơn tiện hơn.'),
    mk(12, 'limit', 'Vì sao đơn hàng của tôi không được duyệt?', 'Đơn hàng được duyệt tự động dựa trên hệ thống kiểm soát rủi ro. Nếu bị từ chối, bạn có thể thử lại với giá trị đơn nhỏ hơn hoặc liên hệ CSKH để được hỗ trợ.'),
    mk(13, 'promo', 'Làm sao để nhận ưu đãi khuyến mãi từ AFTEE?', 'Theo dõi Facebook / Zalo chính thức của AFTEE hoặc bật thông báo trên App để không bỏ lỡ các chương trình ưu đãi từ AFTEE và nhà bán.'),
    mk(14, 'notice', 'Cảnh báo: mạo danh AFTEE để lừa đảo chiếm đoạt tài sản', 'AFTEE không bao giờ yêu cầu bạn chuyển tiền vào tài khoản cá nhân hay cung cấp mã OTP. Mọi hoá đơn chỉ được thanh toán qua các kênh chính thức hiển thị trên App / trang thanh toán AFTEE.'),
    mk(15, 'notice', 'Thông báo bảo trì hệ thống định kỳ', 'Hệ thống AFTEE bảo trì định kỳ từ 02:00 – 04:00 sáng thứ Tư hàng tuần. Trong thời gian này, việc đặt hàng và thanh toán có thể bị gián đoạn tạm thời.'),
  ];
}
