/**
 * StaticQR — Static QR Code Generator
 * Instant Browser Generation • No Backend • Never Expires
 */

document.addEventListener('DOMContentLoaded', () => {
  // Scroll active mobile tool pill into view cleanly
  const activeNavPill = document.querySelector('[data-nav-pill][aria-current="page"]');
  if (activeNavPill && typeof activeNavPill.scrollIntoView === 'function') {
    activeNavPill.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'instant' });
  }

  // FAQ Accordions (available on hub, generator, and guide pages)
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(item => {
    const questionBtn = item.querySelector('.faq-question');
    const answerPanel = item.querySelector('.faq-answer');
    const chevron = item.querySelector('.faq-chevron');
    if (!questionBtn || !answerPanel) return;

    questionBtn.addEventListener('click', () => {
      const isExpanded = questionBtn.getAttribute('aria-expanded') === 'true';
      questionBtn.setAttribute('aria-expanded', String(!isExpanded));
      answerPanel.classList.toggle('hidden', isExpanded);
      if (chevron) {
        chevron.classList.toggle('rotate-180', !isExpanded);
      }
    });
  });

  // Exit early if current page has no QR generator canvas (e.g., Hub or Comparison Guide)
  const qrCanvasContainer = document.getElementById('qr-canvas-container');
  if (!qrCanvasContainer) return;

  const qrType = document.body.getAttribute('data-qr-type') || 'url';

  const state = {
    currentType: qrType,
    dataPayload: 'https://static-qr-generator-one.vercel.app',
    options: {
      width: 260,
      height: 260,
      type: 'canvas',
      data: 'https://static-qr-generator-one.vercel.app',
      margin: 1,
      qrOptions: {
        typeNumber: 0,
        mode: 'Byte',
        errorCorrectionLevel: 'M'
      },
      imageOptions: {
        hideBackgroundDots: true,
        imageSize: 0.35,
        margin: 4,
        crossOrigin: 'anonymous'
      },
      dotsOptions: {
        color: '#09090b',
        type: 'square'
      },
      backgroundOptions: {
        color: '#ffffff'
      },
      cornersSquareOptions: {
        color: '#09090b',
        type: 'square'
      },
      cornersDotOptions: {
        color: '#09090b',
        type: 'square'
      }
    },
    logoUrl: null,
    exportResolution: 1024
  };

  // Preview & Status DOM Elements
  const payloadBytesBadge = document.getElementById('payload-bytes-badge');
  const qrTypeBadge = document.getElementById('qr-type-badge');
  const scannabilityBadge = document.getElementById('scannability-badge');
  const previewHintText = document.getElementById('preview-hint-text');
  const clearFormBtn = document.getElementById('clear-form-btn');
  const contrastWarning = document.getElementById('contrast-warning');
  const contrastRatioText = document.getElementById('contrast-ratio-text');
  const toastElement = document.getElementById('toast');
  const toastMessage = document.getElementById('toast-message');

  // Specific Page Inputs (only those belonging to the current separate page exist in DOM)
  const urlInput = document.getElementById('input-url');
  const wifiSsid = document.getElementById('wifi-ssid');
  const wifiPassword = document.getElementById('wifi-password');
  const wifiEncryption = document.getElementById('wifi-encryption');
  const wifiHidden = document.getElementById('wifi-hidden');
  const toggleWifiPassword = document.getElementById('toggle-wifi-password');
  const eyeIconOpen = document.getElementById('eye-icon-open');
  const eyeIconClosed = document.getElementById('eye-icon-closed');

  const upiId = document.getElementById('upi-id');
  const upiName = document.getElementById('upi-name');
  const upiAmount = document.getElementById('upi-amount');
  const upiNote = document.getElementById('upi-note');

  const vcardFirst = document.getElementById('vcard-first');
  const vcardLast = document.getElementById('vcard-last');
  const vcardPhone = document.getElementById('vcard-phone');
  const vcardEmail = document.getElementById('vcard-email');
  const vcardCompany = document.getElementById('vcard-company');
  const vcardTitle = document.getElementById('vcard-title');
  const vcardUrl = document.getElementById('vcard-url');

  const textInput = document.getElementById('input-text');
  const charCounter = document.getElementById('char-counter');
  const densityWarning = document.getElementById('density-warning');

  const whatsappPhone = document.getElementById('whatsapp-phone');
  const whatsappMessage = document.getElementById('whatsapp-message');

  const reviewUrl = document.getElementById('review-url');

  // Styling Controls
  const fgColorPicker = document.getElementById('fg-color');
  const fgColorHex = document.getElementById('fg-color-hex');
  const bgColorPicker = document.getElementById('bg-color');
  const bgColorHex = document.getElementById('bg-color-hex');
  const ecSelector = document.getElementById('ec-level');
  const marginSlider = document.getElementById('margin-slider');
  const marginValue = document.getElementById('margin-value');
  const dotsTypeSelect = document.getElementById('dots-type');
  const cornersSquareSelect = document.getElementById('corners-square-type');
  const logoUploadInput = document.getElementById('logo-upload');
  const removeLogoBtn = document.getElementById('remove-logo-btn');
  const logoPreviewWrapper = document.getElementById('logo-preview-wrapper');
  const logoPreviewImg = document.getElementById('logo-preview-img');
  const logoUploadPrompt = document.getElementById('logo-upload-prompt');
  const dropZone = document.getElementById('drop-zone');
  const logoNotification = document.getElementById('logo-notification');

  // Export Controls
  const resolutionSelector = document.getElementById('resolution-selector');
  const downloadPngBtn = document.getElementById('download-png-btn');
  const downloadSvgBtn = document.getElementById('download-svg-btn');
  const copyClipboardBtn = document.getElementById('copy-clipboard-btn');

  let qrCode = null;
  let updateTimeout = null;

  function initQrInstance() {
    if (qrCode) return true;
    if (typeof window.QRCodeStyling !== 'function') return false;
    try {
      qrCode = new window.QRCodeStyling(state.options);
      qrCode.append(qrCanvasContainer);
      return true;
    } catch (err) {
      console.error('Failed to initialize QRCodeStyling:', err);
      return false;
    }
  }

  // Color contrast helpers
  function hexToRgb(hex) {
    let cleanHex = hex.replace('#', '').trim();
    if (cleanHex.length === 3) {
      cleanHex = cleanHex.split('').map(c => c + c).join('');
    }
    const num = parseInt(cleanHex, 16);
    return {
      r: (num >> 16) & 255,
      g: (num >> 8) & 255,
      b: num & 255
    };
  }

  function getLuminance(hex) {
    try {
      const { r, g, b } = hexToRgb(hex);
      const [rs, gs, bs] = [r, g, b].map(v => {
        const c = v / 255;
        return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
      });
      return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
    } catch {
      return 0;
    }
  }

  function calculateContrastRatio(fgHex, bgHex) {
    const lum1 = getLuminance(fgHex);
    const lum2 = getLuminance(bgHex);
    const brightest = Math.max(lum1, lum2);
    const darkest = Math.min(lum1, lum2);
    return (brightest + 0.05) / (darkest + 0.05);
  }

  function updateContrastWarning() {
    const fg = state.options.dotsOptions.color;
    const bg = state.options.backgroundOptions.color;
    const lumFg = getLuminance(fg);
    const lumBg = getLuminance(bg);
    const ratio = calculateContrastRatio(fg, bg);
    const isInverted = lumFg > lumBg;

    if (contrastRatioText) {
      contrastRatioText.textContent = `${ratio.toFixed(1)}:1`;
    }

    if (ratio < 3.5 || isInverted) {
      if (contrastWarning) contrastWarning.classList.remove('hidden');
      if (scannabilityBadge) {
        scannabilityBadge.className = 'inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200';
        scannabilityBadge.textContent = 'Suboptimal Contrast';
      }
    } else {
      if (contrastWarning) contrastWarning.classList.add('hidden');
      if (scannabilityBadge) {
        scannabilityBadge.className = 'inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200';
        scannabilityBadge.textContent = 'High Scannability';
      }
    }
  }

  function escapeWifi(str) {
    if (!str) return '';
    return str.replace(/([\\;,:"])/g, '\\$1');
  }

  // Payload Builders
  function buildUrlPayload() {
    let url = urlInput ? urlInput.value.trim() : '';
    if (!url) return 'https://static-qr-generator-one.vercel.app';
    if (!/^https?:\/\//i.test(url) && !/^mailto:/i.test(url) && !/^tel:/i.test(url)) {
      url = 'https://' + url;
    }
    return url;
  }

  function buildWifiPayload() {
    const ssid = wifiSsid ? wifiSsid.value.trim() : '';
    const pwd = wifiPassword ? wifiPassword.value : '';
    const enc = wifiEncryption ? wifiEncryption.value : 'WPA';
    const hidden = wifiHidden ? wifiHidden.checked : false;

    if (!ssid) return 'WIFI:T:WPA;S:MyWiFi;P:Password123;;';
    if (enc === 'nopass') {
      return `WIFI:T:nopass;S:${escapeWifi(ssid)};H:${hidden ? 'true' : 'false'};;`;
    }
    return `WIFI:T:${enc};S:${escapeWifi(ssid)};P:${escapeWifi(pwd)};H:${hidden ? 'true' : 'false'};;`;
  }

  function buildUpiPayload() {
    const pa = upiId ? upiId.value.trim() : '';
    const pn = upiName ? upiName.value.trim() : '';
    const am = upiAmount ? upiAmount.value.trim() : '';
    const tn = upiNote ? upiNote.value.trim() : '';

    if (!pa) return 'upi://pay?pa=merchant@upi&pn=Store&cu=INR';

    let upiUrl = `upi://pay?pa=${encodeURIComponent(pa)}&pn=${encodeURIComponent(pn || 'Payee')}&cu=INR`;
    if (am && parseFloat(am) > 0) {
      upiUrl += `&am=${encodeURIComponent(parseFloat(am).toFixed(2))}`;
    }
    if (tn) {
      upiUrl += `&tn=${encodeURIComponent(tn)}`;
    }
    return upiUrl;
  }

  function hasUserInput() {
    const textInputs = document.querySelectorAll('input.qr-input:not([type="checkbox"]), textarea.qr-input');
    for (const el of textInputs) {
      if (el.value && el.value.trim().length > 0) return true;
    }
    return false;
  }

  function buildVcardPayload() {
    const first = vcardFirst ? vcardFirst.value.trim() : '';
    const last = vcardLast ? vcardLast.value.trim() : '';
    const phone = vcardPhone ? vcardPhone.value.trim() : '';
    const email = vcardEmail ? vcardEmail.value.trim() : '';
    const company = vcardCompany ? vcardCompany.value.trim() : '';
    const title = vcardTitle ? vcardTitle.value.trim() : '';
    const website = vcardUrl ? vcardUrl.value.trim() : '';

    // Sample preview when all fields are empty
    if (!first && !last && !phone && !email && !company && !title && !website) {
      return [
        'BEGIN:VCARD',
        'VERSION:3.0',
        'N:Morgan;Alex;;;',
        'FN:Alex Morgan',
        'ORG:Acme Studio',
        'TITLE:Product Designer',
        'TEL;TYPE=CELL,VOICE:+1 (555) 234-5678',
        'EMAIL;TYPE=INTERNET:alex@example.com',
        'URL:https://example.com',
        'END:VCARD'
      ].join('\n');
    }

    const fullName = `${first} ${last}`.trim();
    const lines = [
      'BEGIN:VCARD',
      'VERSION:3.0'
    ];
    if (first || last) {
      lines.push(`N:${last};${first};;;`);
      lines.push(`FN:${fullName}`);
    } else if (company) {
      lines.push(`FN:${company}`);
    } else {
      lines.push('FN:Contact');
    }

    if (company) lines.push(`ORG:${company}`);
    if (title) lines.push(`TITLE:${title}`);
    if (phone) lines.push(`TEL;TYPE=CELL,VOICE:${phone}`);
    if (email) lines.push(`EMAIL;TYPE=INTERNET:${email}`);
    if (website) {
      let web = website;
      if (!/^https?:\/\//i.test(web)) web = 'https://' + web;
      lines.push(`URL:${web}`);
    }
    lines.push('END:VCARD');
    return lines.join('\n');
  }

  function buildTextPayload() {
    const text = textInput ? textInput.value : '';
    return text.trim() ? text : 'Scan this static QR code.';
  }

  function buildWhatsappPayload() {
    const phone = whatsappPhone ? whatsappPhone.value.replace(/[^0-9]/g, '') : '';
    const msg = whatsappMessage ? whatsappMessage.value.trim() : '';
    if (!phone) return 'https://wa.me/919876543210?text=Hello%20there!';
    let url = `https://wa.me/${phone}`;
    if (msg) {
      url += `?text=${encodeURIComponent(msg)}`;
    }
    return url;
  }

  function buildReviewPayload() {
    let url = reviewUrl ? reviewUrl.value.trim() : '';
    if (!url) return 'https://search.google.com/local/writereview?placeid=ChIJN1t_tDeuEmsRUsoyG83frY4';
    if (!/^https?:\/\//i.test(url)) {
      url = 'https://' + url;
    }
    return url;
  }

  function getCurrentPayload() {
    switch (state.currentType) {
      case 'url': return buildUrlPayload();
      case 'wifi': return buildWifiPayload();
      case 'upi': return buildUpiPayload();
      case 'vcard': return buildVcardPayload();
      case 'text': return buildTextPayload();
      case 'whatsapp': return buildWhatsappPayload();
      case 'review': return buildReviewPayload();
      default: return 'https://static-qr-generator-one.vercel.app';
    }
  }

  function updateQrCode() {
    clearTimeout(updateTimeout);
    updateTimeout = setTimeout(() => {
      const payload = getCurrentPayload();
      state.dataPayload = payload;
      state.options.data = payload;

      const byteLen = new TextEncoder().encode(payload).length;
      if (payloadBytesBadge) {
        payloadBytesBadge.textContent = `${byteLen} bytes`;
      }

      if (qrTypeBadge) {
        const typeLabels = {
          url: 'Website URL',
          wifi: 'Wi-Fi Login',
          upi: 'UPI Payment',
          vcard: 'vCard 3.0',
          text: 'Plain Text',
          whatsapp: 'WhatsApp Chat',
          review: 'Google Review'
        };
        qrTypeBadge.textContent = typeLabels[state.currentType] || 'Static QR';
      }

      if (state.currentType === 'text' && textInput) {
        const length = (textInput.value || '').length;
        if (charCounter) charCounter.textContent = `${length} / 1,000 characters`;
        if (densityWarning) {
          densityWarning.classList.toggle('hidden', length <= 300);
        }
      }

      const userHasInput = hasUserInput();
      if (previewHintText) {
        previewHintText.textContent = userHasInput
          ? 'Live QR — updates as you type'
          : 'Sample preview — start typing to customize';
      }
      if (clearFormBtn) {
        clearFormBtn.classList.toggle('hidden', !userHasInput);
        clearFormBtn.classList.toggle('inline-flex', userHasInput);
      }

      updateContrastWarning();

      if (initQrInstance() && qrCode) {
        qrCode.update(state.options);
      }
    }, 60);
  }

  function trackEvent(name, params = {}) {
    if (typeof window.va === 'function') {
      window.va('event', { name, data: params });
    }
    if (typeof window.gtag === 'function') {
      window.gtag('event', name, params);
    }
  }

  // URL Quick Helpers
  document.querySelectorAll('.protocol-helper').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      if (!urlInput) return;
      const prefix = btn.getAttribute('data-prefix') || 'https://';
      let val = (urlInput.value || '').trim();
      val = val.replace(/^https?:\/\//i, '');
      urlInput.value = prefix + val;
      urlInput.focus();
      updateQrCode();
    });
  });

  // Wi-Fi Password Visibility Toggle
  if (toggleWifiPassword && wifiPassword) {
    toggleWifiPassword.addEventListener('click', () => {
      const isPassword = wifiPassword.type === 'password';
      wifiPassword.type = isPassword ? 'text' : 'password';
      if (eyeIconOpen) eyeIconOpen.classList.toggle('hidden', isPassword);
      if (eyeIconClosed) eyeIconClosed.classList.toggle('hidden', !isPassword);
      toggleWifiPassword.setAttribute('aria-label', isPassword ? 'Hide password' : 'Show password');
    });
  }

  // Real-time listener for all form inputs
  document.querySelectorAll('.qr-input').forEach(input => {
    input.addEventListener('input', updateQrCode);
    input.addEventListener('change', updateQrCode);
  });

  // Clear all form fields cleanly
  if (clearFormBtn) {
    clearFormBtn.addEventListener('click', () => {
      document.querySelectorAll('input.qr-input:not([type="checkbox"]), textarea.qr-input').forEach(el => {
        el.value = '';
      });
      document.querySelectorAll('input.qr-input[type="checkbox"]').forEach(el => {
        el.checked = false;
      });
      updateQrCode();
      showToast('Fields cleared', 'info');
    });
  }

  // Color Pickers & Hex Inputs
  function syncFgColor(color) {
    if (fgColorPicker) fgColorPicker.value = color;
    if (fgColorHex) fgColorHex.value = color.toUpperCase();
    state.options.dotsOptions.color = color;
    state.options.cornersSquareOptions.color = color;
    state.options.cornersDotOptions.color = color;
    updateQrCode();
  }

  function syncBgColor(color) {
    if (bgColorPicker) bgColorPicker.value = color;
    if (bgColorHex) bgColorHex.value = color.toUpperCase();
    state.options.backgroundOptions.color = color;
    updateQrCode();
  }

  if (fgColorPicker) fgColorPicker.addEventListener('input', (e) => syncFgColor(e.target.value));
  if (fgColorHex) {
    fgColorHex.addEventListener('input', (e) => {
      let val = e.target.value.trim();
      if (!val.startsWith('#')) val = '#' + val;
      if (/^#[0-9A-Fa-f]{6}$/.test(val)) syncFgColor(val);
    });
  }

  if (bgColorPicker) bgColorPicker.addEventListener('input', (e) => syncBgColor(e.target.value));
  if (bgColorHex) {
    bgColorHex.addEventListener('input', (e) => {
      let val = e.target.value.trim();
      if (!val.startsWith('#')) val = '#' + val;
      if (/^#[0-9A-Fa-f]{6}$/.test(val)) syncBgColor(val);
    });
  }

  document.querySelectorAll('.preset-fg').forEach(btn => {
    btn.addEventListener('click', () => syncFgColor(btn.getAttribute('data-color')));
  });
  document.querySelectorAll('.preset-bg').forEach(btn => {
    btn.addEventListener('click', () => syncBgColor(btn.getAttribute('data-color')));
  });

  if (ecSelector) {
    ecSelector.addEventListener('change', (e) => {
      state.options.qrOptions.errorCorrectionLevel = e.target.value;
      updateQrCode();
    });
  }

  if (marginSlider) {
    marginSlider.addEventListener('input', (e) => {
      const val = parseInt(e.target.value, 10);
      if (marginValue) marginValue.textContent = String(val);
      state.options.margin = val;
      updateQrCode();
    });
  }

  if (dotsTypeSelect) {
    dotsTypeSelect.addEventListener('change', (e) => {
      state.options.dotsOptions.type = e.target.value;
      updateQrCode();
    });
  }

  if (cornersSquareSelect) {
    cornersSquareSelect.addEventListener('change', (e) => {
      const type = e.target.value;
      state.options.cornersSquareOptions.type = type;
      state.options.cornersDotOptions.type = type === 'dot' ? 'dot' : 'square';
      updateQrCode();
    });
  }

  if (resolutionSelector) {
    resolutionSelector.addEventListener('change', (e) => {
      state.exportResolution = parseInt(e.target.value, 10);
    });
  }

  // Logo Upload & Drag-and-Drop
  function applyLogo(dataUrl) {
    state.logoUrl = dataUrl;
    state.options.image = dataUrl;
    state.options.qrOptions.errorCorrectionLevel = 'H';
    if (ecSelector) ecSelector.value = 'H';

    if (logoPreviewImg) logoPreviewImg.src = dataUrl;
    if (logoUploadPrompt) logoUploadPrompt.classList.add('hidden');
    if (logoPreviewWrapper) {
      logoPreviewWrapper.classList.remove('hidden');
      logoPreviewWrapper.classList.add('flex');
    }
    if (logoNotification) {
      logoNotification.classList.remove('hidden');
      setTimeout(() => logoNotification.classList.add('hidden'), 5000);
    }

    showToast('Logo applied! Error correction set to High (30%)', 'info');
    updateQrCode();
  }

  function handleFile(file) {
    if (!file || !file.type.startsWith('image/')) {
      showToast('Please upload a valid image (PNG, JPG, SVG, WebP)', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => applyLogo(e.target.result);
    reader.readAsDataURL(file);
  }

  if (logoUploadInput) {
    logoUploadInput.addEventListener('change', (e) => {
      if (e.target.files && e.target.files[0]) {
        handleFile(e.target.files[0]);
      }
    });
  }

  if (dropZone && logoUploadInput) {
    dropZone.addEventListener('click', (e) => {
      if (e.target.closest('#remove-logo-btn')) return;
      logoUploadInput.click();
    });

    ['dragenter', 'dragover'].forEach(eventName => {
      dropZone.addEventListener(eventName, (e) => {
        e.preventDefault();
        e.stopPropagation();
        dropZone.classList.add('border-zinc-900', 'bg-zinc-100');
      });
    });

    ['dragleave', 'drop'].forEach(eventName => {
      dropZone.addEventListener(eventName, (e) => {
        e.preventDefault();
        e.stopPropagation();
        dropZone.classList.remove('border-zinc-900', 'bg-zinc-100');
      });
    });

    dropZone.addEventListener('drop', (e) => {
      const dt = e.dataTransfer;
      if (dt && dt.files && dt.files[0]) {
        handleFile(dt.files[0]);
      }
    });
  }

  if (removeLogoBtn) {
    removeLogoBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      state.logoUrl = null;
      delete state.options.image;
      if (logoUploadInput) logoUploadInput.value = '';
      if (logoPreviewWrapper) {
        logoPreviewWrapper.classList.add('hidden');
        logoPreviewWrapper.classList.remove('flex');
      }
      if (logoUploadPrompt) logoUploadPrompt.classList.remove('hidden');
      showToast('Logo removed', 'info');
      updateQrCode();
    });
  }

  // Preset Logos (SVG data URLs)
  const presetLogos = {
    web: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="%2309090b"><circle cx="12" cy="12" r="10" stroke="white" stroke-width="2"/><line x1="2" y1="12" x2="22" y2="12" stroke="white" stroke-width="2"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" fill="none" stroke="white" stroke-width="2"/></svg>`,
    wifi: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24"><rect width="24" height="24" rx="12" fill="%2309090b"/><path d="M5 12.55a11 11 0 0 1 14.08 0M1.42 9a16 16 0 0 1 21.16 0M8.53 16.11a6 6 0 0 1 6.95 0M12 20h.01" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>`,
    upi: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24"><rect width="24" height="24" rx="12" fill="%23059669"/><text x="12" y="16" fill="white" font-size="12" font-family="sans-serif" font-weight="bold" text-anchor="middle">₹</text></svg>`,
    scanme: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="80" height="40" viewBox="0 0 80 40"><rect width="80" height="40" rx="8" fill="%2309090b"/><text x="40" y="24" fill="white" font-size="11" font-family="sans-serif" font-weight="900" text-anchor="middle" letter-spacing="1">SCAN ME</text></svg>`,
    whatsapp: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24"><rect width="24" height="24" rx="12" fill="%2325D366"/><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91C2.13 13.66 2.59 15.36 3.45 16.86L2.05 22L7.3 20.63C8.75 21.41 10.38 21.83 12.04 21.83C17.5 21.83 21.95 17.38 21.95 11.92C21.95 6.46 17.5 2 12.04 2M12.04 20.15C10.56 20.15 9.11 19.76 7.85 19L7.55 18.82L4.43 19.64L5.26 16.59L5.07 16.29C4.24 14.97 3.8 13.47 3.8 11.91C3.8 7.37 7.5 3.67 12.05 3.67C16.6 3.67 20.3 7.37 20.3 11.92C20.29 16.46 16.59 20.15 12.04 20.15M16.57 14.07C16.32 13.94 15.1 13.34 14.88 13.26C14.65 13.18 14.49 13.14 14.32 13.39C14.16 13.63 13.69 14.19 13.55 14.35C13.41 14.51 13.27 14.54 13.02 14.41C12.78 14.29 11.99 14.03 11.05 13.19C10.32 12.54 9.83 11.73 9.69 11.49C9.55 11.24 9.68 11.11 9.8 10.99C9.91 10.88 10.05 10.7 10.17 10.56C10.29 10.42 10.33 10.32 10.41 10.15C10.49 9.99 10.45 9.85 10.39 9.73C10.33 9.61 9.84 8.4 9.63 7.91C9.43 7.43 9.23 7.5 9.08 7.49H8.61C8.45 7.49 8.18 7.55 7.95 7.8C7.72 8.05 7.07 8.66 7.07 9.88C7.07 11.11 7.97 12.3 8.1 12.46C8.22 12.63 9.87 15.17 12.39 16.26C14.91 17.35 14.91 16.99 15.36 16.95C15.81 16.91 16.82 16.35 17.03 15.78C17.23 15.21 17.23 14.72 17.17 14.62C17.11 14.52 16.82 14.39 16.57 14.07Z" fill="white"/></svg>`,
    google: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24"><rect width="24" height="24" rx="12" fill="%23ffffff"/><path d="M12 5c1.6 0 3 .6 4.1 1.7l3.1-3.1C17.3 1.8 14.8 1 12 1 7.5 1 3.7 3.6 1.9 7.3l3.7 2.9C6.5 7.3 9 5 12 5z" fill="%23EA4335"/><path d="M23.5 12.3c0-.8-.1-1.7-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5.1 3.7-8.8z" fill="%234285F4"/><path d="M5.6 14.8c-.2-.7-.4-1.5-.4-2.8s.2-2.1.4-2.8L1.9 6.3C.7 8.7 0 10.3 0 12s.7 3.3 1.9 5.7l3.7-2.9z" fill="%23FBBC05"/><path d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3 0-5.5-2.3-6.4-5.2L1.9 16C3.7 19.7 7.5 23 12 23z" fill="%2334A853"/></svg>`
  };

  document.querySelectorAll('.preset-logo-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-logo');
      if (presetLogos[key]) applyLogo(presetLogos[key]);
    });
  });

  // Styling Accordion
  const accordionHeader = document.getElementById('styling-accordion-header');
  const accordionBody = document.getElementById('styling-accordion-body');
  const accordionIcon = document.getElementById('styling-accordion-icon');

  if (accordionHeader && accordionBody) {
    accordionHeader.addEventListener('click', () => {
      const isExpanded = accordionHeader.getAttribute('aria-expanded') === 'true';
      accordionHeader.setAttribute('aria-expanded', String(!isExpanded));
      accordionBody.classList.toggle('hidden', isExpanded);
      if (accordionIcon) {
        accordionIcon.classList.toggle('rotate-180', !isExpanded);
      }
    });
  }

  // Toast Notification
  function showToast(message, type = 'success') {
    if (!toastElement || !toastMessage) return;
    toastMessage.textContent = message;

    const toastIcon = document.getElementById('toast-icon');
    if (toastIcon) {
      if (type === 'error') {
        toastIcon.innerHTML = `<svg class="w-5 h-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" width="20" height="20"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>`;
      } else if (type === 'info') {
        toastIcon.innerHTML = `<svg class="w-5 h-5 text-zinc-300" fill="none" stroke="currentColor" viewBox="0 0 24 24" width="20" height="20"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>`;
      } else {
        toastIcon.innerHTML = `<svg class="w-5 h-5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" width="20" height="20"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>`;
      }
    }

    toastElement.classList.remove('hidden', 'toast-leave');
    toastElement.classList.add('toast-enter');

    setTimeout(() => {
      toastElement.classList.remove('toast-enter');
      toastElement.classList.add('toast-leave');
      setTimeout(() => toastElement.classList.add('hidden'), 250);
    }, 2800);
  }

  // High-Resolution PNG Download
  if (downloadPngBtn) {
    const defaultBtnHtml = downloadPngBtn.innerHTML;
    downloadPngBtn.addEventListener('click', async () => {
      try {
        downloadPngBtn.disabled = true;
        downloadPngBtn.innerHTML = `
          <svg class="animate-spin h-4 w-4 text-white inline-block" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" width="16" height="16">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <span>Generating PNG...</span>
        `;

        const res = state.exportResolution || 1024;
        const highResQr = new window.QRCodeStyling({
          ...state.options,
          width: res,
          height: res
        });
        const filename = `staticqr-${state.currentType}-${res}px`;
        await highResQr.download({ name: filename, extension: 'png' });

        showToast(`Downloaded ${res}px PNG successfully!`, 'success');
        trackEvent('qr_download', { format: 'png', resolution: res, type: state.currentType });
      } catch (err) {
        console.error('PNG download error:', err);
        showToast('Error generating PNG. Please retry.', 'error');
      } finally {
        downloadPngBtn.disabled = false;
        downloadPngBtn.innerHTML = defaultBtnHtml;
      }
    });
  }

  // Vector SVG Download
  if (downloadSvgBtn) {
    const defaultSvgHtml = downloadSvgBtn.innerHTML;
    downloadSvgBtn.addEventListener('click', async () => {
      try {
        downloadSvgBtn.disabled = true;
        downloadSvgBtn.innerHTML = `<span>Generating...</span>`;

        const svgQr = new window.QRCodeStyling({
          ...state.options,
          type: 'svg',
          width: 1024,
          height: 1024
        });
        await svgQr.download({ name: `staticqr-${state.currentType}-vector`, extension: 'svg' });

        showToast('Downloaded clean vector SVG!', 'success');
        trackEvent('qr_download', { format: 'svg', type: state.currentType });
      } catch (err) {
        console.error('SVG download error:', err);
        showToast('Error generating SVG. Please retry.', 'error');
      } finally {
        downloadSvgBtn.disabled = false;
        downloadSvgBtn.innerHTML = defaultSvgHtml;
      }
    });
  }

  // Copy to Clipboard
  if (copyClipboardBtn) {
    copyClipboardBtn.addEventListener('click', async () => {
      try {
        copyClipboardBtn.disabled = true;
        if (!qrCode) throw new Error('QR generator not ready');

        const blob = await qrCode.getRawData('png');
        if (!blob) throw new Error('Failed to retrieve image data');

        if (navigator.clipboard && window.ClipboardItem) {
          await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
          showToast('QR Code copied to clipboard!', 'success');
          trackEvent('qr_copy_clipboard', { type: state.currentType });
        } else {
          throw new Error('Clipboard API not supported in this browser');
        }
      } catch (err) {
        console.warn('Clipboard write error:', err);
        showToast('Direct image copy not supported here. Use Download PNG.', 'info');
      } finally {
        copyClipboardBtn.disabled = false;
      }
    });
  }

  // Initial render
  initQrInstance();
  updateQrCode();
});
