// Writes destinos/<slug>/ (Spanish), en/destinations/<slug>/ (English) and sitemap.xml.
// Run after editing the texts: node scripts/build-destinations.js
const fs = require('node:fs'), path = require('node:path');
const trips = require('../trip-links.js'), { PLACES } = require('../text.js');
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
const spanish = {
  rome: { slug: 'roma', name: 'Roma', country: 'Italia', lead: 'Ruinas antiguas, comidas largas y una plaza en cada esquina.',
    see: [['Coliseo y Foro Romano', 'El corazón de la antigua Roma. Reserva hora con antelación, porque las colas pueden ser largas.'], ['Museos Vaticanos y San Pedro', 'Dedícales medio día. En la basílica hay que llevar cubiertos hombros y rodillas.'], ['Fontana di Trevi y Panteón', 'Están a un corto paseo. Ve temprano para encontrar menos gente.'], ['Trastevere', 'Calles estrechas y trattorias, mejor al atardecer.']],
    stay: [['Monti', 'Calles pequeñas cerca del Coliseo. Ideal para una primera visita.'], ['Trastevere', 'Animado por la noche y con muchos sitios para comer.'], ['Prati', 'Más tranquilo y elegante, junto al Vaticano.']],
    tips: [['Cuándo ir', 'De abril a junio y de septiembre a octubre hace buen tiempo, sin el peor calor del verano.'], ['Desde el aeropuerto', 'El tren Leonardo Express une Fiumicino con la estación Termini en una media hora.'], ['Cómo moverse', 'El centro se recorre mejor a pie. Lleva buen calzado para los adoquines.']] },
  sicily: { slug: 'sicilia', name: 'Sicilia', country: 'Italia', lead: 'Un volcán, templos griegos, playas cálidas y de la mejor comida callejera de Italia.',
    see: [['Etna', 'El volcán activo más alto de Europa. Lleva ropa de abrigo, incluso en verano.'], ['Taormina', 'Un pueblo en lo alto con un teatro antiguo frente al Etna y el mar.'], ['Siracusa y Ortigia', 'Un casco antiguo en una pequeña isla, con ruinas griegas cerca.'], ['Valle de los Templos', 'Templos griegos bien conservados cerca de Agrigento, en la costa sur.']],
    stay: [['Catania', 'Cerca del aeropuerto y del Etna, con un famoso mercado de pescado.'], ['Taormina', 'Vistas al mar y ambiente de vacaciones. Muy solicitada en verano, así que reserva pronto.'], ['Ortigia', 'Callejuelas tranquilas y noches junto al mar en Siracusa.']],
    tips: [['Cuándo ir', 'Mayo, junio y septiembre van bien para playa y turismo.'], ['Qué aeropuerto', 'Nuestra búsqueda usa Catania, práctico para la costa este. Palermo es el aeropuerto principal del oeste.'], ['Cómo moverse', 'Alquila un coche si quieres ver más de una o dos ciudades.']] },
  barcelona: { slug: 'barcelona', name: 'Barcelona', country: 'España', lead: 'La arquitectura de Gaudí, cenas tardías y playa al final de la línea de metro.',
    see: [['Sagrada Família', 'La gran basílica de Gaudí. Compra la entrada por internet antes de ir.'], ['Park Güell', 'Mosaicos y vistas de la ciudad. La zona principal requiere entrada con hora.'], ['Barrio Gótico', 'Calles medievales, pequeñas plazas y la catedral.'], ['Montjuïc', 'Jardines, museos y un castillo sobre el puerto.']],
    stay: [['Eixample', 'Calles anchas, céntrico y cerca de las casas de Gaudí.'], ['El Born', 'Bares, tiendas y calles antiguas junto al parque.'], ['Gràcia', 'Ambiente de pueblo y plazas de barrio, algo más lejos del centro.']],
    tips: [['Cuándo ir', 'Mayo, junio, septiembre y principios de octubre: tiempo de playa y menos gente.'], ['Desde el aeropuerto', 'El Aerobús conecta el aeropuerto con la plaza de Catalunya.'], ['Conviene saber', 'Vigila el bolso en La Rambla y en el metro.']] },
  lisbon: { slug: 'lisboa', name: 'Lisboa', country: 'Portugal', lead: 'Casas con azulejos, cuestas empinadas y luz dorada sobre el río.',
    see: [['Alfama y el castillo', 'El barrio más antiguo, con miradores y locales de fado.'], ['Belém', 'La torre, el monasterio y los pasteles de nata originales.'], ['Tranvía 28', 'Un recorrido clásico por las calles antiguas. Ve temprano para ir sentado.'], ['Sintra', 'Palacios de colores en la sierra, una excursión fácil en tren.']],
    stay: [['Baixa y Chiado', 'Llano, céntrico y cómodo para una primera visita.'], ['Alfama', 'Con mucho encanto, pero también con muchas escaleras.'], ['Príncipe Real', 'Calles tranquilas con buenos restaurantes y tiendas.']],
    tips: [['Cuándo ir', 'De marzo a junio y de septiembre a octubre el tiempo es suave y soleado.'], ['Desde el aeropuerto', 'El metro va directo del aeropuerto a la ciudad.'], ['Conviene saber', 'Las aceras son empinadas y resbaladizas. Lleva calzado con buen agarre.']] },
  paris: { slug: 'paris', name: 'París', country: 'Francia', lead: 'Museos, terrazas y paseos al atardecer junto al Sena.',
    see: [['Torre Eiffel', 'Reserva el ascensor con antelación o disfruta de la vista desde Trocadéro.'], ['El Louvre', 'Es enorme: elige unas pocas salas. Una entrada con hora ahorra esperas.'], ['Montmartre', 'Calles en lo alto, alrededor del Sacré-Cœur, con vistas de la ciudad.'], ['Museo de Orsay', 'Pintura impresionista en una antigua estación de tren.']],
    stay: [['Le Marais', 'Céntrico, animado y bueno para ir de compras y comer.'], ['Saint-Germain', 'Cafés y librerías clásicos de la orilla izquierda.'], ['Canal Saint-Martin', 'Más joven y relajado, con bares junto al agua.']],
    tips: [['Cuándo ir', 'De abril a junio y de septiembre a octubre se pasea muy bien.'], ['Desde el aeropuerto', 'El tren RER B une Charles de Gaulle con el centro.'], ['Conviene saber', 'Muchos museos cierran un día por semana, a menudo lunes o martes.']] },
  berlin: { slug: 'berlin', name: 'Berlín', country: 'Alemania', lead: 'Historia en cada calle, grandes museos y una famosa vida nocturna.',
    see: [['Puerta de Brandeburgo y Reichstag', 'Visitar la cúpula de cristal es gratis, pero hay que registrarse antes.'], ['East Side Gallery', 'Un largo tramo del Muro de Berlín cubierto de murales.'], ['Isla de los Museos', 'Varios grandes museos juntos en medio del río.'], ['Tempelhofer Feld', 'Un antiguo aeropuerto convertido en un parque enorme para bicis y pícnics.']],
    stay: [['Mitte', 'Cerca de los principales monumentos y museos.'], ['Kreuzberg', 'Comida, bares y un ambiente creativo.'], ['Prenzlauer Berg', 'Calles tranquilas y arboladas, con buenos cafés.']],
    tips: [['Cuándo ir', 'De mayo a septiembre, para parques y lagos. En diciembre hay mercados navideños.'], ['Desde el aeropuerto', 'Los trenes Airport Express y S-Bahn van del BER a la ciudad.'], ['Cómo moverse', 'Compra y valida el billete antes de subir al tren.']] },
  bucharest: { slug: 'bucarest', name: 'Bucarest', country: 'Rumanía', lead: 'Grandes avenidas, patios escondidos y un casco antiguo lleno de vida.',
    see: [['Palacio del Parlamento', 'Uno de los edificios más grandes del mundo. Lleva tu documento de identidad para la visita.'], ['Casco antiguo (Lipscani)', 'Calles adoquinadas, bares y antiguas casas de comerciantes.'], ['Museo del Pueblo', 'Casas tradicionales rumanas junto a un lago.'], ['Excursión a Transilvania', 'El castillo de Peleș, el de Bran y Brașov son visitas muy populares.']],
    stay: [['Casco antiguo', 'Cerca de todo, pero ruidoso por la noche.'], ['Universitate', 'Céntrico y bien comunicado en metro.'], ['Floreasca', 'Moderno y verde, con muchos restaurantes.']],
    tips: [['Cuándo ir', 'Mayo, junio y septiembre son cálidos, sin el calor del verano.'], ['Desde el aeropuerto', 'Hay trenes y autobuses entre el aeropuerto de Otopeni y la ciudad.'], ['Conviene saber', 'En Rumanía se usa el leu, así que fíjate en la moneda al pagar.']] }
};
// Page words: [English, Spanish]
const WORDS = {
  title: [n => n + ' travel guide: flights, hotels and things to do | GoHoliday', n => n + ': vuelos, hoteles y qué hacer | GoHoliday'],
  text: [(n, c) => 'Plan your trip to ' + n + ', ' + c + '. What to see, where to stay and when to go, with flights and hotels from our partners.', (n, c) => 'Planifica tu viaje a ' + n + ', ' + c + '. Qué ver, dónde alojarte y cuándo ir, con vuelos y hoteles de nuestros socios.'],
  brand: ['GoHoliday home', 'Inicio de GoHoliday'], home: ['Home', 'Inicio'], destinations: ['Destinations', 'Destinos'], all: ['Search all trips', 'Buscar viajes'],
  from: ['FROM', 'ORIGEN'], dates: ['DATES', 'FECHAS'], choose: ['Choose dates', 'Elige las fechas'], adults: ['ADULTS', 'ADULTOS'], flights: ['Find flights', 'Buscar vuelos'], hotels: ['Find hotels', 'Buscar hoteles'],
  fares: ['Flights from', 'Vuelos desde'], fareNote: ['Recent one-way prices per adult, found by travellers on Aviasales. Prices can change.', 'Precios recientes de ida por adulto, encontrados por viajeros en Aviasales. Pueden cambiar.'],
  see: ['What to see in', 'Qué ver en'], tours: ['See tickets and tours', 'Ver entradas y visitas'], klook: ['Opens Klook, our partner for activities{x}, in a new tab.', 'Se abre Klook, nuestro socio de actividades{x}, en una pestaña nueva.'], offers: [', with offers in ', ', con ofertas en '],
  stay: ['Where to stay', 'Dónde alojarte'], tips: ['Before you go', 'Antes de ir'], more: ['More places', 'Más destinos'],
  legal: ['Prices, booking and payment are handled by independent travel partners. We may earn a commission when you book.', 'Los precios, las reservas y los pagos los gestionan socios de viaje independientes. Podemos recibir una comisión cuando reservas.'],
  terms: ['Terms', 'Términos'], refunds: ['Refunds and changes', 'Reembolsos y cambios'], privacy: ['Privacy and cookies', 'Privacidad y cookies'], contact: ['Contact', 'Contacto'], cookies: ['Cookie settings', 'Configurar cookies']
};
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const list = rows => '<ul class="place-list">' + rows.map(([t, d]) => '<li><b>' + esc(t) + '</b><span>' + esc(d) + '</span></li>').join('') + '</ul>';
const photo = (id, w) => 'https://images.unsplash.com/photo-' + id + '?auto=format&amp;fit=crop&amp;w=' + w + '&amp;q=70';
const V = fs.readFileSync(path.join(root, 'index.html'), 'utf8').match(/app\.js\?v=([\w-]+)/)[1], C = fs.readFileSync(path.join(root, 'index.html'), 'utf8').match(/styles\.css\?v=([\w-]+)/)[1];
const address = (p, lang) => lang ? '/destinos/' + spanish[p.slug].slug : '/en/destinations/' + p.slug;
for (const lang of [0, 1]) for (const source of places) {
  const w = Object.fromEntries(Object.entries(WORDS).map(([k, v]) => [k, v[lang]])), base = lang ? '' : '/en';
  const p = lang ? { ...source, ...spanish[source.slug] } : source, cityName = code => lang ? PLACES[code][2] : trips.CITIES[code][1];
  const id = trips.PHOTOS[p.code], todo = trips.activities(p.code, lang ? 'es' : 'en-US'), site = 'https://goholiday.es', url = site + address(source, lang);
  const title = w.title(p.name), text = w.text(p.name, p.country);
  const html = `<!doctype html>
<html lang="${lang ? 'es' : 'en'}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#123f3a">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(text)}">
  <link rel="canonical" href="${url}">
  <link rel="alternate" hreflang="es" href="${site + address(source, 1)}"><link rel="alternate" hreflang="en" href="${site + address(source, 0)}"><link rel="alternate" hreflang="x-default" href="${site + address(source, 1)}">
  <meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(text)}"><meta property="og:type" content="article"><meta property="og:url" content="${url}"><meta property="og:image" content="${photo(id, 1200)}">
  <link rel="preconnect" href="https://images.unsplash.com">
  <link rel="preload" href="/fonts/dm-sans-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/styles.css?v=${C}">
</head>
<body class="results-body">
  <header class="site-header">
    <a class="brand" href="${base}/" aria-label="${w.brand}"><span class="brand-symbol">G</span><span class="brand-name">GoHoliday<span class="brand-dot">.</span></span></a>
    <nav class="main-nav"><a href="${base}/">${w.home}</a><a href="${base}/#destinations">${w.destinations}</a></nav>
    <div class="header-actions"><a class="lang-link" lang="${lang ? 'en' : 'es'}" hreflang="${lang ? 'en' : 'es'}" href="${address(source, 1 - lang)}">${lang ? 'English' : 'Español'}</a><a class="header-button" href="${base}/#search">${w.all}</a></div>
  </header>
  <main>
    <section class="trip-hero"><img src="${photo(id, 1080)}" srcset="${[640, 1080, 1600].map(w => photo(id, w) + ' ' + w + 'w').join(', ')}" sizes="100vw" alt="" fetchpriority="high" decoding="async"><div><h1>${p.name}</h1><p class="place-lead">${esc(p.lead)}</p></div></section>
    <div class="place-body">
      <form class="place-search" id="place-search" data-code="${p.code}" data-place="${p.code === 'CTA' ? 'Catania, ' + p.name : p.name}">
        <div class="field"><label for="place-from">${w.from}</label><select id="place-from">${airports.filter(a => trips.CITIES[a[1]][0] !== trips.CITIES[p.code][0]).map(a => '<option value="' + a[1] + '">' + esc(lang ? PLACES[a[1]][0] : a[0]) + '</option>').join('')}</select></div>
        <div class="field dates-field"><label for="dates">${w.dates}</label><button class="dates-button empty" id="dates" type="button" aria-haspopup="dialog" aria-expanded="false">${w.choose}</button><input type="hidden" id="departure"><input type="hidden" id="return"></div>
        <div class="field"><label for="place-adults">${w.adults}</label><select id="place-adults">${[1, 2, 3, 4, 5, 6, 7, 8].map(n => '<option' + (n === 2 ? ' selected' : '') + '>' + n + '</option>').join('')}</select></div>
        <div class="place-actions"><button type="submit" value="flights">${w.flights}</button><button type="submit" value="stays">${w.hotels}</button></div>
      </form>
      <section class="place-section" id="place-fares" hidden><h2>${w.fares} <span id="place-fares-from"></span></h2><p>${w.fareNote}</p><div id="place-fare-list"></div></section>
      <section class="place-section"><h2>${w.see} ${p.name}</h2>${list(p.see)}<a class="results-button" href="${esc(trips.partner(todo.url))}" target="_blank" rel="sponsored noopener">${w.tours}</a><p class="place-note">${w.klook.replace('{x}', p.code === 'CTA' ? w.offers + cityName(p.code) : '')}</p></section>
      <section class="place-section"><h2>${w.stay}</h2>${list(p.stay)}</section>
      <section class="place-section"><h2>${w.tips}</h2>${list(p.tips)}</section>
      <section class="place-section"><h2>${w.more}</h2><div class="place-more">${places.filter(o => o !== source).map(o => '<a class="todo" href="' + address(o, lang) + '">' + (lang ? spanish[o.slug].name : o.name) + '</a>').join('')}</div></section>
    </div>
  </main>
  <footer class="site-footer"><div class="footer-bottom"><span>© <span id="year"></span> GoHoliday</span><span>${w.legal}</span><span><a href="${base}/terms.html">${w.terms}</a> · <a href="${base}/refunds.html">${w.refunds}</a> · <a href="${base}/privacy.html">${w.privacy}</a> · <a href="mailto:goholiday.support@gmail.com">${w.contact}</a> · <button type="button" class="link-button" data-cookie-settings>${w.cookies}</button></span></div></footer>
${['text', 'flight-link', 'trip-links', 'consent', 'calendar', 'fares', 'destination'].map(s => '  <script defer src="/' + s + '.js?v=' + V + '"></script>').join('\n')}
</body>
</html>
`;
  const folder = path.join(root, address(source, lang)); fs.mkdirSync(folder, { recursive: true });
  fs.writeFileSync(path.join(folder, 'index.html'), html);
}
fs.writeFileSync(path.join(root, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ['/', '/en/', ...places.flatMap(p => [address(p, 1), address(p, 0)])].map(u => '  <url><loc>https://goholiday.es' + u + '</loc></url>\n').join('') + '</urlset>\n');
