export const site = {
  name: 'ShivShaktiKashi',
  url: 'https://shivshaktikashi.com',
  phone: '+91 92190 23673',
  tel: '+919219023673',
  whatsapp: '919219023673', // country code is required by wa.me
  email: 'info@shivshaktikashi.com',
  email2: 'shivshaktikashivns@gmail.com',
  socials: [ // name, icon in src/icons, link
    ['Instagram', 'instagram-logo-fill', 'https://www.instagram.com/shivashakti_kashi'],
    ['Facebook', 'facebook-logo-fill', 'https://www.facebook.com/share/1A7gzf5f1m/'],
    ['YouTube', 'youtube-logo-fill', 'https://youtube.com/@shivshaktikashitravels'],
  ],
  address: 'Dashashwamedh, Varanasi, UP 221001',
  // The same address in parts, for Google. Keep it identical to the Google Business Profile.
  postal: { streetAddress: 'Dashashwamedh', addressLocality: 'Varanasi', addressRegion: 'Uttar Pradesh', postalCode: '221001', addressCountry: 'IN' },
  // Paste the IDs here. Analytics loads only after a visitor agrees, and the cookie banner,
  // "Cookie settings" link and privacy policy text appear by themselves once an ID is set.
  analytics: {
    ga4: process.env.GA4_ID || '', // Google Analytics, looks like G-XXXXXXXXXX
    clarity: process.env.CLARITY_ID || '', // Microsoft Clarity project ID
  },
  // Codes from the "HTML tag" method: only the content="…" value
  verify: { google: '', bing: '' },
};

// Bump this date whenever the privacy policy or terms change. Booking messages quote it, so the
// WhatsApp chat is a dated record of what each guest accepted.
export const policyDate = '31 December 2026';
export const agree = `<label class="agree"><input type="checkbox" name="agree" value="${policyDate}" required><span>I am 18 or over, and I accept the <a href="/terms" target="_blank">terms</a>, <a href="/refunds" target="_blank">refund policy</a> and <a href="/privacy" target="_blank">privacy policy</a>.</span></label>`;

export const stats = [ // only facts that can be shown to be true
  ['2021', 'Serving yatris since'],
  ['6', 'Sacred regions'],
  ['4', 'Languages our guide speaks'],
  ['7', 'Stops on our sacred trail'],
];

// Home page carousel. `photo` is a key in photos.json.
export const slides = [
  { photo: 'hero', name: 'Kashi', title: 'Experience Kashi like never before', text: 'Personalized spiritual journeys with local guides and careful planning, from Kashi to the Himalaya.', link: '/packages', button: 'View tour packages' },
  { photo: 'ayodhya', name: 'Ayodhya', title: 'Stand where Lord Ram was born', text: 'Shri Ram Janmabhoomi Mandir, Hanuman Garhi, Kanak Bhawan, and the Saryu ghat, in one day from Varanasi.', region: 'ayodhya', button: 'See Ayodhya tour' },
  { photo: 'prayagraj', name: 'Prayagraj', title: 'Bathe where three rivers meet', text: 'A boat ride to the Triveni Sangam and a holy dip where Ganga, Yamuna, and Saraswati join.', region: 'prayagraj', button: 'See Prayagraj tour' },
  { photo: 'jageshwar', name: 'Himalaya', title: 'Find stillness in the Himalaya', text: 'Haidakhan, Kainchi Dham, the Mahavatar Babaji Caves, and full moon meditation at Kasar Devi. 15 to 23 February 2027.', region: 'himalaya', button: 'See Himalaya journey' },
];

export const destinations = [
  { region: 'kashi', name: 'Kashi', hi: 'काशी', line: 'The eternal city of Lord Shiva' },
  { region: 'ayodhya', name: 'Ayodhya', hi: 'अयोध्या', line: 'The sacred birthplace of Lord Ram' },
  { region: 'prayagraj', name: 'Prayagraj', hi: 'प्रयागराज', line: 'Confluence of three sacred rivers' },
  { region: 'himalaya', name: 'Himalaya', hi: 'हिमालय', line: 'Mountain ashrams, caves and temples' },
  { region: 'bodhgaya', name: 'Bodh Gaya', hi: 'बोधगया', line: 'Where Buddha attained Nirvana' },
  { region: 'naimisaranya', name: 'Naimisaranya', hi: 'नैमिषारण्य', line: 'Ancient forest of the Vedas' },
];

