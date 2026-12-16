import { useState, useEffect } from 'react';
import { NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from '../i18n/LanguageContext';
import LanguageSwitcher from './LanguageSwitcher';
import './Navbar.css';

/**
 * Header (same on desktop and mobile):
 *   left   — menu button (opens a drawer with all links)
 *   centre — Granciare logo
 *   right  — language (desktop) + Book a Stay
 *
 * Home page: fully transparent over the hero photo with a white logo. Once the hero has
 * scrolled past, the logo fades out and the menu + Book button sit on a slim, light bar.
 * Other pages: a solid light bar with the logo.
 */
export default function Navbar() {
  const [pastHero, setPastHero] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();
  const isHome = location.pathname === '/';

  const handleLogoClick = (e) => {
    if (isHome) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    setMenuOpen(false);
  };

  const handleBookClick = (e) => {
    e.preventDefault();
    setMenuOpen(false);
    if (isHome) {
      document.getElementById('book')?.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate('/');
      setTimeout(() => {
        document.getElementById('book')?.scrollIntoView({ behavior: 'smooth' });
      }, 350);
    }
  };

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 60);
      const hero = isHome ? document.querySelector('.hero') : null;
      setPastHero(hero ? window.scrollY > hero.offsetHeight - 90 : false);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); };
  }, [isHome]);

  // Close the drawer on page change and with Escape
  useEffect(() => { setMenuOpen(false); }, [location.pathname]);
  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape') setMenuOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [menuOpen]);

  const navLinks = [
    { to: '/',           label: t('nav.granciare')  },
    { to: '/poderetto',  label: t('nav.poderetto')  },
    { to: '/our-story',  label: t('nav.ourStory')   },
    { to: '/olive-oil',  label: t('nav.oliveOil')   },
  ];

  const mode = !isHome ? 'solid' : pastHero ? 'slim' : 'overlay';

  return (
    <header className={`navbar navbar--${mode} ${scrolled ? 'navbar--compact' : ''} ${menuOpen ? 'navbar--menu-open' : ''}`}>
      <div className="navbar__inner">
        {/* Menu button */}
        <div className="navbar__left">
          <button
            className={`navbar__burger ${menuOpen ? 'open' : ''}`}
            onClick={() => setMenuOpen(o => !o)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="site-menu"
          >
            <span /><span /><span />
          </button>
        </div>

        {/* Logo */}
        <Link to="/" className="navbar__logo" onClick={handleLogoClick} aria-hidden={mode === 'slim'} tabIndex={mode === 'slim' ? -1 : 0}>
          <span className="navbar__logo-mark" aria-hidden="true" />
          <span className="navbar__logo-text">
            <span className="navbar__logo-main">Granciare</span>
            <span className="navbar__logo-sub">{t('nav.logoSub')}</span>
          </span>
        </Link>

        {/* Language + Book a Stay */}
        <div className="navbar__actions">
          <div className="navbar__lang"><LanguageSwitcher /></div>
          <button onClick={handleBookClick} className="btn btn-primary navbar__book" aria-label={t('nav.bookStay')}>
            <span className="navbar__book-long">{t('nav.bookStay')}</span>
            <span className="navbar__book-short">{t('navx.book')}</span>
          </button>
        </div>
      </div>

      {/* Drawer */}
      <div className={`navbar__backdrop ${menuOpen ? 'navbar__backdrop--open' : ''}`} onClick={() => setMenuOpen(false)} />
      <aside id="site-menu" className={`navbar__drawer ${menuOpen ? 'navbar__drawer--open' : ''}`} aria-hidden={!menuOpen}>
        <nav className="navbar__drawer-links">
          {navLinks.map(l => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/'}
              className={({ isActive }) => `navbar__drawer-link${isActive ? ' active' : ''}`}
              onClick={() => setMenuOpen(false)}
              tabIndex={menuOpen ? 0 : -1}
            >
              {l.label}
            </NavLink>
          ))}
        </nav>
        <div className="navbar__drawer-ctas">
          <button onClick={handleBookClick} className="btn btn-primary" tabIndex={menuOpen ? 0 : -1}>
            {t('nav.bookStay')}
          </button>
          <Link to="/olive-oil#order" className="btn btn-outline navbar__drawer-order" onClick={() => setMenuOpen(false)} tabIndex={menuOpen ? 0 : -1}>
            {t('nav.orderSolive')}
          </Link>
          <a href="https://wa.me/393520730769" target="_blank" rel="noreferrer" className="navbar__drawer-wa" tabIndex={menuOpen ? 0 : -1}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
              <path d="M12 0C5.373 0 0 5.373 0 12c0 2.125.558 4.121 1.532 5.849L.057 23.5l5.797-1.522A11.954 11.954 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.818a9.818 9.818 0 01-5.001-1.366l-.36-.213-3.44.903.918-3.355-.234-.374A9.817 9.817 0 012.182 12C2.182 6.58 6.58 2.182 12 2.182S21.818 6.58 21.818 12 17.42 21.818 12 21.818z"/>
            </svg>
            {t('nav.whatsappUs')}
          </a>
        </div>
        {/* Language list sits inside the drawer and the drawer scrolls, so every language is reachable on small phones */}
        <div className="navbar__drawer-lang">
          <LanguageSwitcher />
        </div>
      </aside>
    </header>
  );
}
