(() => {
  'use strict';

  /* ---------- Theme Toggle ---------- */
  const root = document.documentElement;
  const themeToggle = document.getElementById('themeToggle');
  const savedTheme = localStorage.getItem('tp-theme');
  if (savedTheme === 'dark' || savedTheme === 'light') {
    root.setAttribute('data-theme', savedTheme);
  }

  themeToggle?.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    localStorage.setItem('tp-theme', next);
  });

  /* ---------- Mobile Nav ---------- */
  const menuToggle = document.getElementById('menuToggle');
  const mobileNav = document.getElementById('mobileNav');
  menuToggle?.addEventListener('click', () => {
    const isHidden = mobileNav.hasAttribute('hidden');
    if (isHidden) {
      mobileNav.removeAttribute('hidden');
      menuToggle.setAttribute('aria-expanded', 'true');
    } else {
      mobileNav.setAttribute('hidden', '');
      menuToggle.setAttribute('aria-expanded', 'false');
    }
  });
  mobileNav?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      mobileNav.setAttribute('hidden', '');
      menuToggle.setAttribute('aria-expanded', 'false');
    });
  });

  /* ---------- Toast & Copy ---------- */
  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2400);
  }

  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.getAttribute('data-copy');
      try {
        await navigator.clipboard.writeText(value);
        showToast(`Copied: ${value}`);
      } catch {
        showToast(value);
      }
    });
  });

  /* ---------- Reveal on Scroll ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    revealEls.forEach((el) => obs.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-in'));
  }

  /* ---------- 3D Tactile Card Tilt & Glare ---------- */
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!prefersReduced) {
    document.querySelectorAll('.tilt-card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        const rx = (0.5 - y) * 8;
        const ry = (x - 0.5) * 9;
        card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateZ(4px)`;
        card.style.setProperty('--gx', `${(x * 100).toFixed(1)}%`);
        card.style.setProperty('--gy', `${(y * 100).toFixed(1)}%`);
      });
      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
      });
    });
  }

  /* ---------- Hero 3D Mode Switcher ---------- */
  const stageCaption = document.getElementById('stageCaption');
  const modeCaptions = {
    pipeline: 'Interactive 3D Rig · Bidirectional DB Migration',
    radar: 'Interactive 3D Rig · 4G/5G Antenna Radiation Field',
    iot: 'Interactive 3D Rig · Embedded Sensor Node Lattice',
  };

  document.querySelectorAll('[data-scene-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-scene-mode');
      document.querySelectorAll('[data-scene-mode]').forEach((b) => {
        b.classList.toggle('is-active', b === btn);
      });
      window.Purna3D?.setMode(mode);
      if (stageCaption && modeCaptions[mode]) {
        stageCaption.textContent = modeCaptions[mode];
      }
    });
  });

  document.getElementById('resetOrbitBtn')?.addEventListener('click', () => {
    window.Purna3D?.resetOrbit();
  });

  /* ---------- Project 01: Bidirectional SQL Converter (Synced with 3D Rig) ---------- */
  const sqlObjects = {
    table: {
      oracle: `CREATE TABLE orders (
  order_id   NUMBER(10) PRIMARY KEY,
  customer   VARCHAR2(80) NOT NULL,
  total_amt  NUMBER(12,2),
  created_at DATE DEFAULT SYSDATE
);`,
      postgres: `CREATE TABLE orders (
  order_id   NUMERIC(10) PRIMARY KEY,
  customer   VARCHAR(80) NOT NULL,
  total_amt  NUMERIC(12,2),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);`
    },
    view: {
      oracle: `CREATE OR REPLACE VIEW v_active_orders AS
SELECT order_id,
       NVL(customer, 'N/A') AS customer,
       total_amt
FROM orders
WHERE ROWNUM <= 100;`,
      postgres: `CREATE OR REPLACE VIEW v_active_orders AS
SELECT order_id,
       COALESCE(customer, 'N/A') AS customer,
       total_amt
FROM orders
LIMIT 100;`
    },
    function: {
      oracle: `CREATE OR REPLACE FUNCTION calc_tax(
  p_amt IN NUMBER
) RETURN NUMBER IS
BEGIN
  RETURN ROUND(p_amt * 0.18, 2);
END;`,
      postgres: `CREATE OR REPLACE FUNCTION calc_tax(
  p_amt NUMERIC
) RETURNS NUMERIC AS $$
BEGIN
  RETURN ROUND(p_amt * 0.18, 2);
END;
$$ LANGUAGE plpgsql;`
    },
    procedure: {
      oracle: `CREATE OR REPLACE PROCEDURE log_event(
  p_msg IN VARCHAR2
) AS
BEGIN
  INSERT INTO audit_log(msg, ts)
  VALUES (p_msg, SYSDATE);
END;`,
      postgres: `CREATE OR REPLACE PROCEDURE log_event(
  p_msg VARCHAR
) LANGUAGE plpgsql AS $$
BEGIN
  INSERT INTO audit_log(msg, ts)
  VALUES (p_msg, CURRENT_TIMESTAMP);
END;
$$;`
    }
  };

  let labDir = 'ora-pg';
  let labObj = 'table';

  const sqlDirectionBtn = document.getElementById('sqlDirectionBtn');
  const sqlSourceLabel = document.getElementById('sqlSourceLabel');
  const sqlTargetLabel = document.getElementById('sqlTargetLabel');
  const sqlSourceCode = document.getElementById('sqlSourceCode');
  const sqlTargetCode = document.getElementById('sqlTargetCode');

  function renderSqlLab() {
    const pair = sqlObjects[labObj];
    if (!sqlSourceCode || !sqlTargetCode) return;
    if (labDir === 'ora-pg') {
      sqlDirectionBtn.textContent = 'Oracle → PostgreSQL';
      sqlSourceLabel.textContent = 'Source · Oracle';
      sqlTargetLabel.textContent = 'Target · PostgreSQL';
      sqlSourceCode.textContent = pair.oracle;
      sqlTargetCode.textContent = pair.postgres;
      window.Purna3D?.setDirection(1);
    } else {
      sqlDirectionBtn.textContent = 'PostgreSQL → Oracle';
      sqlSourceLabel.textContent = 'Source · PostgreSQL';
      sqlTargetLabel.textContent = 'Target · Oracle';
      sqlSourceCode.textContent = pair.postgres;
      sqlTargetCode.textContent = pair.oracle;
      window.Purna3D?.setDirection(-1);
    }
  }

  function flipBothDirections() {
    labDir = labDir === 'ora-pg' ? 'pg-ora' : 'ora-pg';
    renderSqlLab();
  }

  sqlDirectionBtn?.addEventListener('click', flipBothDirections);
  document.getElementById('sceneFlipBtn')?.addEventListener('click', () => {
    flipBothDirections();
    showToast(labDir === 'ora-pg' ? '3D flow: Oracle → PostgreSQL' : '3D flow: PostgreSQL → Oracle');
  });

  document.querySelectorAll('[data-sql-obj]').forEach((tab) => {
    tab.addEventListener('click', () => {
      labObj = tab.getAttribute('data-sql-obj');
      document.querySelectorAll('[data-sql-obj]').forEach((t) => {
        t.classList.toggle('is-active', t === tab);
      });
      renderSqlLab();
    });
  });
  renderSqlLab();

  /* ---------- Project 02: 3D mmWave Radar Scenario ---------- */
  const scenarios = {
    idle: {
      pill: 'Idle',
      pillClass: 'lab-pill',
      radar: { cls: 'pipe-step', text: 'Continuous indoor & low-light scan — no motion' },
      yolo: { cls: 'pipe-step', text: 'Standby — awaiting mmWave trigger' },
      gsm: { cls: 'pipe-step', text: 'No alert dispatched' },
      note: 'Select a scenario above to watch the 3D radar dome react and trace dual-layer filtering.'
    },
    animal: {
      pill: 'False Alarm Filtered',
      pillClass: 'lab-pill pill-amber',
      radar: { cls: 'pipe-step is-active', text: 'Motion detected inside zone (HLK-LD2420 triggered)' },
      yolo: { cls: 'pipe-step is-filtered', text: 'Camera frame classified as non-human (animal/object)' },
      gsm: { cls: 'pipe-step', text: 'Suppressed — SMS/call alert cancelled' },
      note: 'Dual-layer verification prevents unnecessary GSM alerts when pets or moving objects enter.'
    },
    human: {
      pill: 'Human Confirmed · Alert Sent',
      pillClass: 'lab-pill pill-danger',
      radar: { cls: 'pipe-step is-active', text: 'Motion confirmed in monitored area' },
      yolo: { cls: 'pipe-step is-alert', text: 'Ultralytics YOLO confirms "person" class via OpenCV' },
      gsm: { cls: 'pipe-step is-alert', text: 'ESP32 sends UART command → GSM SMS/call triggered' },
      note: 'Predefined users receive immediate SMS/call notifications even in indoor or low-light rooms.'
    }
  };

  const radarStatusPill = document.getElementById('radarStatusPill');
  const stepRadarText = document.getElementById('stepRadarText');
  const stepYoloText = document.getElementById('stepYoloText');
  const stepGsmText = document.getElementById('stepGsmText');
  const radarOutcomeNote = document.getElementById('radarOutcomeNote');
  const stepRadar = document.querySelector('[data-step="radar"]');
  const stepYolo = document.querySelector('[data-step="yolo"]');
  const stepGsm = document.querySelector('[data-step="gsm"]');

  document.querySelectorAll('[data-scenario]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-scenario');
      const s = scenarios[key];
      document.querySelectorAll('[data-scenario]').forEach((b) => {
        b.classList.toggle('is-active', b === btn);
      });
      radarStatusPill.textContent = s.pill;
      radarStatusPill.className = s.pillClass;
      stepRadar.className = s.radar.cls;
      stepYolo.className = s.yolo.cls;
      stepGsm.className = s.gsm.cls;
      stepRadarText.textContent = s.radar.text;
      stepYoloText.textContent = s.yolo.text;
      stepGsmText.textContent = s.gsm.text;
      radarOutcomeNote.textContent = s.note;
      window.Purna3D?.setRadarScenario(key);
    });
  });

  /* ---------- Project 03: Wood Moisture 3D Board + Serial ---------- */
  const moistureSlider = document.getElementById('moistureSlider');
  const moistureValueLabel = document.getElementById('moistureValueLabel');
  const moistureStatePill = document.getElementById('moistureStatePill');
  const serialOutput = document.getElementById('serialOutput');
  const probeFaultCheck = document.getElementById('probeFaultCheck');
  const board3d = document.getElementById('board3d');
  const boardMoistVal = document.getElementById('boardMoistVal');
  const boardTempVal = document.getElementById('boardTempVal');
  const boardBarFill = document.getElementById('boardBarFill');

  function updateMoistureSim() {
    if (!moistureSlider || !serialOutput) return;
    const isFault = Boolean(probeFaultCheck?.checked);
    const moisture = Number(moistureSlider.value);
    moistureValueLabel.textContent = isFault ? 'ERR' : `${moisture}%`;

    let condition = 'Moderate';
    let pillClass = 'lab-pill pill-success';
    let boardState = 'board-3d';
    let warning = 'OK (Within normal range)';

    if (isFault || moisture === 0) {
      condition = 'Probe Fault';
      pillClass = 'lab-pill pill-danger';
      boardState = 'board-3d state-fault';
      warning = 'ALERT: Check probe contact / wiring';
    } else if (moisture < 12) {
      condition = 'Dry';
      pillClass = 'lab-pill pill-amber';
      boardState = 'board-3d state-dry';
      warning = 'INFO: Low moisture reading';
    } else if (moisture > 20) {
      condition = 'Wet';
      pillClass = 'lab-pill pill-danger';
      boardState = 'board-3d state-wet';
      warning = 'WARN: High moisture — drying advised';
    }

    const temp = isFault ? '28.4' : (26.5 + (moisture % 5) * 0.4).toFixed(1);
    const humidity = isFault ? 54 : Math.min(85, 42 + moisture);

    moistureStatePill.textContent = condition;
    moistureStatePill.className = pillClass;
    if (board3d) board3d.className = boardState;
    if (boardMoistVal) boardMoistVal.textContent = isFault ? 'ERR' : `${moisture}%`;
    if (boardTempVal) boardTempVal.textContent = `${temp}°C`;
    if (boardBarFill) boardBarFill.style.width = isFault ? '100%' : `${Math.round((moisture / 40) * 100)}%`;

    serialOutput.textContent =
      `[DHT11]   Temp: ${temp} C | Humidity: ${humidity}%\n` +
      `[PROBE]   Moisture: ${isFault ? 'OPEN_CIRCUIT' : `${moisture}%`}\n` +
      `[CLASS]   Condition: ${condition}\n` +
      `[STATUS]  ${warning}`;
  }

  moistureSlider?.addEventListener('input', updateMoistureSim);
  probeFaultCheck?.addEventListener('change', updateMoistureSim);
  updateMoistureSim();

  /* ---------- Skill Filters ---------- */
  const skillBtns = document.querySelectorAll('[data-skill-filter]');
  const skillCards = document.querySelectorAll('.skill-card');
  skillBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.getAttribute('data-skill-filter');
      skillBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      skillCards.forEach((card) => {
        const match = cat === 'all' || card.getAttribute('data-skill-cat') === cat;
        card.classList.toggle('is-hidden', !match);
      });
    });
  });

  /* ---------- Technical Breakdown Modal ---------- */
  const modalDetails = {
    migration: {
      eyebrow: 'Internship Project · Wissen Infotech',
      title: 'Bidirectional Oracle ↔ PostgreSQL Migration Tool',
      html: `
        <p>Built during my February–May 2026 internship at Wissen Infotech in Hyderabad to convert database objects cleanly between Oracle and PostgreSQL in either direction.</p>
        <h4>Key Engineering Scope</h4>
        <ul>
          <li>Supports four core object classes: <strong>tables</strong>, <strong>views</strong>, <strong>functions</strong>, and <strong>stored procedures</strong>.</li>
          <li>Handles SQL syntax conversion rules across Oracle and PostgreSQL idioms (data types, date expressions, null handling, procedural blocks).</li>
          <li>Paired with internship work on <strong>Natural Language Data Retrieval</strong> using Azure SQL, Excel, and Microsoft Copilot Studio.</li>
        </ul>
        <h4>Stack &amp; Concepts</h4>
        <p>Python, SQL, Oracle, PostgreSQL, Azure SQL, Microsoft Copilot Studio, ETL Concepts, Data Validation.</p>
      `
    },
    intruder: {
      eyebrow: 'Embedded AI & Vision Project',
      title: 'GSM-Based Intruder Alert System Using mmWave Radar',
      html: `
        <p>Designed to detect genuine human intrusions reliably in indoor and low-light environments while keeping false alarm rates low.</p>
        <h4>Architecture Highlights</h4>
        <ul>
          <li><strong>Layer 1 — Motion Sensing:</strong> HLK-LD2420 mmWave radar continuously monitors the zone without relying on visible light.</li>
          <li><strong>Layer 2 — Vision Classification:</strong> Python, OpenCV, NumPy, and Ultralytics YOLO verify whether the detected object is a human versus animals or clutter.</li>
          <li><strong>Alert Workflow:</strong> ESP32 communicates via UART with a GSM module to trigger SMS/call notifications to predefined contacts once confirmed.</li>
        </ul>
        <h4>Hardware &amp; Stack</h4>
        <p>HLK-LD2420 mmWave Radar, ESP32, Camera Module, GSM Module, Python, OpenCV, NumPy, Ultralytics YOLO, UART, Arduino IDE.</p>
      `
    },
    moisture: {
      eyebrow: 'Embedded Systems & Sensors Project',
      title: 'Wood Moisture Monitoring System',
      html: `
        <p>A low-cost, portable diagnostic tool built around Arduino UNO to measure wood resistance and classify moisture condition in real time.</p>
        <h4>Implementation Highlights</h4>
        <ul>
          <li>Resistive moisture probes wired through a voltage-divider circuit feed real-time resistance measurements into the microcontroller.</li>
          <li>Calibration-based estimation algorithm translates readings into moisture percentage and classifies wood as <strong>Dry</strong>, <strong>Moderate</strong>, or <strong>Wet</strong>.</li>
          <li>Includes threshold-based warnings, probe fault detection, and ambient DHT11 temperature &amp; humidity logging over Serial Monitor.</li>
        </ul>
        <h4>Hardware &amp; Stack</h4>
        <p>Arduino UNO, Resistive Probes, Voltage-Divider Circuit, DHT11 Sensor, Embedded C, Arduino IDE.</p>
      `
    }
  };

  const modal = document.getElementById('projectModal');
  const modalEyebrow = document.getElementById('modalEyebrow');
  const modalTitle = document.getElementById('modalTitle');
  const modalBody = document.getElementById('modalBody');
  const closeModalBtn = document.getElementById('closeModalBtn');

  function closeModal() {
    modal.hidden = true;
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-open-modal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const info = modalDetails[btn.getAttribute('data-open-modal')];
      if (!info) return;
      modalEyebrow.textContent = info.eyebrow;
      modalTitle.textContent = info.title;
      modalBody.innerHTML = info.html;
      modal.hidden = false;
      document.body.style.overflow = 'hidden';
      closeModalBtn.focus();
    });
  });

  closeModalBtn?.addEventListener('click', closeModal);
  modal?.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) closeModal();
  });

  /* ---------- Print, Smooth Top & Mailto ---------- */
  document.getElementById('printPortfolioBtn')?.addEventListener('click', () => window.print());

  document.querySelectorAll('a[href="#top"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  document.getElementById('mailtoForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('senderName').value.trim();
    const role = document.getElementById('senderRole').value.trim();
    const msg = document.getElementById('senderMsg').value.trim();
    const subject = encodeURIComponent(`[3D Portfolio] ${role} — from ${name}`);
    const body = encodeURIComponent(`${msg}\n\nBest regards,\n${name}`);
    window.location.href = `mailto:tpurnachander07@gmail.com?subject=${subject}&body=${body}`;
    showToast('Opening your email app with draft...');
  });
})();