// Trip photos on the home page, one list per column. To add one, put a .webp file in
// src/assets/trips and list it here: [file name, width, height, description].
export const tripPhotos = [
  [['ghat-steps', 837, 1100, 'Yatris on the steps of a Varanasi ghat below its temples'], ['mahabodhi', 880, 1100, 'Mahabodhi Temple and its flower garden at sunset, Bodh Gaya']],
  [['yamuna-bridge', 1300, 835, 'Boat on the Yamuna beside the New Yamuna Bridge, Prayagraj'], ['ram-mandir', 1300, 851, 'Pilgrims gathered at the Ram Mandir in Ayodhya'], ['ghats-panorama', 1300, 731, 'Varanasi ghats seen from a boat on the Ganga']],
  [['prayagraj-night', 886, 1100, 'Lit temple above the riverside lights of Prayagraj at night'], ['../theme/hero-temple', 736, 1104, 'Temple spire seen through a carved stone gateway at night']],
];

// Photos of our own guests, one list per row on the home page. Same format as tripPhotos.
export const guestPhotos = [
  [['yatris-airport', 1300, 586, 'Group of yatris at the airport with their boarding passes'], ['yatris-babaji-cave', 825, 1100, 'Yatris on the stone steps outside the Cave of Mahavatar Babaji'], ['yatri-at-cave', 839, 1100, 'Yatri in a white shawl below the Cave of Mahavatar Babaji']],
  [['yatris-babaji-trail', 1080, 801, 'Group of yatris at the start of the path to Mahavatar Babaji’s cave'], ['yatris-together', 1280, 960, 'Yatris sitting together for a group photo indoors'], ['yatris-meditating', 825, 1100, 'Yatris seated in meditation before a shrine'], ['shrine-idol', 825, 1100, 'White idol draped in orange cloth and garlands inside the shrine']],
];

// The rest of the /gallery page. Its "yatris" part also shows every photo in guestPhotos.
export const galleryGuests = [
  ['yatris-by-the-ganga', 825, 1100, 'Four travellers smiling beside boats on the Ganga'],
  ['yatri-meditating', 825, 1100, 'Traveller in a blue woollen hat meditating cross-legged'],
  ['yatris-on-the-sand', 1200, 900, 'Three travellers with arms around each other in front of a ghat'],
  ['yatris-ghat-steps', 1200, 900, 'Yatris with tilak on their foreheads sitting on ghat steps'],
  ['yatris-temple-courtyard', 1200, 900, 'Large group of yatris standing in a carved stone temple courtyard'],
  ['yatris-mahabodhi-gate', 1200, 900, 'Yatris at the entrance to the Mahabodhi Temple, Bodh Gaya'],
  ['yatris-bodhi-tree', 825, 1100, 'Yatris under the spreading branches of a sacred tree beside a golden shrine'],
  ['yatris-stupa-meditation', 825, 1100, 'Four yatris meditating on a wooden platform near a stone stupa'],
  ['yatris-planting', 1200, 900, 'Group planting a sapling together'],
  ['yatris-group-outdoors', 1200, 900, 'Group standing together outside a house in the sun'],
  ['yatris-cafe', 1200, 900, 'Group standing outside the Cavehito restaurant'],
  ['yatris-roadside', 1200, 900, 'Five people smiling on a tree-lined road'],
  ['yatris-forest-road', 1200, 900, 'Group selfie beside a wooded road'],
  ['yatris-painted-forest', 1200, 900, 'Group seated under an artificial tree beside a white horse statue'],
  ['yatris-evening', 1200, 900, 'Group selfie at an evening gathering'],
  ['yatris-evening-saris', 1200, 900, 'Women in bright silk saris at an evening gathering'],
  ['yatris-satsang-hall', 1200, 900, 'Group standing together in a hall'],
  ['yatris-hall-selfie', 1200, 900, 'Smiling group selfie in a hall'],
  ['yatris-meditation-event', 825, 1100, 'Five people in front of a Pyramid Spiritual Societies Movement banner'],
  ['yatris-pyramid-room', 1200, 900, 'People seated under small meditation pyramids'],
  ['yatris-meditation-hall', 1200, 900, 'Group gathered in a hall with portraits of spiritual teachers'],
];
export const galleryPlaces = [
  ['tulsi-ghat-sadhu', 825, 1100, 'Man in yellow robes seated at Tulsi Ghat, Varanasi'],
  ['tulsi-ghat-writing', 825, 1100, 'Man in white writing on the steps of Tulsi Ghat, Varanasi'],
  ['assi-ghat', 825, 1100, 'Temple above the steps of Assi Ghat, Varanasi'],
  ['ghat-umbrella', 825, 1100, 'Large wooden umbrella over platforms on a ghat'],
  ['shivling-marigolds', 1100, 820, 'Shivling decorated with marigolds and rose petals'],
  ['ghat-towers', 540, 539, 'Towers painted with Lord Shiva above ghat steps'],
  ['ganga-boats', 733, 1100, 'Boats moored on a misty river beside stone steps'],
  ['aarti-lamps', 736, 968, 'Priests raising tiered lamps during the evening aarti'],
  ['round-pond', 736, 385, 'Circular sacred pond with a red wall and temples behind'],
  ['ram-mandir-night', 825, 1100, 'Ram Mandir in Ayodhya lit up at night'],
  ['mahabodhi-night', 825, 1100, 'Mahabodhi Temple glowing red at night, Bodh Gaya'],
  ['great-buddha', 825, 1100, 'Great Buddha statue at the end of a marble path, Bodh Gaya'],
];

