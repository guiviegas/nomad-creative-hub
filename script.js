/* ============================================
   NOMAD CREATIVE HUB — Main Script
   i18n, smooth scroll, animations, FAQ, mobile nav
   Context-aware WhatsApp integration
   ============================================ */

/* ---- WhatsApp number ---- */
const WHATSAPP_NUMBER = '5551999894313';

/* ---- i18n Engine ---- */
class I18n {
    constructor() {
        this.currentLang = 'en';
        this.translations = {};
        this.supportedLangs = ['en', 'pt', 'es'];
    }

    async init() {
        // 1. Browser detection
        const browserLang = navigator.language.split('-')[0];
        if (this.supportedLangs.includes(browserLang)) {
            this.currentLang = browserLang;
        }

        // 2. URL param override
        const urlParams = new URLSearchParams(window.location.search);
        const langParam = urlParams.get('lang');
        if (langParam && this.supportedLangs.includes(langParam)) {
            this.currentLang = langParam;
        }

        // 3. localStorage override (highest priority)
        const storedLang = localStorage.getItem('nch_lang');
        if (storedLang && this.supportedLangs.includes(storedLang)) {
            this.currentLang = storedLang;
        }

        await this.loadTranslations(this.currentLang);
        this.applyTranslations();
        this.updateLangButtons();
        return this;
    }

    async loadTranslations(lang) {
        try {
            const response = await fetch(`./locales/${lang}.json`);
            this.translations = await response.json();
        } catch (error) {
            console.error('Failed to load translations:', error);
            if (lang !== 'en') await this.loadTranslations('en');
        }
    }

    t(key) {
        return key.split('.').reduce((obj, k) => obj?.[k], this.translations);
    }

    applyTranslations() {
        // Text content
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const val = this.t(el.getAttribute('data-i18n'));
            if (val) el.textContent = val;
        });

        // HTML content
        document.querySelectorAll('[data-i18n-html]').forEach(el => {
            const val = this.t(el.getAttribute('data-i18n-html'));
            if (val) el.innerHTML = val;
        });

        // Attributes (data-i18n-attr="content:meta.description")
        document.querySelectorAll('[data-i18n-attr]').forEach(el => {
            const parts = el.getAttribute('data-i18n-attr').split(':');
            if (parts.length === 2) {
                const val = this.t(parts[1]);
                if (val) el.setAttribute(parts[0], val);
            }
        });

        // Update <title>
        const titleVal = this.t('meta.title');
        if (titleVal) document.title = titleVal;

        // Update html lang
        document.documentElement.lang = this.currentLang;

        // Update WhatsApp links
        this.updateWhatsAppLinks();
    }

    /* Context-aware WhatsApp messages */
    getWhatsAppMessage(context) {
        const messages = {
            en: {
                hero: "Hi! I saw the Nomad Creative Hub page and I'm interested in joining. I'd love to know more about how to apply!",
                nav: "Hi! I'm interested in the Nomad Creative Hub. Can you tell me more about the residences?",
                quarterly: "Hi! I'm interested in the Nomad Creative Hub and would like to know about quarterly rates for a longer stay.",
                flashhub: "Hi! I'm interested in the Flash Hubs at Nomad Creative Hub. I'd love to know more about the upcoming locations!",
                contact: "Hi! I'm interested in Nomad Creative Hub. I'd love to know more!",
                fab: "Hi! I'm interested in Nomad Creative Hub. Can you tell me more?"
            },
            pt: {
                hero: "Oi! Vi a página do Nomad Creative Hub e tenho interesse em participar. Quero saber mais sobre como me inscrever!",
                nav: "Oi! Tenho interesse no Nomad Creative Hub. Pode me contar mais sobre as residências?",
                quarterly: "Oi! Tenho interesse no Nomad Creative Hub e gostaria de saber sobre preços trimestrais para uma estadia mais longa.",
                flashhub: "Oi! Tenho interesse nos Flash Hubs do Nomad Creative Hub. Quero saber mais sobre as próximas localizações!",
                contact: "Oi! Tenho interesse no Nomad Creative Hub. Quero saber mais!",
                fab: "Oi! Tenho interesse no Nomad Creative Hub. Pode me contar mais?"
            },
            es: {
                hero: "¡Hola! Vi la página del Nomad Creative Hub y me interesa participar. ¡Me gustaría saber más sobre cómo aplicar!",
                nav: "¡Hola! Me interesa el Nomad Creative Hub. ¿Pueden contarme más sobre las residencias?",
                quarterly: "¡Hola! Me interesa el Nomad Creative Hub y quisiera saber sobre tarifas trimestrales para una estadía más larga.",
                flashhub: "¡Hola! Me interesan los Flash Hubs del Nomad Creative Hub. ¡Me gustaría saber más sobre las próximas ubicaciones!",
                contact: "¡Hola! Me interesa el Nomad Creative Hub. ¡Me gustaría saber más!",
                fab: "¡Hola! Me interesa el Nomad Creative Hub. ¿Pueden contarme más?"
            }
        };
        const langMsgs = messages[this.currentLang] || messages.en;
        return langMsgs[context] || langMsgs.contact;
    }

    buildWhatsAppUrl(context) {
        const msg = encodeURIComponent(this.getWhatsAppMessage(context));
        return `https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`;
    }

    updateWhatsAppLinks() {
        // Update the main CTA and FAB
        const mainCta = document.getElementById('whatsapp-cta');
        const fab = document.getElementById('whatsapp-fab');
        if (mainCta) mainCta.href = this.buildWhatsAppUrl(mainCta.dataset.waContext || 'contact');
        if (fab) fab.href = this.buildWhatsAppUrl('fab');

        // Update all buttons with data-wa-context
        document.querySelectorAll('[data-wa-context]').forEach(el => {
            if (el.id === 'whatsapp-cta') return; // already handled
            const context = el.dataset.waContext;
            if (el.tagName === 'A') {
                // If it's a link to #contact, leave the href as anchor for scroll
                // but store context for when user reaches the contact section
                el.dataset.waMsg = this.getWhatsAppMessage(context);
            }
        });
    }

    updateLangButtons() {
        document.querySelectorAll('.lang-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.lang === this.currentLang);
        });
    }

    async switchLanguage(lang) {
        if (this.supportedLangs.includes(lang) && lang !== this.currentLang) {
            this.currentLang = lang;
            localStorage.setItem('nch_lang', lang);
            await this.loadTranslations(lang);
            this.applyTranslations();
            this.updateLangButtons();
        }
    }
}

