// Writes destinations/<slug>/index.html and sitemap.xml. Run after editing the texts: node scripts/build-destinations.js
const fs = require('node:fs'), path = require('node:path');
const trips = require('../trip-links.js');
const root = path.resolve(__dirname, '..');
const airports = [...fs.readFileSync(path.join(root, 'app.js'), 'utf8').matchAll(/\['([^']+)','([A-Z]{3})'/g)].map(m => [m[1], m[2]]);
const places = [
  { slug: 'rome', code: 'FCO', name: 'Rome', country: 'Italy', lead: 'Ancient ruins, long lunches and a piazza around every corner.',
    see: [['Colosseum and Roman Forum', 'The heart of ancient Rome. Book a time slot ahead, as queues can be long.'], ['Vatican Museums and St Peter’s', 'Give it half a day. Shoulders and knees must be covered in the basilica.'], ['Trevi Fountain and Pantheon', 'A short walk apart. Go early in the morning for fewer people.'], ['Trastevere', 'Narrow streets and trattorias, best in the evening.']],
    stay: [['Monti', 'Small streets close to the Colosseum. Good for a first visit.'], ['Trastevere', 'Lively at night, with plenty of places to eat.'], ['Prati', 'Calmer and elegant, next to the Vatican.']],
    tips: [['When to go', 'April to June and September to October are warm without the worst summer heat.'], ['From the airport', 'The Leonardo Express train runs from Fiumicino to Termini station in about half an hour.'], ['Getting around', 'The centre is best on foot. Bring good shoes for the cobblestones.']] },
  { slug: 'sicily', code: 'CTA', name: 'Sicily', country: 'Italy', lead: 'A volcano, Greek temples, warm beaches and some of Italy’s best street food.',
    see: [['Mount Etna', 'Europe’s highest active volcano. Bring a warm layer, even in summer.'], ['Taormina', 'A hilltop town with an ancient theatre facing Etna and the sea.'], ['Syracuse and Ortigia', 'An old town on a small island, with Greek ruins nearby.'], ['Valley of the Temples', 'Well-preserved Greek temples near Agrigento, on the south coast.']],
    stay: [['Catania', 'Close to the airport and Etna, with a famous fish market.'], ['Taormina', 'Sea views and a resort feel. Popular in summer, so book early.'], ['Ortigia', 'Quiet lanes and waterfront evenings in Syracuse.']],
    tips: [['When to go', 'May, June and September are good for both beaches and sightseeing.'], ['Which airport', 'Our search uses Catania, which suits the east coast. Palermo is the main airport for the west.'], ['Getting around', 'Rent a car if you want to see more than one or two towns.']] },
  { slug: 'barcelona', code: 'BCN', name: 'Barcelona', country: 'Spain', lead: 'Gaudí’s architecture, late dinners and a beach at the end of the metro line.',
    see: [['Sagrada Família', 'Gaudí’s great church. Buy tickets online before you go.'], ['Park Güell', 'Mosaics and city views. The main area needs a timed ticket.'], ['Gothic Quarter', 'Medieval lanes, small squares and the cathedral.'], ['Montjuïc', 'Gardens, museums and a castle above the harbour.']],
    stay: [['Eixample', 'Wide streets, central, and close to Gaudí’s houses.'], ['El Born', 'Bars, boutiques and old streets near the park.'], ['Gràcia', 'A village feel with local squares, a little further out.']],
    tips: [['When to go', 'May, June, September and early October bring beach weather and fewer crowds.'], ['From the airport', 'The Aerobús runs between the airport and Plaça de Catalunya.'], ['Good to know', 'Keep an eye on your bag on La Rambla and in the metro.']] },
  { slug: 'lisbon', code: 'LIS', name: 'Lisbon', country: 'Portugal', lead: 'Tiled houses, steep hills and golden light over the river.',
    see: [['Alfama and the castle', 'The oldest district, with viewpoints and fado bars.'], ['Belém', 'The tower, the monastery and the original custard tarts.'], ['Tram 28', 'A classic ride through the old streets. Go early to get a seat.'], ['Sintra', 'Colourful palaces in the hills, an easy day trip by train.']],
    stay: [['Baixa and Chiado', 'Flat, central and easy for a first visit.'], ['Alfama', 'Full of character, but with many steps.'], ['Príncipe Real', 'Relaxed streets with good restaurants and shops.']],
    tips: [['When to go', 'March to June and September to October are mild and sunny.'], ['From the airport', 'The metro goes straight from the airport into the city.'], ['Good to know', 'The pavements are steep and smooth, so wear shoes with grip.']] },
  { slug: 'paris', code: 'CDG', name: 'Paris', country: 'France', lead: 'Museums, café terraces and evening walks along the Seine.',
    see: [['Eiffel Tower', 'Book the lift ahead, or enjoy the view from Trocadéro.'], ['The Louvre', 'Huge, so choose a few rooms. A timed ticket saves waiting.'], ['Montmartre', 'Hilltop streets around Sacré-Cœur, with a wide city view.'], ['Musée d’Orsay', 'Impressionist paintings in a former railway station.']],
    stay: [['Le Marais', 'Central, lively and good for shops and food.'], ['Saint-Germain', 'Classic Left Bank cafés and bookshops.'], ['Canal Saint-Martin', 'Younger and more relaxed, with waterside bars.']],
    tips: [['When to go', 'April to June and September to October are pleasant for walking.'], ['From the airport', 'The RER B train connects Charles de Gaulle with the city centre.'], ['Good to know', 'Many museums close one day a week, often Monday or Tuesday.']] },
  { slug: 'berlin', code: 'BER', name: 'Berlin', country: 'Germany', lead: 'History on every street, great museums and a famous nightlife.',
    see: [['Brandenburg Gate and Reichstag', 'Visiting the glass dome is free, but you need to register first.'], ['East Side Gallery', 'A long stretch of the Berlin Wall covered in murals.'], ['Museum Island', 'Several major museums together in the middle of the river.'], ['Tempelhofer Feld', 'A former airport, now a huge park for cycling and picnics.']],
    stay: [['Mitte', 'Close to the main sights and museums.'], ['Kreuzberg', 'Food, bars and a creative mix.'], ['Prenzlauer Berg', 'Calm, leafy streets and good cafés.']],
    tips: [['When to go', 'May to September is best for parks and lakes. December has Christmas markets.'], ['From the airport', 'Airport Express and S-Bahn trains run from BER into the city.'], ['Getting around', 'Buy and validate your ticket before you board the train.']] },
  { slug: 'bucharest', code: 'OTP', name: 'Bucharest', country: 'Romania', lead: 'Grand boulevards, hidden courtyards and a lively old town.',
    see: [['Palace of the Parliament', 'One of the largest buildings in the world. Bring ID for the tour.'], ['Old Town (Lipscani)', 'Cobbled streets, bars and old merchant houses.'], ['Village Museum', 'Traditional Romanian houses beside a lake.'], ['Day trip to Transylvania', 'Peleș Castle, Bran Castle and Brașov are popular tours.']],
    stay: [['Old Town', 'Close to everything, but noisy at night.'], ['Universitate', 'Central, with easy metro connections.'], ['Floreasca', 'Modern and green, with many restaurants.']],
    tips: [['When to go', 'May, June and September are warm without the summer heat.'], ['From the airport', 'Trains and buses connect Otopeni airport with the city.'], ['Good to know', 'Romania uses the leu, so check the currency when you pay.']] }
];
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const list = rows => '<ul class="place-list">' + rows.map(([t, d]) => '<li><b>' + esc(t) + '</b><span>' + esc(d) + '</span></li>').join('') + '</ul>';
const photo = (id, w) => 'https://images.unsplash.com/photo-' + id + '?auto=format&amp;fit=crop&amp;w=' + w + '&amp;q=70';
const V = fs.readFileSync(path.join(root, 'index.html'), 'utf8').match(/app\.js\?v=([\w-]+)/)[1], C = fs.readFileSync(path.join(root, 'index.html'), 'utf8').match(/styles\.css\?v=([\w-]+)/)[1];
for (const p of places) {
  const id = trips.PHOTOS[p.code], todo = trips.activities(p.code), url = 'https://goholiday.es/destinations/' + p.slug;
  const title = p.name + ' travel guide: flights, hotels and things to do | GoHoliday', text = 'Plan your trip to ' + p.name + ', ' + p.country + '. What to see, where to stay and when to go, with flights and hotels from our partners.';
  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#123f3a">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(text)}">
  <link rel="canonical" href="${url}">
  <meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(text)}"><meta property="og:type" content="article"><meta property="og:url" content="${url}"><meta property="og:image" content="${photo(id, 1200)}">
  <link rel="preconnect" href="https://images.unsplash.com">
  <link rel="preload" href="/fonts/dm-sans-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/styles.css?v=${C}">
</head>
<body class="results-body">
  <header class="site-header">
    <a class="brand" href="/" aria-label="GoHoliday home"><span class="brand-symbol">G</span><span class="brand-name">GoHoliday<span class="brand-dot">.</span></span></a>
    <nav class="main-nav"><a href="/">Home</a><a href="/#destinations">Destinations</a></nav>
    <div class="header-actions"><a class="header-button" href="/#search">Search all trips</a></div>
  </header>
  <main>
    <section class="trip-hero"><img src="${photo(id, 1080)}" srcset="${[640, 1080, 1600].map(w => photo(id, w) + ' ' + w + 'w').join(', ')}" sizes="100vw" alt="" fetchpriority="high" decoding="async"><div><h1>${p.name}</h1><p class="place-lead">${esc(p.lead)}</p></div></section>
    <div class="place-body">
      <form class="place-search" id="place-search" data-code="${p.code}" data-place="${p.code === 'CTA' ? 'Catania, Sicily' : p.name}">
        <div class="field"><label for="place-from">FROM</label><select id="place-from">${airports.filter(a => trips.CITIES[a[1]][0] !== trips.CITIES[p.code][0]).map(a => '<option value="' + a[1] + '">' + esc(a[0]) + '</option>').join('')}</select></div>
        <div class="field dates-field"><label for="dates">DATES</label><button class="dates-button empty" id="dates" type="button" aria-haspopup="dialog" aria-expanded="false">Choose dates</button><input type="hidden" id="departure"><input type="hidden" id="return"></div>
        <div class="field"><label for="place-adults">ADULTS</label><select id="place-adults">${[1, 2, 3, 4, 5, 6, 7, 8].map(n => '<option' + (n === 2 ? ' selected' : '') + '>' + n + '</option>').join('')}</select></div>
        <div class="place-actions"><button type="submit" value="flights">Find flights</button><button type="submit" value="stays">Find hotels</button></div>
      </form>
      <section class="place-section" id="place-fares" hidden><h2>Flights from <span id="place-fares-from"></span></h2><p>Recent one-way prices per adult, found by travellers on Aviasales. Prices can change.</p><div id="place-fare-list"></div></section>
      <section class="place-section"><h2>What to see in ${p.name}</h2>${list(p.see)}<a class="results-button" href="${esc(trips.partner(todo.url))}" target="_blank" rel="sponsored noopener">See tickets and tours</a><p class="place-note">Opens Klook, our partner for activities${todo.city !== p.name ? ', with offers in ' + todo.city : ''}, in a new tab.</p></section>
      <section class="place-section"><h2>Where to stay</h2>${list(p.stay)}</section>
      <section class="place-section"><h2>Before you go</h2>${list(p.tips)}</section>
      <section class="place-section"><h2>More places</h2><div class="place-more">${places.filter(o => o !== p).map(o => '<a class="todo" href="/destinations/' + o.slug + '">' + o.name + '</a>').join('')}</div></section>
    </div>
  </main>
  <footer class="site-footer"><div class="footer-bottom"><span>© <span id="year"></span> GoHoliday</span><span>Prices, booking and payment are handled by independent travel partners. We may earn a commission when you book.</span><span><a href="/terms.html">Terms</a> · <a href="/refunds.html">Refunds and changes</a> · <a href="/privacy.html">Privacy and cookies</a> · <a href="mailto:goholiday.support@gmail.com">Contact</a> · <button type="button" class="link-button" data-cookie-settings>Cookie settings</button></span></div></footer>
${['flight-link', 'trip-links', 'consent', 'calendar', 'fares', 'destination'].map(s => '  <script defer src="/' + s + '.js?v=' + V + '"></script>').join('\n')}
</body>
</html>
`;
  fs.mkdirSync(path.join(root, 'destinations', p.slug), { recursive: true });
  fs.writeFileSync(path.join(root, 'destinations', p.slug, 'index.html'), html);
}
fs.writeFileSync(path.join(root, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ['', ...places.map(p => 'destinations/' + p.slug)].map(u => '  <url><loc>https://goholiday.es/' + u + '</loc></url>\n').join('') + '</urlset>\n');
