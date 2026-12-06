import { type FormEvent, useState } from 'react';
import { AnimatedNumber } from './AnimatedNumber';
import { type CrewServiceId, type PageRoute, SUBPAGES } from '../data/pagesData';

interface SubPageViewProps {
  pageId: Exclude<PageRoute, 'home'>;
  onNavigate: (page: PageRoute) => void;
  onBookService: (service?: CrewServiceId) => void;
}

const SERVICE_NAV_LIST: { id: Exclude<PageRoute, 'home'>; label: string }[] = [
  { id: 'lawn-turf', label: 'Lawn & Turf' },
  { id: 'stone-walls', label: 'Stone & Walls' },
  { id: 'patio-beds', label: 'Patio & Beds' },
  { id: 'seasonal-cleanups', label: 'Seasonal Cleanups' },
  { id: 'about', label: 'About Us' },
  { id: 'guarantee', label: 'Guarantee' },
  { id: 'contact', label: 'Contact' },
];

export function SubPageView({
  pageId,
  onNavigate,
  onBookService,
}: SubPageViewProps) {
  const page = SUBPAGES[pageId];
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactNotes, setContactNotes] = useState('');
  const [contactError, setContactError] = useState('');
  const [contactSent, setContactSent] = useState(false);

  const handleContactSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (contactName.trim().length < 2 || contactPhone.trim().length < 7) {
      setContactError('Please enter your name and phone number so our crew can call back.');
      return;
    }
    setContactError('');
    setContactSent(true);
  };

  return (
    <div className="subpage-shell">
      <div className="container">
        <div className="subpage-topbar">
          <button
            type="button"
            className="subpage-back-btn"
            onClick={() => onNavigate('home')}
          >
            <svg width="15" height="15" viewBox="0 0 256 256" fill="none" aria-hidden="true">
              <line x1="216" y1="128" x2="40" y2="128" stroke="currentColor" strokeWidth="22" strokeLinecap="round" />
              <polyline points="112 56 40 128 112 200" stroke="currentColor" strokeWidth="22" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>Back to Home</span>
          </button>

          <nav className="subpage-switcher" aria-label="All pages">
            {SERVICE_NAV_LIST.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`subpage-nav-btn${pageId === item.id ? ' is-active' : ''}`}
                onClick={() => {
                  setContactSent(false);
                  setContactError('');
                  onNavigate(item.id);
                }}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </div>

        <section className="subpage-hero">
          <div className="subpage-hero-copy">
            <h1 className="subpage-title">{page.title}</h1>
            <p className="subpage-lead">{page.lead}</p>

            <div className="subpage-actions">
              <button
                type="button"
                className="btn btn-lime"
                onClick={() => onBookService(page.linkedService)}
              >
                <span>{page.ctaLabel}</span>
                <span className="btn-arrow-badge" aria-hidden="true">
                  <svg width="14" height="14" viewBox="0 0 256 256" fill="none">
                    <line x1="64" y1="192" x2="192" y2="64" stroke="currentColor" strokeWidth="24" strokeLinecap="round" />
                    <polyline points="88 64 192 64 192 168" stroke="currentColor" strokeWidth="24" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              </button>

              <a href="tel:+256772897766" className="btn btn-ghost">
                Call 0772 897766
              </a>
            </div>
          </div>

          <div className="subpage-hero-media">
            <img
              src={page.image}
              alt={page.imageAlt}
              referrerPolicy="no-referrer"
              className="subpage-hero-img"
            />
          </div>
        </section>

        <section className="subpage-metrics-strip" aria-label="Key figures">
          {page.metrics.map((metric) => (
            <div key={metric.label} className="subpage-metric-card">
              <AnimatedNumber
                target={metric.value}
                decimals={metric.decimals ?? 0}
                suffix={metric.suffix}
                className="subpage-metric-value"
              />
              <span className="subpage-metric-label">{metric.label}</span>
            </div>
          ))}
        </section>

        <section className="subpage-details-grid">
          <div className="subpage-deliverables">
            <h2 className="subpage-section-title">What Is Included.</h2>
            <div className="subpage-cards">
              {page.deliverables.map((item) => (
                <article key={item.title} className="subpage-detail-card">
                  <h3 className="subpage-card-title">{item.title}</h3>
                  <p className="subpage-card-desc">{item.detail}</p>
                </article>
              ))}
            </div>
          </div>

          <div className="subpage-side-panel">
            {pageId === 'contact' ? (
              <form className="subpage-contact-card" onSubmit={handleContactSubmit}>
                <h2 className="subpage-card-title">Request a Callback</h2>

                <div className="booking-field">
                  <label className="booking-label" htmlFor="contact-name">
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    className="booking-input"
                    placeholder="Alex Rivera"
                    value={contactName}
                    onChange={(e) => {
                      setContactName(e.target.value);
                      setContactSent(false);
                      if (contactError) setContactError('');
                    }}
                  />
                </div>

                <div className="booking-field">
                  <label className="booking-label" htmlFor="contact-phone">
                    Phone or WhatsApp Number
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    className="booking-input"
                    placeholder="0772 897766"
                    value={contactPhone}
                    onChange={(e) => {
                      setContactPhone(e.target.value);
                      setContactSent(false);
                      if (contactError) setContactError('');
                    }}
                  />
                </div>

                <div className="booking-field">
                  <label className="booking-label" htmlFor="contact-notes">
                    Property Area &amp; Notes
                  </label>
                  <textarea
                    id="contact-notes"
                    rows={3}
                    className="booking-input"
                    placeholder="Kololo · Lawn striping and stone wall wash"
                    value={contactNotes}
                    onChange={(e) => {
                      setContactNotes(e.target.value);
                      setContactSent(false);
                    }}
                  />
                </div>

                {contactError && <p className="booking-error">{contactError}</p>}

                <button type="submit" className="btn btn-lime btn-full">
                  <span>{contactSent ? 'Dispatch Request Sent' : 'Send Walkthrough Request'}</span>
                </button>

                <div className="subpage-direct-links">
                  <a
                    href="https://wa.me/256772897766"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="direct-link-btn"
                  >
                    WhatsApp Crew
                  </a>
                  <a href="tel:+256772897766" className="direct-link-btn">
                    Call 0772 897766
                  </a>
                </div>
              </form>
            ) : (
              <div className="subpage-preview-card">
                <img
                  src={page.secondaryImage}
                  alt={page.secondaryAlt}
                  referrerPolicy="no-referrer"
                  className="subpage-secondary-img"
                />
                <div className="subpage-preview-footer">
                  <span className="subpage-preview-location">Old Kira Rd, Kampala · Mon–Sat 7am</span>
                  <button
                    type="button"
                    className="btn btn-lime btn-full"
                    onClick={() => onBookService(page.linkedService)}
                  >
                    <span>{page.ctaLabel}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
