/* =========================================================
   js/physics-constants.js — Bảng tra cứu chi tiết các Hằng số Vật lý
   Hỗ trợ đầy đủ 4 ngôn ngữ (VI / EN / DE / RU), lọc theo nhóm, tìm kiếm nhanh & sao chép giá trị SI.
   ========================================================= */
(function initPhysicsConstants() {
  'use strict';

  function getLang() {
    try {
      const code = (window.PLAB_I18N && window.PLAB_I18N.lang) || localStorage.getItem('plab_lang') || document.documentElement.lang || 'vi';
      const c = String(code).toLowerCase();
      if (c.startsWith('en')) return 'en';
      if (c.startsWith('de')) return 'de';
      if (c.startsWith('ru')) return 'ru';
    } catch (_) {}
    return 'vi';
  }

  const UI = {
    vi: {
      title: 'Bảng Hằng số Vật lý Chuẩn (CODATA / SI 2019)',
      sub: (n) => `Tổng hợp ${n} hằng số quan trọng từ THCS đến Đại học · Nhấn "Chép" để lấy giá trị tính toán nhanh`,
      close: 'Đóng',
      search: 'Tìm hằng số, ký hiệu, đơn vị...',
      thSym: 'Ký hiệu',
      thName: 'Tên hằng số',
      thVal: 'Giá trị',
      thUnit: 'Đơn vị SI',
      thNote: 'Ghi chú',
      copy: 'Chép',
      copied: 'Đã chép',
      empty: 'Không tìm thấy hằng số phù hợp.'
    },
    en: {
      title: 'Standard Physical Constants (CODATA / SI 2019)',
      sub: (n) => `${n} essential constants from secondary school to university · Click "Copy" for quick calculation`,
      close: 'Close',
      search: 'Search constant, symbol, unit...',
      thSym: 'Symbol',
      thName: 'Constant name',
      thVal: 'Value',
      thUnit: 'SI Unit',
      thNote: 'Note',
      copy: 'Copy',
      copied: 'Copied',
      empty: 'No matching constants found.'
    },
    de: {
      title: 'Physikalische Konstanten (CODATA / SI 2019)',
      sub: (n) => `${n} wichtige Konstanten von der Schule bis zur Universität · Klicken Sie auf „Kopieren“`,
      close: 'Schließen',
      search: 'Konstante, Symbol, Einheit suchen...',
      thSym: 'Symbol',
      thName: 'Name der Konstante',
      thVal: 'Wert',
      thUnit: 'SI-Einheit',
      thNote: 'Hinweis',
      copy: 'Kopieren',
      copied: 'Kopiert',
      empty: 'Keine passenden Konstanten gefunden.'
    },
    ru: {
      title: 'Фундаментальные физические константы (CODATA / SI 2019)',
      sub: (n) => `${n} важных констант от школы до вуза · Нажмите «Копировать» для расчётов`,
      close: 'Закрыть',
      search: 'Поиск константы, символа, единицы...',
      thSym: 'Символ',
      thName: 'Название константы',
      thVal: 'Значение',
      thUnit: 'Единица СИ',
      thNote: 'Примечание',
      copy: 'Копировать',
      copied: 'Скопировано',
      empty: 'Подходящие константы не найдены.'
    }
  };

  const GROUPS = [
    { id: 'all', vi: 'Tất cả', en: 'All', de: 'Alle', ru: 'Все' },
    { id: 'fund', vi: 'Cơ bản', en: 'Fundamental', de: 'Grundkonstanten', ru: 'Фундаментальные' },
    { id: 'mech', vi: 'Cơ & Thiên văn', en: 'Mechanics & Astro', de: 'Mechanik & Astro', ru: 'Механика и астро' },
    { id: 'thermo', vi: 'Nhiệt & Phân tử', en: 'Thermo & Molecular', de: 'Thermo & Molekular', ru: 'Термо и молекулы' },
    { id: 'em', vi: 'Điện – Từ', en: 'Electromagnetism', de: 'Elektromagnetismus', ru: 'Электромагнетизм' },
    { id: 'quant', vi: 'Lượng tử & Nguyên tử', en: 'Quantum & Atomic', de: 'Quanten & Atom', ru: 'Квант и атом' },
    { id: 'nuc', vi: 'Hạt nhân', en: 'Nuclear', de: 'Kernphysik', ru: 'Ядерная физика' }
  ];

  const CONSTANTS = [
    // Cơ bản
    {
      sym: 'c', val: '2,997 924 58 × 10⁸', copy: '2.99792458e8', unit: 'm/s', group: 'fund',
      name: { vi: 'Tốc độ ánh sáng trong chân không', en: 'Speed of light in vacuum', de: 'Lichtgeschwindigkeit im Vakuum', ru: 'Скорость света в вакууме' },
      note: { vi: 'Giá trị chính xác (SI 2019)', en: 'Exact value (SI 2019)', de: 'Exakter Wert (SI 2019)', ru: 'Точное значение (СИ 2019)' }
    },
    {
      sym: 'h', val: '6,626 070 15 × 10⁻³⁴', copy: '6.62607015e-34', unit: 'J·s', group: 'fund',
      name: { vi: 'Hằng số Planck', en: 'Planck constant', de: 'Planck-Konstante', ru: 'Постоянная Планка' },
      note: { vi: 'Giá trị chính xác (SI 2019)', en: 'Exact value (SI 2019)', de: 'Exakter Wert (SI 2019)', ru: 'Точное значение (СИ 2019)' }
    },
    {
      sym: 'ℏ', val: '1,054 571 817 × 10⁻³⁴', copy: '1.054571817e-34', unit: 'J·s', group: 'fund',
      name: { vi: 'Hằng số Planck rút gọn (h / 2π)', en: 'Reduced Planck constant (h / 2π)', de: 'Reduzierte Planck-Konstante (h / 2π)', ru: 'Приведённая постоянная Планка (h / 2π)' },
      note: { vi: 'Dùng trong lượng tử & Bohr', en: 'Used in quantum & Bohr model', de: 'Quanten- und Bohr-Modell', ru: 'Квантовая физика и модель Бора' }
    },
    {
      sym: 'e', val: '1,602 176 634 × 10⁻¹⁹', copy: '1.602176634e-19', unit: 'C', group: 'fund',
      name: { vi: 'Điện tích cơ bản (điện tích electron)', en: 'Elementary charge', de: 'Elementarladung', ru: 'Элементарный заряд' },
      note: { vi: 'Giá trị chính xác (1 eV = e·1 V)', en: 'Exact value (1 eV = e·1 V)', de: 'Exakter Wert (1 eV = e·1 V)', ru: 'Точное значение (1 эВ = e·1 В)' }
    },
    {
      sym: 'G', val: '6,674 30 × 10⁻¹¹', copy: '6.67430e-11', unit: 'N·m²/kg²', group: 'fund',
      name: { vi: 'Hằng số hấp dẫn vũ trụ', en: 'Gravitational constant', de: 'Gravitationskonstante', ru: 'Гравитационная постоянная' },
      note: { vi: 'Định luật vạn vật hấp dẫn', en: 'Newton’s law of universal gravitation', de: 'Gravitationsgesetz', ru: 'Закон всемирного тяготения' }
    },

    // Cơ & Thiên văn
    {
      sym: 'g', val: '9,806 65', copy: '9.80665', unit: 'm/s²', group: 'mech',
      name: { vi: 'Gia tốc trọng trường chuẩn', en: 'Standard gravity', de: 'Normfallbeschleunigung', ru: 'Стандартное ускорение свободного падения' },
      note: { vi: 'Thường lấy 9,8 hoặc 10 m/s²', en: 'Often rounded to 9.8 or 10 m/s²', de: 'Oft gerundet auf 9,8 oder 10 m/s²', ru: 'Обычно берут 9,8 или 10 м/с²' }
    },
    {
      sym: 'M⊕', val: '5,972 × 10²⁴', copy: '5.972e24', unit: 'kg', group: 'mech',
      name: { vi: 'Khối lượng Trái Đất', en: 'Mass of Earth', de: 'Masse der Erde', ru: 'Масса Земли' },
      note: { vi: 'Cơ học thiên thể', en: 'Celestial mechanics', de: 'Himmelsmechanik', ru: 'Небесная механика' }
    },
    {
      sym: 'R⊕', val: '6,371 × 10⁶', copy: '6.371e6', unit: 'm', group: 'mech',
      name: { vi: 'Bán kính trung bình Trái Đất', en: 'Mean radius of Earth', de: 'Mittlerer Erdradius', ru: 'Средний радиус Земли' },
      note: { vi: '≈ 6 371 km', en: '≈ 6,371 km', de: '≈ 6 371 km', ru: '≈ 6 371 км' }
    },
    {
      sym: 'M☉', val: '1,988 5 × 10³⁰', copy: '1.9885e30', unit: 'kg', group: 'mech',
      name: { vi: 'Khối lượng Mặt Trời', en: 'Solar mass', de: 'Sonnenmasse', ru: 'Масса Солнца' },
      note: { vi: 'Tính hằng số Kepler', en: 'Used for Kepler’s constant', de: 'Für die Kepler-Konstante', ru: 'Для постоянной Кеплера' }
    },
    {
      sym: 'AU', val: '1,495 978 707 × 10¹¹', copy: '1.495978707e11', unit: 'm', group: 'mech',
      name: { vi: 'Đơn vị thiên văn (AU)', en: 'Astronomical unit (AU)', de: 'Astronomische Einheit (AE)', ru: 'Астрономическая единица (а.е.)' },
      note: { vi: 'Khoảng cách TB Trái Đất – Mặt Trời', en: 'Mean Earth–Sun distance', de: 'Mittlerer Abstand Erde–Sonne', ru: 'Среднее расстояние Земля–Солнце' }
    },
    {
      sym: 'p₀', val: '1,013 25 × 10⁵', copy: '1.01325e5', unit: 'Pa', group: 'mech',
      name: { vi: 'Áp suất khí quyển chuẩn', en: 'Standard atmospheric pressure', de: 'Normdruck der Atmosphäre', ru: 'Нормальное атмосферное давление' },
      note: { vi: '1 atm = 760 mmHg', en: '1 atm = 760 mmHg', de: '1 atm = 760 mmHg', ru: '1 атм = 760 мм рт. ст.' }
    },

    // Nhiệt & Phân tử
    {
      sym: 'k_B', val: '1,380 649 × 10⁻²³', copy: '1.380649e-23', unit: 'J/K', group: 'thermo',
      name: { vi: 'Hằng số Boltzmann', en: 'Boltzmann constant', de: 'Boltzmann-Konstante', ru: 'Постоянная Больцмана' },
      note: { vi: 'Giá trị chính xác (SI 2019)', en: 'Exact value (SI 2019)', de: 'Exakter Wert (SI 2019)', ru: 'Точное значение (СИ 2019)' }
    },
    {
      sym: 'N_A', val: '6,022 140 76 × 10²³', copy: '6.02214076e23', unit: 'mol⁻¹', group: 'thermo',
      name: { vi: 'Số Avogadro', en: 'Avogadro constant', de: 'Avogadro-Konstante', ru: 'Число Авогадро' },
      note: { vi: 'Giá trị chính xác (SI 2019)', en: 'Exact value (SI 2019)', de: 'Exakter Wert (SI 2019)', ru: 'Точное значение (СИ 2019)' }
    },
    {
      sym: 'R', val: '8,314 462 618', copy: '8.314462618', unit: 'J/(mol·K)', group: 'thermo',
      name: { vi: 'Hằng số khí lý tưởng (N_A·k_B)', en: 'Ideal gas constant (N_A·k_B)', de: 'Universelle Gaskonstante (N_A·k_B)', ru: 'Универсальная газовая постоянная (N_A·k_B)' },
      note: { vi: 'Thường lấy 8,31', en: 'Often rounded to 8.31', de: 'Oft gerundet auf 8,31', ru: 'Обычно берут 8,31' }
    },
    {
      sym: 'V_m', val: '24,79', copy: '24.79', unit: 'L/mol', group: 'thermo',
      name: { vi: 'Thể tích mol khí (đkc 25 °C, 1 bar)', en: 'Molar gas volume (25 °C, 1 bar)', de: 'Molares Gasvolumen (25 °C, 1 bar)', ru: 'Молярный объём газа (25 °C, 1 бар)' },
      note: { vi: 'Ở 0 °C, 1 atm: 22,4 L/mol', en: 'At 0 °C, 1 atm: 22.4 L/mol', de: 'Bei 0 °C, 1 atm: 22,4 L/mol', ru: 'При 0 °C, 1 атм: 22,4 л/моль' }
    },
    {
      sym: 'σ', val: '5,670 374 × 10⁻⁸', copy: '5.670374e-8', unit: 'W/(m²·K⁴)', group: 'thermo',
      name: { vi: 'Hằng số Stefan–Boltzmann', en: 'Stefan–Boltzmann constant', de: 'Stefan-Boltzmann-Konstante', ru: 'Постоянная Стефана–Больцмана' },
      note: { vi: 'Bức xạ vật đen tuyệt đối', en: 'Blackbody radiation law', de: 'Schwarzkörperstrahlung', ru: 'Излучение абсолютно чёрного тела' }
    },
    {
      sym: 'b', val: '2,897 771 955 × 10⁻³', copy: '2.897771955e-3', unit: 'm·K', group: 'thermo',
      name: { vi: 'Hằng số dịch chuyển Wien', en: 'Wien displacement constant', de: 'Wiensche Verschiebungskonstante', ru: 'Постоянная смещения Вина' },
      note: { vi: 'λ_max · T = b', en: 'λ_max · T = b', de: 'λ_max · T = b', ru: 'λ_max · T = b' }
    },
    {
      sym: '0 K', val: '−273,15', copy: '-273.15', unit: '°C', group: 'thermo',
      name: { vi: 'Điểm không tuyệt đối', en: 'Absolute zero', de: 'Absoluter Nullpunkt', ru: 'Абсолютный нуль' },
      note: { vi: 'T(K) = t(°C) + 273,15', en: 'T(K) = t(°C) + 273.15', de: 'T(K) = t(°C) + 273,15', ru: 'T(K) = t(°C) + 273,15' }
    },

    // Điện – Từ
    {
      sym: 'ε₀', val: '8,854 187 8128 × 10⁻¹²', copy: '8.8541878128e-12', unit: 'F/m', group: 'em',
      name: { vi: 'Hằng số điện môi chân không', en: 'Vacuum permittivity', de: 'Elektrische Feldkonstante', ru: 'Электрическая постоянная' },
      note: { vi: 'ε₀ = 1/(μ₀c²)', en: 'ε₀ = 1/(μ₀c²)', de: 'ε₀ = 1/(μ₀c²)', ru: 'ε₀ = 1/(μ₀c²)' }
    },
    {
      sym: 'μ₀', val: '1,256 637 062 × 10⁻⁶', copy: '1.256637062e-6', unit: 'N/A² (H/m)', group: 'em',
      name: { vi: 'Độ từ thẩm chân không', en: 'Vacuum permeability', de: 'Magnetische Feldkonstante', ru: 'Магнитная постоянная' },
      note: { vi: '≈ 4π × 10⁻⁷ H/m', en: '≈ 4π × 10⁻⁷ H/m', de: '≈ 4π × 10⁻⁷ H/m', ru: '≈ 4π × 10⁻⁷ Гн/м' }
    },
    {
      sym: 'k', val: '8,987 551 79 × 10⁹', copy: '8.98755179e9', unit: 'N·m²/C²', group: 'em',
      name: { vi: 'Hằng số Coulomb (1 / 4πε₀)', en: 'Coulomb constant (1 / 4πε₀)', de: 'Coulomb-Konstante (1 / 4πε₀)', ru: 'Постоянная Кулона (1 / 4πε₀)' },
      note: { vi: 'Thường lấy 9 × 10⁹', en: 'Often rounded to 9 × 10⁹', de: 'Oft gerundet auf 9 × 10⁹', ru: 'Обычно берут 9 × 10⁹' }
    },
    {
      sym: 'F', val: '96 485,332 12', copy: '96485.33212', unit: 'C/mol', group: 'em',
      name: { vi: 'Hằng số Faraday (N_A·e)', en: 'Faraday constant (N_A·e)', de: 'Faraday-Konstante (N_A·e)', ru: 'Постоянная Фарадея (N_A·e)' },
      note: { vi: 'Dùng trong điện phân', en: 'Used in electrolysis', de: 'Für Elektrolyse', ru: 'Используется в электролизе' }
    },
    {
      sym: 'Z₀', val: '376,730 313', copy: '376.730313', unit: 'Ω', group: 'em',
      name: { vi: 'Trở kháng chân không (μ₀c)', en: 'Impedance of free space (μ₀c)', de: 'Wellenwiderstand des Vakuums (μ₀c)', ru: 'Волновое сопротивление вакуума (μ₀c)' },
      note: { vi: 'Sóng điện từ trong chân không', en: 'EM waves in vacuum', de: 'EM-Wellen im Vakuum', ru: 'ЭМ-волны в вакууме' }
    },

    // Lượng tử & Nguyên tử
    {
      sym: 'm_e', val: '9,109 383 70 × 10⁻³¹', copy: '9.10938370e-31', unit: 'kg', group: 'quant',
      name: { vi: 'Khối lượng nghỉ electron', en: 'Electron rest mass', de: 'Elektronenruhemasse', ru: 'Масса покоя электрона' },
      note: { vi: '≈ 0,511 MeV/c²', en: '≈ 0.511 MeV/c²', de: '≈ 0,511 MeV/c²', ru: '≈ 0,511 МэВ/c²' }
    },
    {
      sym: 'm_p', val: '1,672 621 92 × 10⁻²⁷', copy: '1.67262192e-27', unit: 'kg', group: 'quant',
      name: { vi: 'Khối lượng nghỉ proton', en: 'Proton rest mass', de: 'Protonenruhemasse', ru: 'Масса покоя протона' },
      note: { vi: '≈ 938,27 MeV/c²', en: '≈ 938.27 MeV/c²', de: '≈ 938,27 MeV/c²', ru: '≈ 938,27 МэВ/c²' }
    },
    {
      sym: 'm_n', val: '1,674 927 50 × 10⁻²⁷', copy: '1.67492750e-27', unit: 'kg', group: 'quant',
      name: { vi: 'Khối lượng nghỉ neutron', en: 'Neutron rest mass', de: 'Neutronenruhemasse', ru: 'Масса покоя нейтрона' },
      note: { vi: '≈ 939,57 MeV/c²', en: '≈ 939.57 MeV/c²', de: '≈ 939,57 MeV/c²', ru: '≈ 939,57 МэВ/c²' }
    },
    {
      sym: 'r₀ (a₀)', val: '5,291 772 11 × 10⁻¹¹', copy: '5.29177211e-11', unit: 'm', group: 'quant',
      name: { vi: 'Bán kính Bohr', en: 'Bohr radius', de: 'Bohrscher Radius', ru: 'Боровский радиус' },
      note: { vi: '≈ 0,529 Å', en: '≈ 0.529 Å', de: '≈ 0,529 Å', ru: '≈ 0,529 Å' }
    },
    {
      sym: 'R_H', val: '1,097 373 16 × 10⁷', copy: '1.09737316e7', unit: 'm⁻¹', group: 'quant',
      name: { vi: 'Hằng số Rydberg', en: 'Rydberg constant', de: 'Rydberg-Konstante', ru: 'Постоянная Ридберга' },
      note: { vi: 'Quang phổ nguyên tử Hydro', en: 'Hydrogen atomic spectrum', de: 'Wasserstoffspektrum', ru: 'Спектр атома водорода' }
    },
    {
      sym: 'hc', val: '1,986 445 86 × 10⁻²⁵', copy: '1.98644586e-25', unit: 'J·m', group: 'quant',
      name: { vi: 'Tích hc (thuận tiện tính photon)', en: 'Product hc (photon energy)', de: 'Produkt hc (Photonenenergie)', ru: 'Произведение hc (энергия фотона)' },
      note: { vi: '≈ 1 240 eV·nm', en: '≈ 1,240 eV·nm', de: '≈ 1 240 eV·nm', ru: '≈ 1 240 эВ·нм' }
    },
    {
      sym: '|E₁|', val: '13,605 693', copy: '13.605693', unit: 'eV', group: 'quant',
      name: { vi: 'Năng lượng ion hóa Hydro (n=1)', en: 'Hydrogen ionization energy (n=1)', de: 'Ionisationsenergie Wasserstoff (n=1)', ru: 'Энергия ионизации водорода (n=1)' },
      note: { vi: 'E_n = −13,6 / n² (eV)', en: 'E_n = −13.6 / n² (eV)', de: 'E_n = −13,6 / n² (eV)', ru: 'E_n = −13,6 / n² (эВ)' }
    },
    {
      sym: 'α', val: '7,297 352 57 × 10⁻³', copy: '7.29735257e-3', group: 'quant',
      unit: { vi: '(không thứ nguyên)', en: '(dimensionless)', de: '(dimensionslos)', ru: '(безразмерная)' },
      name: { vi: 'Hằng số cấu trúc tinh tế', en: 'Fine-structure constant', de: 'Feinstrukturkonstante', ru: 'Постоянная тонкой структуры' },
      note: { vi: '≈ 1 / 137', en: '≈ 1 / 137', de: '≈ 1 / 137', ru: '≈ 1 / 137' }
    },

    // Hạt nhân
    {
      sym: 'u', val: '1,660 539 066 × 10⁻²⁷', copy: '1.660539066e-27', unit: 'kg', group: 'nuc',
      name: { vi: 'Đơn vị khối lượng nguyên tử (1 amu)', en: 'Atomic mass unit (1 u)', de: 'Atomare Masseneinheit (1 u)', ru: 'Атомная единица массы (1 а.е.м.)' },
      note: { vi: '1 u·c² ≈ 931,494 MeV', en: '1 u·c² ≈ 931.494 MeV', de: '1 u·c² ≈ 931,494 MeV', ru: '1 а.е.м.·c² ≈ 931,494 МэВ' }
    },
    {
      sym: 'u·c²', val: '931,494 102', copy: '931.494102', unit: 'MeV', group: 'nuc',
      name: { vi: 'Hệ số đổi u → MeV/c²', en: 'Conversion factor u → MeV/c²', de: 'Umrechnungsfaktor u → MeV/c²', ru: 'Коэффициент перевода а.е.м. → МэВ/c²' },
      note: { vi: 'Thường lấy 931,5 MeV/c²', en: 'Often rounded to 931.5 MeV/c²', de: 'Oft gerundet auf 931,5 MeV/c²', ru: 'Обычно берут 931,5 МэВ/c²' }
    },
    {
      sym: 'm_p (u)', val: '1,007 276 47', copy: '1.00727647', unit: 'u', group: 'nuc',
      name: { vi: 'Khối lượng proton theo u', en: 'Proton mass in u', de: 'Protonenmasse in u', ru: 'Масса протона в а.е.м.' },
      note: { vi: 'Tính độ hụt khối Δm', en: 'Mass defect Δm calculations', de: 'Massendefekt Δm', ru: 'Расчёт дефекта массы Δm' }
    },
    {
      sym: 'm_n (u)', val: '1,008 664 92', copy: '1.00866492', unit: 'u', group: 'nuc',
      name: { vi: 'Khối lượng neutron theo u', en: 'Neutron mass in u', de: 'Neutronenmasse in u', ru: 'Масса нейтрона в а.е.м.' },
      note: { vi: 'Tính độ hụt khối Δm', en: 'Mass defect Δm calculations', de: 'Massendefekt Δm', ru: 'Расчёт дефекта массы Δm' }
    },
    {
      sym: '1 eV', val: '1,602 176 634 × 10⁻¹⁹', copy: '1.602176634e-19', unit: 'J', group: 'nuc',
      name: { vi: '1 electron-volt', en: '1 electron-volt', de: '1 Elektronenvolt', ru: '1 электрон-вольт' },
      note: { vi: '1 MeV = 10⁶ eV', en: '1 MeV = 10⁶ eV', de: '1 MeV = 10⁶ eV', ru: '1 МэВ = 10⁶ эВ' }
    }
  ];

  const pick = (v, lang) => (typeof v === 'object' && v !== null) ? (v[lang] || v.vi || '') : String(v || '');

  function injectStyles() {
    if (document.getElementById('physConstStyles')) return;
    const st = document.createElement('style');
    st.id = 'physConstStyles';
    st.textContent = `
      #constantsBtn {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        white-space: nowrap;
        font-weight: 700;
        font-size: 12.5px;
      }
      #constantsBtn .pc-btn-sym {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 18px;
        height: 18px;
        border-radius: 50%;
        background: rgba(14, 165, 233, 0.16);
        color: #0284c7;
        font-family: 'Times New Roman', serif;
        font-style: italic;
        font-weight: 700;
        font-size: 13px;
      }
      body.dark #constantsBtn .pc-btn-sym {
        background: rgba(56, 189, 248, 0.2);
        color: #7dd3fc;
      }
      .pc-backdrop {
        position: fixed;
        inset: 0;
        z-index: 1200;
        display: none;
        align-items: center;
        justify-content: center;
        padding: 18px;
        background: rgba(15, 23, 42, 0.45);
        backdrop-filter: blur(6px);
        -webkit-backdrop-filter: blur(6px);
      }
      .pc-backdrop.open { display: flex; }
      .pc-modal {
        width: min(980px, 100%);
        max-height: min(86vh, 760px);
        display: flex;
        flex-direction: column;
        border-radius: 18px;
        background: var(--bg-elev, #ffffff);
        color: var(--text, #0f172a);
        border: 1px solid var(--border, #e2e8f0);
        box-shadow: 0 24px 60px -18px rgba(15, 23, 42, 0.35);
        overflow: hidden;
        font-family: 'Be Vietnam Pro', system-ui, -apple-system, sans-serif;
      }
      body.dark .pc-modal {
        background: #0f172a;
        border-color: rgba(148, 163, 184, 0.22);
        color: #e2e8f0;
      }
      .pc-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 14px 18px;
        border-bottom: 1px solid var(--border, #e2e8f0);
      }
      .pc-head h3 { margin: 0; font-size: 17px; font-weight: 800; }
      .pc-head small { display: block; font-size: 12px; color: var(--muted, #64748b); margin-top: 2px; }
      .pc-toolbar {
        padding: 10px 18px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        flex-wrap: wrap;
        border-bottom: 1px solid var(--border, #e2e8f0);
        background: var(--bg, #f8fafc);
      }
      body.dark .pc-toolbar { background: rgba(2, 6, 23, 0.4); }
      .pc-pills { display: flex; gap: 6px; flex-wrap: wrap; }
      .pc-pill {
        padding: 4px 11px;
        border-radius: 999px;
        border: 1px solid var(--border, #cbd5e1);
        background: var(--bg-elev, #fff);
        color: var(--text, #334155);
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.14s ease;
      }
      .pc-pill.active {
        background: #059669;
        border-color: #059669;
        color: #ffffff;
      }
      .pc-search {
        height: 33px;
        width: 220px;
        max-width: 100%;
        padding: 0 12px;
        border-radius: 999px;
        border: 1px solid var(--border, #cbd5e1);
        background: var(--bg-elev, #fff);
        color: var(--text, #0f172a);
        font-size: 12.5px;
        outline: none;
      }
      body.dark .pc-search { background: #0f172a; color: #f1f5f9; }
      .pc-body {
        flex: 1 1 auto;
        overflow-y: auto;
        padding: 12px 18px 18px;
      }
      .pc-table {
        width: 100%;
        border-collapse: collapse;
        font-size: 12.8px;
      }
      .pc-table th {
        position: sticky;
        top: 0;
        background: var(--bg, #f1f5f9);
        padding: 8px 10px;
        text-align: left;
        font-weight: 700;
        font-size: 12px;
        border-bottom: 1px solid var(--border, #e2e8f0);
        z-index: 2;
      }
      body.dark .pc-table th { background: #1e293b; }
      .pc-table td {
        padding: 8px 10px;
        border-bottom: 1px solid var(--border, #e2e8f0);
        vertical-align: middle;
      }
      .pc-table tr:hover td {
        background: rgba(16, 185, 129, 0.06);
      }
      .pc-sym {
        font-family: 'Times New Roman', serif;
        font-weight: 700;
        font-style: italic;
        font-size: 14px;
        color: #059669;
        white-space: nowrap;
      }
      body.dark .pc-sym { color: #34d399; }
      .pc-val {
        font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
        font-weight: 700;
        white-space: nowrap;
      }
      .pc-copy-btn {
        padding: 3px 9px;
        border-radius: 999px;
        border: 1px solid var(--border, #cbd5e1);
        background: transparent;
        color: var(--text, #334155);
        font-size: 11px;
        font-weight: 600;
        cursor: pointer;
        white-space: nowrap;
      }
      .pc-copy-btn:hover {
        border-color: #059669;
        color: #059669;
      }
      .pc-copy-btn.copied {
        background: #059669;
        border-color: #059669;
        color: #fff;
      }
      @media (max-width: 640px) {
        #constantsBtn .pc-btn-txt { display: none; }
        .pc-search { width: 100%; }
      }
    `;
    document.head.appendChild(st);
  }

  function createModal() {
    if (document.getElementById('physConstBackdrop')) return;
    const wrap = document.createElement('div');
    wrap.className = 'pc-backdrop';
    wrap.id = 'physConstBackdrop';
    wrap.setAttribute('aria-hidden', 'true');
    wrap.innerHTML = `
      <div class="pc-modal" role="dialog" aria-modal="true" aria-labelledby="pcTitle">
        <div class="pc-head">
          <div>
            <h3 id="pcTitle"></h3>
            <small id="pcSub"></small>
          </div>
          <button type="button" class="settings-close" id="pcCloseBtn" aria-label="Đóng">${window.IconKit ? window.IconKit.svg('close', { size: 15 }) : 'X'}</button>
        </div>
        <div class="pc-toolbar">
          <div class="pc-pills" id="pcPills"></div>
          <input type="search" class="pc-search" id="pcSearch" autocomplete="off">
        </div>
        <div class="pc-body">
          <table class="pc-table">
            <thead>
              <tr>
                <th id="pcThSym"></th>
                <th id="pcThName"></th>
                <th id="pcThVal"></th>
                <th id="pcThUnit"></th>
                <th id="pcThNote"></th>
                <th></th>
              </tr>
            </thead>
            <tbody id="pcTbody"></tbody>
          </table>
        </div>
      </div>
    `;
    document.body.appendChild(wrap);

    let activeGroup = 'all';
    let q = '';

    const pillsEl = wrap.querySelector('#pcPills');
    const tbody = wrap.querySelector('#pcTbody');
    const searchEl = wrap.querySelector('#pcSearch');

    const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');

    const syncStaticLang = () => {
      const lang = getLang();
      const ui = UI[lang] || UI.vi;
      wrap.querySelector('#pcTitle').textContent = ui.title;
      wrap.querySelector('#pcSub').textContent = ui.sub(CONSTANTS.length);
      wrap.querySelector('#pcCloseBtn').setAttribute('aria-label', ui.close);
      searchEl.placeholder = ui.search;
      wrap.querySelector('#pcThSym').textContent = ui.thSym;
      wrap.querySelector('#pcThName').textContent = ui.thName;
      wrap.querySelector('#pcThVal').textContent = ui.thVal;
      wrap.querySelector('#pcThUnit').textContent = ui.thUnit;
      wrap.querySelector('#pcThNote').textContent = ui.thNote;
    };

    const renderPills = () => {
      const lang = getLang();
      pillsEl.innerHTML = GROUPS.map(g =>
        `<button type="button" class="pc-pill ${activeGroup === g.id ? 'active' : ''}" data-g="${g.id}">${g[lang] || g.vi}</button>`
      ).join('');
      pillsEl.querySelectorAll('.pc-pill').forEach(b => {
        b.addEventListener('click', () => {
          activeGroup = b.dataset.g;
          renderPills();
          renderRows();
        });
      });
    };

    const renderRows = () => {
      const lang = getLang();
      const ui = UI[lang] || UI.vi;
      const nq = norm(q);
      const rows = CONSTANTS.filter(c => {
        if (activeGroup !== 'all' && c.group !== activeGroup) return false;
        if (!nq) return true;
        return (
          norm(pick(c.name, lang)).includes(nq) ||
          norm(c.name.vi).includes(nq) ||
          norm(c.name.en).includes(nq) ||
          norm(c.sym).includes(nq) ||
          norm(pick(c.unit, lang)).includes(nq) ||
          norm(pick(c.note, lang)).includes(nq)
        );
      });
      tbody.innerHTML = rows.map(c => `
        <tr>
          <td class="pc-sym">${c.sym}</td>
          <td><b>${pick(c.name, lang)}</b></td>
          <td class="pc-val">${c.val}</td>
          <td>${pick(c.unit, lang)}</td>
          <td style="font-size:11.8px;color:var(--muted,#64748b);">${pick(c.note, lang)}</td>
          <td><button type="button" class="pc-copy-btn" data-copy="${c.copy}">${ui.copy}</button></td>
        </tr>
      `).join('') || `<tr><td colspan="6" style="text-align:center;padding:24px;color:var(--muted,#64748b);">${ui.empty}</td></tr>`;

      tbody.querySelectorAll('.pc-copy-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const val = btn.dataset.copy || '';
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(val).catch(() => {});
          }
          btn.textContent = ui.copied;
          btn.classList.add('copied');
          setTimeout(() => {
            btn.textContent = ui.copy;
            btn.classList.remove('copied');
          }, 1200);
        });
      });
    };

    const refreshAll = () => {
      syncStaticLang();
      renderPills();
      renderRows();
    };

    searchEl.addEventListener('input', () => {
      q = searchEl.value.trim();
      renderRows();
    });

    const closeModal = () => {
      wrap.classList.remove('open');
      wrap.setAttribute('aria-hidden', 'true');
      if (typeof window.__setRouteHash__ === 'function') {
        const cur = (location.hash || '').replace(/^#/, '').split('?')[0];
        if (cur === 'constants') {
          const actId = window.__getActiveSimId__?.();
          const slug = (actId && typeof window.__simToSlug__ === 'function') ? window.__simToSlug__(actId) : '';
          window.__setRouteHash__(slug ? ('#sim=' + slug) : '#home');
        }
      }
    };
    wrap.querySelector('#pcCloseBtn')?.addEventListener('click', closeModal);
    wrap.addEventListener('click', (e) => {
      if (e.target === wrap) closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && wrap.classList.contains('open')) closeModal();
    });

    document.addEventListener('plab:i18n-change', refreshAll);

    window.__openPhysicsConstants__ = () => {
      wrap.classList.add('open');
      wrap.setAttribute('aria-hidden', 'false');
      window.__setRouteHash__?.('#constants');
      refreshAll();
      setTimeout(() => searchEl?.focus(), 60);
    };
    window.__closePhysicsConstants__ = closeModal;

    refreshAll();
  }

  injectStyles();
  createModal();

  document.getElementById('constantsBtn')?.addEventListener('click', () => {
    window.__openPhysicsConstants__?.();
  });
  document.getElementById('sbNavConstants')?.addEventListener('click', () => {
    window.__openPhysicsConstants__?.();
  });
})();
