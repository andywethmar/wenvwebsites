/* Kennis van de assistent op wenvwebsites.nl.
   De antwoorden komen uit de teksten van de site zelf (T in index.html, aangevuld vanuit het beheer),
   zodat de assistent nooit iets anders zegt dan de pagina. Hier staan alleen de zoekwoorden per
   onderwerp, de vakken per branche en de plaatsen per regio (zoals op de regiopagina's).
   Geen prijzen, cijfers of beloftes die niet op de site staan. */
window.WV_KENNIS = (function () {
  // Volgorde gelijk aan T.nl.ind (Winkels, Horeca, Praktijken, Bouw en techniek, Coaches, Zzp en bureaus).
  const BRANCHES = [
    { slug: 'winkels', werk: 2, w: ['winkel', 'winkels', 'winkeltje', 'shop', 'bakker', 'bakkerij', 'slager', 'slagerij', 'bloemist', 'bloemenwinkel', 'kledingwinkel', 'boetiek', 'fietsenwinkel', 'fietsenmaker', 'juwelier', 'drogist', 'boekhandel', 'groenteboer', 'kaaswinkel', 'slijterij', 'store', 'bakery', 'butcher', 'florist', 'retail'] },
    { slug: 'horeca', werk: 2, w: ['horeca', 'restaurant', 'cafe', 'eetcafe', 'cafetaria', 'snackbar', 'lunchroom', 'bistro', 'brasserie', 'hotel', 'b&b', 'bed and breakfast', 'catering', 'cateraar', 'ijssalon', 'pizzeria', 'kroeg', 'koffiebar', 'foodtruck', 'hospitality'] },
    { slug: 'praktijken', werk: 3, w: ['praktijk', 'fysio', 'fysiotherapie', 'fysiotherapeut', 'tandarts', 'huisarts', 'massage', 'masseur', 'salon', 'schoonheidssalon', 'schoonheidsspecialiste', 'kapper', 'kapsalon', 'kapster', 'barbier', 'barbershop', 'nagelstudio', 'pedicure', 'osteopaat', 'psycholoog', 'dietist', 'logopedie', 'therapeut', 'practice', 'hairdresser', 'beauty', 'dentist', 'physio'] },
    { slug: 'bouw', werk: 0, w: ['bouw', 'bouwbedrijf', 'aannemer', 'loodgieter', 'elektricien', 'installateur', 'installatiebedrijf', 'schilder', 'schildersbedrijf', 'stukadoor', 'stucadoor', 'timmerman', 'timmerbedrijf', 'dakdekker', 'tegelzetter', 'hovenier', 'tuinman', 'stratenmaker', 'klusbedrijf', 'klusjesman', 'monteur', 'garage', 'autobedrijf', 'grondwerk', 'infra', 'techniek', 'metselaar', 'glaszetter', 'vloerenlegger', 'kozijnen', 'schoonmaakbedrijf', 'construction', 'builder', 'plumber', 'electrician', 'painter', 'gardener', 'contractor', 'roofer', 'carpenter'] },
    { slug: 'coaches', werk: 3, w: ['coach', 'coaching', 'trainer', 'personal trainer', 'loopbaancoach', 'lifecoach', 'mentor', 'yoga', 'yogadocent', 'mindfulness', 'counselor'] },
    { slug: 'zzp', werk: 4, w: ['zzp', 'zzper', "zzp'er", 'freelancer', 'freelance', 'bureau', 'adviseur', 'consultant', 'boekhouder', 'administratiekantoor', 'accountant', 'fotograaf', 'ontwerper', 'designer', 'tekstschrijver', 'vertaler', 'makelaar', 'architect', 'advocaat', 'jurist', 'agency', 'photographer', 'bookkeeper', 'lawyer'] }
  ];
  // Plaatsen zoals ze op de regiopagina's staan. v = Vinkeveen e.o. (Andy), d = Dongen e.o. (Alex).
  const PLAATSEN = {
    v: ['Vinkeveen', 'Mijdrecht', 'Wilnis', 'Uithoorn', 'Abcoude', 'Breukelen', 'Woerden', 'Maarssen', 'Amstelveen', 'Aalsmeer', 'De Ronde Venen'],
    d: ['Dongen', 'Oosterhout', 'Tilburg', 'Rijen', 'Gilze', 'Kaatsheuvel', 'Waalwijk', 'Geertruidenberg', 'Made', 'Breda']
  };
  // Vakwoorden die ook iets anders kunnen betekenen. Ze tellen alleen mee als de bezoeker over het eigen bedrijf praat.
  const TWIJFEL = ['bureau', 'techniek', 'infra', 'bouw', 'salon', 'garage', 'hotel', 'shop', 'store', 'winkel', 'winkels', 'trainer', 'designer', 'ontwerper', 'agency', 'beauty', 'massage', 'yoga', 'coaching', 'catering', 'retail', 'practice', 'praktijk', 'freelance'];
  const REGIO = { v: { wie: 'AW', naam: 'Andy', plaats: 'Vinkeveen' }, d: { wie: 'AV', naam: 'Alex', plaats: 'Dongen' } };

  // Onderwerpen: w = zoekwoorden (Nederlands en Engels door elkaar), faq = herkent de bijbehorende vraag in de FAQ van de site.
  const ONDERWERPEN = [
    { id: 'groet', w: ['hoi', 'hallo', 'hey', 'hi', 'hello', 'goedemorgen', 'goedemiddag', 'goedenavond', 'goedendag', 'goedemorgen'] },
    { id: 'dank', w: ['dank', 'bedankt', 'dankjewel', 'thanks', 'thank', 'top', 'super', 'fijn', 'mooi zo'] },
    { id: 'mens', w: ['mens', 'echt persoon', 'echte persoon', 'medewerker', 'robot', 'bot', 'chatbot', 'ben jij andy', 'ben jij alex', 'ben je echt', 'human', 'real person', 'are you real'] },
    { id: 'waarom', faq: /waarom mag|why can i set/i, w: ['waarom zelf', 'waarom mag', 'addertje', 'adder', 'te mooi', 'addertje onder het gras', 'voorwaarde', 'voorwaarden', 'wat willen jullie terug', 'gratis', 'voor niets', 'verdienmodel', 'hoe verdienen', 'catch', 'for free', 'too good', 'why can i'] },
    { id: 'prijs', faq: /\bkost|\bcost/i, w: ['prijs', 'prijzen', 'kost', 'kosten', 'kost het', 'tarief', 'tarieven', 'duur', 'goedkoop', 'betalen', 'bedrag', 'euro', 'geld', 'offerte', 'budget', 'prijslijst', 'price', 'pricing', 'cost', 'costs', 'expensive', 'pay', 'quote', 'rate', 'rates', 'fee'] },
    { id: 'snel', faq: /hoe snel|how fast/i, w: ['snel', 'sneller', 'hoe lang', 'hoelang', 'wanneer', 'klaar', 'duurt', 'duren', 'doorlooptijd', 'levertijd', 'dag', 'dagen', 'week', 'weken', 'deadline', 'haast', 'spoed', 'fast', 'quick', 'quickly', 'how long', 'how soon', 'ready', 'days', 'timeline'] },
    { id: 'stappen', w: ['hoe werkt', 'werkwijze', 'stappen', 'proces', 'aanpak', 'hoe gaat', 'wat moet ik doen', 'how does', 'how it works', 'process', 'steps'] },
    { id: 'domein', faq: /domein|domain/i, w: ['domein', 'domeinnaam', 'hosting', 'webhosting', 'url', 'webadres', 'verhuizen', 'overzetten', 'emailadres bij', 'domain', 'host'] },
    { id: 'inhoud', faq: /tekst of foto|text or photos/i, w: ['tekst', 'teksten', 'foto', "foto's", 'fotos', 'logo', 'beelden', 'aanleveren', 'inhoud', 'content', 'schrijven', 'text', 'copy', 'photos', 'pictures', 'images'] },
    { id: 'aanpassen', faq: /livegang|after launch/i, w: ['aanpassen', 'aanpassing', 'aanpassingen', 'wijzigen', 'wijziging', 'onderhoud', 'bijwerken', 'updaten', 'na de livegang', 'achteraf', 'veranderen', 'change', 'changes', 'update', 'maintenance', 'edit'] },
    { id: 'voorbeeld', faq: /voorbeelden|examples/i, w: ['voorbeeld', 'voorbeelden', 'portfolio', 'eerder werk', 'gemaakt', 'laat zien', 'laten zien', 'referentie', 'referenties', 'example', 'examples', 'show me', 'your work', 'previous work', 'demo'] },
    { id: 'wie', faq: /bureau|agency/i, w: ['wie zijn', 'wie ben', 'over jullie', 'over ons', 'andy', 'alex', 'ervaring', 'achtergrond', 'team', 'ierland', 'who are', 'about you', 'experience', 'background'] },
    { id: 'bedrijven', faq: /welke bedrijven|which businesses/i, w: ['voor wie', 'welke bedrijven', 'soort bedrijf', 'mijn bedrijf', 'eenmanszaak', 'starter', 'klein bedrijf', 'vereniging', 'stichting', 'who is it for', 'small business', 'what kind of'] },
    { id: 'vindbaar', w: ['vindbaar', 'vindbaarheid', 'gevonden', 'google', 'seo', 'zoekmachine', 'zoekmachines', 'bovenaan', 'ranking', 'findable', 'search engine', 'found online'] },
    { id: 'mobiel', w: ['mobiel', 'telefoon', 'smartphone', 'tablet', 'responsive', 'laden', 'laadtijd', 'mobile', 'phone'] },
    { id: 'ontwerp', w: ['ontwerp', 'design', 'sjabloon', 'template', 'op maat', 'stijl', 'huisstijl', 'kleuren', 'uitstraling', 'look', 'custom'] },
    { id: 'eigendom', w: ['van mij', 'eigenaar', 'eigendom', 'rechten', 'vastzitten', 'vast zitten', 'blijft van', 'meenemen', 'ownership', 'who owns'] },
    { id: 'meer', faq: /later ook meer|more for me/i, w: ['ai', 'automatiseren', 'automatisering', 'training', 'later meer', 'uitbreiden', 'koppeling', 'koppelingen', 'automation'] },
    { id: 'review', w: ['review', 'reviews', 'ervaringen', 'beoordeling', 'beoordelingen', 'klanten zeggen', 'testimonial', 'testimonials', 'ratings'] },
    { id: 'regio', w: ['regio', 'werkgebied', 'waar zitten', 'waar zit', 'in de buurt', 'langskomen', 'langs komen', 'koffie', 'heel nederland', 'landelijk', 'kantoor', 'adres', 'area', 'where are', 'location', 'visit'] },
    { id: 'contact', w: ['contact', 'bereiken', 'bereikbaar', 'mail', 'mailen', 'e-mail', 'email', 'whatsapp', 'appen', 'telefoonnummer', 'nummer', 'reach you', 'phone number'] },
    { id: 'terugbel', w: ['bel me', 'bellen', 'terugbellen', 'bel mij', 'telefonisch', 'gesprek', 'call me', 'call back', 'callback', 'call'] },
    { id: 'start', w: ['starten', 'start', 'beginnen', 'begin', 'aanvragen', 'aanvraag', 'aanmelden', 'ik wil een website', 'nieuwe website', 'website nodig', 'website laten maken', 'get started', 'sign up', 'i want a website', 'need a website'] },
    { id: 'webshop', w: ['webshop', 'webwinkel', 'online verkopen', 'online betalen', 'ideal', 'betaalmethode', 'betaalmethodes', 'producten verkopen', 'bestellen', 'online shop', 'sell online', 'checkout'] },
    { id: 'taal', w: ['engels', 'english', 'nederlands', 'dutch', 'taal', 'talen', 'language', 'languages'] }
  ];
  return { BRANCHES, PLAATSEN, REGIO, TWIJFEL, ONDERWERPEN };
})();