// The trail on the home page map, in travelling order. The last value is the region whose packages
// a stop opens; stops with no package open WhatsApp. Pin positions are in india-map.json.
export const trail = [
  ['bodhgaya', 'Bodh Gaya', 'Where Buddha attained enlightenment', 'bodhgaya'],
  ['kashi', 'Kashi', 'The eternal city of Lord Shiva', 'kashi'],
  ['prayagraj', 'Prayagraj', 'Confluence of three sacred rivers', 'prayagraj'],
  ['ayodhya', 'Ayodhya', 'The sacred birthplace of Lord Ram', 'ayodhya'],
  ['naimisaranya', 'Naimisaranya', 'Ancient forest of the Vedas', 'naimisaranya'],
  ['himalaya', 'Rishikesh and Haridwar', 'Yoga capital and Himalayan foothills', ''],
  ['kumaon', 'Kumaon', 'Haidakhan, Kainchi Dham and Jageshwar', 'himalaya'],
];

export const steps = [
  ['Connect with us', 'Send your trip details or message us on WhatsApp. We reply as soon as we can.'],
  ['Customize your yatra', 'Tell us your dates, budget, and preferences. We build your personalized itinerary.'],
  ['Confirm your booking', 'Receive all passes and details. Your spiritual journey is set.'],
  ['Experience the divine', 'We handle all logistics. You focus on prayer, peace, and transformation.'],
];

// Reviews are hidden until each one is confirmed as a real guest who agreed to be quoted: publishing
// invented reviews is an unfair trade practice. Delete any that are not real, then set this to true.
const storiesConfirmed = false;
export const stories = !storiesConfirmed ? [] : [
  ['The VIP darshan at Kashi Vishwanath was seamless, and watching the Ganga Aarti from the best spot was a memory I’ll carry forever. The guide was knowledgeable and deeply spiritual.', 'Priya Sharma', 'Delhi', 'Kashi Darshan Package'],
  ['The team arranged everything perfectly — VIP passes, hotel near the temple, and a scholar guide who explained every detail of the Ramayana. Truly a divine experience for our family.', 'Rajesh Gupta', 'Mumbai', 'Ayodhya Ram Mandir Tour'],
  ['The holy bath at Triveni Sangam was transformational. Our guide was wonderful and helped us understand the spiritual significance of each place.', 'Sunita Devi', 'Patna', 'Prayagraj Sangam Special'],
  ['Morning yoga by the Ganga, Neelkanth trek, and the evening aarti at Parmarth Niketan — each moment felt sacred. The team is professional and deeply understands spiritual travel.', 'Anand Krishnan', 'Chennai', 'Himalaya Spiritual Retreat'],
  ['Meditating under the actual Bodhi Tree was an experience words cannot describe. The Buddhist scholar guide added extraordinary depth to our understanding.', 'Meera Patel', 'Ahmedabad', 'Bodh Gaya Spiritual Path'],
  ['My elderly parents were taken care of beautifully — comfortable hotels, minimal walking, and VIP access everywhere.', 'Vikram Rao', 'Bengaluru', 'Kashi Darshan Package'],
];

