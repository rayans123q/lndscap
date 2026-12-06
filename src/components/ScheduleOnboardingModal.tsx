import { type FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { type CrewServiceId } from '../data/pagesData';
import crewLawnMowing from '../assets/images/crew_lawn_mowing_1796587316754.jpg';
import crewStoneWall from '../assets/images/crew_stone_wall_1796587317438.jpg';
import crewPatioCare from '../assets/images/crew_patio_care_1796587316751.jpg';
import serviceHedge from '../assets/images/service_hedge_sculpting_1796596632441.jpg';
import serviceTree from '../assets/images/service_tree_pruning_1796596650110.jpg';
import serviceSod from '../assets/images/service_sod_installation_1796596667102.jpg';
import serviceCleanup from '../assets/images/yard_after_manicured_1796588028795.jpg';

interface ServiceOption {
  id: string;
  label: string;
  backdrop: CrewServiceId;
  image: string;
  tagline: string;
  details: string;
  custom?: boolean;
}

const DEFAULT_SERVICES: ServiceOption[] = [
  {
    id: 'lawn-turf',
    label: 'Lawn & Turf Mowing',
    backdrop: 'lawn',
    image: crewLawnMowing,
    tagline: 'Precision striped mowing & steel edging',
    details: 'Sharp boundary lines, mulch or bagged clipping haul, walkway sweeps.',
  },
  {
    id: 'stone-walls',
    label: 'Stone & Retaining Wall Wash',
    backdrop: 'walls',
    image: crewStoneWall,
    tagline: 'High-pressure wash & mortar moss removal',
    details: 'Restores natural basalt tone, clears algae streaks and stone joints.',
  },
  {
    id: 'patio-beds',
    label: 'Patio & Garden Beds',
    backdrop: 'patio',
    image: crewPatioCare,
    tagline: 'Flagstone sweeping & flowerbed re-edging',
    details: 'Cleans pavers, sweeps joints, trims weed encroachers, and neatens beds.',
  },
  {
    id: 'hedge-sculpting',
    label: 'Hedge & Shrub Sculpting',
    backdrop: 'patio',
    image: serviceHedge,
    tagline: 'Razor-straight boxwood & privacy hedges',
    details: 'Hand-sheared topiary and geometric shaping for immaculate borders.',
  },
  {
    id: 'tree-pruning',
    label: 'Tree Trimming & Pruning',
    backdrop: 'walls',
    image: serviceTree,
    tagline: 'Canopy elevation, deadwooding & pruning',
    details: 'Certified safety pruning, opening up sky sunlight and protecting roofing.',
  },
  {
    id: 'seasonal-cleanup',
    label: 'Seasonal Yard Cleanup',
    backdrop: 'lawn',
    image: serviceCleanup,
    tagline: 'Full organic green-waste overhaul',
    details: 'Deep raking, fallen branch hauling, weed clearing ready for the season.',
  },
  {
    id: 'turf-sodding',
    label: 'New Turf & Sod Installation',
    backdrop: 'lawn',
    image: serviceSod,
    tagline: 'Premium fresh turfgrass rolls & soil grading',
    details: 'Grade soil level, roll out drought-hardy sod, tamp seams, and initial irrigation.',
  },
];

const SIZE_ESTIMATES = [
  'Small Yard (< 3k sq ft)',
  'Standard (3k–6k sq ft)',
  'Large Estate (6k+ sq ft)',
];

const INITIAL_MAP: Record<CrewServiceId, string> = {
  lawn: 'lawn-turf',
  walls: 'stone-walls',
  patio: 'patio-beds',
};

interface ScheduleOnboardingModalProps {
  open: boolean;
  preselectService?: CrewServiceId;
  crewImages: Record<CrewServiceId, string>;
  onClose: () => void;
}

export function ScheduleOnboardingModal({
  open,
  preselectService = 'lawn',
  crewImages,
  onClose,
}: ScheduleOnboardingModalProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [servicesList, setServicesList] = useState<ServiceOption[]>(DEFAULT_SERVICES);
  const [selectedServices, setSelectedServices] = useState<string[]>([
    INITIAL_MAP[preselectService],
  ]);
  const [customServiceText, setCustomServiceText] = useState<string>('');
  const [focusBackdrop, setFocusBackdrop] = useState<CrewServiceId>(preselectService);
  const [expandedServiceId, setExpandedServiceId] = useState<string | null>(null);
  const autoCloseTimerRef = useRef<number | null>(null);

  const [locationText, setLocationText] = useState<string>('');
  const [clientName, setClientName] = useState<string>('');
  const [gpsCoords, setGpsCoords] = useState<string>('');
  const [gpsLoading, setGpsLoading] = useState<boolean>(false);
  const [gpsNote, setGpsNote] = useState<string>('');

  const [sizeEstimate, setSizeEstimate] = useState<string>('');
  const [customSize, setCustomSize] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [sentToWhatsApp, setSentToWhatsApp] = useState<boolean>(false);

  useEffect(() => {
    return () => {
      if (autoCloseTimerRef.current !== null) {
        window.clearTimeout(autoCloseTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    setStep(1);
    setSelectedServices([INITIAL_MAP[preselectService]]);
    setFocusBackdrop(preselectService);
    setErrorMsg('');
    setSentToWhatsApp(false);
  }, [open, preselectService]);

  const selectedLabels = useMemo(() => {
    return servicesList
      .filter((s) => selectedServices.includes(s.id))
      .map((s) => s.label);
  }, [servicesList, selectedServices]);

  const combinedSize = useMemo(() => {
    const trimmed = customSize.trim();
    if (trimmed && sizeEstimate) {
      return `${trimmed} (${sizeEstimate})`;
    }
    return trimmed || sizeEstimate;
  }, [customSize, sizeEstimate]);

  const whatsappUrl = useMemo(() => {
    const liveLocQuery = gpsCoords
      ? `https://maps.google.com/?q=${encodeURIComponent(gpsCoords)}`
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(locationText.trim() || 'Kampala')}`;

    const lines = [
      'Hello Greenspace Homes Landscaping Services,',
      '',
      'I would like to schedule a visit.',
      '',
      `Selected Services: ${selectedLabels.join(', ') || 'General Landscaping'}`,
      clientName.trim() ? `Name: ${clientName.trim()}` : '',
      `Location Address: ${locationText.trim() || 'Kampala'}`,
      gpsCoords ? `📍 Live Location Link: https://maps.google.com/?q=${encodeURIComponent(gpsCoords)}` : `📍 Location Map Link: ${liveLocQuery}`,
      `Property Size: ${combinedSize || 'To be measured on site'}`,
      '',
      'Please let me know your earliest available visit slot.',
    ].filter(Boolean);

    return `https://wa.me/256772897766?text=${encodeURIComponent(lines.join('\n'))}`;
  }, [selectedLabels, clientName, locationText, gpsCoords, combinedSize]);

  if (!open) return null;

  const toggleService = (service: ServiceOption) => {
    setFocusBackdrop(service.backdrop);
    setErrorMsg('');

    if (autoCloseTimerRef.current !== null) {
      window.clearTimeout(autoCloseTimerRef.current);
      autoCloseTimerRef.current = null;
    }

    // Toggle service selection in booking list
    setSelectedServices((prev) =>
      prev.includes(service.id)
        ? prev.filter((id) => id !== service.id)
        : [...prev, service.id]
    );

    // If currently expanded, close it softly
    if (expandedServiceId === service.id) {
      setExpandedServiceId(null);
    } else {
      // Smoothly expand, scroll so user sees the image clearly, then softly auto-close
      setExpandedServiceId(service.id);
      setTimeout(() => {
        const el = document.getElementById(`service-expand-${service.id}`);
        el?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 50);

      autoCloseTimerRef.current = window.setTimeout(() => {
        setExpandedServiceId((current) => (current === service.id ? null : current));
        autoCloseTimerRef.current = null;
      }, 2600);
    }
  };

  const handleAddCustomService = (e?: FormEvent) => {
    if (e) e.preventDefault();
    const cleaned = customServiceText.trim();
    if (cleaned.length < 2) return;

    const id = `custom-${cleaned.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`;
    const newItem: ServiceOption = {
      id,
      label: cleaned,
      backdrop: focusBackdrop,
      image: crewImages[focusBackdrop] || crewLawnMowing,
      tagline: 'Custom requested service',
      details: 'Added to your personalized booking itinerary.',
      custom: true,
    };
    setServicesList((prev) => [...prev, newItem]);
    setSelectedServices((prev) => [...prev, id]);
    setExpandedServiceId(id);
    setCustomServiceText('');
    setErrorMsg('');
  };

  const handleRequestLocation = () => {
    setErrorMsg('');
    if (!('geolocation' in navigator)) {
      setGpsNote('GPS not supported in this browser. Enter your street or area below.');
      return;
    }

    setGpsLoading(true);
    setGpsNote('Requesting location permission...');

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude.toFixed(6);
        const lng = pos.coords.longitude.toFixed(6);
        const coordString = `${lat}, ${lng}`;
        setGpsCoords(coordString);

        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`
          );
          if (res.ok) {
            const data = (await res.json()) as {
              display_name?: string;
              address?: {
                road?: string;
                suburb?: string;
                neighbourhood?: string;
                city?: string;
                town?: string;
              };
            };
            const parts = [
              data.address?.road,
              data.address?.neighbourhood || data.address?.suburb,
              data.address?.city || data.address?.town,
            ].filter(Boolean);
            const cleanAddress = parts.length > 0 ? parts.join(', ') : data.display_name || '';
            if (cleanAddress) {
              setLocationText(cleanAddress);
            }
          }
        } catch {
          if (!locationText.trim()) {
            setLocationText(`Kampala (${coordString})`);
          }
        } finally {
          setGpsLoading(false);
          setGpsNote(`Live Location linked: https://maps.google.com/?q=${coordString}`);
        }
      },
      (err) => {
        setGpsLoading(false);
        if (err.code === 1) {
          setGpsNote('Location access was not granted. Tap a quick neighborhood below or type your street.');
        } else {
          setGpsNote('Could not detect GPS. Tap a quick neighborhood below or type your street.');
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  const handleStep1Next = () => {
    const pendingCustom = customServiceText.trim();
    if (pendingCustom.length >= 2) {
      handleAddCustomService();
      setStep(2);
      return;
    }
    if (selectedServices.length === 0) {
      setErrorMsg('Check at least one service to continue.');
      return;
    }
    setErrorMsg('');
    setStep(2);
  };

  const handleStep2Next = () => {
    if (locationText.trim().length < 3 && !gpsCoords) {
      setErrorMsg('Allow location access or type your street / area.');
      return;
    }
    setErrorMsg('');
    setStep(3);
  };

  const stepTitle =
    step === 1 ? 'Service' : step === 2 ? 'Location' : 'Property Size';

  return (
    <div
      className="schedule-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="schedule-modal-title"
      data-lenis-prevent
    >
      <div className="schedule-modal-bg" aria-hidden="true">
        {(Object.keys(crewImages) as CrewServiceId[]).map((key) => (
          <img
            key={key}
            src={crewImages[key]}
            alt=""
            referrerPolicy="no-referrer"
            className={`schedule-bg-img${focusBackdrop === key ? ' is-visible' : ''}`}
          />
        ))}
        <div className="schedule-bg-scrim" />
      </div>

      <div className="schedule-modal-dismiss" onClick={onClose} />

      <div className="schedule-modal-card onboarding-card onboarding-modal-animate">
        <div className="onboarding-fixed-top">
          <div className="schedule-modal-header">
            <div className="onboarding-brand-head">
              <span className="brand-logo-wrap">
                <img
                  src="/assets/aistudio/image_ce5af6ac.png"
                  alt="Greenspace Homes"
                  referrerPolicy="no-referrer"
                  className="brand-logo-img"
                  width={34}
                  height={34}
                />
              </span>
              <h2 id="schedule-modal-title" className="schedule-modal-title">
                {stepTitle}
              </h2>
            </div>

            <button
              type="button"
              className="icon-btn"
              aria-label="Close booking modal"
              onClick={onClose}
            >
              <svg width="18" height="18" viewBox="0 0 256 256" fill="none" aria-hidden="true">
                <line x1="200" y1="56" x2="56" y2="200" stroke="currentColor" strokeWidth="20" strokeLinecap="round" />
                <line x1="200" y1="200" x2="56" y2="56" stroke="currentColor" strokeWidth="20" strokeLinecap="round" />
              </svg>
            </button>
          </div>

          <div className="onboarding-progress-bars" aria-hidden="true">
            {[1, 2, 3].map((idx) => (
              <span
                key={idx}
                className={`onboarding-bar-seg${step >= idx ? ' is-filled' : ''}`}
              />
            ))}
          </div>
        </div>

        <div className="onboarding-scroll-body" data-lenis-prevent>
          {step === 1 && (
            <div className="onboarding-pane onboarding-pane-fade" key="step-1">
              <div className="onboarding-checklist">
                {servicesList.map((service, idx) => {
                  const checked = selectedServices.includes(service.id);
                  const expanded = expandedServiceId === service.id;
                  return (
                    <div
                      key={service.id}
                      id={`service-expand-${service.id}`}
                      className="service-expand-wrap"
                      style={{ animationDelay: `${idx * 40}ms` }}
                    >
                      <button
                        type="button"
                        className={`onboarding-check-row${checked ? ' is-selected' : ''}`}
                        onClick={() => toggleService(service)}
                        aria-pressed={checked}
                      >
                        <span className="onboarding-check-label">{service.label}</span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span
                            className="service-expand-btn"
                            aria-hidden="true"
                          >
                            <svg
                              width="16"
                              height="16"
                              viewBox="0 0 24 24"
                              fill="none"
                              style={{
                                transform: expanded ? 'rotate(180deg)' : 'none',
                                transition: 'transform 220ms ease',
                              }}
                            >
                              <polyline points="6 9 12 15 18 9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          </span>
                          <span className="onboarding-check-box" aria-hidden="true">
                            {checked && (
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
                                <polyline
                                  points="20 6 9 17 4 12"
                                  stroke="currentColor"
                                  strokeWidth="3"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                            )}
                          </span>
                        </div>
                      </button>

                      {expanded && (
                        <div className="service-expand-preview">
                          <img
                            src={service.image || crewImages[service.backdrop] || crewImages.lawn}
                            alt={service.label}
                            referrerPolicy="no-referrer"
                            className="service-preview-img"
                          />
                          <div className="service-preview-gradient" />
                          <div className="service-preview-caption">
                            <span className="service-preview-tagline">{service.tagline}</span>
                            <span className="service-preview-desc">{service.details}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <form className="onboarding-custom-row" onSubmit={handleAddCustomService}>
                <input
                  type="text"
                  className="booking-input"
                  aria-label="Add your own service"
                  placeholder="Add your own service..."
                  value={customServiceText}
                  onChange={(e) => setCustomServiceText(e.target.value)}
                />
                <button
                  type="submit"
                  className="btn btn-ghost onboarding-add-btn"
                  disabled={customServiceText.trim().length < 2}
                >
                  Add
                </button>
              </form>

              {errorMsg && <p className="booking-error">{errorMsg}</p>}
            </div>
          )}

          {step === 2 && (
            <div className="onboarding-pane onboarding-pane-fade" key="step-2">
              <div className="onboarding-gps-box">
                <button
                  type="button"
                  className={`btn btn-ghost onboarding-gps-btn${gpsCoords ? ' is-pinned' : ''}`}
                  onClick={handleRequestLocation}
                  disabled={gpsLoading}
                >
                  <svg width="17" height="17" viewBox="0 0 256 256" fill="none" aria-hidden="true">
                    <circle cx="128" cy="104" r="32" stroke="currentColor" strokeWidth="18" />
                    <path d="M208,104c0,72-80,128-80,128S48,176,48,104a80,80,0,0,1,160,0Z" stroke="currentColor" strokeWidth="18" />
                  </svg>
                  <span>
                    {gpsLoading
                      ? 'Requesting GPS Permission...'
                      : gpsCoords
                        ? 'Live Location Linked ✓'
                        : 'Share Live Location'}
                  </span>
                </button>
                {gpsNote && <span className="onboarding-gps-note">{gpsNote}</span>}
              </div>

              <div className="booking-field">
                <label className="booking-label" htmlFor="onboarding-location">
                  Street, Estate, or Neighborhood
                </label>
                <input
                  id="onboarding-location"
                  type="text"
                  className="booking-input"
                  placeholder="e.g. Old Kira Rd, Bukoto, Kampala"
                  value={locationText}
                  onChange={(e) => {
                    setLocationText(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                />
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '10px' }}>
                  <span style={{ fontSize: '12px', color: 'var(--text-secondary)', alignSelf: 'center', marginRight: '4px' }}>Quick Pick:</span>
                  {['Old Kira Rd, Bukoto', 'Kololo', 'Nakasero', 'Ntinda', 'Naguru', 'Muyenga'].map((hood) => (
                    <button
                      key={hood}
                      type="button"
                      className="topic-btn"
                      style={{ fontSize: '12px', minHeight: '30px', padding: '4px 10px' }}
                      onClick={() => {
                        setLocationText(hood);
                        setGpsCoords('0.3476, 32.5825 (Kampala Pinned)');
                        setGpsNote(`Pinned: ${hood}`);
                      }}
                    >
                      {hood}
                    </button>
                  ))}
                </div>
              </div>

              <div className="booking-field">
                <label className="booking-label" htmlFor="onboarding-name">
                  Your Name (Optional)
                </label>
                <input
                  id="onboarding-name"
                  type="text"
                  className="booking-input"
                  placeholder="e.g. Sarah Namukasa"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                />
              </div>

              {errorMsg && <p className="booking-error">{errorMsg}</p>}
            </div>
          )}

          {step === 3 && (
            <div className="onboarding-pane onboarding-pane-fade" key="step-3">
              <div className="schedule-group">
                <span className="config-label">Estimate Size</span>
                <div className="option-row">
                  {SIZE_ESTIMATES.map((label) => (
                    <button
                      key={label}
                      type="button"
                      className={`pill-option${sizeEstimate === label ? ' is-active' : ''}`}
                      onClick={() => {
                        setSizeEstimate((prev) => (prev === label ? '' : label));
                        if (errorMsg) setErrorMsg('');
                      }}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="booking-field">
                <label className="booking-label" htmlFor="onboarding-custom-size">
                  Or Write Property Size &amp; Notes
                </label>
                <input
                  id="onboarding-custom-size"
                  type="text"
                  className="booking-input"
                  placeholder="e.g. 50 x 100 ft plot, front lawn & stone wall"
                  value={customSize}
                  onChange={(e) => {
                    setCustomSize(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                />
              </div>

              <div className="onboarding-summary">
                <div className="onboarding-summary-row">
                  <span className="onboarding-sum-key">Service</span>
                  <span className="onboarding-sum-val">{selectedLabels.join(', ')}</span>
                </div>
                <div className="onboarding-summary-row">
                  <span className="onboarding-sum-key">Live Location</span>
                  <span className="onboarding-sum-val">
                    {gpsCoords ? `GPS (${gpsCoords})` : locationText.trim() || 'Kampala'}
                  </span>
                </div>
                <div className="onboarding-summary-row">
                  <span className="onboarding-sum-key">Size</span>
                  <span className="onboarding-sum-val">
                    {combinedSize || 'Pick an estimate or write size above'}
                  </span>
                </div>
              </div>

              {errorMsg && <p className="booking-error">{errorMsg}</p>}
            </div>
          )}
        </div>

        <div className="onboarding-fixed-footer">
          {step === 1 && (
            <>
              <span className="onboarding-count">
                {selectedServices.length} selected
              </span>
              <button type="button" className="btn btn-lime" onClick={handleStep1Next}>
                <span>Next</span>
                <span className="btn-arrow-badge" aria-hidden="true">
                  <svg width="13" height="13" viewBox="0 0 256 256" fill="none">
                    <line x1="40" y1="128" x2="216" y2="128" stroke="currentColor" strokeWidth="24" strokeLinecap="round" />
                    <polyline points="144 56 216 128 144 200" stroke="currentColor" strokeWidth="24" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              </button>
            </>
          )}

          {step === 2 && (
            <>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => {
                  setErrorMsg('');
                  setStep(1);
                }}
              >
                Back
              </button>
              <button type="button" className="btn btn-lime" onClick={handleStep2Next}>
                <span>Next</span>
                <span className="btn-arrow-badge" aria-hidden="true">
                  <svg width="13" height="13" viewBox="0 0 256 256" fill="none">
                    <line x1="40" y1="128" x2="216" y2="128" stroke="currentColor" strokeWidth="24" strokeLinecap="round" />
                    <polyline points="144 56 216 128 144 200" stroke="currentColor" strokeWidth="24" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              </button>
            </>
          )}

          {step === 3 && (
            <>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => {
                  setErrorMsg('');
                  setStep(2);
                }}
              >
                Back
              </button>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-lime"
                onClick={(e) => {
                  if (!combinedSize) {
                    e.preventDefault();
                    setErrorMsg('Pick a size estimate or write your property size.');
                    return;
                  }
                  setSentToWhatsApp(true);
                }}
              >
                <span>{sentToWhatsApp ? 'Open WhatsApp Again' : 'Schedule a Visit'}</span>
                <span className="btn-arrow-badge" aria-hidden="true">
                  <svg width="13" height="13" viewBox="0 0 256 256" fill="none">
                    <line x1="64" y1="192" x2="192" y2="64" stroke="currentColor" strokeWidth="24" strokeLinecap="round" />
                    <polyline points="88 64 192 64 192 168" stroke="currentColor" strokeWidth="24" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              </a>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
