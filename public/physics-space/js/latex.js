/* =========================================================
   js/latex.js — Công thức LaTeX chuẩn cho toàn bộ 91 mô phỏng
   Đầy đủ 100%: KHTN (13) · Lớp 10 (20) · Lớp 11 (20) · Lớp 12 (16) · Chuyên đề (5) · Đại học (3)
   ========================================================= */

const SIM_LATEX = {
  // ===== Nền tảng KHTN (THCS · 13 bài) =====
  lens: [
    '\\frac{1}{f} = \\frac{1}{d} + \\frac{1}{d\\prime}, \\qquad k = -\\frac{d\\prime}{d} = \\frac{h\\prime}{h}',
    __t('s.605b8f18')
  ],
  refraction: [
    'n_1 \\sin i = n_2 \\sin r, \\qquad \\sin i_{\\text{gh}} = \\frac{n_2}{n_1} \\; (n_1 > n_2)'
  ],
  pull_angle: [
    'F_x = F\\cos\\alpha, \\qquad F_y = F\\sin\\alpha, \\qquad N = P - F_y',
    'a = \\frac{F_x - \\mu N}{m}, \\qquad A = F \\cdot s \\cdot \\cos\\alpha'
  ],
  archimedes: [
    __t('s.7ace1226'),
    __t('s.5b1ca8d0')
  ],
  archimedes_crown: [
    'F_A = \\rho_{\\text{liq}} \\cdot g \\cdot V_{\\text{sub}}, \\qquad \\rho = \\frac{m}{V}',
    'T = P - F_A = mg - \\rho_{\\text{liq}} V g'
  ],
  ship_buoyancy: [
    'F_A = \\rho_{\\text{liq}} \\cdot g \\cdot V_{\\text{sub}}',
    '\\rho_{\\text{tb}} = \\frac{m_{\\text{steel}} + m_{\\text{cargo}}}{V_{\\text{ship}}}',
    __t('s.ps_ship_float_eq')
  ],
  reflection: [
    __t('s.a2476d51')
  ],
  prism: [
    'n_1 \\sin i_1 = n_2 \\sin r_1, \\qquad D = i_1 + i_2 - A',
    __t('s.3d2bba36')
  ],
  ohm: [
    'I = \\frac{U}{R}, \\qquad R = \\rho \\frac{\\ell}{S}',
    'P = U \\cdot I = I^2 R = \\frac{U^2}{R}'
  ],
  renewables: [
    __t('s.fcdd7aae'),
    __t('s.a3ae8912')
  ],
  magnifier: [
    __t('s.37d6584d'),
    '\\frac{1}{f} = \\frac{1}{d} + \\frac{1}{d\\prime}, \\qquad k = -\\frac{d\\prime}{d}'
  ],
  fiber: [
    __t('s.eeda6109'),
    __t('s.591532d9')
  ],
  ac_effects: [
    __t('s.f0a73b28'),
    __t('s.d855e401')
  ],
  focal_lab: [
    __t('s.f116c24b'),
    __t('s.a3fbc568')
  ],
  energy_cycle: [
    __t('s.ebfbaea7'),
    __t('s.d913c227')
  ],
  hydraulic_car: [
    'p = \\frac{F_1}{S_1} = \\frac{F_2}{S_2} \\Rightarrow F_2 = F_1 \\cdot \\frac{S_2}{S_1}',
    'S_1 h_1 = S_2 h_2 \\Rightarrow \\frac{h_1}{h_2} = \\frac{S_2}{S_1}'
  ],

  // ===== Vật lý 10 (19 bài) =====
  graphs: [
    __t('s.3e9d6ca0'),
    __t('s.e5540e42'),
    __t('s.096f2177')
  ],
  projectile: [
    'x = v_0 \\cos\\alpha \\cdot t, \\qquad y = h + v_0 \\sin\\alpha \\cdot t - \\frac{1}{2}gt^2',
    'H_{\\max} = h + \\frac{(v_0 \\sin\\alpha)^2}{2g}, \\qquad L = v_0 \\cos\\alpha \\cdot t_{\\text{bay}}'
  ],
  incline: [
    'P_x = mg\\sin\\theta, \\qquad N = P_y = mg\\cos\\theta',
    'F_{\\text{ms}} = \\mu N, \\qquad \\vec{a} = \\frac{\\vec{P} + \\vec{N} + \\vec{F}_k + \\vec{F}_{\\text{ms}}}{m}'
  ],
  atwood: [
    __t('s.2be7e821'),
    'T = m_1(g + a) = m_2(g - a)'
  ],
  drag: [
    'F_c = \\frac{1}{2}\\rho C_d S v^2, \\qquad a = g - \\frac{F_c}{m}',
    'v_{\\text{gh}} = \\sqrt{\\frac{2mg}{\\rho C_d S}}'
  ],
  lever: [
    'M = F \\cdot d = mgd',
    __t('s.6a559818')
  ],
  energy: [
    __t('s.83311a5b'),
    __t('s.b8c54cec')
  ],
  collision: [
    'm_1\\vec{v}_1 + m_2\\vec{v}_2 = m_1\\vec{v}_1^{\\prime} + m_2\\vec{v}_2^{\\prime}',
    __t('s.876c80a4'),
    __t('s.550e2ea3')
  ],
  circular: [
    'v = \\omega r, \\qquad T = \\frac{2\\pi}{\\omega}',
    'a_{\\text{ht}} = \\omega^2 r = \\frac{v^2}{r}, \\qquad F_{\\text{ht}} = m\\omega^2 r'
  ],
  hooke: [
    __t('s.43c46d3e')
  ],
  force_comp: [
    'F = \\sqrt{F_1^2 + F_2^2 + 2F_1 F_2 \\cos\\alpha}',
    '|F_1 - F_2| \\le F \\le F_1 + F_2'
  ],
  impulse: [
    '\\vec{J} = \\vec{F} \\cdot \\Delta t = \\Delta\\vec{p} = m\\vec{v} - m\\vec{v}_0'
  ],
  collision_2d: [
    '\\vec{p}_1 + \\vec{p}_2 = \\vec{p}_1^{\\prime} + \\vec{p}_2^{\\prime}',
    '\\sum p_x = \\text{const}, \\qquad \\sum p_y = \\text{const}'
  ],
  pressure: [
    '\\Delta p = \\rho g h, \\qquad p = p_0 + \\rho g h',
    'p_0 \\approx 101{,}3\\text{ kPa}'
  ],
  freefall_tube: [
    'h = \\frac{1}{2}gt^2, \\qquad v = gt',
    __t('s.09df8ada')
  ],
  newton1: [
    '\\sum \\vec{F} = \\vec{0} \\Rightarrow \\vec{v} = \\text{const}',
    __t('s.d6a6f393')
  ],
  banked_turn: [
    'v_0 = \\sqrt{r g \\tan\\beta}, \\qquad F_{\\text{ht}} = \\frac{mv^2}{r}',
    'N\\sin\\beta = \\frac{mv_0^2}{r}, \\qquad N\\cos\\beta = mg'
  ],
  distance_disp: [
    __t('s.5af6eab5'),
    __t('s.80d3850a')
  ],
  power_winch: [
    'A = m g H, \\qquad P = \\frac{A}{t} = F \\cdot v'
  ],
  elastic_stress: [
    '\\Delta l = l - l_0, \\qquad F = k\\,|\\Delta l| \\; (F \\le F_{\\text{gh}})',
    __t('s.b67f6beb')
  ],
  two_body_incline: [
    'a = \\frac{m_2 g - m_1 g\\sin\\alpha - F_{\\text{ms}}}{m_1 + m_2}, \\qquad T = m_2(g - a)',
    __t('s.52f5c7f1')
  ],

  // ===== Vật lý 11 (20 bài) =====
  shm: [
    'x = A\\cos(\\omega t + \\varphi)',
    'v = -\\omega A\\sin(\\omega t + \\varphi), \\qquad a = -\\omega^2 x',
    'A^2 = x^2 + \\frac{v^2}{\\omega^2}'
  ],
  shm_energy: [
    __t('s.2219f148'),
    'W = \\frac{1}{2}kA^2 = \\text{const}'
  ],
  resonance: [
    'A(f) = \\frac{F_0/m}{\\sqrt{(\\omega_0^2 - \\omega^2)^2 + (2\\beta\\omega)^2}}',
    __t('s.c05c4af1')
  ],
  wave_type: [
    'v = \\lambda f = \\frac{\\lambda}{T}, \\qquad u(x,t) = A\\sin(\\omega t - kx)',
    '\\Delta p(x,t) \\propto -\\frac{\\partial u}{\\partial x} = Ak\\cos(\\omega t - kx)'
  ],
  interference: [
    __t('s.eed65525'),
    '\\text{Khe Young: } i = \\frac{\\lambda D}{a}'
  ],
  standing: [
    __t('s.46f679fe'),
    __t('s.8040bb27')
  ],
  efield: [
    'E = k\\frac{|q|}{r^2}, \\qquad \\vec{E} = \\sum_i \\vec{E}_i',
    'V = k\\frac{q}{r}, \\qquad \\vec{F} = q_0\\vec{E}'
  ],
  capacitor: [
    'C = \\frac{\\varepsilon\\varepsilon_0 S}{d}, \\qquad Q = CU, \\qquad W = \\frac{1}{2}CU^2',
    __t('s.d1e6f59f')
  ],
  dc_circuit: [
    __t('s.30e42c54'),
    'R_{\\text{nt}} = R_1 + R_2, \\qquad \\frac{1}{R_{\\text{ss}}} = \\frac{1}{R_1} + \\frac{1}{R_2}'
  ],
  phase_diff: [
    'x_1 = A_1\\cos(\\omega t + \\varphi_1), \\qquad x_2 = A_2\\cos(\\omega t + \\varphi_1 + \\Delta\\varphi)',
    __t('s.c02e8ed8')
  ],
  em_wave: [
    __t('s.cc77572b'),
    'c = \\lambda f \\approx 3 \\cdot 10^8\\text{ m/s}'
  ],
  coulomb: [
    'F = k\\frac{|q_1 q_2|}{\\varepsilon_r r^2}, \\qquad k = 9 \\cdot 10^9\\text{ N}\\cdot\\text{m}^2/\\text{C}^2'
  ],
  vi_curve: [
    __t('s.50ec41b9'),
    __t('s.f016763b')
  ],
  pendulum_grav: [
    'T = 2\\pi\\sqrt{\\frac{L}{g}}, \\qquad \\omega = \\sqrt{\\frac{g}{L}}',
    '\\frac{T_2}{T_1} = \\sqrt{\\frac{g_1}{g_2}}'
  ],
  wave_phase: [
    '\\Delta\\varphi = \\frac{2\\pi d}{\\lambda}',
    __t('s.bcf7052f')
  ],
  charge_in_e: [
    'a = \\frac{qE}{m}, \\qquad y = \\frac{1}{2}\\left(\\frac{qE}{m}\\right)\\left(\\frac{x}{v_0}\\right)^2'
  ],
  emf_internal: [
    'U = \\mathcal{E} - I \\cdot r, \\qquad I_{\\text{nm}} = \\frac{\\mathcal{E}}{r}'
  ],
  bar_rollers: [
    'N_A = \\frac{mg}{2}\\left(1 - \\frac{x}{L}\\right), \\qquad N_B = \\frac{mg}{2}\\left(1 + \\frac{x}{L}\\right)',
    '\\omega = \\sqrt{\\frac{\\mu_k g}{L}}, \\qquad T = 2\\pi\\sqrt{\\frac{L}{\\mu_k g}}'
  ],
  disk_monkey: [
    'T_1 = m_1\\bigl[g\\cos(\\varphi + \\Delta\\varphi) + r\\omega^2\\bigr]',
    'T_2 = m_2(g - R\\alpha), \\qquad \\omega_0 = \\sqrt{\\frac{m_1 g r \\cos\\varphi}{\\frac{1}{2}MR^2 + m_1 r^2}}'
  ],
  roly_poly: [
    '\\bigl[I_G + m(R^2 - 2Ra\\cos\\theta + a^2)\\bigr]\\ddot{\\theta} + mRa\\sin\\theta\\,\\dot{\\theta}^2 + mga\\sin\\theta = 0',
    __t('s.351bfaed')
  ],
  physical_pendulum: [
    'I\\ddot{\\alpha} + mgd\\sin\\alpha = 0, \\qquad \\omega_0 = \\sqrt{\\frac{mgd}{I}}',
    'I = I_0 + md^2 = \\frac{1}{6}ma^2 + m\\left(\\frac{a}{\\sqrt{2}}\\right)^2 = \\frac{2}{3}ma^2',
    '\\omega_0 = \\sqrt{\\frac{3g}{2\\sqrt{2}\\,a}}, \\qquad T_0 = 2\\pi\\sqrt{\\frac{2\\sqrt{2}\\,a}{3g}}'
  ],

  // ===== Vật lý 12 (18 bài) =====
  heating: [
    'Q = mc\\,\\Delta t, \\qquad Q_{\\text{nc}} = \\lambda m, \\qquad Q_{\\text{hh}} = Lm',
    '\\Delta U = A + Q'
  ],
  gas: [
    __t('s.8d42e9e6'),
    'pV = \\text{const}, \\qquad \\frac{V}{T} = \\text{const}, \\qquad \\frac{p}{T} = \\text{const}'
  ],
  piston_eq: [
    __t('s.ps_peq_ltx_vert'),
    __t('s.ps_peq_ltx_horiz'),
    __t('s.ps_peq_ltx_work')
  ],
  bfield: [
    __t('s.a70f5a04'),
    __t('s.ca28fe4f')
  ],
  faraday: [
    '\\Phi = NBS\\cos\\alpha, \\qquad e_c = -\\frac{\\Delta\\Phi}{\\Delta t}'
  ],
  ac_gen: [
    '\\Phi(t) = \\Phi_0\\cos(\\omega t), \\qquad e(t) = \\omega\\Phi_0\\sin(\\omega t)',
    'E = \\frac{E_0}{\\sqrt{2}}'
  ],
  rutherford: [
    'F = k\\frac{(2e)(Ze)}{r^2}'
  ],
  decay: [
    'N(t) = N_0 \\cdot 2^{-t/T}, \\qquad H(t) = \\lambda N(t)',
    '\\lambda = \\frac{\\ln 2}{T}'
  ],
  fission: [
    '{}^{1}_{0}\\text{n} + {}^{235}_{92}\\text{U} \\longrightarrow {}^{141}_{56}\\text{Ba} + {}^{92}_{36}\\text{Kr} + 3\\,{}^{1}_{0}\\text{n} + 200\\text{ MeV}'
  ],
  thermo_scales: [
    'T\\text{ (K)} = t\\text{ (°C)} + 273{,}15',
    __t('s.33c04735')
  ],
  lorentz_wire: [
    'F = B I \\ell \\sin\\alpha',
    'F_{\\max} = BI\\ell \\; (\\alpha = 90^{\\circ}), \\qquad F = 0 \\; (\\alpha = 0^{\\circ}, 180^{\\circ})'
  ],
  transformer: [
    __t('s.c22b9764')
  ],
  binding_energy: [
    '\\Delta m = Z m_p + (A - Z) m_n - m_{\\text{hn}}',
    'W_{\\text{lk}} = \\Delta m c^2 \\approx \\Delta m \\cdot 931{,}5\\text{ MeV}, \\qquad \\varepsilon = \\frac{W_{\\text{lk}}}{A}'
  ],
  flux: [
    '\\Phi = N \\cdot B \\cdot S \\cos\\alpha',
    '\\alpha = 0^{\\circ}: \\Phi_{\\max} = NBS \\quad | \\quad \\alpha = 90^{\\circ}: \\Phi = 0'
  ],
  isotopes: [
    __t('s.1a5194ed'),
    __t('s.f9f4cb75')
  ],
  thermal_motion: [
    __t('s.eeea5457')
  ],
  maxwell_speed: [
    'v_{\\text{rms}} = \\sqrt{\\frac{3RT}{M}}'
  ],
  hot_air_balloon: [
    'pV = nRT \\Rightarrow \\rho = \\frac{pM}{RT}, \\qquad F_A = \\rho_0 V g',
    'F_A > P \\iff (\\rho_0 - \\rho)V > m_0 \\iff T > \\frac{T_0}{1 - \\frac{m_0 R T_0}{p M V}}'
  ],


  // ===== Đại học · Cơ – Nhiệt – Điện – Quang (3 bài) =====
  carnot: [
    '\\eta = 1 - \\frac{T_2}{T_1} = \\frac{A}{Q_1}, \\qquad A = Q_1 - Q_2',
    'Q_1 = nRT_1 \\ln\\frac{V_2}{V_1}, \\qquad Q_2 = nRT_2 \\ln\\frac{V_3}{V_4}, \\qquad \\frac{V_2}{V_1} = \\frac{V_3}{V_4}'
  ],
  adiabatic: [
    'pV^{\\gamma} = \\text{const}, \\qquad TV^{\\gamma - 1} = \\text{const}, \\qquad \\gamma = \\frac{C_p}{C_V}',
    'Q = 0 \\Rightarrow \\Delta U = -A, \\qquad A = \\frac{p_1 V_1 - p_2 V_2}{\\gamma - 1}'
  ],
  doppler: [
    __t('s.5f6ca479'),
    __t('s.6a68dd52')
  ],
  bernoulli: [
    'p_1 + \\frac{1}{2}\\rho v_1^2 = p_2 + \\frac{1}{2}\\rho v_2^2',
    'Q = A_1 v_1 = A_2 v_2, \\qquad \\Delta p = \\frac{1}{2}\\rho (v_2^2 - v_1^2)'
  ],
  kepler: [
    '\\frac{dS}{dt} = \\frac{L}{2m} = \\text{const}',
    '\\frac{T^2}{a^3} = \\frac{4\\pi^2}{GM}, \\qquad r(\\theta) = \\frac{a(1 - e^2)}{1 + e\\cos\\theta}'
  ],
  diffraction: [
    'I(\\theta) = I_0 \\left(\\frac{\\sin\\beta}{\\beta}\\right)^2, \\qquad \\beta = \\frac{\\pi a \\sin\\theta}{\\lambda}',
    __t('s.71779f42')
  ],
  polarization: [
    __t('s.66c585f2'),
    __t('s.46445450')
  ],
  bragg: [
    '2d\\sin\\theta = k\\lambda \\quad (k = 1, 2, 3, \\dots)',
    __t('s.e82484cd')
  ],
  pn_junction: [
    __t('s.484c538a'),
    'U_T = \\frac{k_B T}{q} \\approx 25{,}8\\text{ mV} \\; (T = 300\\text{ K})'
  ],
  lc_oscillation: [
    '\\omega_0 = \\frac{1}{\\sqrt{LC}}',
    'T = 2\\pi\\sqrt{LC}',
    'q_1(t) = q_0\\cos(\\omega_0 t) - \\frac{i_0}{\\omega_0}\\sin(\\omega_0 t)',
    'q_2(t) = -q_1(t)',
    'i(t) = -\\frac{dq_1}{dt} = q_0\\omega_0\\sin(\\omega_0 t) + i_0\\cos(\\omega_0 t)',
    'u_{AB}(t) = \\frac{q_1(t)}{C}',
    'W = \\frac{q_1^2}{2C} + \\frac{1}{2}Li^2 = \\text{const}'
  ],
  phase_group_vel: [
    'v_p = \\frac{\\omega_{\\text{tb}}}{k_{\\text{tb}}} = \\lambda f',
    'v_g = \\frac{d\\omega}{dk} \\approx \\frac{\\Delta\\omega}{\\Delta k} = v_p + k\\frac{dv_p}{dk} = v_p - \\lambda\\frac{dv_p}{d\\lambda}',
    'u(x,t) = 2A\\cos\\left(\\frac{\\Delta\\omega t - \\Delta k x}{2}\\right)\\cos(\\omega_{\\text{tb}}t - k_{\\text{tb}}x)'
  ],

  // ===== Chuyên đề học tập lựa chọn (5 bài) =====
  earth_moon: [
    __t('s.c96161f4'),
    __t('s.1b823996')
  ],
  satellite: [
    'v_I = \\sqrt{\\frac{GM}{R}} \\approx 7{,}9\\text{ km/s}, \\qquad v_{II} = \\sqrt{\\frac{2GM}{R}} \\approx 11{,}2\\text{ km/s}'
  ],
  rlc: [
    'Z = \\sqrt{R^2 + (Z_L - Z_C)^2}, \\qquad \\tan\\varphi = \\frac{Z_L - Z_C}{R}',
    __t('s.6211319d')
  ],
  photoelectric: [
    '\\varepsilon = \\frac{hc}{\\lambda} = A + \\frac{1}{2}mv_{\\max}^2',
    '\\lambda \\le \\lambda_0 = \\frac{hc}{A}, \\qquad e|U_h| = \\frac{1}{2}mv_{\\max}^2'
  ],
  bohr: [
    'E_n = -\\frac{13{,}6}{n^2}\\text{ eV}',
    __t('s.71e4d20d')
  ],
  electrolysis: [
    'm = \\frac{A \\cdot I \\cdot t}{n \\cdot F} \\quad (F = 96485\\text{ C/mol})',
    __t('s.5cfa1b69'),
    'E^\\circ_{\\text{pin}} = E^\\circ_{\\text{cathode (+)}} - E^\\circ_{\\text{anode (−)}}'
  ]
};

