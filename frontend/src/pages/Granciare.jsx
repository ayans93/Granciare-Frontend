import { useState, useEffect } from 'react';
import BookingWidget from '../components/BookingWidget';
import GalleryShowcase from '../components/GalleryShowcase';
import FacilitiesSection from '../components/FacilitiesSection';
import PhotoAlbum from '../components/PhotoAlbum';
import { useSitePhotos, categoryPhotos } from '../lib/sitePhotos';
import LocationSection from '../components/LocationSection';
import { useTranslation } from '../i18n/LanguageContext';
import { supabase } from '../lib/supabase';
import './Granciare.css';
import { anyInView } from '../lib/inView';

/* ── SVG Icons for amenities ─────────────────────────────── */
const IconPool = () => (
  <svg width="36" height="36" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="34" cy="10" r="4"/>
    <path d="M26 18l8-4-4 12-8 4"/>
    <path d="M6 36c3 0 5-2 8-2s5 2 8 2 5-2 8-2 5 2 8 2"/>
    <path d="M6 42c3 0 5-2 8-2s5 2 8 2 5-2 8-2 5 2 8 2"/>
    <path d="M18 30l-6-12 8-4"/>
  </svg>
);
const IconOlive = () => (
  <svg width="36" height="36" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M24 44V20"/>
    <ellipse cx="16" cy="14" rx="8" ry="12" transform="rotate(-20 16 14)"/>
    <ellipse cx="32" cy="14" rx="8" ry="12" transform="rotate(20 32 14)"/>
    <path d="M14 22c2 4 6 6 10 6"/>
    <path d="M34 22c-2 4-6 6-10 6"/>
  </svg>
);
const IconWine = () => (
  <svg width="36" height="36" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 6h20l-4 18a6 6 0 01-12 0L14 6z"/>
    <line x1="24" y1="30" x2="24" y2="42"/>
    <line x1="16" y1="42" x2="32" y2="42"/>
    <path d="M14 16h20"/>
  </svg>
);
const IconChef = () => (
  <svg width="36" height="36" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 20a10 10 0 0120 0"/>
    <rect x="10" y="20" width="28" height="6" rx="1"/>
    <rect x="14" y="26" width="20" height="16" rx="2"/>
    <line x1="20" y1="34" x2="20" y2="38"/>
    <line x1="28" y1="34" x2="28" y2="38"/>
    <line x1="24" y1="26" x2="24" y2="42"/>
  </svg>
);
const IconCar = () => (
  <svg width="36" height="36" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M8 24l4-10h24l4 10"/>
    <rect x="4" y="24" width="40" height="12" rx="3"/>
    <circle cx="14" cy="38" r="4"/>
    <circle cx="34" cy="38" r="4"/>
    <line x1="18" y1="38" x2="30" y2="38"/>
    <line x1="4" y1="30" x2="44" y2="30"/>
    <line x1="14" y1="24" x2="16" y2="18"/>
    <line x1="34" y1="24" x2="32" y2="18"/>
  </svg>
);
const IconSpa = () => (
  <svg width="36" height="36" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M24 8C14 8 8 16 8 24c0 6 4 10 8 12"/>
    <path d="M24 8C34 8 40 16 40 24c0 6-4 10-8 12"/>
    <path d="M16 36c2 2 5 4 8 4s6-2 8-4"/>
    <path d="M24 8v32"/>
    <ellipse cx="24" cy="20" rx="6" ry="10"/>
  </svg>
);
const IconGarden = () => (
  <svg width="36" height="36" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M24 40V20"/>
    <path d="M24 20C24 20 16 16 12 8c6 0 12 4 12 12z"/>
    <path d="M24 26C24 26 32 22 36 14c-6 0-12 4-12 12z"/>
    <path d="M24 32C24 32 16 28 12 20c6 0 12 4 12 12z"/>
    <line x1="14" y1="40" x2="34" y2="40"/>
  </svg>
);
const IconFire = () => (
  <svg width="36" height="36" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M24 6c0 0-12 10-12 22a12 12 0 0024 0C36 16 24 6 24 6z"/>
    <path d="M24 28c0 0-6 4-6 8a6 6 0 0012 0c0-4-6-8-6-8z"/>
  </svg>
);

const AMENITY_ICONS = [IconPool, IconOlive, IconWine, IconChef, IconCar, IconSpa, IconGarden, IconFire];

const gallery = [
  '/images/landscape/gallery-1.jpeg',
  '/images/mansion/gallery-2.jpeg',
  '/images/pool/gallery-3.jpeg',
  '/images/rooms/gallery-4.jpeg',
  '/images/pool/gallery-5.jpeg',
  '/images/pool/gallery-6.jpeg',
];

