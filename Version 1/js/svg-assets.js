window.PBL_SVG = (function () {
  function brandLogo(compact) {
    const height = compact ? 38 : 48;
    const bengaliSize = compact ? 11.5 : 14;
    const engSize = compact ? 10.5 : 13.5;
    const emblemSize = compact ? 34 : 44;
    return `
      <div class="d-inline-flex align-items-center gap-2 text-start">
        <svg width="${emblemSize}" height="${emblemSize}" viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="29" stroke="#0c6e3b" stroke-width="2.5" fill="#ffffff"/>
          <circle cx="32" cy="32" r="22" stroke="#0c6e3b" stroke-width="1.6" fill="none"/>
          <path d="M32 11 L38 24 L52 24 L41 33 L45 47 L32 39 L19 47 L23 33 L12 24 L26 24 Z" stroke="#0c6e3b" stroke-width="1.8" fill="#0c6e3b" fill-opacity="0.14"/>
          <circle cx="32" cy="31" r="6.5" fill="#0c6e3b"/>
          <text x="32" y="34" text-anchor="middle" fill="#ffffff" font-size="7" font-weight="700" font-family="sans-serif">PB</text>
          <path id="arcTop" d="M12,32 A20,20 0 1,1 52,32" fill="none"/>
        </svg>
        <div style="line-height:1.15;color:#0c6e3b;min-height:${height}px;display:flex;flex-direction:column;justify-content:center;">
          <div style="font-size:${bengaliSize}px;font-weight:700;letter-spacing:0.01em;">পূবালী ব্যাংক পিএলসি.</div>
          <div style="font-size:${engSize}px;font-weight:700;letter-spacing:0.04em;font-family:Georgia,serif;">PUBALI BANK PLC.</div>
        </div>
      </div>
    `;
  }

  const loginIllustration = `
    <svg viewBox="0 0 420 290" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Law book, gavel and legal desk illustration">
      <!-- Soft shadow -->
      <ellipse cx="210" cy="242" rx="165" ry="22" fill="#e9edf2"/>
      <!-- Thick Law Book (Isometric) -->
      <polygon points="75,150 225,74 355,142 205,222" fill="#2d3035"/>
      <polygon points="75,150 205,222 205,244 75,172" fill="#1d1f23"/>
      <polygon points="205,222 355,142 355,164 205,244" fill="#d8dadf"/>
      <polygon points="205,225 352,147 352,160 205,238" fill="#eceef2"/>
      <!-- Book Spine Text & Rules -->
      <text x="115" y="185" transform="rotate(28 115 185)" fill="#5a6069" font-size="12" font-weight="700" font-family="Georgia,serif">LAW</text>
      <text x="216" y="142" transform="rotate(-26 216 142)" fill="#595e66" font-size="22" font-weight="800" letter-spacing="3" font-family="Georgia,serif">LAW</text>
      <line x1="212" y1="158" x2="292" y2="118" stroke="#626871" stroke-width="2" stroke-dasharray="4 3"/>
      <line x1="224" y1="168" x2="296" y2="132" stroke="#535961" stroke-width="1.5"/>
      <!-- Red Ribbon Bookmark -->
      <polygon points="262,202 271,197 296,242 287,246 285,237 279,243" fill="#b91c1c"/>

      <!-- Wooden Judge Bench / Railing -->
      <polygon points="238,162 346,105 346,136 238,194" fill="#92400e"/>
      <polygon points="234,158 348,98 352,104 238,164" fill="#78350f"/>
      <!-- Railing Balusters -->
      <g stroke="#b45309" stroke-width="4" stroke-linecap="round">
        <line x1="252" y1="156" x2="252" y2="180"/>
        <line x1="268" y1="148" x2="268" y2="172"/>
        <line x1="284" y1="139" x2="284" y2="163"/>
        <line x1="300" y1="131" x2="300" y2="155"/>
        <line x1="316" y1="122" x2="316" y2="146"/>
        <line x1="332" y1="114" x2="332" y2="138"/>
      </g>

      <!-- Desk on Book -->
      <polygon points="122,94 218,46 286,82 190,130" fill="#7c2d12"/>
      <polygon points="122,94 190,130 190,174 122,138" fill="#5b210e"/>
      <polygon points="190,130 286,82 286,126 190,174" fill="#6b2811"/>
      <!-- Papers on Desk -->
      <polygon points="154,96 174,86 192,95 172,105" fill="#ffffff"/>
      <polygon points="212,68 232,58 250,67 230,77" fill="#ffffff"/>

      <!-- Seated Lawyer (Left) -->
      <circle cx="164" cy="48" r="8" fill="#f3c6a5"/>
      <path d="M156 46 C156 38, 172 38, 172 46 Z" fill="#27272a"/>
      <path d="M150 66 C150 56, 178 56, 178 66 L176 92 L152 92 Z" fill="#6b7280"/>
      <polygon points="161,58 167,58 164,74" fill="#ffffff"/>

      <!-- Standing Lawyer (Right) -->
      <circle cx="216" cy="24" r="8.5" fill="#f3c6a5"/>
      <path d="M208 22 C208 13, 224 13, 224 22 Z" fill="#18181b"/>
      <path d="M201 44 C201 33, 231 33, 231 44 L228 76 L204 76 Z" fill="#1f2937"/>
      <polygon points="212,35 220,35 216,55" fill="#ffffff"/>
      <polygon points="215,38 217,38 217,52 215,52" fill="#dc2626"/>

      <!-- Gavel Sound Block -->
      <ellipse cx="136" cy="226" rx="44" ry="18" fill="#451a03"/>
      <ellipse cx="136" cy="219" rx="44" ry="17" fill="#78350f"/>
      <ellipse cx="136" cy="218" rx="34" ry="12" fill="#92400e"/>

      <!-- Gavel Handle & Head -->
      <path d="M114 196 L48 160 C43 157, 39 164, 44 168 L108 205 Z" fill="#9a5b32"/>
      <ellipse cx="136" cy="184" rx="26" ry="14" transform="rotate(-24 136 184)" fill="#78350f"/>
      <rect x="118" y="164" width="16" height="36" rx="4" transform="rotate(-24 126 182)" fill="#eab308"/>
      <ellipse cx="114" cy="193" rx="9" ry="14" transform="rotate(-24 114 193)" fill="#92400e"/>
      <ellipse cx="158" cy="174" rx="9" ry="14" transform="rotate(-24 158 174)" fill="#5c280b"/>

      <!-- LAWYER Nameplate Card -->
      <polygon points="295,188 378,144 398,186 315,230" fill="#d1d5db"/>
      <polygon points="315,230 398,186 398,195 315,239" fill="#9ca3af"/>
      <polygon points="304,193 374,156 389,184 319,221" fill="#f9fafb"/>
      <text x="322" y="211" transform="rotate(-28 322 211)" fill="#374151" font-size="14" font-weight="600" letter-spacing="1" font-family="Segoe UI, sans-serif">LAWYER</text>
    </svg>
  `;

  const sidebarHelpIllustration = `
    <svg viewBox="0 0 140 94" fill="none" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="70" cy="84" rx="48" ry="6" fill="#d8dde4"/>
      <rect x="26" y="20" width="44" height="52" rx="3" transform="rotate(-14 26 20)" fill="#ffffff" stroke="#d0d7de"/>
      <line x1="34" y1="32" x2="62" y2="25" stroke="#cbd5e1" stroke-width="2"/>
      <line x1="36" y1="40" x2="64" y2="33" stroke="#cbd5e1" stroke-width="2"/>
      <rect x="66" y="10" width="46" height="56" rx="3" transform="rotate(11 66 10)" fill="#ffffff" stroke="#d0d7de"/>
      <circle cx="88" cy="28" r="8" fill="#cbd5e1"/>
      <path d="M88 28 L88 20 A8 8 0 0 1 95 31 Z" fill="#64748b"/>
      <path d="M38 34 L58 34 L63 40 L102 40 C104 40 105 41 105 43 L100 77 C99.5 79 98 80 96 80 L43 80 C41 80 39.5 79 39 77 L35 37 C34.8 35 36 34 38 34 Z" fill="#2c384a"/>
    </svg>
  `;

  const headerWaveBg = `
    <svg viewBox="0 0 1200 140" preserveAspectRatio="none" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <path d="M0,120 C220,20 420,150 680,65 C890,-5 1040,95 1200,35 L1200,140 L0,140 Z" fill="rgba(255,255,255,0.12)"/>
      <path d="M0,95 C260,150 480,10 760,85 C960,140 1080,40 1200,70 L1200,140 L0,140 Z" fill="rgba(255,255,255,0.09)"/>
      <path d="M180,0 C340,95 560,120 790,30 C940,-20 1090,35 1200,15" stroke="rgba(255,255,255,0.18)" stroke-width="1.5" fill="none"/>
      <path d="M120,10 C310,110 530,135 830,45 C980,0 1100,50 1200,28" stroke="rgba(255,255,255,0.12)" stroke-width="1" fill="none"/>
    </svg>
  `;

  const navIcons = {
    scales: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18"/><path d="M5 7h14"/><path d="M3 14l2-7 2 7a2 2 0 0 1-4 0z"/><path d="M17 14l2-7 2 7a2 2 0 0 1-4 0z"/><path d="M8 21h8"/></svg>`,
    search: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`,
    megaphone: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/></svg>`,
    list: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>`,
    opinion: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><line x1="8" y1="9" x2="16" y2="9"/><line x1="8" y1="13" x2="13" y2="13"/></svg>`,
    edit: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>`
  };

  const actionIcons = {
    eye: `<span class="icon-eye-circle" title="View Details"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg></span>`,
    pencil: `<svg width="14" height="14" viewBox="0 0 24 24" fill="#2563eb"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1.003 1.003 0 0 0 0-1.42l-2.34-2.34a1.003 1.003 0 0 0-1.42 0l-1.83 1.83 3.75 3.75 1.84-1.82z"/></svg>`,
    trash: `<svg width="14" height="14" viewBox="0 0 24 24" fill="#dc2626"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>`,
    download: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#138c6a" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`
  };

  return {
    brandLogo,
    loginIllustration,
    sidebarHelpIllustration,
    headerWaveBg,
    navIcons,
    actionIcons
  };
})();
