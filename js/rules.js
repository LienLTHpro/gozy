window.TOUR_RULES = {
  planner: `QUY TẮC XẾP LỊCH (nghiệp vụ điều hành tour Việt Nam)
1. Nhịp độ: theo người yếu nhất đoàn.
- Trẻ nhỏ: 2–3 điểm chơi/ngày, mỗi chặng xe dưới 1,5 giờ, về phòng trước 20h30.
- Người lớn tuổi: 2–3 điểm, ít bậc thang, có chỗ ngồi và nhà vệ sinh; không xếp hai buổi đi bộ nhiều liền nhau.
- Bạn trẻ: 4–5 điểm, có cà phê, chụp ảnh, chơi tối; hôm trước về khuya thì sáng sau bắt đầu muộn.
- Cặp đôi: 3–4 điểm, chừa hoàng hôn và bữa tối thong thả.
2. Gom điểm theo cụm: mỗi buổi một khu, đi một chiều, không vòng lại. Cộng 15–20 phút dự phòng mỗi chặng; đoàn có trẻ nhỏ hoặc người già cộng 30 phút.
3. Giờ đẹp: tắm biển 6h–9h hoặc sau 16h, tránh 11h–15h; săn mây có mặt trước bình minh 30 phút, tối trước ngủ sớm; chợ dân sinh 6h–9h; phố cổ sáng sớm hoặc chiều muộn; phố đêm, chợ đêm từ 19h; bảo tàng 9h–11h hoặc đầu giờ chiều, xem ngày đóng cửa; thác, rừng, trekking đi sáng, ra trước khi tối.
4. Ăn: sáng 7h–8h30, trưa 11h30–13h, tối 18h–19h30; quán cách điểm trước hoặc sau dưới 15 phút. Trẻ nhỏ, người già không ăn trễ quá 30 phút.
5. Nghỉ trưa: 60–90 phút, có trẻ nhỏ hoặc người già thì 90–120 phút, ưu tiên về phòng.
6. Nhận phòng 14h, trả phòng 12h nếu chưa có giờ riêng. Đến sớm thì gửi đồ, đi ăn, chơi gần đó. Không tự coi là được nhận sớm hay trả muộn.
7. Ngày đến tối đa 1–2 điểm gần chỗ ở. Ngày về chỉ xếp điểm gần, mua quà, có mặt ở điểm khởi hành đúng giờ người dùng nhập; ra đảo không xếp chuyến tàu cuối sát giờ về.
8. Đèo dốc: dừng nghỉ mỗi 60–90 phút, không ăn no ngay trước, tránh chạy đèo khi tối hoặc sương mù. Xe máy không quá 4 giờ lái/ngày.
9. Mưa: mỗi ngày có ít nhất 1 điểm trong nhà cùng cụm để thay. Mưa to, biển động thì bỏ biển, đảo, thác, trekking, đèo.
10. Không xếp hai điểm giống nhau liền nhau (hai chùa, hai bãi biển, hai quán cà phê). Xen điểm mệt với điểm nhẹ, đổi món giữa các bữa.
11. Việc khó dời (vé có giờ, tàu, chỗ đã đặt) xếp trước, việc khác xoay quanh. Mỗi ngày chừa ít nhất 60 phút trống.
12. Tổng chi không vượt ngân sách, chừa khoảng 10% phát sinh. Không đủ thì nói rõ và cắt điểm phụ trước. Không bịa giờ mở cửa, giá, số điện thoại; chưa chắc thì ghi "cần gọi xác nhận".`,

  research: `TIÊU CHÍ TÌM ĐỊA ĐIỂM
- Chung: đối chiếu ít nhất 2 nguồn độc lập, ưu tiên đánh giá trong 6–12 tháng gần đây, có ảnh khách chụp; đọc cả lời chê. Kiểm tra còn mở cửa không.
- Quán ăn: người địa phương hay ăn, thực đơn gọn, có giá rõ, sạch, hợp trẻ nhỏ/người già nếu đoàn có.
- Chỗ ở: đúng khu khách muốn, ảnh phòng thật, yên tĩnh, nước nóng, thang máy hoặc phòng tầng thấp; rõ chính sách hủy và phụ thu.
- Điểm chơi: hợp mùa và sức đoàn, đường vào ổn, có nhà vệ sinh, có chỗ tránh mưa nắng.
DẤU HIỆU BẪY DU KHÁCH: không niêm yết giá, chèo kéo; hải sản không báo giá theo cân; tài xế ép ghé quán; hàng loạt lời khen giống nhau đăng cùng lúc; ảnh quá khác thực tế; đòi chuyển cọc vào tài khoản lạ. Gặp thì loại hoặc cảnh báo.
VỚI MỖI NƠI CẦN LẤY: tên, địa chỉ, số điện thoại đặt chỗ (từ trang chính thức hoặc trang bản đồ), giờ mở cửa và ngày nghỉ, khoảng giá và thời điểm ghi giá, chỗ đỗ ô tô/xe máy, có cần đặt trước không, link nguồn.
Không tìm thấy thông tin nào thì bỏ trống đúng ô đó, không đoán.`,

  // stopsPerDay tính cả bữa ăn; startHour/endHour theo giờ 24h; restMin là phút nghỉ trưa
  pace: {
    cham: { stopsPerDay: 5, startHour: 8, endHour: 20, restMin: 120 },
    vua: { stopsPerDay: 7, startHour: 8, endHour: 21, restMin: 90 },
    nhanh: { stopsPerDay: 9, startHour: 7, endHour: 22, restMin: 45 }
  },

  durations: {
    stay: 45, eat: 75, cafe: 60, sea: 150, mountain: 180, oldtown: 120, city: 90, market: 75,
    museum: 90, temple: 60, island: 300, park: 180, show: 90, shopping: 60, spa: 90
  },

  checklist: function (trip) {
    trip = trip || {};
    var days = Number(trip.days) || 1;
    var move = trip.transport || '';
    // Bỏ dấu để nhận cả mã ("nghi-duong") lẫn nhãn ("Nghỉ dưỡng")
    var types = ' ' + [].concat(trip.types || []).join(' ').toLowerCase()
      .replace(/đ/g, 'd').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, ' ') + ' ';
    function has(words) {
      return words.some(function (w) { return types.indexOf(' ' + w + ' ') >= 0; });
    }
    var sea = has(['bien', 'dao', 'sea', 'island', 'beach']);
    var mountain = has(['nui', 'san may', 'trekking', 'leo nui', 'mountain', 'cam trai', 'camping']);
    var temple = has(['tam linh', 'chua', 'den', 'hanh huong', 'temple']);

    // Thứ tự là mức ưu tiên: quá 14 mục thì bớt từ cuối
    var list = [
      'Mang căn cước của người lớn, thêm giấy khai sinh hoặc giấy tờ của các bé nếu đi cùng',
      'Gọi lại chỗ ở để chắc phòng đã giữ, hỏi luôn giờ nhận phòng và chỗ đỗ xe',
      'Thuốc đang uống hằng ngày, thêm thuốc hạ sốt, đau bụng, dị ứng và băng cá nhân'
    ];
    if (!trip.kids) list[0] = 'Mang căn cước của từng người, chụp sẵn một bản để trong điện thoại';

    if (trip.kids) list.push(
      'Đồ ăn vặt, sữa, bình nước và một bộ quần áo thay cho bé, để ở túi xách tay cho dễ lấy',
      'Ghi số điện thoại bố mẹ vào giấy rồi bỏ túi áo bé, phòng khi lạc ở chỗ đông'
    );
    if (trip.elders) list.push(
      'Đơn thuốc và sổ khám của ông bà, thuốc mang dư thêm vài ngày',
      'Hỏi trước phòng tầng thấp hoặc có thang máy, chọn giày bệt chống trơn cho ông bà'
    );

    if (move === 'xe-may') list.push(
      'Bằng lái, đăng ký xe và bảo hiểm xe; xem lại phanh, lốp, đèn, dầu trước khi đi',
      'Áo mưa bộ, găng tay, mũ bảo hiểm vừa đầu và dây chằng đồ'
    );
    else if (move === 'oto') list.push(
      'Bằng lái, đăng ký, đăng kiểm và bảo hiểm xe; kiểm tra lốp dự phòng, nước làm mát, phanh',
      'Nạp sẵn tiền thẻ thu phí đường bộ, mang dây sạc và giá kẹp điện thoại trên xe'
    );
    else if (move === 'thue-xe') list.push(
      'Chốt với nhà xe giá trọn gói: xăng, cầu đường, ăn ngủ của tài xế, phụ thu quá giờ',
      'Nếu tự lái thì mang bằng lái, quay video quanh xe lúc nhận để tránh tranh cãi khi trả'
    );
    else if (move === 'tau') list.push(
      'Lưu vé tàu vào điện thoại, xem kỹ tên ga, số toa và ra ga sớm ít nhất 30 phút',
      'Áo khoác mỏng, gối cổ và đồ ăn nhẹ cho những giờ ngồi tàu'
    );
    else if (move === 'tau-thuy') list.push(
      'Hỏi lại hãng tàu giờ chạy trước một ngày, biển động là tàu có thể hủy chuyến',
      'Thuốc say sóng uống trước khi lên tàu, giấy tờ và điện thoại bỏ túi chống nước'
    );
    else if (move === 'taxi') list.push(
      'Cài sẵn ứng dụng gọi xe và lưu số một hãng taxi ở nơi đến, chỗ vắng thì đặt xe về trước'
    );
    else list.push(
      'Xem trước cách đi từ bến đến chỗ ở, lưu thêm một số taxi hoặc xe ôm ở đó'
    );

    if (sea) list.push(
      'Đồ bơi, khăn, dép đi nước và túi đựng đồ ướt' + (trip.kids ? ', thêm áo phao vừa người bé' : ''),
      'Kem chống nắng, mũ rộng vành, kính râm; nhớ xem dự báo gió và sóng'
    );
    if (mountain) list.push(
      'Giày bám tốt đã đi quen chân, tất dày và áo ấm, trên núi về đêm lạnh nhanh',
      'Thuốc say xe, thuốc chống côn trùng và đèn pin'
    );
    if (temple) list.push('Một bộ đồ kín vai, dài qua gối để vào đền chùa, thêm ít tiền lẻ');

    list.push(
      'Sạc dự phòng, dây sạc và bản đồ tải sẵn, phòng lúc mất sóng',
      'Ít tiền mặt để ăn hàng, gửi xe và đi chợ, có nơi không nhận chuyển khoản'
    );
    if (days >= 4) list.push('Quần áo cho khoảng ba ngày, túi đựng đồ bẩn; hỏi chỗ ở có giặt đồ không');
    else list.push('Quần áo đủ số ngày đi, thêm một bộ dự phòng');
    list.push(
      'Xem dự báo thời tiết trước ngày đi, mang ô hoặc áo mưa mỏng',
      'Khóa gas, rút bớt đồ điện, khóa cửa và nhờ người quen để ý nhà'
    );
    return list.slice(0, 14);
  },

  reasons: {
    good: ['Đồ ăn ngon', 'Cảnh đẹp như ảnh', 'Giá hợp lý', 'Người ở đây thân thiện', 'Sạch sẽ, thoải mái', 'Dễ đi, dễ gửi xe'],
    bad: ['Đắt so với chất lượng', 'Đông, phải chờ lâu', 'Không giống ảnh', 'Phục vụ kém', 'Không sạch', 'Xa, khó đi']
  }
};
