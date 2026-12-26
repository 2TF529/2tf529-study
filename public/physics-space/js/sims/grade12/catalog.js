// Metadata is registered with the catalog. Canvas code loads on first use.
window.PhysicsSimCatalog.groups.thermo_modern.push(
  {
    id: 'specific_heat',
    lessonId: '12-04',
    grade: '12',
    topic: 'Vật lí nhiệt',
    title: 'Đo nhiệt dung riêng (c)',
    hint: 'Chọn chất lỏng, bật đun và bấm "Ghi số liệu" nhiều lần để xác định c̄ ± Δc từ bảng đo',
    formulas: ['Q = mc\\Delta T', 'c = \\frac{\\mathcal{P}\\,\\Delta t}{m\\,\\Delta T}'],
    guide: 'Thí nghiệm chuẩn KNTT 2018: bình nhiệt lượng kế, dây nung, oát kế, nhiệt kế điện tử và đồng hồ bấm giờ. Bật hao phí nhiệt để quan sát sai số thực nghiệm.',
    tlMax: 180,
    modulePath: "js/sims/grade12/nhiet-dung-rieng.js?v=20261225-3"
  },
  {
    id: 'first_law',
    lessonId: '12-02',
    grade: '12',
    topic: 'Vật lí nhiệt',
    title: 'Nội năng & Định luật I NĐLH',
    hint: 'Điều chỉnh Q và A để quan sát ΔU = A + Q, chuyển động phân tử và biểu đồ cột năng lượng',
    formulas: ['ΔU = A + Q'],
    guide: 'Quy ước dấu KNTT 2018: Q > 0 (nhận nhiệt), Q < 0 (toả nhiệt); A > 0 (nhận công), A < 0 (thực hiện công).',
    modulePath: "js/sims/grade12/nhiet-first-law.js?v=20261225-3"
  },
  {
    id: 'latent_vapor',
    lessonId: '12-06',
    grade: '12',
    topic: 'Vật lí nhiệt',
    title: 'Đo nhiệt hoá hơi riêng (L)',
    hint: 'Theo dõi độ giảm khối lượng Δm trên cân điện tử khi nước sôi và bấm "Ghi số liệu" để xác định L̄ ± ΔL',
    formulas: ['Q = Lm', 'L = \\frac{\\mathcal{P}\\,\\Delta t}{\\Delta m}'],
    guide: 'Thí nghiệm chuẩn KNTT 2018: đặt ấm/bình nước đang sôi trên cân điện tử, đọc công suất oát kế 𝒫 và độ giảm khối lượng Δm sau thời gian Δt.',
    tlMax: 240,
    modulePath: "js/sims/grade12/nhiet-hoa-hoi.js?v=20261225-3"
  },
  {
    id: 'latent_fusion',
    lessonId: '12-05',
    grade: '12',
    topic: 'Vật lí nhiệt',
    title: 'Đo nhiệt nóng chảy riêng (λ)',
    hint: 'Theo dõi đoạn nằm ngang tại nhiệt độ nóng chảy trên đồ thị T(t), bấm "Ghi số liệu" để xác định λ̄ ± Δλ',
    formulas: ['Q = \\lambda m', '\\lambda = \\frac{\\mathcal{P}\\,\\Delta t}{m}'],
    guide: 'Thí nghiệm chuẩn KNTT 2018: trong giai đoạn nóng chảy, nhiệt độ giữ nguyên tại T_nc và phần rắn chuyển dần thành lỏng.',
    tlMax: 240,
    modulePath: "js/sims/grade12/nhiet-nong-chay.js?v=20261225-3"
  }
);