const DEFAULT_TESTIMONIALS = [
  {
    review_text: "Granciare is unlike anything I've experienced. The olive oil tour alone was worth the journey from New York.",
    reviewer_name: 'Sarah M.',
    location: 'New York, USA',
    rating: 5,
  },
  {
    review_text: "Waking up to the Umbrian hills with a private chef preparing breakfast, this is what luxury travel should feel like.",
    reviewer_name: 'James & Ellie T.',
    location: 'London, UK',
    rating: 5,
  },
  {
    review_text: "The attention to detail is extraordinary. Every moment felt curated, yet completely authentic.",
    reviewer_name: 'Marco F.',
    location: 'Milan, Italy',
    rating: 5,
  },
];

export default function Granciare() {
  const [albumOpen, setAlbumOpen] = useState(false);
  const { t, ta } = useTranslation();
  const adminPhotos = useSitePhotos();
  // Highlight image: the featured photo of Admin > Photos > Stay > olive oil
  const oliveTeaser = categoryPhotos(adminPhotos, 'estate_olive_oil')?.[0]?.src || '/images/olive-oil/teaser.jpeg';
  const amenities = ta('granciare.amenities').map((a, i) => ({ ...a, Icon: AMENITY_ICONS[i] }));

  // Testimonials — fetch from Supabase, fall back to defaults
  const [testimonials, setTestimonials] = useState(DEFAULT_TESTIMONIALS);
  const [carouselIdx, setCarouselIdx] = useState(0);

  useEffect(() => {
    supabase
      .from('testimonials')
      .select('*')
      .eq('is_visible', true)
      .order('sort_order')
      .order('created_at')
      .then(({ data }) => {
        if (data && data.length > 0) {
          setTestimonials(data);
          setCarouselIdx(0);
        }
      });
  }, []);

  // Cards visible at once (3 on desktop, 1 on narrow screens); the carousel
  // stops at the last full view so it never shows blank space.
  const [perView, setPerView] = useState(() => (typeof window !== 'undefined' && window.innerWidth <= 900 ? 1 : 3));
  useEffect(() => {
    const onResize = () => setPerView(window.innerWidth <= 900 ? 1 : 3);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  const maxIdx = Math.max(0, testimonials.length - perView);
  useEffect(() => { setCarouselIdx(i => Math.min(i, maxIdx)); }, [maxIdx]);

  // Auto-advance carousel every 5 s
  useEffect(() => {
    if (maxIdx === 0) return undefined;
    const timer = setInterval(() => {
      setCarouselIdx(i => (i >= maxIdx ? 0 : i + 1));
    }, 5000);
    return () => clearInterval(timer);
  }, [maxIdx]);

  const prevSlide = () => setCarouselIdx(i => (i <= 0 ? maxIdx : i - 1));
  const nextSlide = () => setCarouselIdx(i => (i >= maxIdx ? 0 : i + 1));

  // Site config stats (fetched from Supabase site_config table)
  const [gStats, setGStats] = useState({
    granciare_stat1_value: '7,000', granciare_stat1_label: 'Olive Trees',
    granciare_stat2_value: '194 ha', granciare_stat2_label: 'Estate Hectares',
    granciare_stat3_value: '8', granciare_stat3_label: 'Bedrooms',
  });
  useEffect(() => {
    const keys = ['granciare_stat1_value','granciare_stat1_label','granciare_stat2_value','granciare_stat2_label','granciare_stat3_value','granciare_stat3_label'];
    supabase.from('site_config').select('key,value').in('key', keys).then(({ data }) => {
      if (data && data.length) {
        const merged = { ...gStats };
        data.forEach(r => { merged[r.key] = r.value; });
        setGStats(merged);
      }
    });
  }, []);

  // Sticky "Book Now" bar
  const [showSticky, setShowSticky] = useState(false);
  useEffect(() => {
    // Hidden while the form it points to (or the footer) is on screen, so it never covers them
    const onScroll = () => setShowSticky(window.scrollY > 600 && !anyInView(['#book', 'footer']));
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="granciare">

      {/* ── HERO ─────────────────────────────────────────────── */}
      <section className="hero">
        <div className="hero__bg">
          <img
            src="/images/pool/pool-aerial-estate.jpeg"
            alt="Granciare Estate aerial view, Umbria"
          />
          <div className="hero__overlay" />
        </div>
        <div className="hero__content container">
          <div className="hero__badge">{t('granciare.heroBadge')}</div>
          <h1 className="hero__title">
            {t('granciare.heroTitle1')}<br />
            <em>{t('granciare.heroTitle2')}</em>
          </h1>
          <p className="hero__sub">{t('granciare.heroSub')}</p>
          <div className="hero__actions">
            <a href="#book" className="btn btn-primary">{t('granciare.heroReserve')}</a>
            <a href="#story" className="btn btn-outline-light">{t('common.exploreEstate')}</a>
          </div>
        </div>
        <div className="hero__scroll">
          <span>{t('granciare.heroScroll')}</span>
          <div className="hero__scroll-line" />
        </div>
      </section>

      {/* ── INTRO ────────────────────────────────────────────── */}
      <section className="section granciare__intro" id="story">
        <div className="container">
          <div className="granciare__intro-grid">
            <div className="granciare__intro-text">
              <span className="section-label">{t('granciare.introLabel')}</span>
              <h2 className="section-title">{t('granciare.introTitle')}</h2>
              <p className="granciare__body">{t('granciare.introPara1')}</p>
              <p className="granciare__body mt-16">{t('granciare.introPara2')}</p>
              <div className="granciare__stats">
                <div className="stat">
                  <span className="stat__number">{gStats.granciare_stat1_value}</span>
                  <span className="stat__label">{gStats.granciare_stat1_label}</span>
                </div>
                <div className="stat">
                  <span className="stat__number">{gStats.granciare_stat2_value}</span>
                  <span className="stat__label">{gStats.granciare_stat2_label}</span>
                </div>
                <div className="stat">
                  <span className="stat__number">{gStats.granciare_stat3_value}</span>
                  <span className="stat__label">{gStats.granciare_stat3_label}</span>
                </div>
              </div>
            </div>
            <div className="granciare__intro-images">
              <div className="intro-img intro-img--main">
                <img src="/images/mansion/intro-main.jpeg" alt="Villa exterior" />
              </div>
              <div className="intro-img intro-img--accent">
                <img src="/images/landscape/intro-accent.jpeg" alt="Estate driveway" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── AMENITIES ────────────────────────────────────────── */}
      <section className="section granciare__amenities">
        <div className="container">
          <div className="text-center mb-48">
            <span className="section-label" style={{justifyContent:'center'}}>{t('granciare.amenitiesLabel')}</span>
            <h2 className="section-title">{t('granciare.amenitiesTitle')}</h2>
            <p className="section-subtitle" style={{margin:'0 auto'}}>
              {t('granciare.amenitiesSubtitle')}
            </p>
          </div>
          <div className="amenities__grid">
            {amenities.map(a => (
              <div key={a.label} className={`amenity-card amenity-card--${a.color}`}>
                <div className="amenity-card__icon-wrap">
                  <a.Icon />
                </div>
                <div className="amenity-card__text">
                  <h4 className="amenity-card__label">{a.label}</h4>
                  <p className="amenity-card__desc">{a.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── GALLERY SHOWCASE ─────────────────────────────────── */}
      {/* ── FACILITIES & AMENITIES ───────────────────────────── */}
      <FacilitiesSection />

      <GalleryShowcase />

      {/* ── LOCATION ─────────────────────────────────────────── */}
      <LocationSection />

      {/* ── GALLERY ──────────────────────────────────────────── */}
      <section className="granciare__gallery">
        <div className="gallery__header container">
          <div className="gallery__header-text">
            <span className="section-label">{t('granciare.galleryLabel')}</span>
            <h2 className="section-title">{t('granciare.galleryTitle')}</h2>
          </div>
          <button className="gallery__open-btn" onClick={() => setAlbumOpen(true)}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
              <rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
            </svg>
            {t('granciare.galleryBtn')}
          </button>
        </div>
        <div className="gallery__grid">
          {gallery.map((src, i) => (
            <div
              key={i}
              className={`gallery__item gallery__item--${i + 1}`}
              onClick={() => setAlbumOpen(true)}
              title="Click to open full photo album"
            >
              <img src={src} alt={`Gallery ${i + 1}`} />
              <div className="gallery__item-overlay">
                <span>{t('granciare.galleryViewAll')}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {albumOpen && <PhotoAlbum onClose={() => setAlbumOpen(false)} />}

      {/* ── TESTIMONIALS ─────────────────────────────────────── */}
      <section className="section granciare__testimonials">
        <div className="container">
          <div className="text-center mb-48">
            <span className="section-label" style={{justifyContent:'center'}}>{t('granciare.testimonialLabel')}</span>
            <h2 className="section-title">{t('granciare.testimonialTitle')}</h2>
          </div>
          <div className="testimonials__carousel">
            <div
              className="testimonials__track"
              style={{ transform: `translateX(-${carouselIdx * (100 / perView)}%)` }}
            >
              {testimonials.map((item, i) => (
                <div key={i} className="testimonial-card" style={{ flex: `0 0 calc(100% / ${perView})` }}>
                  <div className="testimonial-card__stars">
                    {'★'.repeat(item.rating || 5)}
                  </div>
                  <blockquote className="testimonial-card__quote">"{item.review_text}"</blockquote>
                  <div className="testimonial-card__author">
                    <span className="testimonial-card__name">{item.reviewer_name}</span>
                    <span className="testimonial-card__origin">{item.location}</span>
                  </div>
                </div>
              ))}
            </div>
            {maxIdx > 0 && (
              <div className="testimonials__nav">
                <button className="testimonials__btn" onClick={prevSlide} aria-label="Previous">‹</button>
                <div className="testimonials__dots">
                  {Array.from({ length: maxIdx + 1 }, (_, i) => (
                    <button
                      key={i}
                      className={`testimonials__dot${i === carouselIdx ? ' testimonials__dot--active' : ''}`}
                      onClick={() => setCarouselIdx(i)}
                      aria-label={`Go to review ${i + 1}`}
                    />
                  ))}
                </div>
                <button className="testimonials__btn" onClick={nextSlide} aria-label="Next">›</button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ── OLIVE OIL TEASER ─────────────────────────────────── */}
      <section className="section granciare__olive-teaser">
        <div className="container">
          <div className="olive-teaser">
            <div className="olive-teaser__img">
              <img src={oliveTeaser} alt="Granciare Olive Oil" />
            </div>
            <div className="olive-teaser__content">
              <span className="section-label">{t('granciare.oliveLabel')}</span>
              <h2 className="section-title">
                {t('granciare.oliveTitle1')}<br />
                <em>{t('granciare.oliveTitle2')}</em>
              </h2>
              <p className="granciare__body">{t('granciare.oliveTeaserPara1')}</p>
              <p className="granciare__body mt-16">{t('granciare.oliveTeaserPara2')}</p>
              <a href="/olive-oil" className="btn btn-primary mt-32">{t('granciare.oliveBtn')}</a>
            </div>
          </div>
        </div>
      </section>

      {/* ── BOOKING ──────────────────────────────────────────── */}
      <section className="section granciare__booking" id="book">
        <div className="container">
          <div className="granciare__booking-grid">
            <div className="granciare__booking-info">
              <span className="section-label">{t('booking.directLabel')}</span>
              <h2 className="section-title">
                {t('booking.directTitle').split('\n').map((line, i) => (
                  <span key={i}>{line}{i === 0 && <br />}</span>
                ))}
              </h2>
              <p className="granciare__body">{t('booking.directBody')}</p>
              <div className="contact-options mt-32">
                <a href="https://wa.me/393520730769" target="_blank" rel="noreferrer" className="contact-option">
                  <span className="contact-option__icon">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
                      <path d="M12 0C5.373 0 0 5.373 0 12c0 2.125.558 4.121 1.532 5.849L.057 23.5l5.797-1.522A11.954 11.954 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.818a9.818 9.818 0 01-5.001-1.366l-.36-.213-3.44.903.918-3.355-.234-.374A9.817 9.817 0 012.182 12C2.182 6.58 6.58 2.182 12 2.182S21.818 6.58 21.818 12 17.42 21.818 12 21.818z"/>
                    </svg>
                  </span>
                  <div>
                    <span className="contact-option__label">WhatsApp</span>
                    <span className="contact-option__value">{t('home.fastest')}</span>
                  </div>
                </a>
                <div className="contact-option">
                  <span className="contact-option__icon">✉</span>
                  <div>
                    <span className="contact-option__label">{t('home.email')}</span>
                    <a href="mailto:info@granciare.com" className="contact-option__value">info@granciare.com</a>
                    <a href="mailto:enquiry@granciare.com" className="contact-option__value">enquiry@granciare.com</a>
                  </div>
                </div>
                <a href="tel:+390763630996" className="contact-option">
                  <span className="contact-option__icon">☎</span>
                  <div>
                    <span className="contact-option__label">{t('home.phone')}</span>
                    <span className="contact-option__value">+39 0763 630996</span>
                  </div>
                </a>
              </div>
            </div>
            <BookingWidget variant="light" />
          </div>
        </div>
      </section>

      {/* ── STICKY BOOK CTA ──────────────────────────────────── */}
      <div className={`sticky-book${showSticky ? ' sticky-book--visible' : ''}`}>
        <div className="sticky-book__inner">
          <div className="sticky-book__info">
            <span className="sticky-book__name">Granciare · Allerona, Umbria</span>
            <span className="sticky-book__sub">{t('home.stickySub')}</span>
          </div>
          <a href="#book" className="btn btn-primary sticky-book__btn">{t('home.bookNow')}</a>
        </div>
      </div>

    </div>
  );
}