export const faqs = [
  ['Can you help with darshan bookings?', 'Yes. Where a temple offers special darshan or puja tickets, we can help you book them. Tickets depend on the temple’s own rules, prices and availability, so we can’t promise them. We can also arrange a priest for rituals if you ask.'],
  ['Are your trips suitable for senior citizens?', 'Many are. Tell us about any walking limits, stairs or medical needs when you enquire, and we’ll suggest a route and hotels to suit. Some journeys, such as the trek to the Mahavatar Babaji Cave, involve steep walking.'],
  ['What is the best time to visit Kashi and Ayodhya?', 'October to March is ideal. Major festivals like Dev Deepawali (Kashi, November) and Ram Navami (Ayodhya, March–April) offer peak spiritual experiences, with higher crowds.'],
  ['Can I customize my package?', 'Yes. Packages can be changed to suit you. You can add nights, upgrade hotels, add special ceremonies, or combine multiple destinations. Contact us on WhatsApp and we’ll build your itinerary.'],
  ['What will I pay in total?', 'Each package page lists what is included. Anything not listed there, such as special darshan tickets or personal shopping, is extra. We confirm the full price in writing, with any extras, before you pay anything.'],
  ['How do I get started with booking?', 'Choose a package and send your details on WhatsApp, or message us directly on +91 92190 23673. We’ll reply with an itinerary and quote.'],
];

export const cityPages = [
  { slug: 'varanasi-tour-package', region: 'kashi', city: 'Varanasi', title: 'Tour Packages in Varanasi', description: 'Tour packages in Varanasi with Kashi Vishwanath darshan, Ganga Aarti at Assi Ghat, a morning boat ride, hotel stay, meals and pickup.', lead: 'Temple darshan, Ganga Aarti, and a morning boat ride past the ghats.', heading: 'Why visit Varanasi (Kashi)?',
    body: ['Varanasi, also known as Kashi or Banaras, is one of the world’s oldest living cities and the spiritual capital of India. Situated on the sacred banks of the Ganga, this city has been a center of learning, culture, and spirituality for over 3,000 years. Lord Shiva himself is said to reside here eternally.', 'Our Varanasi tour packages are crafted to give you an authentic spiritual experience, from the Ganga Aarti at Assi Ghat to a morning boat ride on the sacred river. Our local team handles the arrangements so you can focus on your spiritual journey.'],
    includes: ['Kashi Vishwanath Temple and Corridor', 'Kaal Bhairav, Annapurna, and Vishalakshi temples', 'Evening and morning aarti at Assi Ghat', 'Morning boat ride past all the ghats', 'Sankat Mochan, Durga Kund, and Tulsi Manas temples', 'New Vishwanath Temple at BHU', 'Pickup and drop at the airport or railway station', 'One night’s hotel stay, with meals'] },
  { slug: 'ayodhya-tour-package', region: 'ayodhya', city: 'Ayodhya', title: 'Tour Packages in Ayodhya', description: 'Tour packages in Ayodhya from Varanasi: Ram Mandir, Hanuman Garhi, Kanak Bhawan and Saryu Ghat in one day by private AC car, from ₹1,800.', lead: 'Ram Mandir darshan and the Saryu ghat in one day from Varanasi.', heading: 'The sacred city of Lord Ram',
    body: ['Ayodhya, the birthplace of Lord Ram, is one of the seven holiest cities in Hinduism. With the opening of the grand Ram Mandir, Ayodhya has become one of India’s most visited spiritual destinations, drawing millions of devotees every year.', 'Our Ayodhya tour leaves Varanasi early in the morning and returns the same night. It covers the city’s main temples, Ram Ki Paidi, and the Saryu ghat. You can add our guide, who speaks Hindi, English, Telugu, and Kannada.'],
    includes: ['Shri Ram Janmabhoomi Mandir darshan', 'Hanuman Garhi and Kanak Bhawan', 'Dashrath Mahal', 'Ram Ki Paidi and Saryu Ghat', 'Private AC Ertiga from Varanasi and back', 'Breakfast, lunch, and evening tea', 'Optional guide and dinner'] },
];

