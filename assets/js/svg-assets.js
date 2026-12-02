window.PBL_SVG = (function () {
  function brandLogo(compact, lightText) {
    const src = lightText
      ? "assets/images/pubali-bank-logo-white.svg"
      : "assets/images/pubali-bank-logo.svg";
    const height = compact ? 36 : 46;
    const cls = compact ? "sidebar-brand-logo" : "login-brand-logo";
    return `<img src="${src}" alt="Pubali Bank PLC." class="${cls}" style="height:${height}px;width:auto;max-width:100%;object-fit:contain;">`;
  }

  const loginIllustration = `
    <svg viewBox="0 0 380 230" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Legal scales and banking glass dossier illustration">
      <defs>
        <linearGradient id="glassCardGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="rgba(255,255,255,0.28)"/>
          <stop offset="100%" stop-color="rgba(255,255,255,0.07)"/>
        </linearGradient>
        <linearGradient id="glowOrb" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#34d399" stop-opacity="0.38"/>
          <stop offset="100%" stop-color="#06b6d4" stop-opacity="0.1"/>
        </linearGradient>
      </defs>
      <circle cx="190" cy="115" r="102" fill="url(#glowOrb)"/>
      <circle cx="190" cy="115" r="96" stroke="rgba(255,255,255,0.18)" stroke-width="1.4" stroke-dasharray="5 5"/>

      <!-- Back Floating Card -->
      <rect x="46" y="48" width="140" height="96" rx="16" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.2)"/>

      <!-- Main Central Glass Dossier Card -->
      <rect x="74" y="34" width="236" height="160" rx="18" fill="url(#glassCardGrad)" stroke="rgba(255,255,255,0.42)" stroke-width="1.5"/>
      <rect x="94" y="54" width="84" height="10" rx="5" fill="rgba(255,255,255,0.45)"/>
      <rect x="94" y="72" width="122" height="7" rx="3.5" fill="rgba(255,255,255,0.24)"/>

      <!-- Scales of Justice Icon Badge -->
      <rect x="234" y="48" width="54" height="54" rx="14" fill="rgba(251,191,36,0.22)" stroke="rgba(251,191,36,0.72)" stroke-width="1.4"/>
      <path d="M261 59V89M247 67H275M247 67L241 81C241 84 244 86 247 86C250 86 253 84 253 81L247 67ZM275 67L269 81C269 84 272 86 275 86C278 86 281 84 281 81L275 67ZM253 89H269" stroke="#fde68a" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>

      <!-- Metric Glass Bars -->
      <rect x="94" y="102" width="196" height="34" rx="10" fill="rgba(15,23,42,0.22)" stroke="rgba(255,255,255,0.18)"/>
      <circle cx="112" cy="119" r="6.5" fill="#34d399"/>
      <rect x="126" y="114" width="86" height="5" rx="2.5" fill="rgba(255,255,255,0.82)"/>
      <rect x="126" y="123" width="54" height="4" rx="2" fill="rgba(255,255,255,0.4)"/>
      <rect x="236" y="113" width="40" height="12" rx="6" fill="rgba(52,211,153,0.32)"/>

      <rect x="94" y="144" width="196" height="34" rx="10" fill="rgba(15,23,42,0.16)" stroke="rgba(255,255,255,0.14)"/>
      <circle cx="112" cy="161" r="6.5" fill="#fbbf24"/>
      <rect x="126" y="156" width="96" height="5" rx="2.5" fill="rgba(255,255,255,0.72)"/>
      <rect x="126" y="165" width="64" height="4" rx="2" fill="rgba(255,255,255,0.35)"/>
      <rect x="236" y="155" width="40" height="12" rx="6" fill="rgba(251,191,36,0.32)"/>
    </svg>
  `;

  const sidebarHelpIllustration = `
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0b6b41" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
      <polyline points="14 2 14 8 20 8"></polyline>
      <line x1="16" y1="13" x2="8" y2="13"></line>
      <line x1="16" y1="17" x2="8" y2="17"></line>
      <polyline points="10 9 9 9 8 9"></polyline>
    </svg>
  `;

  const navIcons = {
    dashboard: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></svg>`,
    cases: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>`,
    alerts: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>`,
    court: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18"/><path d="M5 21V9"/><path d="M9 21V9"/><path d="M15 21V9"/><path d="M19 21V9"/><path d="M2 9h20L12 3 2 9z"/></svg>`,
    scales: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18"/><path d="M5 7h14"/><path d="M3 14l2-7 2 7a2 2 0 0 1-4 0z"/><path d="M17 14l2-7 2 7a2 2 0 0 1-4 0z"/><path d="M8 21h8"/></svg>`,
    create: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="12" y1="18" x2="12" y2="12"/><line x1="9" y1="15" x2="15" y2="15"/></svg>`,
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
