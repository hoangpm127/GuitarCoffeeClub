/* =============================================
   Guitar Coffee Club — App Logic v2
   ============================================= */
(function () {
  'use strict';

  /* ---------- helpers ---------- */
  const $ = (s, p) => (p || document).querySelector(s);
  const $$ = (s, p) => [...(p || document).querySelectorAll(s)];
  const app = $('#app');
  let screenHistory = [];
  let borrowInterval = null;
  let borrowSeconds = 0;

  /* ---------- Toast ---------- */
  function toast(msg) {
    let t = $('.toast');
    if (!t) {
      t = document.createElement('div');
      t.className = 'toast';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 2500);
  }

  /* ---------- Screen Navigation ---------- */
  function goTo(id) {
    const target = document.getElementById(id);
    if (!target) return;
    const current = $('.screen.active');
    if (current) {
      screenHistory.push(current.id);
      current.classList.remove('active');
      current.classList.add('exit-left');
      setTimeout(() => current.classList.remove('exit-left'), 450);
    }
    target.classList.add('active');
    updateNav(id);
  }

  function goBack(fallback) {
    const prev = screenHistory.pop() || fallback || 'screen-home';
    const current = $('.screen.active');
    if (current) {
      current.classList.remove('active');
    }
    const target = document.getElementById(prev);
    if (target) target.classList.add('active');
    updateNav(prev);
  }

  const navScreens = ['screen-home', 'screen-clubs', 'screen-checkin', 'screen-rental', 'screen-profile'];
  function updateNav(activeId) {
    $$('.bottom-nav').forEach(nav => {
      $$('.nav-item', nav).forEach(item => {
        const ds = item.dataset.screen;
        item.classList.toggle('active', ds === activeId);
      });
    });
  }

  /* ---------- Global data-screen / data-back handlers ---------- */
  app.addEventListener('click', function (e) {
    const screenEl = e.target.closest('[data-screen]');
    if (screenEl) {
      const id = screenEl.dataset.screen;
      if (id) goTo(id);
      return;
    }
    const backEl = e.target.closest('[data-back]');
    if (backEl) {
      goBack(backEl.dataset.back);
      return;
    }
  });

  /* ---------- Splash → Onboarding ---------- */
  setTimeout(() => goTo('screen-onboarding'), 2800);

  // Generate splash particles
  const pp = $('#splashParticles');
  if (pp) {
    for (let i = 0; i < 20; i++) {
      const d = document.createElement('div');
      d.className = 'particle';
      d.style.left = Math.random() * 100 + '%';
      d.style.top = Math.random() * 100 + '%';
      d.style.animationDelay = Math.random() * 3 + 's';
      pp.appendChild(d);
    }
  }

  /* ---------- Onboarding ---------- */
  let obIdx = 0;
  const btnObNext = $('#btnObNext');
  const btnObSkip = $('#btnObSkip');

  function updateSlide(idx) {
    $$('.ob-slide').forEach((s, i) => {
      s.classList.toggle('active', i === idx);
    });
    $$('.ob-dot').forEach((d, i) => {
      d.classList.toggle('active', i === idx);
    });
    if (idx >= 2) {
      if (btnObNext) {
        btnObNext.innerHTML = '<span>Bắt đầu</span><i class="fas fa-rocket"></i>';
      }
    }
  }

  if (btnObNext) {
    btnObNext.addEventListener('click', () => {
      if (obIdx < 2) {
        obIdx++;
        updateSlide(obIdx);
      } else {
        goTo('screen-login');
      }
    });
  }
  if (btnObSkip) {
    btnObSkip.addEventListener('click', () => goTo('screen-login'));
  }

  // Swipe support for onboarding
  let touchStartX = 0;
  const obSlides = $('#obSlides');
  if (obSlides) {
    obSlides.addEventListener('touchstart', e => {
      touchStartX = e.touches[0].clientX;
    }, { passive: true });
    obSlides.addEventListener('touchend', e => {
      const diff = touchStartX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 50) {
        if (diff > 0 && obIdx < 2) { obIdx++; updateSlide(obIdx); }
        else if (diff < 0 && obIdx > 0) { obIdx--; updateSlide(obIdx); }
      }
    }, { passive: true });
  }

  /* ---------- Login → OTP ---------- */
  const btnSendOTP = $('#btnSendOTP');
  if (btnSendOTP) {
    btnSendOTP.addEventListener('click', () => {
      const phone = $('#phoneInput');
      const val = phone ? phone.value.replace(/\s+/g, '') : '';
      if (val.length >= 9) {
        const display = '+84 ' + val.replace(/(\d{3})(\d{3})(\d+)/, '$1 $2 $3');
        const otpPhone = $('#otpPhone');
        if (otpPhone) otpPhone.textContent = display;
        goTo('screen-otp');
        startOtpTimer();
      } else {
        toast('Nhập đủ số điện thoại!');
      }
    });
  }

  /* ---------- OTP ---------- */
  const otpBoxes = $$('.otp-box');
  otpBoxes.forEach((box, i) => {
    box.addEventListener('input', () => {
      const v = box.value.replace(/[^0-9]/g, '');
      box.value = v;
      if (v && i < otpBoxes.length - 1) {
        otpBoxes[i + 1].focus();
      }
      box.classList.toggle('filled', !!v);
    });
    box.addEventListener('keydown', e => {
      if (e.key === 'Backspace' && !box.value && i > 0) {
        otpBoxes[i - 1].focus();
        otpBoxes[i - 1].value = '';
        otpBoxes[i - 1].classList.remove('filled');
      }
    });
  });

  const btnVerifyOTP = $('#btnVerifyOTP');
  if (btnVerifyOTP) {
    btnVerifyOTP.addEventListener('click', () => {
      const code = otpBoxes.map(b => b.value).join('');
      if (code.length === 6) {
        screenHistory = [];
        goTo('screen-home');
        toast('Đăng nhập thành công! 🎉');
      } else {
        toast('Nhập đủ 6 số!');
      }
    });
  }

  let otpTimerInterval;
  function startOtpTimer() {
    let sec = 60;
    const countdown = $('.countdown');
    const btnResend = $('#btnResendOTP');
    if (btnResend) btnResend.disabled = true;
    clearInterval(otpTimerInterval);
    otpTimerInterval = setInterval(() => {
      sec--;
      if (countdown) countdown.textContent = `(${sec}s)`;
      if (sec <= 0) {
        clearInterval(otpTimerInterval);
        if (countdown) countdown.textContent = '';
        if (btnResend) btnResend.disabled = false;
      }
    }, 1000);
  }

  const btnResendOTP = $('#btnResendOTP');
  if (btnResendOTP) {
    btnResendOTP.addEventListener('click', () => {
      if (!btnResendOTP.disabled) {
        startOtpTimer();
        toast('Đã gửi lại mã OTP');
      }
    });
  }

  /* ---------- CHECK-IN: 4-Step Flow ---------- */
  const btnSimCheckin = $('#btnSimCheckin');
  if (btnSimCheckin) {
    btnSimCheckin.addEventListener('click', () => {
      hide('checkinStep1');
      show('checkinStep2');
      toast('Check-in thành công! ✓');
    });
  }

  const btnScanGuitar = $('#btnScanGuitar');
  if (btnScanGuitar) {
    btnScanGuitar.addEventListener('click', () => {
      hide('checkinStep2');
      show('checkinStep3');
    });
  }

  const btnConfirmBorrow = $('#btnConfirmBorrow');
  if (btnConfirmBorrow) {
    btnConfirmBorrow.addEventListener('click', () => {
      hide('checkinStep3');
      show('checkinStep4');
      startBorrowTimer();
      toast('Đã mượn Yamaha C40 🎸');
    });
  }

  const btnReturnGuitar = $('#btnReturnGuitar');
  if (btnReturnGuitar) {
    btnReturnGuitar.addEventListener('click', () => {
      stopBorrowTimer();
      hide('checkinStep4');
      show('checkinStep1');
      toast('Đã trả đàn thành công! ✓');
    });
  }

  function show(id) {
    const el = document.getElementById(id);
    if (el) el.style.display = '';
  }
  function hide(id) {
    const el = document.getElementById(id);
    if (el) el.style.display = 'none';
  }

  function startBorrowTimer() {
    borrowSeconds = 0;
    const timerEl = $('#borrowTimer');
    clearInterval(borrowInterval);
    borrowInterval = setInterval(() => {
      borrowSeconds++;
      const m = String(Math.floor(borrowSeconds / 60)).padStart(2, '0');
      const s = String(borrowSeconds % 60).padStart(2, '0');
      if (timerEl) timerEl.textContent = m + ':' + s;
    }, 1000);
  }

  function stopBorrowTimer() {
    clearInterval(borrowInterval);
    borrowSeconds = 0;
  }

  /* ---------- RENTAL DETAIL: Gallery Thumbnails ---------- */
  app.addEventListener('click', function (e) {
    const thumb = e.target.closest('.rd-thumb');
    if (thumb) {
      const imgUrl = thumb.dataset.img;
      if (imgUrl) {
        const mainImg = $('#rdMainImg img');
        if (mainImg) mainImg.src = imgUrl;
        $$('.rd-thumb').forEach(t => t.classList.remove('active'));
        thumb.classList.add('active');
      }
    }
  });

  /* ---------- RENTAL DETAIL: Duration Selection + Dynamic Pricing ---------- */
  const depositAmount = 2000000;

  app.addEventListener('click', function (e) {
    const durOpt = e.target.closest('.dur-opt');
    if (durOpt) {
      $$('.dur-opt').forEach(d => d.classList.remove('active'));
      durOpt.classList.add('active');
      const months = parseInt(durOpt.dataset.months) || 1;
      const price = parseInt(durOpt.dataset.price) || 500000;
      const total = price + depositAmount;
      const sumDuration = $('#sumDuration');
      const sumRent = $('#sumRent');
      const sumTotal = $('#sumTotal');
      const btnTotalText = $('#btnTotalText');
      if (sumDuration) sumDuration.textContent = months + ' tháng';
      if (sumRent) sumRent.textContent = formatVND(price);
      if (sumTotal) sumTotal.textContent = formatVND(total);
      if (btnTotalText) btnTotalText.textContent = formatVND(total);
    }
  });

  function formatVND(n) {
    return n.toLocaleString('vi-VN') + 'đ';
  }

  /* ---------- RENTAL: Checkout ---------- */
  const btnCheckout = $('#btnCheckout');
  if (btnCheckout) {
    btnCheckout.addEventListener('click', () => {
      toast('Đã gửi yêu cầu thuê đàn! 📝');
      setTimeout(() => goTo('screen-my-rentals'), 800);
    });
  }

  /* ---------- MY RENTALS: Extend / Return ---------- */
  const btnExtendRental = $('#btnExtendRental');
  if (btnExtendRental) {
    btnExtendRental.addEventListener('click', () => goTo('screen-extend'));
  }

  const btnReturnRental = $('#btnReturnRental');
  if (btnReturnRental) {
    btnReturnRental.addEventListener('click', () => goTo('screen-return-rental'));
  }

  /* ---------- EXTEND: Slider Logic ---------- */
  const extendSlider = $('#extendSlider');
  if (extendSlider) {
    extendSlider.addEventListener('input', updateExtend);
    updateExtend();
  }

  function updateExtend() {
    const slider = $('#extendSlider');
    if (!slider) return;
    const days = parseInt(slider.value);
    const pricePerDay = 500000 / 30;
    const total = Math.round(days * pricePerDay);

    const baseDate = new Date(2026, 3, 1); // April 1, 2026
    const newDate = new Date(baseDate);
    newDate.setDate(newDate.getDate() + days);

    const extDays = $('#extDays');
    const extNewDate = $('#extNewDate');
    const extPrice = $('#extPrice');

    if (extDays) extDays.textContent = days;
    if (extNewDate) {
      extNewDate.textContent = formatDate(newDate);
    }
    if (extPrice) {
      extPrice.innerHTML = '<span class="text-gradient">' + formatVND(total) + '</span>';
    }
  }

  function formatDate(d) {
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    return dd + '/' + mm + '/' + d.getFullYear();
  }

  const btnConfirmExtend = $('#btnConfirmExtend');
  if (btnConfirmExtend) {
    btnConfirmExtend.addEventListener('click', () => {
      toast('Gia hạn thành công! ✓');
      setTimeout(() => goBack('screen-my-rentals'), 500);
    });
  }

  /* ---------- RETURN RENTAL ---------- */
  const btnConfirmReturn = $('#btnConfirmReturn');
  if (btnConfirmReturn) {
    btnConfirmReturn.addEventListener('click', () => {
      toast('Đã gửi yêu cầu trả đàn! ✓');
      setTimeout(() => goBack('screen-my-rentals'), 500);
    });
  }

  /* ---------- EVENT REGISTRATION ---------- */
  app.addEventListener('click', function (e) {
    const evBtn = e.target.closest('.ev-register');
    if (evBtn) {
      e.stopPropagation();
      const isJoined = evBtn.classList.toggle('joined');
      const icon = $('i', evBtn);
      const label = evBtn.closest('.ev-join')?.querySelector('.ev-label');
      if (isJoined) {
        if (icon) icon.className = 'fas fa-check';
        if (label) label.textContent = 'Đã ĐK';
        toast('Đăng ký sự kiện thành công! 🎉');
      } else {
        if (icon) icon.className = 'fas fa-plus';
        if (label) label.textContent = 'Đăng ký';
        toast('Đã hủy đăng ký');
      }
    }
  });

  /* ---------- FAVORITE TOGGLE ---------- */
  app.addEventListener('click', function (e) {
    const fav = e.target.closest('.cc-fav, .cd-fav');
    if (fav) {
      e.stopPropagation();
      const icon = $('i', fav);
      if (!icon) return;
      const isFav = icon.classList.contains('fas');
      icon.className = isFav ? 'far fa-heart' : 'fas fa-heart';
      icon.style.color = isFav ? '' : '#ef4444';
      toast(isFav ? 'Đã bỏ yêu thích' : 'Đã thêm yêu thích ❤️');
    }
  });

  /* ---------- FILTER PILLS ---------- */
  app.addEventListener('click', function (e) {
    const pill = e.target.closest('.filter-pill');
    if (pill) {
      const parent = pill.parentElement;
      $$('.filter-pill', parent).forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
    }
  });

  /* ---------- TAB BAR ---------- */
  app.addEventListener('click', function (e) {
    const tabBtn = e.target.closest('.tab-btn');
    if (tabBtn) {
      const parent = tabBtn.parentElement;
      $$('.tab-btn', parent).forEach(t => t.classList.remove('active'));
      tabBtn.classList.add('active');
    }
  });

  /* ---------- MAP TOGGLE ---------- */
  const btnToggleMap = $('#btnToggleMap');
  const mapContainer = $('#mapContainer');
  if (btnToggleMap && mapContainer) {
    btnToggleMap.addEventListener('click', () => {
      const visible = mapContainer.style.display !== 'none';
      mapContainer.style.display = visible ? 'none' : '';
      const icon = $('i', btnToggleMap);
      if (icon) icon.className = visible ? 'fas fa-map' : 'fas fa-list';
    });
  }

  /* ---------- PROFILE: Avatar Upload Sim ---------- */
  const btnUploadAvatar = $('#btnUploadAvatar');
  if (btnUploadAvatar) {
    btnUploadAvatar.addEventListener('click', (e) => {
      e.stopPropagation();
      toast('Chọn ảnh đại diện (demo)');
    });
  }

  /* ---------- PROFILE: Bio Edit ---------- */
  const btnEditBio = $('#btnEditBio');
  if (btnEditBio) {
    btnEditBio.addEventListener('click', () => {
      const bio = $('#profileBio');
      if (!bio) return;
      const current = bio.textContent;
      const newBio = prompt('Giới thiệu bản thân:', current);
      if (newBio !== null && newBio.trim()) {
        bio.textContent = newBio.trim();
        toast('Đã cập nhật giới thiệu! ✓');
      }
    });
  }

  /* ---------- REFERRAL: Copy Code ---------- */
  const btnCopyRef = $('#btnCopyRef');
  if (btnCopyRef) {
    btnCopyRef.addEventListener('click', () => {
      if (navigator.clipboard) {
        navigator.clipboard.writeText('GCC-GL2026').then(() => toast('Đã copy mã giới thiệu!'));
      } else {
        toast('Đã copy mã giới thiệu!');
      }
    });
  }

  // Profile copy ref
  const phCopy = $('.ph-copy');
  if (phCopy) {
    phCopy.addEventListener('click', (e) => {
      e.stopPropagation();
      if (navigator.clipboard) {
        navigator.clipboard.writeText('GCC-GL2026').then(() => toast('Đã copy mã!'));
      } else {
        toast('Đã copy mã!');
      }
    });
  }

  /* ---------- MENTOR BOOKING ---------- */
  const btnBookMentor = $('#btnBookMentor');
  if (btnBookMentor) {
    btnBookMentor.addEventListener('click', () => {
      toast('Yêu cầu đặt lịch đã gửi! 📅');
    });
  }

  /* ---------- GOALS: Add Goal ---------- */
  const btnAddGoal = $('#btnAddGoal');
  if (btnAddGoal) {
    btnAddGoal.addEventListener('click', () => {
      toast('Tính năng sắp ra mắt! 🚀');
    });
  }

  /* ---------- LOGOUT ---------- */
  const btnLogout = $('#btnLogout');
  if (btnLogout) {
    btnLogout.addEventListener('click', () => {
      screenHistory = [];
      goTo('screen-login');
      toast('Đã đăng xuất');
    });
  }

})();
