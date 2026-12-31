/**
 * ============================================================================
 * CẤU HÌNH CÁ NHÂN HÓA – A LITTLE WISH FOR YOU 2027
 * ============================================================================
 * Bạn có thể chỉnh sửa tên người gửi, tên người nhận, mật khẩu mở quà,
 * nội dung lời chúc, ảnh kỷ niệm và đường dẫn nhạc nền ngay tại đây.
 * Nếu để trống tên người nhận/gửi, website sẽ tự dùng cách xưng hô "cậu – mình".
 * ============================================================================
 */
window.NEW_YEAR_CONFIG = {
  projectTitle: "A Little Wish For You – 2027",

  // Thông tin cá nhân hóa (để "" nếu muốn dùng mặc định "cậu – mình")
  senderName: "Thanh Hưng",
  recipientName: "Hà Phương",
  recipientNickname: "Hà Phương",

  // Mật khẩu mở khóa phong bì (Giai đoạn 3)
  // Đặt requirePassword: false nếu muốn mở thẳng sau khi mở phong bì.
  security: {
    requirePassword: true,
    acceptedPasswords: ["05072011"],
    hintText: "Gợi ý: Sinh nhật của Phương (8 chữ số: DDMMYYYY) 🎂✨",
    errorText: "Mật mã chưa đúng rồi, thử lại nhé (Gợi ý: Sinh nhật của Phương) ✨",
    placeholder: "Nhập ngày sinh của Phương..."
  },

  // Mốc đếm ngược (Giờ Việt Nam UTC+7)
  targetDateISO: "2027-01-01T00:00:00+07:00",

  // Nhạc nền (bắt buộc tự động phát ngay khi nhập đúng mật khẩu)
  music: {
    src: "./assets/music/happy-new-year.mp3",
    title: "Happy New Year",
    volume: 0.55,
    playOnUnlock: true
  },

  // Màn hình mở đầu
  intro: {
    teaserWithRecipient: "Hey {name}, có một điều nhỏ muốn gửi đến cậu...",
    teaserFallback: "Hey, có một điều nhỏ muốn gửi đến cậu...",
    buttonText: "Mở món quà ✨"
  },

  // Hero & Cinematic Title
  hero: {
    eyebrow: "A LITTLE WISH FOR YOU",
    titleTop: "HAPPY NEW YEAR",
    yearTransition: "2026 → 2027",
    greetingLineWithRecipient: "CHÀO NĂM MỚI NHÉ, {NAME}!",
    greetingLineFallback: "CHÀO NĂM MỚI NHÉ!",
    subtitleWithRecipient:
      "Một năm mới lại đến giữa đại dương đêm đầy sao, và có một lời chúc nhỏ dành riêng cho {name}.",
    subtitleFallback:
      "Một năm mới lại đến, và có một lời chúc nhỏ dành riêng cho cậu.",
    newYearArrivedText: "Chào mừng năm mới 2027 đã đến! Mong mọi điều dịu dàng nhất sẽ tìm đến {name} ✨"
  },

  // Lá thư chính (hiển thị từng đoạn mượt mà)
  letter: {
    salutationWithRecipient: "Gửi {name},",
    salutationFallback: "Gửi cậu,",
    paragraphs: [
      "Nhân dịp năm mới, chúc Phương luôn xinh đẹp nè, rạng rỡ nè, tràn đầy năng lượng tích cực và đạt được thật nhiều kết quả lớn trong học tập và mọi điều mà P mong muốn",
      "Mong rằng năm mới sẽ mang đến cho Phương thật nhiều niềm vui, những cơ hội tuyệt vời và những điều tốt đẹp bất ngờ. Sẽ có thêm thật nhiều lí do để cười thật tươi cho ai đó ngắm hihi.",
      "Hy vọng rằng trong năm 2027, Phương sẽ có thêm thật nhiều kỷ niệm đẹp, gặp được những người chân thành và luôn được yêu thương, trân trọng.",
      "Và Hưng có một điều nho nhỏ mình muốn gửi gắm cho bạn: Mong rằng năm nay, chúng mình sẽ có thêm nhiều cơ hội được trò chuyện, quan tâm và hiểu bạn nhiều hơn nữa. Biết đâu năm 2027 lại mang đến những điều thật đặc biệt thì sao nhỉ hihi??",
      "Chúc Baby một năm mới thật tuyệt vời! ❤️"
    ],
    closingLine: "Happy New Year 2027! hihi",
    signaturePrefix: "From:",
    signatureFallback: "Someone who wishes you happiness"
  },

  // Kỷ niệm nhỏ 2026 (7 ảnh kỷ niệm, hiển thị sạch không kèm lời nhắn dưới ảnh)
  memoriesSection: {
    title: "Những Mảnh Ghép Dễ Thương Của 2026",
    subtitle: "Một vài khoảnh khắc nhỏ còn đọng lại trước thềm năm mới...",
    items: [
      {
        src: "./assets/images/memory-decomytree.jpg",
        alt: "Kỷ niệm lời chúc Giáng Sinh 2026"
      },
      {
        src: "./assets/images/memory-gift-hand.jpg",
        alt: "Kỷ niệm món quà Giáng Sinh nhỏ"
      },
      {
        src: "./assets/images/memory-gift-desk.jpg",
        alt: "Kỷ niệm góc làm việc cuối năm"
      },
      {
        src: "./assets/images/memory-locket-1.jpg",
        alt: "Khoảnh khắc dễ thương 2026"
      },
      {
        src: "./assets/images/memory-locket-2.jpg",
        alt: "Khoảnh khắc nắng nhẹ 25 độ"
      },
      {
        src: "./assets/images/memory-locket-3.jpg",
        alt: "Khoảnh khắc 10 giờ 42 sáng"
      },
      {
        src: "./assets/images/memory-tiktok-2026.jpg",
        alt: "Tổng kết nhãn dán TikTok 2026"
      }
    ]
  },

  // 4 Thẻ lời chúc tương tác
  wishes: [
    {
      id: "happiness",
      icon: "sparkles",
      label: "Happiness",
      shortText: "Mong cậu luôn hạnh phúc",
      detailText:
        "Chúc {name} mỗi sáng thức dậy đều có một niềm vui nhỏ, luôn bình tâm trước mọi thử thách và giữ mãi nụ cười rạng rỡ như ánh nắng trên mặt biển."
    },
    {
      id: "success",
      icon: "star",
      label: "Success",
      shortText: "Mong mọi cố gắng đều được đền đáp",
      detailText:
        "Những nỗ lực thầm lặng của {name} trong học tập và công việc rồi sẽ nở hoa rực rỡ trong năm 2027 — tự tin bước tới đâu, tỏa sáng tới đó."
    },
    {
      id: "health",
      icon: "wave",
      label: "Health & Peace",
      shortText: "Mong cậu luôn khỏe mạnh và bình an",
      detailText:
        "Mong {name} luôn ngủ đủ giấc, giữ sức khỏe thật tốt, lòng luôn nhẹ nhàng như mặt biển đêm yên ả dù ngoài kia có bận rộn thế nào."
    },
    {
      id: "love",
      icon: "heart",
      label: "Special Moments",
      shortText: "Mong cậu gặp được những điều thật đẹp",
      detailText:
        "Hy vọng 2027 sẽ mang đến cho {name} những rung động dịu dàng, sự quan tâm chân thành và thật nhiều khoảnh khắc đáng nhớ bên người thương quý."
    }
  ],

  // Câu hỏi tương tác (Phần 5)
  interactive: {
    eyebrow: "MỘT CHÚT ĐẶC BIỆT",
    question: "Nếu năm 2027 có một điều ước dành cho chúng ta, cậu sẽ ước điều gì?",
    options: [
      {
        id: "memories",
        text: "Cùng tạo thêm nhiều kỷ niệm đẹp ✨",
        responseTitle: "Mình cũng mong như vậy đấy ✨",
        responseBody:
          "Không cần vội vàng, chỉ cần mỗi lần gặp gỡ hay trò chuyện trong năm 2027 đều mang lại cho {name} cảm giác thoải mái và vui vẻ là đủ rồi."
      },
      {
        id: "time",
        text: "Để thời gian trả lời nhé 💙",
        responseTitle: "Mình luôn trân trọng câu trả lời này 💙",
        responseBody:
          "Thời gian sẽ là câu trả lời dịu dàng nhất. Dù thế nào, {sender} vẫn luôn mong {name} có một năm 2027 thật bình yên, rạng rỡ và tràn đầy hạnh phúc."
      }
    ]
  },

  // Màn hình kết thúc
  ending: {
    quote: "Thank you for being a beautiful part of my 2026.",
    subquote: "Hy vọng 2027 sẽ là một năm thật tuyệt vời với {name}.",
    headline: "HAPPY NEW YEAR 2027",
    signature: "From: {sender} — someone who wishes you happiness."
  }
};
