import crewLawnImg from '../assets/images/crew_lawn_dark_1796588562921.jpg';
import crewWallImg from '../assets/images/crew_walls_dark_1796588563051.jpg';
import crewPatioImg from '../assets/images/crew_patio_dark_1796588563396.jpg';
import showcaseLawnImg from '../assets/images/showcase_lawn_estate_1796588027814.jpg';
import showcaseStoneImg from '../assets/images/showcase_stone_patio_1796588028141.jpg';
import showcaseTwilightImg from '../assets/images/showcase_twilight_garden_1796588028710.jpg';
import yardAfterImg from '../assets/images/yard_after_manicured_1796588028795.jpg';
import bentoHedgesImg from '../assets/images/bento_hedges_detail_1796588029818.jpg';

export type PageRoute =
  | 'home'
  | 'lawn-turf'
  | 'stone-walls'
  | 'patio-beds'
  | 'seasonal-cleanups'
  | 'about'
  | 'contact'
  | 'guarantee';

export type CrewServiceId = 'lawn' | 'walls' | 'patio';

export interface PageMetric {
  value: number;
  decimals?: number;
  suffix: string;
  label: string;
}

export interface PageFeatureItem {
  title: string;
  detail: string;
}

export interface SubPageData {
  id: Exclude<PageRoute, 'home'>;
  category: string;
  title: string;
  lead: string;
  image: string;
  imageAlt: string;
  secondaryImage: string;
  secondaryAlt: string;
  linkedService?: CrewServiceId;
  ctaLabel: string;
  metrics: PageMetric[];
  deliverables: PageFeatureItem[];
}