export const posts = [
  { slug: 'best-time-to-visit-varanasi', region: 'kashi', photo: 'ghats', type: 'Travel guide', topic: 'Varanasi', title: 'Best Time to Visit Varanasi: A Complete Seasonal Guide', author: 'Team ShivShaktiKashi', date: '15 January 2026', mins: 7,
    excerpt: 'Discover the perfect season for your spiritual journey to Kashi, from the misty winter mornings to the festival-charged monsoon evenings.',
    html: `<p>Varanasi, the eternal city of Lord Shiva, welcomes pilgrims year-round — but each season offers a distinct spiritual experience.</p>
<h2>Winter (October to March): the ideal season</h2><p>Winter is undoubtedly the best time to visit Varanasi. The weather is pleasant, ranging from 8°C to 25°C, making early morning boat rides and temple visits comfortable.</p>
<p><strong>November:</strong> Dev Deepawali. Kashi transforms into a city of 84,000 diyas (oil lamps) on the ghats. This is perhaps the most spectacular event in India.</p>
<p><strong>December–January:</strong> The misty Ganga mornings create an ethereal atmosphere. Fog rising over the ghats with temple bells ringing is truly magical.</p>
<h2>Monsoon (July to September)</h2><p>While the heat breaks, the Ganga rises dramatically. The ghats take on a different character — raw and powerful. The Shravan Maas (August) brings massive Shiva devotion energy.</p>
<h2>Summer (April to June)</h2><p>Temperatures soar to 45°C but devoted pilgrims are undeterred. Spiritual energy is intense despite the heat. Nag Panchami and Akshaya Tritiya are celebrated with fervor.</p>
<h2>Our recommendation</h2><p>For first-time visitors: <strong>October to February</strong>. Combine your visit with Dev Deepawali (November) for a once-in-a-lifetime experience.</p>` },
  { slug: 'ayodhya-ram-mandir-complete-guide', region: 'ayodhya', type: 'Destination guide', topic: 'Ayodhya', title: 'Ram Mandir Ayodhya: The Complete Pilgrim’s Guide 2026', author: 'Shivgovind Patel', date: '10 February 2026', mins: 9,
    excerpt: 'Everything you need to know about visiting the magnificent Ram Mandir: darshan timings, passes, nearby temples, and a complete itinerary.',
    html: `<p>The Ram Mandir in Ayodhya is not just a temple — it’s the realization of a centuries-old dream and one of the most significant spiritual landmarks in Indian history.</p>
<h2>Darshan timings</h2><p>The temple opens at <strong>6:30 AM</strong> and closes at <strong>11:00 PM</strong> with a midday break from 12:00–2:00 PM.</p>
<h2>Darshan passes</h2><p>The temple trust issues its own darshan and aarti passes, and queues can be long during festivals. Check the trust’s current rules before you travel. We can help you apply, but passes depend on availability.</p>
<h2>How to reach</h2><ul><li><strong>By air:</strong> Maharishi Valmiki International Airport, Ayodhya (15 km)</li><li><strong>By train:</strong> Ayodhya Junction (2 km from Ram Mandir)</li><li><strong>By road:</strong> Well-connected from Lucknow (135 km), Varanasi (200 km)</li></ul>
<h2>Nearby temples</h2><ol><li><strong>Hanumangarhi:</strong> Must visit before Ram Mandir</li><li><strong>Kanak Bhawan:</strong> Where Sita and Ram received gifts</li><li><strong>Nageshwarnath Temple:</strong> Ancient Shiva temple</li><li><strong>Sita Ki Rasoi:</strong> Mythological kitchen of Sita</li></ol>
<h2>Visit Ayodhya with us</h2><p>Our <a href="/packages/ayodhya-one-day-tour">Ayodhya One Day Spiritual Tour</a> leaves from Varanasi by private AC car, from ₹1,800 per person.</p>` },
  { slug: 'ganga-aarti-varanasi-guide', region: 'kashi', photo: 'aarti', type: 'Experience guide', topic: 'Ganga Aarti', title: 'Ganga Aarti at Varanasi: What to Expect & How to Get the Best View', author: 'Team ShivShaktiKashi', date: '28 January 2026', mins: 6,
    excerpt: 'The Ganga Aarti at Dashashwamedh Ghat is India’s most spectacular spiritual event. Here’s everything you need to know to experience it perfectly.',
    html: `<p>The Ganga Aarti at Dashashwamedh Ghat in Varanasi is a spiritual spectacle that has continued unbroken for centuries. Every evening at sunset, priests perform an elaborate ritual with fire lamps, conch shells, and Vedic chants that fills the air with divine energy.</p>
<h2>Timings</h2><p>The aarti begins about 30 minutes after sunset, which varies by season:</p><ul><li><strong>Summer (April–June):</strong> 7:00 PM</li><li><strong>Monsoon (July–September):</strong> 6:30 PM</li><li><strong>Winter (October–March):</strong> 6:00–6:30 PM</li></ul>
<h2>Best viewing spots</h2><ol><li><strong>Boat on the Ganga:</strong> The most magical view, watching from the water</li><li><strong>VIP seating at the ghat:</strong> Reserved seating arrangements</li><li><strong>Elevated platforms:</strong> For a panoramic view of all 11 priests</li></ol>
<h2>The ceremony</h2><p>Seven priests perform simultaneously, each holding a massive multi-tiered lamp called “Deepa”. The ritual involves 11 steps including incense, flowers, yak tail fans (chamara), and the fire offering.</p>
<h2>Photography tips</h2><p>The best shots are from the boat, with the ghats as backdrop. Golden hour lighting 30 minutes before aarti begins creates stunning portrait opportunities.</p>` },
  { slug: 'kumbh-mela-prayagraj-guide', region: 'prayagraj', type: 'Festival guide', topic: 'Kumbh Mela', title: 'Kumbh Mela 2025: The Ultimate Pilgrim’s Guide to Prayagraj', author: 'D Asha', date: '1 December 2025', mins: 12,
    excerpt: 'Kumbh Mela is the world’s largest human gathering. This guide covers Shahi Snans, accommodation, safety, and spiritual significance.',
    html: `<p>Kumbh Mela is not just a festival — it is the most massive human gathering in history, held at Prayagraj at the meeting of three sacred rivers. Millions of pilgrims believe that bathing in the Sangam during Kumbh washes away all sins and breaks the cycle of rebirth.</p>
<h2>Shahi Snan dates (royal bathing)</h2><p>The most auspicious bathing dates, when Naga Babas (naked sadhus) lead the procession:</p><ul><li>Makar Sankranti</li><li>Mauni Amavasya</li><li>Basant Panchami</li></ul>
<h2>The spiritual significance</h2><p>The alignment of planets during Kumbh creates a cosmic energy that amplifies the purifying power of the Sangam waters. This is why Kumbh occurs only once every 12 years at each location.</p>
<h2>How ShivShaktiKashi helps</h2><p>We arrange:</p><ul><li>Advance accommodation booking (fills up 6 months early)</li><li>Private transport on bathing days</li><li>Local guides who know the area</li></ul>` },
  { slug: 'rishikesh-yoga-retreat-guide', region: 'himalaya', type: 'Experience guide', topic: 'Rishikesh', title: 'Rishikesh Yoga Retreat: A Traveler’s Guide to the Yoga Capital of the World', author: 'Team ShivShaktiKashi', date: '20 February 2026', mins: 8,
    excerpt: 'Rishikesh is where real yoga was born. This guide covers the best ashrams, yoga styles, the Ganga Aarti, and how to balance spiritual depth with modern comfort.',
    html: `<p>Rishikesh earned the title ‘Yoga Capital of the World’ for good reason. Nestled in the Himalayan foothills where the Ganga emerges from the mountains, it carries a vibrational frequency that transforms seekers.</p>
<h2>Top yoga and meditation centers</h2><ol><li><strong>Parmarth Niketan:</strong> Evening Ganga Aarti is unmissable</li><li><strong>Swami Rama Sadhaka Grama:</strong> Advanced practices</li><li><strong>Yoga Niketan:</strong> Authentic Hatha yoga</li><li><strong>Anand Prakash Ashram:</strong> Comprehensive programs</li></ol>
<h2>The Ganga Aarti at Parmarth Niketan</h2><p>Every evening, the Parmarth Niketan’s Ganga Aarti is a mystical experience. Hundreds gather on the ghats, floating diyas on the Ganga, while devotional songs fill the mountain air.</p>
<h2>Neelkanth Mahadev trek</h2><p>One of the most spiritually charged hikes in India — a 12 km trek through forest to reach the temple where Lord Shiva drank the cosmic poison, Halahala.</p>
<h2>Travel to the Himalaya with us</h2><p>Our <a href="/packages/himalaya-spiritual-journey-2027">Himalaya Spiritual Journey</a> leaves Kashi on 15 February 2027 for Haidakhan, Kainchi Dham, the Mahavatar Babaji Caves, and Kasar Devi. For a Rishikesh trip, <a href="https://wa.me/919219023673?text=Namaste!%20I%20want%20to%20plan%20a%20Rishikesh%20yatra.">message us on WhatsApp</a>.</p>` },
];