/* ---- App ---- */
class App {
    constructor() {
        this.i18n = new I18n();
        this.header = document.getElementById('site-header');
        this.hamburger = document.getElementById('hamburger');
        this.mobileNav = document.getElementById('mobile-nav');
    }

    async init() {
        await this.i18n.init();
        this.setupStickyHeader();
        this.setupSmoothScroll();
        this.setupMobileNav();
        this.setupFAQ();
        this.setupScrollAnimations();
        this.setupLangSwitcher();
        this.setupContextAwareWhatsApp();
    }

    /* ---- Sticky Header ---- */
    setupStickyHeader() {
        let ticking = false;
        window.addEventListener('scroll', () => {
            if (!ticking) {
                requestAnimationFrame(() => {
                    this.header.classList.toggle('scrolled', window.scrollY > 60);
                    ticking = false;
                });
                ticking = true;
            }
        }, { passive: true });
    }

    /* ---- Smooth Scroll ---- */
    setupSmoothScroll() {
        document.querySelectorAll('a[href^="#"]').forEach(link => {
            link.addEventListener('click', e => {
                const targetId = link.getAttribute('href');
                if (targetId === '#') return;
                const target = document.querySelector(targetId);
                if (target) {
                    e.preventDefault();
                    this.closeMobileNav();
                    const offset = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--header-height')) || 72;
                    const top = target.getBoundingClientRect().top + window.scrollY - offset;
                    window.scrollTo({ top, behavior: 'smooth' });
                }
            });
        });
    }

    /* ---- Mobile Nav ---- */
    setupMobileNav() {
        this.hamburger.addEventListener('click', () => {
            const isOpen = this.mobileNav.classList.contains('open');
            if (isOpen) {
                this.closeMobileNav();
            } else {
                this.openMobileNav();
            }
        });
    }

    openMobileNav() {
        this.mobileNav.classList.add('open');
        this.hamburger.classList.add('active');
        this.hamburger.setAttribute('aria-expanded', 'true');
        document.body.style.overflow = 'hidden';
    }

    closeMobileNav() {
        this.mobileNav.classList.remove('open');
        this.hamburger.classList.remove('active');
        this.hamburger.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
    }

    /* ---- FAQ Accordion ---- */
    setupFAQ() {
        document.querySelectorAll('.faq-question').forEach(btn => {
            btn.addEventListener('click', () => {
                const item = btn.closest('.faq-item');
                const isOpen = item.classList.contains('open');

                // Close all
                document.querySelectorAll('.faq-item.open').forEach(openItem => {
                    openItem.classList.remove('open');
                    openItem.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
                });

                // Toggle current
                if (!isOpen) {
                    item.classList.add('open');
                    btn.setAttribute('aria-expanded', 'true');
                }
            });
        });
    }

    /* ---- Scroll Animations ---- */
    setupScrollAnimations() {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry, idx) => {
                    if (entry.isIntersecting) {
                        setTimeout(() => {
                            entry.target.classList.add('visible');
                        }, idx * 60);
                        observer.unobserve(entry.target);
                    }
                });
            },
            {
                threshold: 0.12,
                rootMargin: '0px 0px -40px 0px'
            }
        );

        document.querySelectorAll('.animate-on-scroll').forEach(el => observer.observe(el));
    }

    /* ---- Language Switcher ---- */
    setupLangSwitcher() {
        document.addEventListener('click', e => {
            const btn = e.target.closest('.lang-btn');
            if (btn && btn.dataset.lang) {
                this.i18n.switchLanguage(btn.dataset.lang);
            }
        });
    }

    /* ---- Context-aware WhatsApp: buttons that scroll to #contact update the CTA ---- */
    setupContextAwareWhatsApp() {
        document.addEventListener('click', e => {
            const el = e.target.closest('[data-wa-context]');
            if (!el) return;

            const context = el.dataset.waContext;

            // If the element links to #contact section, update the main WhatsApp CTA
            const href = el.getAttribute('href');
            if (href === '#contact' || href === '#') {
                // For the quarterly CTA, open WhatsApp directly
                if (context === 'quarterly') {
                    e.preventDefault();
                    window.open(this.i18n.buildWhatsAppUrl('quarterly'), '_blank');
                    return;
                }
                // For others that scroll to #contact, update the main CTA message
                const mainCta = document.getElementById('whatsapp-cta');
                if (mainCta) {
                    mainCta.href = this.i18n.buildWhatsAppUrl(context);
                }
            }
        });

        // Flash hub CTA link
        const flashHubCta = document.querySelector('.flash-hub-cta .text-link');
        if (flashHubCta) {
            flashHubCta.addEventListener('click', () => {
                const mainCta = document.getElementById('whatsapp-cta');
                if (mainCta) {
                    mainCta.href = this.i18n.buildWhatsAppUrl('flashhub');
                }
            });
        }
    }
}

/* ---- Init ---- */
document.addEventListener('DOMContentLoaded', () => {
    const app = new App();
    app.init();
});
