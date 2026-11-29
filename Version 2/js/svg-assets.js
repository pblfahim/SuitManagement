window.PBL_SVG = (function () {
  function brandLogo(compact, lightText) {
    const height = compact ? 38 : 48;
    const bengaliSize = compact ? 11.5 : 14;
    const engSize = compact ? 10.5 : 13.5;
    const emblemSize = compact ? 34 : 44;
    const strokeCol = lightText ? "#ffffff" : "#0b6b41";
    const textCol = lightText ? "#ffffff" : "#0b6b41";
    const fillBg = lightText ? "rgba(255,255,255,0.12)" : "#ffffff";
    const innerFill = lightText ? "rgba(255,255,255,0.22)" : "rgba(11,107,65,0.14)";
    const badgeFill = lightText ? "#ffffff" : "#0b6b41";
    const badgeText = lightText ? "#0b6b41" : "#ffffff";

    return `
      <div class="d-inline-flex align-items-center gap-2 text-start">
        <svg width="${emblemSize}" height="${emblemSize}" viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="29" stroke="${strokeCol}" stroke-width="2.5" fill="${fillBg}"/>
          <circle cx="32" cy="32" r="22" stroke="${strokeCol}" stroke-width="1.5" stroke-opacity="0.7" fill="none"/>
          <path d="M32 11 L38 24 L52 24 L41 33 L45 47 L32 39 L19 47 L23 33 L12 24 L26 24 Z" stroke="${strokeCol}" stroke-width="1.8" fill="${innerFill}"/>
          <circle cx="32" cy="31" r="6.8" fill="${badgeFill}"/>
          <text x="32" y="33.8" text-anchor="middle" fill="${badgeText}" font-size="7" font-weight="800" font-family="sans-serif">PB</text>
        </svg>
        <div style="line-height:1.18;color:${textCol};min-height:${height}px;display:flex;flex-direction:column;justify-content:center;">
          <div style="font-size:${bengaliSize}px;font-weight:700;letter-spacing:0.01em;">পূবালী ব্যাংক পিএলসি.</div>
          <div style="font-size:${engSize}px;font-weight:800;letter-spacing:0.03em;">PUBALI BANK PLC.</div>
        </div>
      </div>
    `;
  }

  const loginIllustration = `
    <svg viewBox="0 0 360 220" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Legal scales and banking dossier illustration">
      <defs>
        <linearGradient id="cardGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="rgba(255,255,255,0.20)"/>
          <stop offset="100%" stop-color="rgba(255,255,255,0.06)"/>
        </linearGradient>
      </defs>
      <!-- Ambient rings -->
      <circle cx="180" cy="110" r="96" stroke="rgba(255,255,255,0.14)" stroke-width="1.5" stroke-dasharray="5 5"/>
      <circle cx="180" cy="110" r="68" fill="rgba(255,255,255,0.07)"/>

      <!-- Central Glass Legal Card -->
      <rect x="64" y="34" width="232" height="152" rx="16" fill="url(#cardGrad)" stroke="rgba(255,255,255,0.28)" stroke-width="1.5"/>
      <rect x="82" y="52" width="76" height="10" rx="5" fill="rgba(255,255,255,0.35)"/>
      <rect x="82" y="70" width="120" height="7" rx="3.5" fill="rgba(255,255,255,0.2)"/>

      <!-- Scales of Justice Icon Badge -->
      <rect x="224" y="48" width="52" height="52" rx="12" fill="rgba(251,191,36,0.22)" stroke="rgba(251,191,36,0.65)" stroke-width="1.4"/>
      <path d="M250 58V88M236 66H264M236 66L230 80C230 83 233 85 236 85C239 85 242 83 242 80L236 66ZM264 66L258 80C258 83 261 85 264 85C267 85 270 83 270 80L264 66ZM242 88H258" stroke="#fcd34d" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>

      <!-- Metric Mini Bars inside Card -->
      <rect x="82" y="98" width="196" height="32" rx="8" fill="rgba(15,23,42,0.22)" stroke="rgba(255,255,255,0.12)"/>
      <circle cx="98" cy="114" r="6" fill="#34d399"/>
      <rect x="112" y="109" width="84" height="5" rx="2.5" fill="rgba(255,255,255,0.72)"/>
      <rect x="112" y="118" width="54" height="4" rx="2" fill="rgba(255,255,255,0.35)"/>
      <rect x="224" y="108" width="42" height="12" rx="6" fill="rgba(52,211,153,0.25)"/>

      <rect x="82" y="138" width="196" height="32" rx="8" fill="rgba(15,23,42,0.16)" stroke="rgba(255,255,255,0.1)"/>
      <circle cx="98" cy="154" r="6" fill="#fbbf24"/>
      <rect x="112" y="149" width="96" height="5" rx="2.5" fill="rgba(255,255,255,0.62)"/>
      <rect x="112" y="158" width="64" height="4" rx="2" fill="rgba(255,255,255,0.3)"/>
      <rect x="224" y="148" width="42" height="12" rx="6" fill="rgba(251,191,36,0.25)"/>
    </svg>
  `;

  const sidebarHelpIllustration = `
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0b6b41" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
      <polyline points="14 2 14 8 20 8"></polyline>
      <line x1="16" y1="13" x2="8" y2="13"></line>
      <line x1="16" y1="17" x2="8" y2="17"></line>
      <polyline points="10 9 9 9 8 9"></polyline>
    </svg>
  `;

  const navIcons = {
    scales: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18"/><path d="M5 7h14"/><path d="M3 14l2-7 2 7a2 2 0 0 1-4 0z"/><path d="M17 14l2-7 2 7a2 2 0 0 1-4 0z"/><path d="M8 21h8"/></svg>`,
    search: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`,
    megaphone: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`,
    officers: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
    lawyers: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>`,
    list: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>`,
    opinion: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><line x1="8" y1="9" x2="16" y2="9"/><line x1="8" y1="13" x2="13" y2="13"/></svg>`,
    edit: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>`,
    swap: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>`
  };

  const actionIcons = {
    eye: `<span class="icon-eye-circle" title="View Dossier"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg></span>`,
    pencil: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>`,
    trash: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#dc2626" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>`,
    download: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#0b6b41" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`
  };

  return {
    brandLogo,
    loginIllustration,
    sidebarHelpIllustration,
    navIcons,
    actionIcons
  };
})();
