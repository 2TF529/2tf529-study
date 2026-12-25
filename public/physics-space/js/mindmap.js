/* =========================================================
   Physics Mind Map & Comprehensive Learning Roadmap Canvas
   Center: VẬT LÝ -> 10 Major Branches -> Sub-topics -> Leaf Nodes
   Collision-free proportional wedge layout + native Canvas illustrations
   ========================================================= */
(function initPhysicsMindMap() {
  const mmView = document.getElementById('mindmapView');
  const canvas = document.getElementById('mindmapCanvas');
  if (!mmView || !canvas) return;
  const ctx = canvas.getContext('2d');

  // 10 Major Branches covering ALL of Physics (High School -> University -> Research)

  // ---- Mind Map i18n helper ----
  function mmTr(str) {
    return str ? window.__PLAB_I18N__.translateText(str) : str;
  }
  const mmKey = (n, f, fallback) => {
    const key = `mindmap.branch.${n.id}.${f}`;
    const val = T(key);
    return val !== key ? val : mmTr(fallback);
  };
  function mmNodeLabel(n) { return n ? mmKey(n, 'label', n.label) : ''; }
  function mmNodeDesc(n) { return n ? mmKey(n, 'desc', n.desc || T('ui.coreDesc')) : ''; }
  function mmBranchLabel(br) { return br ? mmKey(br, 'label', br.label) : T('ui.branch'); }

  const TREE = {
    id: 'root',
    label: __t('s.b620d9aa'),
    sub: __t('s.9a3bacff'),
    desc: __t('s.a20f926b'),
    formula: 'E = mc^2 \\quad | \\quad \\vec{F} = m\\vec{a} \\quad | \\quad i\\hbar\\frac{\\partial\\psi}{\\partial t} = \\hat{H}\\psi',
    level: __t('s.8acfb80c'),
    children: [
      {
        id: 'mech', label: __t('s.a8310a2a'), color: '#10b981', illus: 'gear',
        desc: __t('s.a4c69f77'),
        level: __t('s.5b16e169'),
        children: [
          {
            id: 'kin', label: __t('s.598b7989'), desc: __t('s.84055337'), formula: 'x = x_0 + v_0t + \\frac{1}{2}at^2', sims: ['graphs', 'distance_disp'],
            children: [
              { id: 'kin_g', label: __t('s.4d2edada'), desc: __t('s.c0d71478'), sims: ['graphs'] },
              { id: 'kin_dd', label: __t('s.fe9e5cc2'), desc: __t('s.20589d57'), formula: 's \\ge |\\vec{d}|', sims: ['distance_disp'] },
              { id: 'kin_ff', label: __t('s.762f7cfc'), desc: __t('s.d3b6afdb'), sims: ['freefall_tube'] },
              { id: 'kin_pr', label: __t('s.b5cd121f'), desc: __t('s.1399dac7'), formula: 'L = \\frac{v_0^2\\sin 2\\alpha}{g}', sims: ['projectile'] },
              { id: 'kin_ci', label: __t('s.71ce168a'), desc: __t('s.1c74a2d8'), formula: 'a_{\\text{ht}} = \\frac{v^2}{r} = \\omega^2 r', sims: ['circular'] },
            ]
          },
          {
            id: 'dyn', label: __t('s.f08d72c6'), desc: __t('s.66059651'), formula: '\\vec{F}_{\\text{hl}} = m\\vec{a}', sims: ['newton1', 'force_comp'],
            children: [
              { id: 'dy_n1', label: __t('s.068b52de'), desc: __t('s.027d9e04'), sims: ['newton1'] },
              { id: 'dy_vc', label: __t('s.450f285c'), desc: __t('s.16db7c5f'), sims: ['force_comp', 'pull_angle'] },
              { id: 'dy_in', label: __t('s.db043254'), desc: __t('s.51a7bfb3'), sims: ['incline'] },
              { id: 'dy_at', label: __t('s.483f77e9'), desc: __t('s.fffc3c92'), sims: ['atwood'] },
              { id: 'dy_2b', label: __t('s.e02e21a7'), desc: __t('s.c7ac0241'), formula: 'a = \\frac{m_2g - m_1g\\sin\\alpha - F_{\\text{ms}}}{m_1+m_2}', sims: ['two_body_incline'] },
              { id: 'dy_dr', label: __t('s.b2c4993b'), desc: __t('s.c7c2d370'), sims: ['drag'] },
              { id: 'dy_bk', label: __t('s.f3a7cde1'), desc: __t('s.6744f7c3'), sims: ['banked_turn'] },
            ]
          },
          {
            id: 'en', label: __t('s.ad9d8422'), desc: __t('s.c8b14d1d'), formula: 'W = W_d + W_t = \\text{const}', sims: ['energy', 'power_winch'],
            children: [
              { id: 'en_k', label: __t('s.5edec521'), desc: __t('s.88f7f062'), sims: ['energy'] },
              { id: 'en_p', label: __t('s.cd249981'), desc: __t('s.f5139a77'), sims: ['power_winch'] },
              { id: 'en_h', label: __t('s.7840a3bd'), desc: __t('s.07f63d2a'), sims: ['hooke', 'elastic_stress'] },
            ]
          },
          {
            id: 'mom', label: __t('s.018140ec'), desc: __t('s.92818e99'), formula: 'L = I\\omega,\\; \\tau = I\\alpha', sims: ['impulse', 'collision', 'collision_2d', 'lever'],
            children: [
              { id: 'mo_im', label: __t('s.ce26567c'), desc: __t('s.77ba6fdf'), sims: ['impulse', 'collision', 'collision_2d'] },
              { id: 'mo_lv', label: __t('s.d287addd'), desc: __t('s.2a4bebb3'), sims: ['lever'] },
              { id: 'mo_an', label: __t('s.7c32fb1c'), desc: __t('s.a26a74c6'), formula: '\\frac{d}{dt}\\frac{\\partial L}{\\partial\\dot{q}} - \\frac{\\partial L}{\\partial q} = 0' },
              { id: 'mo_kp', label: __t('s.a41a3a03'), desc: __t('s.637ec8da'), formula: '\\frac{T^2}{a^3} = \\frac{4\\pi^2}{GM}', sims: ['kepler'] },
              { id: 'mo_cg', label: __t('s.c6ef6297'), desc: __t('s.694e2eec'), formula: 'L = I\\omega = \\text{const}' },
            ]
          }
        ]
      },
      {
        id: 'fluid', label: __t('s.149b5e52'), color: '#06b6d4', illus: 'airfoil',
        desc: __t('s.9370020a'),
        level: __t('s.5b16e169'),
        children: [
          {
            id: 'fl_stat', label: __t('s.1a3ea320'), desc: __t('s.8ea82b6a'), formula: 'p = p_0 + \\rho gh', sims: ['pressure', 'archimedes'],
            children: [
              { id: 'fl_p', label: __t('s.cdf69912'), desc: __t('s.0dd51f47'), sims: ['pressure'] },
              { id: 'fl_a', label: __t('s.4652640d'), desc: __t('s.55fc5444'), sims: ['archimedes'] },
              { id: 'fl_pa', label: __t('s.0bbd64b9'), desc: __t('s.a09b0c22'), formula: 'p = \\frac{F_1}{S_1} = \\frac{F_2}{S_2}', sims: ['hydraulic_car'] },
              { id: 'fl_st', label: __t('s.a0478ab3'), desc: __t('s.fa9aad9d') },
            ]
          },
          {
            id: 'fl_dyn', label: __t('s.787bd49f'), desc: __t('s.65dbce69'), formula: 'p + \\frac{1}{2}\\rho v^2 + \\rho gh = \\text{const}',
            children: [
              { id: 'fl_br', label: __t('s.95fb4cee'), desc: __t('s.e2bef052'), formula: 'p + \\frac{1}{2}\\rho v^2 = \\text{const}', sims: ['bernoulli'] },
              { id: 'fl_re', label: __t('s.9c4392e5'), desc: __t('s.036e7ab4') },
              { id: 'fl_ns', label: __t('s.5eec0f1e'), desc: __t('s.623f3172') },
            ]
          }
        ]
      },
      {
        id: 'wave', label: __t('s.9dd0007f'), color: '#8b5cf6', illus: 'wave',
        desc: __t('s.c7338a82'),
        level: __t('s.59b4ffc4'),
        children: [
          {
            id: 'shm', label: __t('s.d38cce4f'), desc: __t('s.73673751'), formula: 'x = A\\cos(\\omega t + \\varphi)', sims: ['shm', 'shm_energy'],
            children: [
              { id: 'sh_ph', label: __t('s.94371932'), desc: __t('s.de031a18'), sims: ['shm', 'phase_diff'] },
              { id: 'sh_en', label: __t('s.7c8be97f'), desc: __t('s.849638c6'), sims: ['shm_energy'] },
              { id: 'sh_pd', label: __t('s.3a855c29'), desc: __t('s.2d2e565e'), sims: ['pendulum_grav'] },
              { id: 'sh_re', label: __t('s.22966944'), desc: __t('s.141d4ad2'), sims: ['resonance'] },
            ]
          },
          {
            id: 'sh_cls', label: __t('s.1730c226'), desc: __t('s.549795b3'), formula: 'I_C\\ddot{\\theta} + mga\\theta = 0',
            children: [
              { id: 'sh_br', label: __t('s.2c1158df'), desc: __t('s.60c1a4b0'), formula: '\\omega = \\sqrt{\\frac{\\mu_k g}{L}}', sims: ['bar_rollers'] },
              { id: 'sh_dm', label: __t('s.26f78e4f'), desc: __t('s.c11a54e9'), formula: 'T_2 = m_2(g - R\\alpha)', sims: ['disk_monkey'] },
              { id: 'sh_rp', label: __t('s.d292e806'), desc: __t('s.743cc97a'), formula: 'T = 2\\pi\\sqrt{\\frac{I_C}{mga}}', sims: ['roly_poly'] },
            ]
          },
          {
            id: 'mwave', label: __t('s.b21180b4'), desc: __t('s.85579d99'), formula: '\\lambda = vT = \\frac{v}{f}', sims: ['wave_type', 'wave_phase'],
            children: [
              { id: 'mw_td', label: __t('s.41e2f3a8'), desc: __t('s.8223fe33'), sims: ['wave_type'] },
              { id: 'mw_ph', label: __t('s.96f0a081'), desc: __t('s.1558cb5e'), formula: '\\Delta\\varphi = \\frac{2\\pi d}{\\lambda}', sims: ['wave_phase'] },
              { id: 'mw_rf', label: __t('s.ddc56c6d'), desc: __t('s.89826386'), sims: ['standing'] },
              { id: 'mw_dp', label: __t('s.a89113f7'), desc: __t('s.52f75e0a'), formula: "f' = f_0\\frac{v \\pm v_o}{v \\mp v_s}", sims: ['doppler'] },
              { id: 'mw_us', label: __t('s.157f9449'), desc: __t('s.b6db924a') },
            ]
          }
        ]
      },
      {
        id: 'thermo', label: __t('s.c5ad665f'), color: '#f97316', illus: 'thermo',
        desc: __t('s.bc2b1184'),
        level: __t('s.64a22ecf'),
        children: [
          {
            id: 'ktm', label: __t('s.5c539acb'), desc: __t('s.e5f36153'), formula: 'pV = nRT', sims: ['thermal_motion', 'gas', 'maxwell_speed'],
            children: [
              { id: 'kt_sc', label: 'Thang Celsius – Kelvin', desc: __t('s.ee2bbee1'), sims: ['thermo_scales'] },
              { id: 'kt_mw', label: __t('s.481d6a4b'), desc: __t('s.884956ea'), sims: ['maxwell_speed'] },
              { id: 'kt_ht', label: __t('s.8cffcde7'), desc: __t('s.f3b789c3'), sims: ['heating'] },
              { id: 'kt_tm', label: __t('s.38775288'), desc: __t('s.c011f532'), sims: ['thermal_motion'] },
              { id: 'kt_vw', label: __t('s.fb187ffb'), desc: __t('s.21f8a2a9') },
            ]
          },
          {
            id: 'td_l', label: __t('s.de31cd30'), desc: __t('s.3f904465'), formula: '\\Delta U = A + Q,\\; \\Delta S \\ge 0', sims: ['adiabatic', 'carnot'],
            children: [
              { id: 'td_ad', label: __t('s.1cb6f12e'), desc: __t('s.b6f40890'), sims: ['adiabatic'] },
              { id: 'td_ca', label: __t('s.81f6ed58'), desc: __t('s.d861a5a3'), formula: 'H = 1 - \\frac{T_2}{T_1}', sims: ['carnot'] },
              { id: 'td_ot', label: __t('s.a3fc0839'), desc: __t('s.42c0642e') },
              { id: 'td_st', label: __t('s.3ce3496f'), desc: __t('s.09023b47'), formula: 'S = k_B\\ln\\Omega' },
              { id: 'td_th', label: __t('s.07de6564'), desc: __t('s.c9c6e6ed') },
            ]
          }
        ]
      },
      {
        id: 'em', label: __t('s.083a7e53'), color: '#0284c7', illus: 'magnet',
        desc: __t('s.67ca8e6e'),
        level: __t('s.65907ead'),
        children: [
          {
            id: 'elec', label: __t('s.4aff4573'), desc: __t('s.a3df61d7'), formula: 'F = k\\frac{|q_1 q_2|}{r^2}', sims: ['coulomb', 'efield', 'capacitor', 'ohm', 'dc_circuit'],
            children: [
              { id: 'el_ef', label: __t('s.3abcea16'), desc: __t('s.c07f177f'), sims: ['efield', 'charge_in_e'] },
              { id: 'el_co', label: __t('s.22dfcfc8'), desc: __t('s.f50f579b'), sims: ['coulomb'] },
              { id: 'el_cp', label: __t('s.e08ff151'), desc: __t('s.ccf2ffcd'), sims: ['capacitor'] },
              { id: 'el_dc', label: __t('s.fd92c68c'), desc: __t('s.56569ee5'), sims: ['ohm', 'vi_curve', 'dc_circuit', 'emf_internal'] },
              { id: 'el_gs', label: __t('s.5cc4fe15'), desc: __t('s.0fd42c15') },
            ]
          },
          {
            id: 'mag', label: __t('s.6a6606c4'), desc: __t('s.f0adc3f8'), formula: 'e_c = -N\\frac{\\Delta\\Phi}{\\Delta t}', sims: ['bfield', 'faraday', 'lorentz_wire', 'flux'],
            children: [
              { id: 'mg_bf', label: __t('s.e305b0d9'), desc: __t('s.bc7ff7f0'), sims: ['bfield', 'lorentz_wire'] },
              { id: 'mg_fa', label: __t('s.8e326bb9'), desc: __t('s.bbd36b51'), sims: ['flux', 'faraday'] },
            ]
          },
          {
            id: 'ac', label: __t('s.4b61882f'), desc: __t('s.66a5ba55'), formula: 'Z = \\sqrt{R^2 + (Z_L - Z_C)^2}', sims: ['ac_gen', 'transformer', 'rlc', 'ac_effects'],
            children: [
              { id: 'ac_tr', label: __t('s.ea3fa0d8'), desc: __t('s.d40a9375'), sims: ['ac_gen', 'transformer', 'ac_effects'] },
              { id: 'ac_rl', label: __t('s.03e2eae7'), desc: __t('s.a622fa8a'), sims: ['rlc'] },
              {
                id: 'ac_mx',
                label: __t('s.379b61f6'),
                desc: __t('s.1cdca7f4'),
                formula: 'c = \\frac{1}{\\sqrt{\\mu_0\\varepsilon_0}}',
                sims: ['em_wave'],
                children: [
                  {
                    id: 'mx_ge',
                    label: __t('s.cde1be89'),
                    desc: __t('s.a87f17b5'),
                    formula: '\\nabla\\cdot\\vec{E} = \\frac{\\rho}{\\varepsilon_0}',
                    sims: ['efield', 'coulomb']
                  },
                  {
                    id: 'mx_gb',
                    label: __t('s.9fbdbd55'),
                    desc: __t('s.e6681afa'),
                    formula: '\\nabla\\cdot\\vec{B} = 0',
                    sims: ['bfield', 'flux']
                  },
                  {
                    id: 'mx_fa',
                    label: '3. Faraday – Maxwell',
                    desc: __t('s.cc432c37'),
                    formula: '\\nabla\\times\\vec{E} = -\\frac{\\partial\\vec{B}}{\\partial t}',
                    sims: ['faraday']
                  },
                  {
                    id: 'mx_am',
                    label: __t('s.363c09b1'),
                    desc: __t('s.ae0ad584'),
                    formula: '\\nabla\\times\\vec{B} = \\mu_0\\vec{J} + \\mu_0\\varepsilon_0\\frac{\\partial\\vec{E}}{\\partial t}',
                    sims: ['em_wave', 'bfield']
                  }
                ]
              },
            ]
          }
        ]
      },
      {
        id: 'optics', label: __t('s.88ae4e33'), color: '#eab308', illus: 'prism',
        desc: __t('s.7ffa7c36'),
        level: __t('s.56908734'),
        children: [
          {
            id: 'geo', label: __t('s.851beeac'), desc: __t('s.3a470608'), formula: 'n_1\\sin i = n_2\\sin r', sims: ['reflection', 'refraction', 'lens', 'prism'],
            children: [
              { id: 'go_rf', label: __t('s.1aeb85d5'), desc: __t('s.34f32bc1'), sims: ['reflection', 'refraction', 'fiber'] },
              { id: 'go_ln', label: __t('s.9249f83e'), desc: __t('s.4bdb1088'), sims: ['lens', 'focal_lab', 'magnifier'] },
              { id: 'go_pr', label: __t('s.cd09464a'), desc: __t('s.21e24501'), sims: ['prism'] },
            ]
          },
          {
            id: 'wop', label: __t('s.0690b72a'), desc: __t('s.8bca61b3'), formula: 'i = \\frac{\\lambda D}{a}', sims: ['interference', 'em_wave'],
            children: [
              { id: 'wo_y', label: __t('s.mm_young'), desc: __t('s.3a99aee0'), sims: ['interference'] },
              { id: 'wo_em', label: __t('s.fd9d2690'), desc: __t('s.d707e65d'), sims: ['em_wave'] },
              { id: 'wo_df', label: __t('s.a135f2b3'), desc: __t('s.ad10e502'), formula: 'I = I_0\\cos^2\\theta', sims: ['diffraction', 'polarization'] },
              { id: 'wo_ls', label: __t('s.5fe1036c'), desc: __t('s.e28abd63') },
              { id: 'wo_ho', label: __t('s.f680e80f'), desc: __t('s.c060b2a6'), sims: ['fiber'] },
            ]
          }
        ]
      },
      {
        id: 'solid', label: __t('s.f9f6c0b3'), color: '#ec4899', illus: 'lattice',
        desc: __t('s.f48f5e86'),
        level: __t('s.c6869059'),
        children: [
          {
            id: 'sl_cr', label: __t('s.6d48d8ba'), desc: __t('s.4fa727ca'),
            children: [
              { id: 'sl_br', label: __t('s.2a84dd52'), desc: __t('s.c9bff850'), formula: '2d\\sin\\theta = k\\lambda', sims: ['bragg'] },
              { id: 'sl_bd', label: __t('s.8ed198ce'), desc: __t('s.9fa48561') },
            ]
          },
          {
            id: 'sl_dv', label: __t('s.f68dce3b'), desc: __t('s.0b283fb1'),
            children: [
              { id: 'sl_sc', label: __t('s.69f75826'), desc: __t('s.599a65e0'), formula: 'I = I_s(e^{U/nU_T}-1)', sims: ['pn_junction'] },
              { id: 'sl_su', label: __t('s.b53a0400'), desc: __t('s.ab2dde27') },
              { id: 'sl_na', label: __t('s.72ff792c'), desc: __t('s.1d6c3b3c') },
            ]
          }
        ]
      },
      {
        id: 'nuc', label: __t('s.e86ee8ef'), color: '#f43f5e', illus: 'atom',
        desc: __t('s.78f43ae6'),
        level: __t('s.47e05d4a'),
        children: [
          {
            id: 'at', label: __t('s.4fc78c1a'), desc: __t('s.d90d7c72'), sims: ['rutherford', 'bohr'],
            children: [
              { id: 'at_ru', label: __t('s.79fab328'), desc: __t('s.5c20cc6e'), sims: ['rutherford'] },
              { id: 'at_bo', label: __t('s.8b19990b'), desc: __t('s.2f139d63'), sims: ['bohr'] },
              { id: 'at_xr', label: __t('s.4469b4ef'), desc: __t('s.9672cf31') },
            ]
          },
          {
            id: 'nu', label: __t('s.6f2743d1'), desc: __t('s.972faa64'), formula: 'N = N_0 2^{-t/T}', sims: ['isotopes', 'binding_energy', 'decay', 'fission'],
            children: [
              { id: 'nu_is', label: __t('s.ca4d08ce'), desc: __t('s.839eebb6'), sims: ['isotopes', 'binding_energy'] },
              { id: 'nu_dc', label: __t('s.b7c3f851'), desc: __t('s.2564d838'), sims: ['decay'] },
              { id: 'nu_fi', label: __t('s.ae60db0d'), desc: __t('s.a6bf3eff'), sims: ['fission'] },
              { id: 'nu_sm', label: __t('s.54145273'), desc: __t('s.7aa18282') },
            ]
          }
        ]
      },
      {
        id: 'mod', label: __t('s.768b3989'), color: '#6366f1', illus: 'cosmos',
        desc: __t('s.2e30ba39'),
        level: __t('s.f3c5b98d'),
        children: [
          {
            id: 'qm', label: __t('s.3e122d36'), desc: __t('s.978efd15'), formula: '\\varepsilon = hf = \\frac{hc}{\\lambda}', sims: ['photoelectric'],
            children: [
              { id: 'qm_pe', label: __t('s.4a4e4894'), desc: __t('s.ad07054b'), sims: ['photoelectric'] },
              { id: 'qm_de', label: __t('s.77486169'), desc: __t('s.2f9213a6') },
              { id: 'qm_sr', label: __t('s.b0fdaa68'), desc: __t('s.b6d4e491') },
              { id: 'qm_en', label: __t('s.cff1dee9'), desc: __t('s.5996d653') },
            ]
          },
          {
            id: 'as', label: __t('s.89b725c1'), desc: __t('s.3fed2397'), sims: ['earth_moon', 'satellite'],
            children: [
              { id: 'as_em', label: __t('s.23922e32'), desc: __t('s.471e962a'), sims: ['earth_moon'] },
              { id: 'as_sa', label: __t('s.8c4198bd'), desc: __t('s.1541e18c'), sims: ['satellite'] },
              { id: 'as_bh', label: __t('s.9aaec9ec'), desc: __t('s.a6a1e4e4') },
            ]
          }
        ]
      },
      {
        id: 'energy', label: __t('s.ace67253'), color: '#14b8a6', illus: 'gear',
        desc: __t('s.16c9515d'),
        level: __t('s.bc045fc7'),
        children: [
          {
            id: 'en_nat', label: __t('s.c76c4037'), desc: __t('s.14e8b860'),
            children: [
              { id: 'en_cy', label: __t('s.f7626737'), desc: __t('s.7c106382'), sims: ['energy_cycle'] },
              { id: 'en_re', label: __t('s.ee38cdb0'), desc: __t('s.3b199ebd'), sims: ['renewables'] },
            ]
          },
          {
            id: 'en_tech', label: __t('s.fcb04724'), desc: __t('s.6f3d8524'),
            children: [
              { id: 'en_bt', label: __t('s.e9898cb3'), desc: __t('s.04c45f1d') },
              { id: 'en_hy', label: __t('s.1e688a06'), desc: __t('s.d9a2693c'), sims: ['electrolysis'] },
            ]
          }
        ]
      },
      {
        id: 'math', label: __t('s.5f40bc1f'), color: '#0d9488', illus: 'graph',
        desc: __t('s.22ed0e45'),
        level: __t('s.0ed7a00e'),
        children: [
          {
            id: 'mt_t', label: __t('s.480ab794'), desc: __t('s.355600cc'),
            children: [
              { id: 'mt_v', label: __t('s.5c53af0d'), desc: __t('s.4da8acb6') },
              { id: 'mt_c', label: __t('s.8fe75148'), desc: __t('s.4fe60892') },
              { id: 'mt_e', label: __t('s.a2094713'), desc: __t('s.4c946efe') },
            ]
          },
          {
            id: 'mt_r', label: __t('s.efde12ad'), desc: __t('s.5f38be9f'), sims: ['renewables', 'energy_cycle'],
            children: [
              { id: 'mt_re', label: __t('s.ee38cdb0'), desc: __t('s.9fae83f8'), sims: ['renewables'] },
              { id: 'mt_ec', label: __t('s.f63e22d4'), desc: __t('s.9a4a0ca8'), sims: ['energy_cycle'] },
              { id: 'mt_cp', label: __t('s.45106e39'), desc: __t('s.23931eb1') },
            ]
          }
        ]
      }
    ]
  };

  // ===== Bổ sung nhánh mở rộng cho sơ đồ tư duy =====
  (function extendTree() {
    const find = (n, id) => { if (n.id === id) return n; for (const c of (n.children || [])) { const r = find(c, id); if (r) return r; } return null; };
    const add = (pid, nodes) => { const p = find(TREE, pid); if (!p) return; p.children = p.children || []; nodes.forEach(n => { if (!find(TREE, n.id)) p.children.push(n); }); };
    // Cơ học
    add('kin', [
      { id: 'kin_u', label: __t('s.87bd3322'), desc: __t('s.dfcddea6'), formula: 'v = v_0 + at,\\; s = v_0t + \\frac{1}{2}at^2' },
      { id: 'kin_rel', label: __t('s.3b3820c3'), desc: __t('s.e9deb465'), formula: '\\vec{v}_{13} = \\vec{v}_{12} + \\vec{v}_{23}' },
    ]);
    add('dyn', [
      { id: 'dy_n3', label: __t('s.5af9216f'), desc: __t('s.d7f2df43'), formula: '\\vec{F}_{12} = -\\vec{F}_{21}' },
      { id: 'dy_fr', label: __t('s.8d91b2ad'), desc: __t('s.0b797ce5'), formula: 'F_{ms} = \\mu N' },
    ]);
    add('en', [
      { id: 'en_c', label: __t('s.14d143dd'), desc: __t('s.3b02226b'), formula: '\\frac{1}{2}mv^2 + mgh = \\text{const}' },
    ]);
    add('mom', [
      { id: 'mo_ro', label: __t('s.ef781e6e'), desc: __t('s.9db55801'), formula: '\\tau = I\\alpha,\\; I = \\sum m_i r_i^2' },
      { id: 'mo_am', label: __t('s.e38e88ba'), desc: __t('s.c86da009'), formula: 'L = I\\omega = \\text{const}' },
    ]);
    add('mech', [{
      id: 'sta', label: __t('s.622e67bd'), desc: __t('s.e26743f8'), formula: '\\sum \\vec{F} = 0,\\; \\sum M = 0', children: [
        { id: 'st_3f', label: __t('s.46355ee7'), desc: __t('s.4b6318fe') },
        { id: 'st_gc', label: __t('s.9edb339d'), desc: __t('s.b72c637f') },
        { id: 'st_cp', label: __t('s.0f53e962'), desc: __t('s.fe9f7938'), formula: 'M = F \\cdot d' },
      ]
    }]);
    // Chất lưu
    add('fluid', [{
      id: 'fl_sf', label: __t('s.1dc0ada7'), desc: __t('s.e4fc5914'), formula: 'F = \\sigma \\ell', children: [
        { id: 'fl_st', label: __t('s.5bee351e'), desc: __t('s.2ce6b5df'), formula: 'F = \\sigma \\ell' },
        { id: 'fl_cp', label: __t('s.53a1bcc3'), desc: __t('s.ff2ea4d5'), formula: 'h = \\frac{2\\sigma\\cos\\theta}{\\rho g r}' },
        { id: 'fl_sk', label: __t('s.8d1d1f68'), desc: __t('s.d87994c2'), formula: 'F = 6\\pi \\eta r v' },
      ]
    }]);
    // Dao động & Sóng
    add('wave', [{
      id: 'acou', label: __t('s.d37684b8'), desc: __t('s.33ce9212'), children: [
        { id: 'ac_pt', label: __t('s.82cbba5a'), desc: __t('s.6eff756c') },
        { id: 'ac_db', label: __t('s.aad4bfbc'), desc: __t('s.8dfb54b7'), formula: 'L = 10\\log\\frac{I}{I_0}' },
        { id: 'ac_ha', label: __t('s.b8663ecd'), desc: __t('s.8b49ba1f'), formula: 'f_n = n\\frac{v}{2L}' },
      ]
    }]);
    add('mwave', [
      { id: 'mw_it', label: __t('s.bb4598eb'), desc: __t('s.45c06ac2'), formula: 'd_2 - d_1 = k\\lambda' },
    ]);
    // Nhiệt
    add('thermo', [{
      id: 'heat', label: __t('s.699ae6d5'), desc: __t('s.48e69301'), formula: 'Q = mc\\Delta T', children: [
        { id: 'ht_c', label: __t('s.5abb1f45'), desc: __t('s.a5d463b5'), formula: __t('s.ae962066') },
        { id: 'ht_l', label: __t('s.fcd02c7d'), desc: __t('s.a1c7e9a2'), formula: 'Q = \\lambda m,\\; Q = Lm' },
        { id: 'ht_m', label: __t('s.24447180'), desc: __t('s.39ba4f5b'), formula: 'P = \\sigma A T^4' },
      ]
    }]);
    // Điện từ
    add('mag', [
      { id: 'mg_lo', label: __t('s.d7f590fe'), desc: __t('s.8739d2bd'), formula: '\\vec{F} = q\\vec{v}\\times\\vec{B}' },
      { id: 'mg_mt', label: __t('s.d92470b0'), desc: __t('s.16207ef3') },
    ]);
    add('em', [{
      id: 'cir', label: __t('s.87e40d3f'), desc: __t('s.8853f4d8'), children: [
        { id: 'ci_sp', label: __t('s.d58c823f'), desc: __t('s.4a0e7443'), formula: 'R_{nt} = \\sum R_i,\\; \\frac{1}{R_{//}} = \\sum \\frac{1}{R_i}' },
        { id: 'ci_pw', label: __t('s.ee39b608'), desc: __t('s.ef588679'), formula: 'P = UI = I^2R' },
        { id: 'ci_sf', label: __t('s.aaac236b'), desc: __t('s.297d7dbf') },
      ]
    }]);
    // Quang học
    add('geo', [
      { id: 'go_ey', label: __t('s.f51f9b56'), desc: __t('s.0ba04dfc'), formula: 'D = \\frac{1}{f}' },
      { id: 'go_in', label: __t('s.afd01122'), desc: __t('s.e96a96c2'), formula: 'G_\\infty = \\frac{f_1}{f_2}' },
    ]);
    add('wop', [
      { id: 'wo_tf', label: __t('s.458cba2e'), desc: __t('s.c46762fa'), formula: '2nd\\cos r = (k + \\tfrac{1}{2})\\lambda' },
    ]);
    // Chất rắn
    add('solid', [{
      id: 'sl_th', label: __t('s.36c7bf9b'), desc: __t('s.5f88023d'), children: [
        { id: 'sl_ex', label: __t('s.b50e8d22'), desc: __t('s.08bc2bd8'), formula: '\\Delta \\ell = \\alpha \\ell_0 \\Delta T' },
        { id: 'sl_pl', label: __t('s.ba5665f9'), desc: __t('s.352d6464'), formula: '\\sigma = E\\varepsilon' },
        { id: 'sl_fr', label: __t('s.53d08b2a'), desc: __t('s.5481cf4f') },
      ]
    }]);
    // Nguyên tử & Hạt nhân
    add('at', [
      { id: 'at_qn', label: __t('s.f309388b'), desc: __t('s.5eaa6a4a'), formula: 'E_n = -\\frac{13{,}6\\text{ eV}}{n^2}' },
    ]);
    add('nu', [
      { id: 'nu_rd', label: __t('s.81280b93'), desc: __t('s.f62f843e') },
    ]);
    // Hiện đại & Vũ trụ
    add('qm', [
      { id: 'qm_tn', label: __t('s.0cf93bea'), desc: __t('s.287f4785') },
    ]);
    add('as', [
      { id: 'as_ex', label: __t('s.c6b62dca'), desc: __t('s.3a3d8e6d') },
      { id: 'as_gw', label: __t('s.7f4c8461'), desc: __t('s.75b4aa2a') },
    ]);
    // Toán lý
    add('math', [{
      id: 'mt_s', label: __t('s.2d311f0c'), desc: __t('s.0057a292'), children: [
        { id: 'ms_vn', label: __t('s.3541b64c'), desc: __t('s.7d56d7ec') },
        { id: 'ms_gr', label: __t('s.57581797'), desc: __t('s.27ccf292'), formula: 'a = \\frac{\\sum (x_i-\\bar x)(y_i-\\bar y)}{\\sum (x_i-\\bar x)^2}' },
        { id: 'ms_un', label: __t('s.783e12fd'), desc: __t('s.e3b49c5c') },
      ]
    }]);
  })();

  // Custom crisp Canvas mini-illustrations drawn right beside each major branch!
  function drawMiniIllustration(kind, cx, cy, r, color, dark) {
    ctx.save();
    ctx.translate(cx, cy);
    // Soft circular badge backdrop
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = dark ? 'rgba(15,23,42,0.92)' : 'rgba(255,255,255,0.95)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = color;
    ctx.stroke();

    const s = r * 0.62;
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (kind === 'gear') {
      // Rotating gear + motion arrow
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        const rIn = s * 0.52, rOut = s * 0.85;
        ctx.lineTo(Math.cos(a - 0.16) * rIn, Math.sin(a - 0.16) * rIn);
        ctx.lineTo(Math.cos(a - 0.12) * rOut, Math.sin(a - 0.12) * rOut);
        ctx.lineTo(Math.cos(a + 0.12) * rOut, Math.sin(a + 0.12) * rOut);
        ctx.lineTo(Math.cos(a + 0.16) * rIn, Math.sin(a + 0.16) * rIn);
      }
      ctx.closePath();
      ctx.fillStyle = color + '33';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, s * 0.25, 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill();
    } else if (kind === 'airfoil') {
      // Streamlined wing + flow lines
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-s * 0.85, s * 0.1);
      ctx.quadraticCurveTo(-s * 0.1, -s * 0.55, s * 0.85, s * 0.1);
      ctx.quadraticCurveTo(0, s * 0.28, -s * 0.85, s * 0.1);
      ctx.fillStyle = color + '44';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-s * 0.9, -s * 0.42); ctx.quadraticCurveTo(0, -s * 0.85, s * 0.9, -s * 0.35);
      ctx.moveTo(-s * 0.85, s * 0.52); ctx.lineTo(s * 0.85, s * 0.52);
      ctx.stroke();
    } else if (kind === 'wave') {
      // Smooth sine wave
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let i = -12; i <= 12; i++) {
        const x = (i / 12) * s * 0.95;
        const y = -Math.sin((i / 6) * Math.PI) * s * 0.52;
        if (i === -12) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.lineWidth = 1; ctx.globalAlpha = 0.45;
      ctx.beginPath(); ctx.moveTo(-s, 0); ctx.lineTo(s, 0); ctx.stroke();
    } else if (kind === 'thermo') {
      // Thermometer bulb & stem
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.roundRect(-s * 0.22, -s * 0.82, s * 0.44, s * 1.15, s * 0.22);
      ctx.stroke();
      ctx.beginPath(); ctx.arc(0, s * 0.46, s * 0.38, 0, Math.PI * 2);
      ctx.fillStyle = '#ef4444'; ctx.fill();
      ctx.fillRect(-s * 0.09, -s * 0.35, s * 0.18, s * 0.72);
    } else if (kind === 'magnet') {
      // U-magnet + field arc
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(-s * 0.5, -s * 0.45); ctx.lineTo(-s * 0.5, s * 0.15);
      ctx.arc(0, s * 0.15, s * 0.5, Math.PI, 0, true);
      ctx.lineTo(s * 0.5, -s * 0.45);
      ctx.stroke();
      ctx.fillStyle = '#ef4444'; ctx.fillRect(-s * 0.66, -s * 0.62, s * 0.32, s * 0.24);
      ctx.fillStyle = '#3b82f6'; ctx.fillRect(s * 0.34, -s * 0.62, s * 0.32, s * 0.24);
    } else if (kind === 'prism') {
      // Glass prism + rainbow dispersion rays
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-s * 0.08, -s * 0.72);
      ctx.lineTo(-s * 0.62, s * 0.55);
      ctx.lineTo(s * 0.46, s * 0.55);
      ctx.closePath();
      ctx.fillStyle = color + '28'; ctx.fill(); ctx.stroke();
      // Incident ray
      ctx.strokeStyle = dark ? '#f8fafc' : '#334155'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(-s * 0.95, s * 0.15); ctx.lineTo(-s * 0.32, -s * 0.05); ctx.stroke();
      // Dispersed rays
      ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6'].forEach((rc, i) => {
        ctx.strokeStyle = rc; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(s * 0.16, -s * 0.02 + i * 2); ctx.lineTo(s * 0.98, -s * 0.18 + i * 4.5); ctx.stroke();
      });
    } else if (kind === 'lattice') {
      // Crystal lattice cube
      ctx.lineWidth = 1.3;
      const d = s * 0.48, o = s * 0.22;
      ctx.strokeRect(-d, -d + o, d * 1.4, d * 1.4);
      ctx.strokeRect(-d + o, -d, d * 1.4, d * 1.4);
      [[-d, -d + o], [d * 0.4, -d + o], [-d, d * 0.4 + o], [d * 0.4, d * 0.4 + o]].forEach(([x, y]) => {
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + o, y - o); ctx.stroke();
        ctx.beginPath(); ctx.arc(x, y, 2.3, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(x + o, y - o, 2.3, 0, Math.PI * 2); ctx.fill();
      });
    } else if (kind === 'atom') {
      // Bohr atom orbits + glowing nucleus
      ctx.lineWidth = 1.5;
      [0, Math.PI / 3, -Math.PI / 3].forEach(ang => {
        ctx.beginPath(); ctx.ellipse(0, 0, s * 0.88, s * 0.34, ang, 0, Math.PI * 2); ctx.stroke();
      });
      ctx.beginPath(); ctx.arc(0, 0, s * 0.2, 0, Math.PI * 2); ctx.fill();
    } else if (kind === 'cosmos') {
      // Ringed black hole / planet
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.ellipse(0, 0, s * 0.95, s * 0.28, -0.35, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, s * 0.44, 0, Math.PI * 2);
      ctx.fillStyle = dark ? '#020617' : '#1e1b4b'; ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#facc15';
      ctx.beginPath(); ctx.arc(s * 0.65, -s * 0.55, 2, 0, Math.PI * 2); ctx.fill();
    } else if (kind === 'graph') {
      // Coordinate axes + rising curve
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-s * 0.72, s * 0.65); ctx.lineTo(-s * 0.72, -s * 0.75);
      ctx.moveTo(-s * 0.72, s * 0.65); ctx.lineTo(s * 0.8, s * 0.65);
      ctx.stroke();
      ctx.strokeStyle = '#0284c7'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-s * 0.6, s * 0.45);
      ctx.quadraticCurveTo(0, -s * 0.55, s * 0.68, -s * 0.25);
      ctx.stroke();
    } else if (kind === 'motion') {
      // Parabola trajectory + vector arrow
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-s * 0.78, s * 0.52);
      ctx.quadraticCurveTo(-s * 0.05, -s * 0.85, s * 0.75, s * 0.42);
      ctx.stroke();
      ctx.beginPath(); ctx.arc(-s * 0.1, -s * 0.2, s * 0.16, 0, Math.PI * 2); ctx.fill();
    } else if (kind === 'force') {
      // Block + force arrow F
      ctx.lineWidth = 1.5;
      ctx.fillStyle = color + '33';
      ctx.fillRect(-s * 0.55, -s * 0.25, s * 0.62, s * 0.6);
      ctx.strokeRect(-s * 0.55, -s * 0.25, s * 0.62, s * 0.6);
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(s * 0.08, s * 0.05); ctx.lineTo(s * 0.82, s * 0.05);
      ctx.lineTo(s * 0.56, -s * 0.2); ctx.moveTo(s * 0.82, s * 0.05); ctx.lineTo(s * 0.56, s * 0.3); ctx.stroke();
    } else if (kind === 'energy') {
      // Lightning bolt
      ctx.beginPath();
      ctx.moveTo(s * 0.16, -s * 0.82); ctx.lineTo(-s * 0.42, s * 0.06);
      ctx.lineTo(s * 0.04, s * 0.06); ctx.lineTo(-s * 0.18, s * 0.82);
      ctx.lineTo(s * 0.46, -s * 0.08); ctx.lineTo(0, -s * 0.08);
      ctx.closePath(); ctx.fillStyle = color; ctx.fill();
    } else if (kind === 'orbit') {
      // Elliptical planetary orbit
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(0, 0, s * 0.88, s * 0.36, -0.35, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, s * 0.22, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(s * 0.72, -s * 0.26, s * 0.14, 0, Math.PI * 2); ctx.fillStyle = '#f59e0b'; ctx.fill();
    } else if (kind === 'drop') {
      // Liquid droplet
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.78);
      ctx.bezierCurveTo(s * 0.65, -s * 0.02, s * 0.62, s * 0.72, 0, s * 0.72);
      ctx.bezierCurveTo(-s * 0.62, s * 0.72, -s * 0.65, -s * 0.02, 0, -s * 0.78);
      ctx.fillStyle = color + '44'; ctx.fill(); ctx.stroke();
    } else if (kind === 'flow') {
      // Venturi streamlines
      ctx.lineWidth = 1.5;
      [-0.42, 0, 0.42].forEach(oy => {
        ctx.beginPath();
        ctx.moveTo(-s * 0.82, oy * s);
        ctx.quadraticCurveTo(0, oy * s * 0.35, s * 0.82, oy * s);
        ctx.stroke();
      });
    } else if (kind === 'pendulum') {
      // Simple pendulum
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(-s * 0.45, -s * 0.68); ctx.lineTo(s * 0.45, -s * 0.68); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -s * 0.68); ctx.lineTo(s * 0.32, s * 0.42); ctx.stroke();
      ctx.beginPath(); ctx.arc(s * 0.36, s * 0.48, s * 0.24, 0, Math.PI * 2); ctx.fill();
    } else if (kind === 'sound') {
      // Concentric sound arcs
      ctx.lineWidth = 1.7;
      ctx.beginPath(); ctx.arc(-s * 0.4, 0, s * 0.18, 0, Math.PI * 2); ctx.fill();
      [0.42, 0.72, 1.0].forEach(k => {
        ctx.beginPath(); ctx.arc(-s * 0.4, 0, s * k, -0.75, 0.75); ctx.stroke();
      });
    } else if (kind === 'gas') {
      // Gas molecules in box
      ctx.lineWidth = 1.3;
      ctx.strokeRect(-s * 0.62, -s * 0.62, s * 1.24, s * 1.24);
      [[-0.28, -0.22], [0.24, -0.32], [0.02, 0.1], [-0.32, 0.3], [0.32, 0.26]].forEach(([x, y]) => {
        ctx.beginPath(); ctx.arc(x * s, y * s, s * 0.14, 0, Math.PI * 2); ctx.fill();
      });
    } else if (kind === 'cycle') {
      // P-V cycle loop
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(-s * 0.58, -s * 0.45);
      ctx.quadraticCurveTo(s * 0.05, -s * 0.25, s * 0.58, s * 0.02);
      ctx.quadraticCurveTo(s * 0.2, s * 0.52, -s * 0.58, s * 0.42);
      ctx.closePath();
      ctx.fillStyle = color + '33'; ctx.fill(); ctx.stroke();
    } else if (kind === 'charge') {
      // Positive charge + radial rays
      ctx.lineWidth = 1.7;
      ctx.beginPath(); ctx.arc(0, 0, s * 0.46, 0, Math.PI * 2); ctx.fillStyle = color + '33'; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-s * 0.24, 0); ctx.lineTo(s * 0.24, 0); ctx.moveTo(0, -s * 0.24); ctx.lineTo(0, s * 0.24); ctx.stroke();
    } else if (kind === 'coil') {
      // Solenoid coil loops
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      for (let i = -2; i <= 2; i++) {
        ctx.ellipse(i * s * 0.26, 0, s * 0.18, s * 0.55, 0, 0, Math.PI * 2);
      }
      ctx.stroke();
    } else if (kind === 'lens') {
      // Biconvex lens + axis
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.72);
      ctx.quadraticCurveTo(s * 0.46, 0, 0, s * 0.72);
      ctx.quadraticCurveTo(-s * 0.46, 0, 0, -s * 0.72);
      ctx.fillStyle = color + '33'; ctx.fill(); ctx.stroke();
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(-s * 0.85, 0); ctx.lineTo(s * 0.85, 0); ctx.stroke();
    } else if (kind === 'slit') {
      // Double-slit interference bars
      [-0.6, -0.3, 0, 0.3, 0.6].forEach((x, idx) => {
        ctx.globalAlpha = idx === 2 ? 1 : (idx === 1 || idx === 3 ? 0.68 : 0.38);
        ctx.fillRect(x * s - s * 0.08, -s * 0.65, s * 0.16, s * 1.3);
      });
    } else if (kind === 'decay') {
      // Exponential decay curve
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-s * 0.72, -s * 0.65);
      ctx.quadraticCurveTo(-s * 0.35, s * 0.42, s * 0.75, s * 0.56);
      ctx.stroke();
    } else if (kind === 'quantum') {
      // Wave packet
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      for (let i = -14; i <= 14; i++) {
        const u = i / 14;
        const env = Math.exp(-u * u * 3.8);
        const y = -Math.sin(u * Math.PI * 3.2) * env * s * 0.7;
        if (i === -14) ctx.moveTo(u * s * 0.9, y); else ctx.lineTo(u * s * 0.9, y);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  const SUB_ILLUS = {
    kin: 'motion', dyn: 'force', en: 'energy', mom: 'orbit',
    fl_stat: 'drop', fl_dyn: 'flow',
    shm: 'pendulum', sh_cls: 'pendulum', mwave: 'sound',
    ktm: 'gas', td_l: 'cycle',
    elec: 'charge', mag: 'coil', ac: 'wave', mx: 'maxwell',
    geo: 'lens', wop: 'slit',
    solid: 'lattice', sl_br: 'lattice', sl_sc: 'charge',
    nu: 'decay', qm: 'quantum'
  };

  // State
  const expanded = new Set(['root', ...TREE.children.map(c => c.id)]);
  let selectedId = 'root';
  let hoveredId = null;
  let activeBranchFilter = 'all';
  let searchQuery = '';
  let layoutNodes = [];
  let layoutEdges = [];
  let camX = 0, camY = 10, zoom = 0.62;
  let isDragging = false, dragMoved = false, dragSX = 0, dragSY = 0, camSX = 0, camSY = 0;

  function buildBranchPills() {
    // Build branch filter pills
    const pillsEl = document.getElementById('mmBranchPills');
    if (pillsEl) {
      pillsEl.innerHTML = '';
            const mk = (id, label, color) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'mm-bpill' + (id === activeBranchFilter ? ' active' : '');
        b.textContent = label;
        b.dataset.branch = id;
        if (color) b.style.setProperty('--pc', color);
        b.addEventListener('click', () => {
          activeBranchFilter = id;
          pillsEl.querySelectorAll('.mm-bpill').forEach(p => p.classList.toggle('active', p.dataset.branch === id));
          if (id !== 'all') {
            expanded.add(id);
            const br = TREE.children.find(c => c.id === id);
            br?.children?.forEach(sc => expanded.add(sc.id));
          }
          computeLayout();
          centerView();
        });
        pillsEl.appendChild(b);
      };
      mk('all', T('mindmap.short.all'), '#10b981');
      TREE.children.forEach(b => mk(b.id, T('mindmap.short.' + b.id) || mmNodeLabel(b), b.color));
    }
  }
  buildBranchPills();

  // Count visible leaf slots under a node so every branch gets a PROPORTIONAL non-overlapping angular wedge!
  function countWeight(node) {
    if (!expanded.has(node.id) || !node.children || !node.children.length) return 1.1;
    return node.children.reduce((acc, c) => acc + countWeight(c), 0);
  }

  function computeLayout() {
    layoutNodes = [];
    layoutEdges = [];
    const rootNode = { ...TREE, depth: 0, x: 0, y: 0, branchId: 'root', color: '#10b981', hasChildren: true, r: 54 };
    layoutNodes.push(rootNode);

    const visibleBranches = TREE.children.filter(b => activeBranchFilter === 'all' || b.id === activeBranchFilter);
    const singleMode = activeBranchFilter !== 'all';

    // Total weight across visible branches -> exact non-overlapping sectors
    const weights = visibleBranches.map(b => countWeight(b));
    const totalW = weights.reduce((a, b) => a + b, 0) || 1;
    const gapRad = singleMode ? 0 : 0.085; // clean whitespace gutter between adjacent major branches
    const usable = Math.PI * 2 - gapRad * visibleBranches.length;

    let cursor = -Math.PI + 0.15;
    visibleBranches.forEach((b, bi) => {
      const span = singleMode ? Math.PI * 1.85 : (usable * weights[bi]) / totalW;
      const aStart = singleMode ? -Math.PI * 0.925 : cursor;
      const aEnd = aStart + span;
      const aMid = (aStart + aEnd) / 2;
      cursor = aEnd + gapRad;

      const R1 = singleMode ? 0 : 245;
      const bx = R1 * Math.cos(aMid);
      const by = R1 * Math.sin(aMid);
      const bNode = { ...b, depth: 1, x: bx, y: by, ang: aMid, branchId: b.id, color: b.color, hasChildren: !!(b.children?.length), parentId: 'root' };
      layoutNodes.push(bNode);
      layoutEdges.push({ from: rootNode, to: bNode, color: b.color, depth: 1 });

      if (!expanded.has(b.id) || !b.children) return;
      const subWeights = b.children.map(sc => countWeight(sc));
      const subTotal = subWeights.reduce((a, c) => a + c, 0) || 1;
      const subGap = singleMode ? 0.08 : 0.025;
      const subUsable = Math.max(0.1, span - subGap * Math.max(0, b.children.length - 1));
      let sCursor = aStart;

      b.children.forEach((sub, si) => {
        const sSpan = (subUsable * subWeights[si]) / subTotal;
        const sStart = sCursor;
        const sEnd = sStart + sSpan;
        const sMid = (sStart + sEnd) / 2;
        sCursor = sEnd + subGap;

        const R2 = singleMode ? 245 : 495;
        const sx = R2 * Math.cos(sMid);
        const sy = R2 * Math.sin(sMid);
        const sNode = { ...sub, depth: 2, x: sx, y: sy, ang: sMid, branchId: b.id, color: b.color, hasChildren: !!(sub.children?.length), parentId: b.id };
        layoutNodes.push(sNode);
        layoutEdges.push({ from: bNode, to: sNode, color: b.color, depth: 2 });

        if (!expanded.has(sub.id) || !sub.children) return;
        const lc = sub.children.length;
        sub.children.forEach((leaf, li) => {
          const lAng = lc === 1 ? sMid : sStart + (sSpan * (li + 0.5)) / lc;
          // Stagger radial distance slightly inside sector so adjacent pills never touch horizontally or vertically
          const stagger = (li % 2 === 1 && lc >= 2) ? 105 : 0;
          const R3 = (singleMode ? 445 : 715) + stagger;
          const lx = R3 * Math.cos(lAng);
          const ly = R3 * Math.sin(lAng);
          const lNode = { ...leaf, depth: 3, x: lx, y: ly, ang: lAng, branchId: b.id, color: b.color, hasChildren: false, parentId: sub.id };
          layoutNodes.push(lNode);
          layoutEdges.push({ from: sNode, to: lNode, color: b.color, depth: 3 });
        });
      });
    });

    // Quick bounding-box collision relaxation pass on depth >= 2 so labels have crisp breathing room
    ctx.save();
    layoutNodes.forEach(n => {
      if (n.depth === 0) { n._w = 120; n._h = 120; return; }
      const fs = n.depth === 1 ? 13 : n.depth === 2 ? 11.2 : 10.2;
      const fw = n.depth === 1 ? 800 : n.depth === 2 ? 700 : 600;
      ctx.font = `${fw} ${fs}px system-ui, -apple-system, sans-serif`;
      const lbl = mmNodeLabel(n);
      const tw = ctx.measureText(lbl).width;
      const padX = n.depth === 1 ? 14 : n.depth === 2 ? 10 : 8;
      n._displayLabel = lbl;
      n._h = n.depth === 1 ? 34 : n.depth === 2 ? 25 : 21;
      n._w = tw + padX * 2 + (n.hasChildren ? 15 : 0) + ((n.sims && n.sims.length && n.depth >= 2) ? 10 : 0);
    });
    ctx.restore();

    // Light relaxation on depth === 1 major branches so adjacent pills never overlap (incl. top icon)
    for (let iter = 0; iter < 12; iter++) {
      for (let i = 0; i < layoutNodes.length; i++) {
        const a = layoutNodes[i];
        if (a.depth !== 1) continue;
        for (let j = i + 1; j < layoutNodes.length; j++) {
          const b = layoutNodes[j];
          if (b.depth !== 1) continue;
          const overlapX = (a._w + b._w) * 0.5 + 16 - Math.abs(a.x - b.x);
          const overlapY = (a._h + b._h) * 0.5 + 34 - Math.abs(a.y - b.y);
          if (overlapX > 0 && overlapY > 0) {
            const push = overlapX * 0.52;
            const sgn = (a.x <= b.x) ? -1 : 1;
            a.x += sgn * push;
            b.x -= sgn * push;
          }
        }
      }
    }
    for (let iter = 0; iter < 18; iter++) {
      for (let i = 0; i < layoutNodes.length; i++) {
        const a = layoutNodes[i];
        if (a.depth < 2) continue;
        for (let j = i + 1; j < layoutNodes.length; j++) {
          const b = layoutNodes[j];
          if (b.depth < 2) continue;
          const overlapX = (a._w + b._w) * 0.5 + 12 - Math.abs(a.x - b.x);
          const overlapY = (a._h + b._h) * 0.5 + 10 - Math.abs(a.y - b.y);
          if (overlapX > 0 && overlapY > 0) {
            if (overlapY < overlapX) {
              const push = overlapY * 0.52;
              const sgn = (a.y <= b.y) ? -1 : 1;
              a.y += sgn * push;
              b.y -= sgn * push;
            } else {
              const push = overlapX * 0.52;
              const sgn = (a.x <= b.x) ? -1 : 1;
              a.x += sgn * push;
              b.x -= sgn * push;
            }
          }
        }
      }
    }
  }

  function resize() {
    const rect = mmView.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    canvas.style.width = rect.width + 'px';
    canvas.style.height = rect.height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }

  function updateZoomLbl() {
    const el = document.getElementById('mmZoomLbl');
    if (el) el.textContent = Math.round(zoom * 100) + '%';
  }

  function centerView() {
    const rect = mmView.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    let maxR = 1;
    layoutNodes.forEach(n => {
      const rx = Math.abs(n.x) + (n._w || 80) * 0.55;
      const ry = Math.abs(n.y) + (n._h || 40) * 0.65;
      if (rx > maxR) maxR = rx;
      if (ry > maxR) maxR = ry;
    });
    const fitX = (rect.width * 0.45) / maxR;
    const fitY = (rect.height * 0.42) / maxR;
    zoom = Math.max(0.15, Math.min(0.95, Math.min(fitX, fitY)));
    camX = 0; camY = 18;
    updateZoomLbl();
    draw();
  }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function nodeMatchesSearch(n) {
    if (!searchQuery) return false;
    const q = searchQuery.toLowerCase();
    return (n.label || '').toLowerCase().includes(q) || (n.desc || '').toLowerCase().includes(q);
  }

  function draw() {
    const rect = mmView.getBoundingClientRect();
    const W = rect.width, H = rect.height;
    if (!W || !H) return;
    const dark = document.body.classList.contains('dark');
    ctx.clearRect(0, 0, W, H);

    ctx.save();
    ctx.translate(W / 2 + camX, H / 2 + camY);
    ctx.scale(zoom, zoom);

    // Subtle concentric learning-tier guide rings
    ctx.save();
    ctx.strokeStyle = dark ? 'rgba(148,163,184,0.07)' : 'rgba(15,37,64,0.055)';
    ctx.setLineDash([7, 9]);
    ctx.lineWidth = 1.2;
    [245, 495, 765].forEach(rad => {
      ctx.beginPath(); ctx.arc(0, 0, rad, 0, Math.PI * 2); ctx.stroke();
    });
    ctx.restore();

    // Smooth curved Bezier links
    layoutEdges.forEach(e => {
      const a = e.from, b = e.to;
      const dx = b.x - a.x, dy = b.y - a.y;
      const cx1 = a.x + dx * 0.45, cy1 = a.y + dy * 0.15;
      const cx2 = a.x + dx * 0.55, cy2 = b.y - dy * 0.15;
      const isHl = hoveredId === b.id || selectedId === b.id || hoveredId === a.id;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.bezierCurveTo(cx1, cy1, cx2, cy2, b.x, b.y);
      ctx.strokeStyle = e.color;
      ctx.globalAlpha = searchQuery ? (nodeMatchesSearch(b) ? 0.95 : 0.12) : (isHl ? 0.95 : (e.depth === 1 ? 0.72 : e.depth === 2 ? 0.48 : 0.34));
      ctx.lineWidth = e.depth === 1 ? (isHl ? 5 : 3.8) : e.depth === 2 ? (isHl ? 2.8 : 2.1) : (isHl ? 2.0 : 1.35);
      ctx.lineCap = 'round';
      ctx.stroke();
    });
    ctx.globalAlpha = 1;

    // Nodes + mini-illustrations beside major branches
    layoutNodes.forEach(n => {
      const matched = nodeMatchesSearch(n);
      const dimmed = searchQuery && !matched && n.depth > 0;
      const isSel = selectedId === n.id;
      const isHov = hoveredId === n.id;

      ctx.save();
      ctx.globalAlpha = dimmed ? 0.22 : 1;

      if (n.depth === 0) {
        // Outer concentric halo + 3 glowing electron orbits + tiny orbiting dots
        ctx.save();
        ctx.strokeStyle = dark ? 'rgba(56,189,248,0.2)' : 'rgba(16,185,129,0.2)';
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(0, 0, 74, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([4, 5]);
        ctx.beginPath(); ctx.arc(0, 0, 88, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);

        const orbits = [
          { ang: -0.52, rx: 84, ry: 26, c: '#38bdf8', dotA: 0.35 },
          { ang: 0.52, rx: 84, ry: 26, c: '#34d399', dotA: 2.5 },
          { ang: 1.57, rx: 80, ry: 24, c: '#a78bfa', dotA: 4.4 }
        ];
        orbits.forEach(o => {
          ctx.save();
          ctx.rotate(o.ang);
          ctx.strokeStyle = dark ? o.c + '70' : o.c + '85';
          ctx.lineWidth = 1.8;
          ctx.beginPath(); ctx.ellipse(0, 0, o.rx, o.ry, 0, 0, Math.PI * 2); ctx.stroke();
          const ex = Math.cos(o.dotA) * o.rx;
          const ey = Math.sin(o.dotA) * o.ry;
          ctx.fillStyle = o.c;
          ctx.shadowColor = o.c;
          ctx.shadowBlur = 10;
          ctx.beginPath(); ctx.arc(ex, ey, 4.2, 0, Math.PI * 2); ctx.fill();
          ctx.shadowBlur = 0;
          ctx.restore();
        });
        ctx.restore();

        const gr = ctx.createRadialGradient(-16, -16, 6, 0, 0, 64);
        gr.addColorStop(0, '#34d399');
        gr.addColorStop(0.5, '#059669');
        gr.addColorStop(0.86, '#0369a1');
        gr.addColorStop(1, '#312e81');
        ctx.beginPath(); ctx.arc(0, 0, 60, 0, Math.PI * 2);
        ctx.fillStyle = gr;
        ctx.shadowColor = 'rgba(16,185,129,0.5)';
        ctx.shadowBlur = isSel || isHov ? 32 : 22;
        ctx.fill();
        ctx.lineWidth = 3.2; ctx.strokeStyle = dark ? 'rgba(226,232,240,0.92)' : '#ffffff'; ctx.stroke();
        ctx.shadowBlur = 0;

        // Inner glossy highlight ring
        ctx.beginPath(); ctx.arc(0, 0, 52, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255,255,255,0.22)';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.font = '800 19px system-ui, -apple-system, sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(mmNodeLabel(n), 0, -10, 96);
        ctx.font = '600 8.5px system-ui, -apple-system, sans-serif';
        ctx.fillStyle = 'rgba(255,255,255,0.92)';
        const rawSub = window.__PLAB_I18N__ ? window.__PLAB_I18N__.t('mindmap.rootSub') : __t('s.9a3bacff');
        const subParts = String(rawSub).split('·').map(s => s.trim()).filter(Boolean);
        if (subParts.length >= 2) {
          ctx.fillText(subParts[0], 0, 10, 96);
          ctx.fillText(subParts.slice(1).join(' · '), 0, 22, 86);
        } else {
          ctx.fillText(rawSub, 0, 14, 96);
        }
        n._box = { x: -64, y: -64, w: 128, h: 128 };
      } else {
        const fs = n.depth === 1 ? 13 : n.depth === 2 ? 11.2 : 10.2;
        const fw = n.depth === 1 ? 800 : n.depth === 2 ? 700 : 600;
        ctx.font = `${fw} ${fs}px system-ui, -apple-system, sans-serif`;
        const w = n._w, h = n._h;
        const padX = n.depth === 1 ? 14 : n.depth === 2 ? 10 : 8;
        const hasDot = n.hasChildren;
        const simMark = !!(n.sims && n.sims.length && n.depth >= 2);
        const rx = n.x - w / 2, ry = n.y - h / 2;

        // Draw crisp mini-illustration badge right beside each major branch!
        if (n.depth === 1 && n.illus) {
          drawMiniIllustration(n.illus, n.x, n.y - 36, 18, n.color, dark);
        } else if (n.depth === 2 && SUB_ILLUS[n.id]) {
          drawMiniIllustration(SUB_ILLUS[n.id], rx - 13, n.y, 11, n.color, dark);
        }

        roundRect(rx, ry, w, h, h / 2);
        if (n.depth === 1) {
          ctx.fillStyle = n.color;
          ctx.shadowColor = n.color;
          ctx.shadowBlur = isSel || isHov || matched ? 16 : 8;
          ctx.fill(); ctx.shadowBlur = 0;
          ctx.lineWidth = isSel ? 3 : 2;
          ctx.strokeStyle = isSel ? '#facc15' : (dark ? 'rgba(255,255,255,0.38)' : '#ffffff');
          ctx.stroke();
          ctx.fillStyle = '#ffffff';
        } else if (n.depth === 2) {
          ctx.fillStyle = dark ? '#13213a' : '#ffffff';
          ctx.shadowColor = 'rgba(15,37,64,0.16)';
          ctx.shadowBlur = isSel || isHov || matched ? 12 : 5;
          ctx.fill(); ctx.shadowBlur = 0;
          ctx.lineWidth = isSel || isHov || matched ? 2.4 : 1.7;
          ctx.strokeStyle = matched ? '#f59e0b' : n.color;
          ctx.stroke();
          ctx.fillStyle = dark ? '#f1f5f9' : '#0f2540';
        } else {
          ctx.fillStyle = dark ? 'rgba(15,23,42,0.94)' : 'rgba(255,255,255,0.94)';
          ctx.fill();
          ctx.lineWidth = isSel || isHov || matched ? 2 : 1.2;
          ctx.strokeStyle = matched ? '#f59e0b' : (isSel || isHov ? n.color : (dark ? 'rgba(148,163,184,0.34)' : 'rgba(15,37,64,0.18)'));
          ctx.stroke();
          ctx.fillStyle = dark ? '#e2e8f0' : '#1e293b';
        }

        ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        const tx = rx + padX + (simMark ? 10 : 0);
        if (simMark) {
          ctx.fillStyle = n.color;
          ctx.beginPath(); ctx.arc(rx + padX + 2.5, n.y, 2.8, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = dark ? (n.depth === 2 ? '#f1f5f9' : '#e2e8f0') : '#0f2540';
        }
        ctx.fillText(n._displayLabel || mmNodeLabel(n), tx, n.y + 0.5);

        if (hasDot) {
          const isExp = expanded.has(n.id);
          ctx.font = '800 11px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = n.depth === 1 ? 'rgba(255,255,255,0.95)' : n.color;
          ctx.fillText(isExp ? '−' : '+', rx + w - 10, n.y + 0.5);
        }

        n._box = { x: rx, y: n.depth === 1 ? ry - 32 : ry, w, h: n.depth === 1 ? h + 32 : h };
      }

      ctx.restore();
    });

    ctx.restore();
  }

  function screenToWorld(sx, sy) {
    const rect = mmView.getBoundingClientRect();
    return { x: (sx - rect.width / 2 - camX) / zoom, y: (sy - rect.height / 2 - camY) / zoom };
  }
  function hitTest(wx, wy) {
    for (let i = layoutNodes.length - 1; i >= 0; i--) {
      const n = layoutNodes[i];
      const b = n._box;
      if (b && wx >= b.x && wx <= b.x + b.w && wy >= b.y && wy <= b.y + b.h) return n;
    }
    return null;
  }

  function renderMindmapTex(tex, display) {
    if (!tex) return '';
    const _i18n = window.__PLAB_I18N__;
    const disp = (_i18n && !_i18n.isSource() && _i18n.translateLatex) ? _i18n.translateLatex(String(tex)) : String(tex);
    if (window.katex && typeof window.katex.renderToString === 'function') {
      try {
        return window.katex.renderToString(disp, {
          displayMode: !!display,
          throwOnError: false,
          strict: false
        });
      } catch (_e) { /* fall through */ }
    }
    if (typeof window.renderOfflineTex === 'function') {
      return window.renderOfflineTex(disp, display);
    }
    return disp;
  }

  const ROOT_HERO_SVG = `<svg viewBox="0 0 280 112" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Nguyên tử Vật Lý">
    <defs>
      <radialGradient id="mmCoreG" cx="40%" cy="38%" r="60%">
        <stop offset="0%" stop-color="#6ee7b7"/>
        <stop offset="55%" stop-color="#059669"/>
        <stop offset="100%" stop-color="#0284c7"/>
      </radialGradient>
      <filter id="mmGlow" x="-40%" y="-40%" width="180%" height="180%">
        <feGaussianBlur stdDeviation="2.6" result="b"/>
        <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
    </defs>
    <g fill="none" stroke-opacity="0.55" stroke-width="1.5">
      <ellipse cx="140" cy="56" rx="92" ry="26" transform="rotate(-18 140 56)" stroke="#38bdf8"/>
      <ellipse cx="140" cy="56" rx="92" ry="26" transform="rotate(18 140 56)" stroke="#34d399"/>
      <ellipse cx="140" cy="56" rx="68" ry="22" transform="rotate(68 140 56)" stroke="#a78bfa"/>
    </g>
    <g filter="url(#mmGlow)">
      <circle cx="223" cy="30" r="4.2" fill="#38bdf8"/>
      <circle cx="62" cy="81" r="4.0" fill="#34d399"/>
      <circle cx="152" cy="12" r="3.6" fill="#c4b5fd"/>
    </g>
    <circle cx="140" cy="56" r="19" fill="url(#mmCoreG)" stroke="rgba(255,255,255,0.85)" stroke-width="1.8" filter="url(#mmGlow)"/>
    <circle cx="134" cy="50" r="4" fill="#ecfdf5" opacity="0.72"/>
    <text x="140" y="60" text-anchor="middle" font-family="system-ui, sans-serif" font-size="11" font-weight="800" fill="#ffffff" letter-spacing="0.06em">Φ</text>
    <text x="20" y="24" font-family="system-ui, sans-serif" font-size="9.5" font-weight="700" fill="#93c5fd" opacity="0.9">E = mc²</text>
    <text x="218" y="98" font-family="system-ui, sans-serif" font-size="9.5" font-weight="700" fill="#6ee7b7" opacity="0.9">iℏ ∂ψ/∂t</text>
  </svg>`;

  function showDetail(node) {
    const card = document.getElementById('mmDetailCard');
    if (!card || !node) return;
    selectedId = node.id;
    card.hidden = false;
    const isRoot = node.depth === 0;
    card.classList.toggle('is-root', isRoot);

    const badge = document.getElementById('mmDcBadge');
    if (badge) {
      const br = TREE.children.find(c => c.id === node.branchId);
      badge.textContent = isRoot ? (T('ui.center')) : mmBranchLabel(br);
      badge.style.background = isRoot
        ? 'linear-gradient(120deg, #059669, #0284c7)'
        : (node.color || '#10b981');
    }
    document.getElementById('mmDcTitle').textContent = mmNodeLabel(node);
    document.getElementById('mmDcDesc').textContent = mmNodeDesc(node);

    const illusEl = document.getElementById('mmDcIllus');
    if (illusEl) {
      if (isRoot) {
        illusEl.className = 'mm-dc-illus is-root-hero';
        illusEl.innerHTML = ROOT_HERO_SVG;
        illusEl.hidden = false;
      } else if (window.STUDY_DIAGRAMS && typeof window.STUDY_DIAGRAMS.get === 'function') {
        const diag = window.STUDY_DIAGRAMS.get(node.id, node.branchId);
        const svgStr = typeof diag === 'string' ? diag : (diag && diag.svg) || '';
        if (svgStr) {
          illusEl.className = 'mm-dc-illus';
          illusEl.innerHTML = svgStr;
          if (diag && diag.caption) illusEl.title = diag.caption;
          else illusEl.removeAttribute('title');
          illusEl.hidden = false;
        } else {
          illusEl.hidden = true;
        }
      } else {
        illusEl.hidden = true;
      }
    }

    const statsEl = document.getElementById('mmDcStats');
    if (statsEl) {
      if (isRoot) {
        statsEl.innerHTML = `<span class="mm-dc-stat">10 nhánh chính</span><span class="mm-dc-stat">${window.SIM_TOTAL || 91} mô phỏng</span><span class="mm-dc-stat">KHTN → ĐH</span>`;
        statsEl.hidden = false;
      } else {
        statsEl.hidden = true;
      }
    }

    const meta = document.getElementById('mmDcMeta');
    if (meta) meta.textContent = node.level
      ? T('ui.level', node.level)
      : (node.hasChildren
          ? T('ui.expandHint')
          : T('ui.dotHint'));

    const fBox = document.getElementById('mmDcFormula');
    if (fBox) {
      if (isRoot) {
        fBox.className = 'mm-dc-formula is-root-eqs';
        const eqs = [
          { lbl: 'Cơ học cổ điển', tex: '\\vec{F} = m\\vec{a}' },
          { lbl: 'Thuyết tương đối', tex: 'E = mc^2' },
          { lbl: 'Cơ học lượng tử', tex: 'i\\hbar\\dfrac{\\partial\\psi}{\\partial t} = \\hat{H}\\psi' }
        ];
        fBox.innerHTML = eqs.map(e =>
          `<div class="mm-dc-eq-item"><span class="eq-lbl">${e.lbl}</span><span class="eq-math">${renderMindmapTex(e.tex, false)}</span></div>`
        ).join('');
        fBox.hidden = false;
      } else if (node.formula) {
        fBox.className = 'mm-dc-formula';
        fBox.innerHTML = renderMindmapTex(node.formula, true);
        fBox.hidden = false;
      } else {
        fBox.className = 'mm-dc-formula';
        fBox.hidden = true;
      }
    }

    const simsEl = document.getElementById('mmDcSims');
    if (simsEl) {
      simsEl.innerHTML = '';
      if (node.sims && node.sims.length && typeof window.__openSimById__ === 'function') {
        node.sims.forEach(sid => {
          const title = window.__getSimTitleById__?.(sid) || sid;
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'mm-sim-link';
          btn.innerHTML = `<span>${window.IconKit ? window.IconKit.svg('play', { size: 11 }) + ' ' : ''}${title}</span><span>${T('ui.open')}</span>`;
          btn.addEventListener('click', () => { closeMindMap(); window.__openSimById__(sid); });
          simsEl.appendChild(btn);
        });
      }
    }
    draw();
  }

  // Zoom bằng 2 ngón + kéo bằng 2 ngón (điện thoại)
  const _mmP = new Map(); let _mmPz = null, _mmPinching = false;
  canvas.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse') return;
    _mmP.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (_mmP.size === 2) {
      const [a, b] = [..._mmP.values()];
      const rect = mmView.getBoundingClientRect();
      _mmPz = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, zoom, camX, camY,
        mx: (a.x + b.x) / 2 - rect.left - rect.width / 2, my: (a.y + b.y) / 2 - rect.top - rect.height / 2 };
      _mmPinching = true; isDragging = false; dragMoved = true;
      canvas.classList.remove('is-dragging');
    }
    if (_mmP.size >= 2) e.stopImmediatePropagation();
  }, true);
  canvas.addEventListener('pointermove', e => {
    if (!_mmP.has(e.pointerId)) return;
    _mmP.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (!_mmPinching) return;
    if (_mmP.size >= 2 && _mmPz) {
      const [a, b] = [..._mmP.values()];
      const rect = mmView.getBoundingClientRect();
      const d = Math.hypot(a.x - b.x, a.y - b.y) || 1;
      const nz = Math.max(0.15, Math.min(2.4, _mmPz.zoom * d / _mmPz.d));
      const ratio = nz / _mmPz.zoom;
      const mx = (a.x + b.x) / 2 - rect.left - rect.width / 2;
      const my = (a.y + b.y) / 2 - rect.top - rect.height / 2;
      camX = mx - (_mmPz.mx - _mmPz.camX) * ratio;
      camY = my - (_mmPz.my - _mmPz.camY) * ratio;
      zoom = nz; updateZoomLbl(); draw();
    }
    e.stopImmediatePropagation();
  }, true);
  const _mmEnd = e => {
    if (!_mmP.delete(e.pointerId)) return;
    if (_mmPinching) {
      e.stopImmediatePropagation();
      isDragging = false; dragMoved = true;
      if (_mmP.size < 2) _mmPz = null;
      if (_mmP.size === 0) _mmPinching = false;
    }
  };
  canvas.addEventListener('pointerup', _mmEnd, true);
  canvas.addEventListener('pointercancel', _mmEnd, true);

  canvas.addEventListener('pointerdown', e => {
    isDragging = true; dragMoved = false;
    dragSX = e.clientX; dragSY = e.clientY;
    camSX = camX; camSY = camY;
    canvas.classList.add('is-dragging');
    canvas.setPointerCapture?.(e.pointerId);
  });
  canvas.addEventListener('pointermove', e => {
    const rect = mmView.getBoundingClientRect();
    if (isDragging) {
      const dx = e.clientX - dragSX, dy = e.clientY - dragSY;
      if (Math.hypot(dx, dy) > 4) dragMoved = true;
      camX = camSX + dx; camY = camSY + dy;
      draw();
      return;
    }
    const w = screenToWorld(e.clientX - rect.left, e.clientY - rect.top);
    const hit = hitTest(w.x, w.y);
    const nextH = hit ? hit.id : null;
    if (nextH !== hoveredId) { hoveredId = nextH; canvas.classList.toggle('is-pointer', !!hit); draw(); }
  });
  canvas.addEventListener('pointerup', e => {
    isDragging = false;
    canvas.classList.remove('is-dragging');
    if (dragMoved) return;
    const rect = mmView.getBoundingClientRect();
    const w = screenToWorld(e.clientX - rect.left, e.clientY - rect.top);
    const hit = hitTest(w.x, w.y);
    if (hit) {
      if ((hit.depth === 1 || hit.depth === 2) && hit.hasChildren && selectedId === hit.id) {
        if (expanded.has(hit.id)) expanded.delete(hit.id); else expanded.add(hit.id);
        computeLayout();
      }
      showDetail(hit);
    }
  });
  canvas.addEventListener('dblclick', e => {
    const rect = mmView.getBoundingClientRect();
    const w = screenToWorld(e.clientX - rect.left, e.clientY - rect.top);
    const hit = hitTest(w.x, w.y);
    if (hit && hit.hasChildren && hit.depth > 0) {
      if (expanded.has(hit.id)) expanded.delete(hit.id); else expanded.add(hit.id);
      computeLayout(); draw();
    }
  });
  canvas.addEventListener('wheel', e => {
    e.preventDefault();
    const rect = mmView.getBoundingClientRect();
    const mx = e.clientX - rect.left - rect.width / 2;
    const my = e.clientY - rect.top - rect.height / 2;
    const factor = e.deltaY < 0 ? 1.12 : 0.89;
    const nextZ = Math.max(0.15, Math.min(2.4, zoom * factor));
    const ratio = nextZ / zoom;
    camX = mx - (mx - camX) * ratio;
    camY = my - (my - camY) * ratio;
    zoom = nextZ;
    updateZoomLbl();
    draw();
  }, { passive: false });

  document.getElementById('mmZoomInBtn')?.addEventListener('click', () => { zoom = Math.min(2.4, zoom * 1.18); updateZoomLbl(); draw(); });
  document.getElementById('mmZoomOutBtn')?.addEventListener('click', () => { zoom = Math.max(0.15, zoom * 0.85); updateZoomLbl(); draw(); });
  document.getElementById('mmCenterBtn')?.addEventListener('click', centerView);
  document.getElementById('mmExpandAllBtn')?.addEventListener('click', () => {
    expanded.add('root');
    TREE.children.forEach(b => { expanded.add(b.id); b.children?.forEach(sc => expanded.add(sc.id)); });
    computeLayout(); centerView();
  });
  document.getElementById('mmCollapseBtn')?.addEventListener('click', () => {
    expanded.clear(); expanded.add('root');
    TREE.children.forEach(b => expanded.add(b.id));
    computeLayout(); centerView();
  });
  document.getElementById('mmDcClose')?.addEventListener('click', () => {
    const c = document.getElementById('mmDetailCard'); if (c) c.hidden = true;
  });
  document.getElementById('mmSearchInput')?.addEventListener('input', e => {
    searchQuery = (e.target.value || '').trim();
    if (searchQuery) {
      TREE.children.forEach(b => { expanded.add(b.id); b.children?.forEach(sc => expanded.add(sc.id)); });
      computeLayout();
      const first = layoutNodes.find(n => n.depth > 0 && nodeMatchesSearch(n));
      if (first) { camX = -first.x * zoom * 0.85; camY = -first.y * zoom * 0.85; showDetail(first); }
    }
    draw();
  });

  function restoreBaseHashFromOverlay(prefix) {
    if (typeof window.__setRouteHash__ !== 'function') return;
    const cur = (location.hash || '').replace(/^#/, '').split('?')[0];
    if (cur !== prefix) return;
    const actId = window.__getActiveSimId__?.();
    const slug = (actId && typeof window.__simToSlug__ === 'function') ? window.__simToSlug__(actId) : '';
    window.__setRouteHash__(slug ? ('#sim=' + slug) : '#home');
  }
  function openMindMap() {
    document.body.classList.add('mindmap-active');
    mmView.classList.add('open');
    window.__setRouteHash__?.('#mindmap');
    computeLayout();
    resize();
    centerView();
    if (window.innerWidth > 700) showDetail(layoutNodes[0]);
  }
  function closeMindMap() {
    document.body.classList.remove('mindmap-active');
    mmView.classList.remove('open');
    restoreBaseHashFromOverlay('mindmap');
  }

  window.__openMindMap__ = openMindMap;
  window.__closeMindMap__ = closeMindMap;

  document.getElementById('openMindmapBtn')?.addEventListener('click', () => {
    if (mmView.classList.contains('open')) closeMindMap(); else openMindMap();
  });
  document.getElementById('heroOpenMindmap')?.addEventListener('click', openMindMap);
  document.getElementById('mmCloseBtn')?.addEventListener('click', closeMindMap);
  document.getElementById('themeBtn')?.addEventListener('click', () => setTimeout(draw, 40));
  window.addEventListener('resize', () => { if (mmView.classList.contains('open')) resize(); });

  document.addEventListener('plab:i18n-change', () => {
    try {
      if (typeof buildBranchPills === 'function') buildBranchPills();
      if (typeof computeLayout === 'function') computeLayout();
      const cur = selectedId && layoutNodes.find(n => n.id === selectedId);
      const card = document.getElementById('mmDetailCard');
      if (cur && card && !card.hidden && typeof showDetail === 'function') showDetail(cur);
      if (typeof draw === 'function') draw();
    } catch (_) {}
  });
})();