export const SUBPAGES: Record<Exclude<PageRoute, 'home'>, SubPageData> = {
  'lawn-turf': {
    id: 'lawn-turf',
    category: 'Service',
    title: 'Precision Lawn & Turf Care.',
    lead: 'Balanced dual-direction striping, sharp perimeter edging along steel or stone borders, and spotless blower cleanup on every scheduled visit.',
    image: showcaseLawnImg,
    imageAlt: 'Freshly mowed striped emerald lawn bordered by clean steel edging',
    secondaryImage: crewLawnImg,
    secondaryAlt: 'Two-person landscaping crew mowing striped turf and blowing clippings',
    linkedService: 'lawn',
    ctaLabel: 'Book Lawn & Turf',
    metrics: [
      { value: 2.5, decimals: 1, suffix: ' in', label: 'Calibrated cut height' },
      { value: 100, decimals: 0, suffix: '%', label: 'Clippings removed' },
      { value: 3.5, decimals: 1, suffix: ' hr', label: 'Average estate visit' },
    ],
    deliverables: [
      {
        title: '01. Directional Stripe Mowing',
        detail: 'Alternating weekly mowing angles prevent turf rutting and keep lawn lines architectural.',
      },
      {
        title: '02. Vertical Steel & Bed Edging',
        detail: 'Crisp trenching separates healthy grass from gravel walks, mulch beds, and limestone paths.',
      },
      {
        title: '03. Spot Weed & Feed Care',
        detail: 'Targeted broadleaf control keeps thick grass thriving while protecting adjacent perennials.',
      },
      {
        title: '04. Hardscape Blow-Down',
        detail: 'Driveways, patios, and garden drains are swept clean before our crew leaves your gate.',
      },
    ],
  },
  'stone-walls': {
    id: 'stone-walls',
    category: 'Service',
    title: 'Stone Walls & Masonry Wash.',
    lead: 'Low-pressure masonry washing, moss and lichen removal, and controlled ivy trimming that restore natural stacked basalt and limestone.',
    image: showcaseStoneImg,
    imageAlt: 'Restored stacked basalt stone retaining wall beside a swept limestone courtyard patio',
    secondaryImage: crewWallImg,
    secondaryAlt: 'Two-person crew power-washing a stone retaining wall and trimming ivy',
    linkedService: 'walls',
    ctaLabel: 'Book Stone & Walls',
    metrics: [
      { value: 98, decimals: 0, suffix: '%', label: 'Surface moss lifted' },
      { value: 100, decimals: 0, suffix: '%', label: 'Mortar-safe pressure' },
      { value: 165, decimals: 0, suffix: '$', label: 'Starting seasonal visit' },
    ],
    deliverables: [
      {
        title: '01. Soft-Wash Stone Restoration',
        detail: 'Calibrated rotary nozzles lift weathered algae and grime without eroding historic mortar joints.',
      },
      {
        title: '02. Climbing Ivy & Vine Control',
        detail: 'Hand-pruning keeps greenery off coping caps and fascia while preserving healthy wall accents.',
      },
      {
        title: '03. Gravel & Joint Debris Flush',
        detail: 'Settled leaf mold and weed roots are extracted along wall bases and drainage weep holes.',
      },
      {
        title: '04. Natural Seal Inspection',
        detail: 'Post-wash walkthrough highlights loose capstones and water-runoff channels early.',
      },
    ],
  },
  'patio-beds': {
    id: 'patio-beds',
    category: 'Service',
    title: 'Patio Sweeping & Sculpted Beds.',
    lead: 'Spotless courtyard flagstone maintenance paired with hand-sheared boxwood geometry and freshly turned dark bark mulch.',
    image: bentoHedgesImg,
    imageAlt: 'Cleanly sheared evergreen boxwood hedges beside dark mulch beds',
    secondaryImage: crewPatioImg,
    secondaryAlt: 'Two-person crew sweeping flagstone pavers and shaping boxwood hedges',
    linkedService: 'patio',
    ctaLabel: 'Book Patio & Beds',
    metrics: [
      { value: 90, decimals: 0, suffix: '°', label: 'Crisp hedge line symmetry' },
      { value: 100, decimals: 0, suffix: '%', label: 'Hand-weeded beds' },
      { value: 145, decimals: 0, suffix: '$', label: 'Starting seasonal visit' },
    ],
    deliverables: [
      {
        title: '01. Flagstone & Paver Clearing',
        detail: 'Fine grit, moss shoots, and fallen petals are swept out cleanly from between stone joints.',
      },
      {
        title: '02. Boxwood & Topiary Shearing',
        detail: 'Balanced hand shears create tight, wind-resistant silhouettes along paths and entries.',
      },
      {
        title: '03. Deep Bed Weeding & Turning',
        detail: 'Root-pulled weeding followed by fresh bark dressing keeps moisture in and weeds out.',
      },
      {
        title: '04. Outdoor Furniture Reset',
        detail: 'Courtyard seating and planters are wiped dust-free and positioned cleanly after sweeping.',
      },
    ],
  },
  'seasonal-cleanups': {
    id: 'seasonal-cleanups',
    category: 'Service',
    title: 'Single-Season Full Restoration.',
    lead: 'Complete spring awakenings, summer storm clears, and autumn leaf hauls tailored to one season at a time with zero annual lock-in.',
    image: yardAfterImg,
    imageAlt: 'Full residential garden restored with trimmed hedges and striped turf',
    secondaryImage: showcaseTwilightImg,
    secondaryAlt: 'Modern cedar home surrounded by manicured hedges at dusk',
    linkedService: 'lawn',
    ctaLabel: 'Book Seasonal Cleanup',
    metrics: [
      { value: 3, decimals: 0, suffix: ' seasons', label: 'Flexible single plans' },
      { value: 100, decimals: 0, suffix: '%', label: 'Green waste composted' },
      { value: 1.4, decimals: 1, suffix: 'k', label: 'Yards restored' },
    ],
    deliverables: [
      {
        title: '01. Deep Leaf & Branch Haul-Away',
        detail: 'Every fallen branch, leaf drift, and winter mat is raked, chipped, and hauled 100% off-site.',
      },
      {
        title: '02. Dormant Shrub & Ornamental Pruning',
        detail: 'Timed cuts encourage dense spring blooms and keep sightlines clear around walkways.',
      },
      {
        title: '03. First-Cut Turf Conditioning',
        detail: 'Detaching matted grass blades prevents fungal patches and kickstarts even green growth.',
      },
      {
        title: '04. Drainage & Gutter-Drop Check',
        detail: 'Catch basins and stone swales near patios are cleared for heavy seasonal rains.',
      },
    ],
  },
  about: {
    id: 'about',
    category: 'Company',
    title: 'Architectural Care for Living Grounds.',
    lead: 'Greenspace Homes Landscaping Services pairs dependable residential crews with crisp masonry, hedge, and turf discipline from our Old Kira Rd hub.',
    image: showcaseTwilightImg,
    imageAlt: 'Modern residential property surrounded by freshly trimmed hedges and warm path lighting',
    secondaryImage: showcaseLawnImg,
    secondaryAlt: 'Freshly striped residential lawn with sharp steel edging',
    ctaLabel: 'Schedule a Walkthrough',
    metrics: [
      { value: 36, decimals: 0, suffix: '+', label: 'Seasons served' },
      { value: 380, decimals: 0, suffix: '+', label: 'Homeowners served' },
      { value: 4.9, decimals: 1, suffix: ' / 5', label: 'Client satisfaction' },
    ],
    deliverables: [
      {
        title: '01. Dedicated Two-Person Crew',
        detail: 'The same trained crew learns your gates, irrigation zones, and delicate plantings.',
      },
      {
        title: '02. Licensed & Insured Operations',
        detail: 'Full residential liability and crew coverage on every yard restoration and weekly visit.',
      },
      {
        title: '03. Season-by-Season Freedom',
        detail: 'Select Spring, Summer, or Autumn plans with clear pricing and zero forced year-long contracts.',
      },
      {
        title: '04. Old Kira Rd, Kampala Dispatch',
        detail: 'Morning departures start 7:00 AM Monday through Saturday for punctual completion before midday.',
      },
    ],
  },
  contact: {
    id: 'contact',
    category: 'Contact',
    title: 'Talk With Our Kampala Crew.',
    lead: 'Reach our Old Kira Rd dispatch desk directly via WhatsApp, phone, or request a free residential walkthrough for this season.',
    image: showcaseStoneImg,
    imageAlt: 'Cleanly maintained stone courtyard entry ready for inspection',
    secondaryImage: showcaseTwilightImg,
    secondaryAlt: 'Evening residential pathway framed by trimmed evergreens',
    ctaLabel: 'Book a Visit',
    metrics: [
      { value: 7, decimals: 0, suffix: ' am', label: 'Daily crew dispatch (Mon–Sat)' },
      { value: 24, decimals: 0, suffix: ' hr', label: 'Walkthrough quote turnaround' },
      { value: 100, decimals: 0, suffix: '%', label: 'Direct crew accountability' },
    ],
    deliverables: [
      {
        title: 'Address',
        detail: 'Old Kira Rd, Kampala — Residential Grounds & Masonry Dispatch.',
      },
      {
        title: 'Direct Phone',
        detail: '0772 897766 — Calls answered Mon–Sat from 7:00 AM.',
      },
      {
        title: 'Hours',
        detail: 'Monday through Saturday, opens 7:00 AM. Closed Sunday.',
      },
      {
        title: 'Walkthrough Quotes',
        detail: 'On-site property measurement with clear single-season pricing on the same day.',
      },
    ],
  },
  guarantee: {
    id: 'guarantee',
    category: 'Standards',
    title: 'Our Clean-Edge Seasonal Guarantee.',
    lead: 'Every visit concludes with inspected turf borders, clear flagstone paths, 100% hauled green waste, and flexible weather rescheduling.',
    image: bentoHedgesImg,
    imageAlt: 'Precision hedge shaping along clean residential walkway',
    secondaryImage: yardAfterImg,
    secondaryAlt: 'Spotless restored yard after cleanup',
    ctaLabel: 'Book With Confidence',
    metrics: [
      { value: 100, decimals: 0, suffix: '%', label: 'Green waste hauled' },
      { value: 48, decimals: 0, suffix: ' hr', label: 'Touch-up promise window' },
      { value: 0, decimals: 0, suffix: '', label: 'Annual lock-in contracts' },
    ],
    deliverables: [
      {
        title: '01. Same-Week Rain Shifts',
        detail: 'Heavy rain delays mowing to the very next dry morning without losing your weekly slot.',
      },
      {
        title: '02. Gate & Pet Check',
        detail: 'Latches, pet gates, and outdoor lighting cables are verified secure before crew sign-off.',
      },
      {
        title: '03. Compost-First Waste Handling',
        detail: 'Green trimmings leave your curb completely and route directly into regional organic composting.',
      },
      {
        title: '04. 48-Hour Edge Touch-Up',
        detail: 'If any corner line settles unevenly, message us within 48 hours for a prompt crew return.',
      },
    ],
  },
};
