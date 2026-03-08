/* ============================================
   Guitar Coffee Club — Mobile App JavaScript
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
    const app = document.getElementById('app');
    let currentScreen = 'screen-splash';
    const history = [];

    // === Screen Navigation ===
    function goTo(screenId, addToHistory = true) {
        if (screenId === currentScreen) return;

        const current = document.getElementById(currentScreen);
        const next = document.getElementById(screenId);
        if (!current || !next) return;

        if (addToHistory) history.push(currentScreen);

        current.classList.remove('active');
        current.classList.add('exit-left');
        setTimeout(() => current.classList.remove('exit-left'), 350);

        next.classList.add('active');
        currentScreen = screenId;

        // Update bottom nav active states
        next.querySelectorAll('.bottom-nav .nav-item').forEach(item => {
            item.classList.toggle('active', item.dataset.screen === screenId);
        });
    }

    function goBack() {
        if (history.length === 0) return;
        const prev = history.pop();
        const current = document.getElementById(currentScreen);
        const prevScreen = document.getElementById(prev);

        current.classList.remove('active');
        prevScreen.classList.add('active');
        currentScreen = prev;
    }

    // === Splash Screen -> Onboarding ===
    setTimeout(() => goTo('screen-onboarding', false), 2500);

    // === Onboarding ===
    let onboardingIndex = 0;
    const slides = document.querySelectorAll('.onboarding-slide');
    const dots = document.querySelectorAll('#onboardingDots .dot');
    const btnNext = document.getElementById('btnOnboardingNext');
    const btnSkip = document.getElementById('btnOnboardingSkip');

    function setSlide(idx) {
        slides.forEach((s, i) => {
            s.classList.toggle('active', i === idx);
        });
        dots.forEach((d, i) => {
            d.classList.toggle('active', i === idx);
        });
        onboardingIndex = idx;
        if (idx === slides.length - 1) {
            btnNext.textContent = 'Bắt đầu';
        }
    }

    if (btnNext) {
        btnNext.addEventListener('click', () => {
            if (onboardingIndex < slides.length - 1) {
                setSlide(onboardingIndex + 1);
            } else {
                goTo('screen-login');
            }
        });
    }

    if (btnSkip) {
        btnSkip.addEventListener('click', () => goTo('screen-login'));
    }

    // === Login ===
    const btnSendOTP = document.getElementById('btnSendOTP');
    const phoneInput = document.getElementById('phoneInput');

    if (btnSendOTP) {
        btnSendOTP.addEventListener('click', () => {
            const phone = phoneInput ? phoneInput.value.trim() : '';
            const display = phone ? `+84 ${phone}` : '+84 912 345 678';
            const otpPhoneEl = document.getElementById('otpPhone');
            if (otpPhoneEl) otpPhoneEl.textContent = display;
            goTo('screen-otp');
        });
    }

    // === OTP ===
    const otpDigits = document.querySelectorAll('.otp-digit');
    otpDigits.forEach((input, i) => {
        input.addEventListener('input', (e) => {
            const val = e.target.value.replace(/\D/g, '');
            e.target.value = val;
            if (val && i < otpDigits.length - 1) {
                otpDigits[i + 1].focus();
            }
        });
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Backspace' && !e.target.value && i > 0) {
                otpDigits[i - 1].focus();
            }
        });
    });

    const btnVerifyOTP = document.getElementById('btnVerifyOTP');
    if (btnVerifyOTP) {
        btnVerifyOTP.addEventListener('click', () => {
            goTo('screen-home');
            history.length = 0; // Clear history after login
        });
    }

    // === Check-in ===
    const btnSimCheckin = document.getElementById('btnSimCheckin');
    const checkinSuccess = document.getElementById('checkinSuccess');

    if (btnSimCheckin) {
        btnSimCheckin.addEventListener('click', () => {
            btnSimCheckin.style.display = 'none';
            const scanner = btnSimCheckin.previousElementSibling;
            if (scanner) scanner.style.display = 'none';

            // Hide instructions
            const checkinScreen = btnSimCheckin.closest('.checkin-screen');
            const h3 = checkinScreen.querySelector('h3');
            const p = checkinScreen.querySelector(':scope > p');
            const qrScanner = checkinScreen.querySelector('.qr-scanner');
            if (h3) h3.style.display = 'none';
            if (p) p.style.display = 'none';
            if (qrScanner) qrScanner.style.display = 'none';

            if (checkinSuccess) checkinSuccess.style.display = 'block';
            showToast('Check-in thành công! 🎉');
        });
    }

    const btnBorrowAfterCheckin = document.getElementById('btnBorrowAfterCheckin');
    if (btnBorrowAfterCheckin) {
        btnBorrowAfterCheckin.addEventListener('click', () => goTo('screen-borrow'));
    }

    // === Borrow ===
    const btnBorrow = document.getElementById('btnBorrow');
    if (btnBorrow) {
        btnBorrow.addEventListener('click', () => goTo('screen-borrow'));
    }

    const btnConfirmBorrow = document.getElementById('btnConfirmBorrow');
    if (btnConfirmBorrow) {
        btnConfirmBorrow.addEventListener('click', () => {
            showToast('Mượn đàn thành công! Chúc vui vẻ 🎸');
            setTimeout(() => goTo('screen-home'), 1500);
        });
    }

    // === Checkout ===
    const btnCheckout = document.getElementById('btnCheckout');
    if (btnCheckout) {
        btnCheckout.addEventListener('click', () => {
            btnCheckout.disabled = true;
            btnCheckout.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Đang xử lý...';
            setTimeout(() => {
                showToast('Thanh toán thành công! Hợp đồng đã được gửi 📄');
                btnCheckout.disabled = false;
                btnCheckout.innerHTML = '<i class="fas fa-check-circle"></i> Đã thanh toán';
                btnCheckout.style.background = '#27ae60';
                setTimeout(() => goTo('screen-my-rentals'), 2000);
            }, 2000);
        });
    }

    // === Duration options ===
    document.querySelectorAll('.duration-opt').forEach(btn => {
        btn.addEventListener('click', () => {
            btn.parentElement.querySelectorAll('.duration-opt').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });

    // === Filter chips ===
    document.querySelectorAll('.filter-bar').forEach(bar => {
        bar.querySelectorAll('.filter-chip').forEach(chip => {
            chip.addEventListener('click', () => {
                bar.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
                chip.classList.add('active');
            });
        });
    });

    // === Rental tabs ===
    document.querySelectorAll('.rental-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            tab.parentElement.querySelectorAll('.rental-tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
        });
    });

    // === Logout ===
    const btnLogout = document.getElementById('btnLogout');
    if (btnLogout) {
        btnLogout.addEventListener('click', () => {
            history.length = 0;
            goTo('screen-login', false);
        });
    }

    // === Global: data-screen click handlers ===
    app.addEventListener('click', (e) => {
        const target = e.target.closest('[data-screen]');
        if (target) {
            e.preventDefault();
            goTo(target.dataset.screen);
        }

        const back = e.target.closest('[data-back]');
        if (back) {
            e.preventDefault();
            const backTarget = back.dataset.back;
            if (backTarget && document.getElementById(backTarget)) {
                // Use specific back target
                const current = document.getElementById(currentScreen);
                const prev = document.getElementById(backTarget);
                current.classList.remove('active');
                prev.classList.add('active');
                currentScreen = backTarget;
                // Clean history
                const idx = history.lastIndexOf(backTarget);
                if (idx >= 0) history.splice(idx);
            } else {
                goBack();
            }
        }
    });

    // === Toast ===
    function showToast(message) {
        let toast = document.querySelector('.toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.className = 'toast';
            document.body.appendChild(toast);
        }
        toast.textContent = message;
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 3000);
    }

    // === Map toggle ===
    const btnToggleMap = document.getElementById('btnToggleMap');
    const mapContainer = document.getElementById('mapContainer');
    if (btnToggleMap && mapContainer) {
        let mapVisible = true;
        btnToggleMap.addEventListener('click', () => {
            mapVisible = !mapVisible;
            mapContainer.style.display = mapVisible ? 'block' : 'none';
            btnToggleMap.querySelector('i').className = mapVisible ? 'fas fa-map' : 'fas fa-list';
        });
    }
});
