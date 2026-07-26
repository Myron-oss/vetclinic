// Увесь JavaScript запускається лише після повного завантаження HTML.
document.addEventListener('DOMContentLoaded', () => {
    const header = document.querySelector('.site-header');
    const menuButton = document.querySelector('.menu-toggle');
    const navigation = document.querySelector('.main-nav');
    const floatingButton = document.querySelector('.floating-cta');
    const footer = document.querySelector('.site-footer');
    const yearElement = document.querySelector('#current-year');

    // Автоматично оновлюємо рік у підвалі.
    if (yearElement) {
        yearElement.textContent = new Date().getFullYear();
    }

    // Додаємо тінь шапці та показуємо плаваючу кнопку після прокручування.
    const updateScrollElements = () => {
        const isScrolled = window.scrollY > 24;
        const showFloatingButton = window.scrollY > 620;
        const footerIsNear = footer
            ? footer.getBoundingClientRect().top < window.innerHeight + 40
            : false;

        header?.classList.toggle('is-scrolled', isScrolled);
        floatingButton?.classList.toggle('is-visible', showFloatingButton);
        floatingButton?.classList.toggle('is-near-footer', footerIsNear);
    };

    updateScrollElements();
    window.addEventListener('scroll', updateScrollElements, { passive: true });
    window.addEventListener('resize', updateScrollElements);

    // Мобільне меню: відкриття, закриття та доступність з клавіатури.
    const closeMenu = () => {
        if (!menuButton || !navigation) return;

        menuButton.setAttribute('aria-expanded', 'false');
        menuButton.setAttribute('aria-label', 'Відкрити меню');
        navigation.classList.remove('is-open');
        document.body.classList.remove('menu-open');
    };

    if (menuButton && navigation) {
        menuButton.addEventListener('click', () => {
            const willOpen = menuButton.getAttribute('aria-expanded') !== 'true';

            menuButton.setAttribute('aria-expanded', String(willOpen));
            menuButton.setAttribute('aria-label', willOpen ? 'Закрити меню' : 'Відкрити меню');
            navigation.classList.toggle('is-open', willOpen);
            document.body.classList.toggle('menu-open', willOpen);
        });

        navigation.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', closeMenu);
        });

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') closeMenu();
        });

        window.addEventListener('resize', () => {
            if (window.innerWidth > 900) closeMenu();
        });
    }

    // Плавна поява секцій під час прокручування сторінки.
    const revealElements = document.querySelectorAll('.reveal');

    if ('IntersectionObserver' in window) {
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;

                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -45px' });

        revealElements.forEach((element) => revealObserver.observe(element));
    } else {
        revealElements.forEach((element) => element.classList.add('is-visible'));
    }

    // Підсвічуємо поточний день у таблиці та показуємо статус клініки.
    const today = new Date();
    const currentDay = today.getDay();
    const currentHour = today.getHours();
    const currentMinutes = today.getMinutes();
    const currentTimeInMinutes = currentHour * 60 + currentMinutes;
    const todayRow = document.querySelector(`[data-day="${currentDay}"]`);
    const todayStatus = document.querySelector('#today-status');
    const openingTimeInMinutes = 480;
    const closingTimeInMinutes = 1140;
    const closingTimeLabel = '19:00';
    const isOpenNow = currentTimeInMinutes >= openingTimeInMinutes && currentTimeInMinutes < closingTimeInMinutes;

    todayRow?.classList.add('is-today');

    if (todayStatus) {
        const statusText = todayStatus.querySelector('span:last-child');

        if (isOpenNow) {
            statusText.textContent = `Сьогодні відчинено до ${closingTimeLabel}`;
        } else if (currentTimeInMinutes < openingTimeInMinutes) {
            statusText.textContent = 'Сьогодні відчиняємося о 08:00';
            todayStatus.classList.add('is-closed');
        } else {
            statusText.textContent = 'Сьогодні вже зачинено — чекаємо завтра з 08:00';
            todayStatus.classList.add('is-closed');
        }
    }

    // FAQ-акордеон: одночасно можна відкрити кілька відповідей.
    document.querySelectorAll('.faq-item button').forEach((button) => {
        button.addEventListener('click', () => {
            const willOpen = button.getAttribute('aria-expanded') !== 'true';
            const answer = button.closest('.faq-item')?.querySelector('.faq-answer');

            button.setAttribute('aria-expanded', String(willOpen));
            if (answer) answer.hidden = !willOpen;
        });
    });

    // Валідація форми та стилізоване повідомлення про успішну заявку.
    const form = document.querySelector('#appointment');
    const successModal = document.querySelector('#success-modal');
    const modalCloseButton = document.querySelector('.modal-close');
    const modalActionButton = document.querySelector('.modal-action');

    const setFieldError = (field, message) => {
        const wrapper = field.closest('.form-field');
        const error = wrapper?.querySelector('.field-error');

        field.classList.toggle('is-invalid', Boolean(message));
        field.setAttribute('aria-invalid', String(Boolean(message)));
        if (error) error.textContent = message;
    };

    const validateField = (field) => {
        const value = field.value.trim();

        if (field.required && !value) {
            setFieldError(field, 'Будь ласка, заповніть це поле.');
            return false;
        }

        if (field.name === 'name' && value.length < 2) {
            setFieldError(field, 'Вкажіть ім’я щонайменше з двох літер.');
            return false;
        }

        if (field.name === 'phone') {
            const digits = value.replace(/\D/g, '');
            if (digits.length < 10 || digits.length > 13) {
                setFieldError(field, 'Перевірте номер телефону.');
                return false;
            }
        }

        setFieldError(field, '');
        return true;
    };

    const closeSuccessModal = () => {
        if (successModal?.open) successModal.close();
    };

    if (form) {
        const requiredFields = [...form.querySelectorAll('[required]')];

        requiredFields.forEach((field) => {
            field.addEventListener('blur', () => validateField(field));
            field.addEventListener('input', () => {
                if (field.classList.contains('is-invalid')) validateField(field);
            });
            field.addEventListener('change', () => {
                if (field.classList.contains('is-invalid')) validateField(field);
            });
        });

        form.addEventListener('submit', (event) => {
    event.preventDefault();
    const validationResults = requiredFields.map(validateField);
    const firstInvalidField = requiredFields.find((_, index) => !validationResults[index]);
    if (firstInvalidField) {
        firstInvalidField.focus();
        return;
    }
    const submitButton = form.querySelector('.form-submit');
    if (submitButton) submitButton.disabled = true;
    const formData = new FormData(form);
    fetch(form.action, {
        method: 'POST',
        body: formData,
        headers: { 'Accept': 'application/json' }
    })
        .then((response) => {
            if (response.ok) {
                form.reset();
                requiredFields.forEach((field) => setFieldError(field, ''));
                if (successModal?.showModal) {
                    successModal.showModal();
                }
            } else {
                alert('Щось пішло не так. Спробуйте ще раз або зателефонуйте нам.');
            }
        })
        .catch(() => {
            alert('Немає з’єднання. Перевірте інтернет і спробуйте ще раз.');
        })
        .finally(() => {
            if (submitButton) submitButton.disabled = false;
        });
});
    }

    modalCloseButton?.addEventListener('click', closeSuccessModal);
    modalActionButton?.addEventListener('click', closeSuccessModal);

    successModal?.addEventListener('click', (event) => {
        if (event.target === successModal) closeSuccessModal();
    });
});
