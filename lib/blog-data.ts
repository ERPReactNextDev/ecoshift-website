import type { BlogPost } from './types'

export const blogPosts: BlogPost[] = [
  {
    slug: 'led-retrofit-roi-guide',
    title: 'LED Retrofit ROI: How to Calculate Your Savings',
    excerpt: 'Learn how to calculate the return on investment for an LED lighting retrofit, including energy savings, maintenance costs, and payback periods.',
    content: '<p>Upgrading to LED lighting is one of the most impactful energy-saving investments a business can make.</p><h2>Step 1: Measure Current Consumption</h2><p>Start by auditing your existing lighting. Note wattage, hours of operation, and quantity for each fixture type.</p><h2>Step 2: Calculate Proposed Consumption</h2><p>LED replacements typically use 50–70% less energy.</p><h2>Step 3: Factor in Maintenance</h2><p>LEDs last 3–5× longer than fluorescent or halogen lamps.</p><h2>Step 4: Determine Payback Period</h2><p>Divide the total project cost by annual savings. Most retrofits pay back in 1–3 years.</p>',
    author: 'Ecoshift Team',
    publishedAt: '2026-01-15',
    tags: ['LED', 'Energy Savings', 'ROI', 'Retrofit'],
    ogImage: '/og-default.webp'
  },
  {
    slug: 'choosing-right-color-temperature',
    title: 'Choosing the Right Color Temperature for Your Space',
    excerpt: 'Warm, neutral, or cool? Understanding color temperature and how it affects mood, productivity, and visual comfort in different environments.',
    content: '<p>Color temperature, measured in Kelvin (K), describes the appearance of light.</p><h2>Warm White (2700K–3000K)</h2><p>Ideal for hospitality and relaxing environments.</p><h2>Neutral White (3500K–4000K)</h2><p>Suitable for offices, retail, and general commercial spaces.</p><h2>Cool White (5000K–6500K)</h2><p>Best for industrial, healthcare, and detail-oriented work areas.</p>',
    author: 'Ecoshift Team',
    publishedAt: '2026-02-08',
    tags: ['Color Temperature', 'Design', 'Lighting Basics'],
    ogImage: '/og-default.webp'
  },
  {
    slug: 'smart-lighting-controls-explained',
    title: 'Smart Lighting Controls Explained',
    excerpt: 'From occupancy sensors to daylight harvesting, discover how smart controls can reduce energy costs beyond LED upgrades.',
    content: '<p>LED upgrades deliver significant savings, but smart controls can push energy reduction further — sometimes by an additional 30–50%.</p><h2>Occupancy Sensors</h2><p>Detect presence and turn lights on or off automatically.</p><h2>Daylight Harvesting</h2><p>Uses photosensors to dim artificial light when natural light is sufficient.</p><h2>Scheduling</h2><p>Time-based control ensures lights are off when spaces are unoccupied.</p>',
    author: 'Ecoshift Team',
    publishedAt: '2026-03-20',
    tags: ['Smart Lighting', 'Controls', 'Energy Savings'],
    ogImage: '/og-default.webp'
  },
  {
    slug: 'warehouse-lighting-best-practices',
    title: 'Warehouse Lighting Best Practices',
    excerpt: 'High-bay LED lighting design for warehouses: optimal lux levels, uniformity ratios, and fixture placement.',
    content: '<p>Proper warehouse lighting is critical for safety, productivity, and energy efficiency.</p><h2>Lux Levels</h2><p>General storage areas need 150–200 lux; packing and inspection zones need 300–500 lux.</p><h2>Uniformity</h2><p>A uniformity ratio of 0.6 or better prevents dark spots and eye strain.</p><h2>Motion Sensors</h2><p>In aisles and low-traffic zones, motion sensors reduce energy waste.</p>',
    author: 'Ecoshift Team',
    publishedAt: '2026-04-12',
    tags: ['Warehouse', 'Industrial', 'High-Bay', 'Best Practices'],
    ogImage: '/og-default.webp'
  },
  {
    slug: 'understanding-lumen-output',
    title: 'Understanding Lumen Output vs. Wattage',
    excerpt: 'Why lumens matter more than watts when comparing lighting products, and how to use efficacy to evaluate efficiency.',
    content: '<p>Watts measure power consumption, not light output. Lumens measure the actual light a fixture produces.</p><h2>What Are Lumens?</h2><p>A lumen is a unit of luminous flux — the total quantity of visible light emitted by a source.</p><h2>Lumens Per Watt (Efficacy)</h2><p>A 100 lm/W LED is far more efficient than a 15 lm/W incandescent.</p>',
    author: 'Ecoshift Team',
    publishedAt: '2026-05-03',
    tags: ['Lumens', 'Wattage', 'Efficacy', 'Lighting Basics'],
    ogImage: '/og-default.webp'
  },
  {
    slug: 'solar-street-lighting-for-barangays',
    title: 'Solar Street Lighting for Barangays: A Practical Guide',
    excerpt: 'How solar-powered streetlights cut electricity bills and maintenance costs for local government units — sizing, placement, and what to look for.',
    content: '<p>For many barangays and subdivisions, extending the electrical grid is expensive and slow. Solar streetlights offer a faster, more affordable path to safe, well-lit communities.</p><h2>Why Solar Makes Sense</h2><p>Solar fixtures need no trenching, no wiring, and no monthly electricity bill. A properly sized system pays for itself within a few years through eliminated energy and maintenance costs.</p><h2>Sizing the System</h2><p>Match panel wattage and battery capacity to your lighting hours and weather patterns. A typical all-night fixture needs a 60–100W panel and a 40–60Ah lithium battery.</p><h2>Placement Tips</h2><p>Install poles where panels get 6+ hours of direct sun, keep lights 8–12 meters high on main roads, and angle fixtures to minimize glare for drivers and pedestrians.</p><img src="https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=1200&q=80" alt="City street illuminated by modern lighting at night" /><h2>Maintenance</h2><p>Plan for panel cleaning every few months and battery replacement every 4–6 years. Choose fixtures with replaceable parts to avoid full-unit swaps.</p>',
    author: 'Ecoshift Team',
    publishedAt: '2026-10-08',
    tags: ['Solar', 'Street Lighting', 'LGU', 'Outdoor'],
    image: 'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=1200&q=80',
    ogImage: 'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=1200&q=80'
  },
  {
    slug: 'led-vs-fluorescent-upgrade',
    title: 'LED vs. Fluorescent: Is It Time to Upgrade?',
    excerpt: 'A side-by-side comparison of LED and fluorescent lighting covering energy use, lifespan, light quality, and total cost of ownership.',
    content: '<p>Many offices and commercial spaces still run on T8 fluorescent tubes. Here is how LED compares across the metrics that matter.</p><h2>Energy Efficiency</h2><p>An 18W LED tube replaces a 36W fluorescent and delivers similar or better light output — roughly 50% less energy for the same brightness.</p><h2>Lifespan</h2><p>Quality LEDs last 25,000–50,000 hours versus 10,000–15,000 for fluorescents, and they do not suffer lumen depreciation or flicker as they age.</p><h2>Light Quality</h2><p>Modern LEDs offer high CRI options (90+) for accurate color rendering, instant full brightness with no warm-up, and zero UV emission.</p><img src="https://images.unsplash.com/photo-1497366216548-37526070297c?w=1200&q=80" alt="Modern office interior with bright, even lighting" /><h2>Total Cost</h2><p>Factor in lamp price, labor for relamping, and disposal. LEDs usually win on total cost of ownership within 2–3 years despite a higher upfront price.</p>',
    author: 'Ecoshift Team',
    publishedAt: '2026-09-18',
    tags: ['LED', 'Fluorescent', 'Retrofit', 'Comparison'],
    image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=1200&q=80',
    ogImage: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=1200&q=80'
  },
  {
    slug: 'understanding-ip-ratings-outdoor',
    title: 'Understanding IP Ratings for Outdoor Lighting',
    excerpt: 'What IP65, IP66, and IP67 actually mean for your fixtures — and why the rating matters for Philippine weather.',
    content: '<p>IP (Ingress Protection) ratings tell you how well a fixture resists dust and water. For outdoor lighting in the Philippines, the rating is one of the most important specs to check.</p><h2>Reading the Code</h2><p>The first digit covers solids (6 = dust-tight), the second covers liquids (6 = powerful jets, 7 = temporary immersion, 8 = continuous immersion).</p><h2>What You Need Outdoors</h2><p>For general outdoor use — gardens, facades, carports — IP65 is the minimum. For floodlights exposed to heavy rain or near bodies of water, choose IP66 or IP67.</p><h2>Beyond the Rating</h2><p>A high IP rating does not guarantee longevity. Look for UV-stabilized housings, corrosion-resistant materials, and proper cable glands — cheap fixtures often fail at the seams first.</p><img src="https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=1200&q=80" alt="Outdoor city lighting at night" /><h2>Quick Rule</h2><p>Under eaves or covered areas: IP44+ is acceptable. Fully exposed: IP65 minimum. Near pools, docks, or flood-prone zones: IP67 or higher.</p>',
    author: 'Ecoshift Team',
    publishedAt: '2026-08-27',
    tags: ['IP Rating', 'Outdoor', 'Waterproof', 'Buying Guide'],
    image: 'https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=1200&q=80',
    ogImage: 'https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=1200&q=80'
  }
]
