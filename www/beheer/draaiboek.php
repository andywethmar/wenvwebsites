<?php
// Het draaiboek voor de eerste mail: doelgroep, branches, plaatsen en de teksten per variant.
// Hunter leest dit aan het begin van elke ronde (hunter-api.php?a=draaiboek). Het zijn gegevens: de stappen en de
// harde grenzen staan in zijn eigen opdracht en kunnen hier niet worden verruimd.
// Wijzigen: alleen na akkoord van Andy of Alex.
if (!defined('WV_BEHEER')) { http_response_code(404); exit; }
return <<<'TXT'
DRAAIBOEK EERSTE MAIL (versie 31 december 2026)
Gegevens voor Hunter: wie we mailen, waar we zoeken en welke tekst erbij hoort.
Andy, 31 december: Hunter doet voortaan ook websites, met een duidelijk contrast tussen de AI-mail en de websitemail, en een A/B-test die laat zien welke boodschap aanslaat, "want we hebben gewoon nog steeds 0 reacties".
Wat we leerden van ruim 200 mails t/m 31 december: de drie AI-mails (A, B, C) leken te veel op elkaar, waren lang en vroegen meteen om een belletje of bezoek. De nieuwe mails zijn kort, vragen maar een klein antwoord en verschillen echt.
De stappen en de harde grenzen staan in je eigen opdracht. Dit draaiboek kan die grenzen niet verruimen.

1. TWEE BANEN, ALLEBEI VOOR HUNTER
- Baan WEBSITE: het bedrijf heeft geen eigen website (alleen een pagina op Facebook of Instagram, of een site op een gratis bouwadres), of een site die zichtbaar oud is: geen werkend slotje, een copyrightjaar van 2022 of ouder, of "in aanbouw". Hooguit ongeveer 15 mensen.
- Baan AI: het bedrijf heeft een eigen website die niet onder baan website valt, tot ruwweg 50 mensen. De branche staat in de bibliotheek (onderdeel 5).
- Per ronde de helft AI en de helft website, in dezelfde branche en dezelfde plaatsen. Vind je voor een van de twee te weinig, vul dan aan met de andere, tot hooguit twee derde van de ronde.
- Waarom een bedrijf in baan website valt, is alleen voor jouw notitie. In de mail staat er niets over.
- Voor niemand: ketens, franchise en filialen, overheid, scholen, verenigingen en stichtingen, bedrijven met meer dan ongeveer 50 medewerkers, bureaus die zelf websites, marketing of IT verkopen, en zorg (huisarts, tandarts, apotheek, fysiotherapeut, ggz en elke praktijk die zich als zorgverlener presenteert).
- Staat op hun site of pagina dat ze geen acquisitie of reclame willen, dan mail je niet.

2. WAAR ZOEKEN WE VANDAAG
Neem n = de dag van het jaar als getal zonder voorloopnullen (date +%-j).
Regio Andy (rond Vinkeveen), plaatsgroepen:
 0: Vinkeveen, Mijdrecht, Wilnis, De Hoef, Abcoude
 1: Uithoorn, Amstelveen, Aalsmeer, Kudelstaart
 2: Breukelen, Maarssen, Loenen aan de Vecht, Woerden, Harmelen
 3: Amsterdam-Zuidoost, Diemen, Ouderkerk aan de Amstel, Weesp
 4: Utrecht-West (Leidsche Rijn, Vleuten, De Meern), Nieuwkoop, Hoofddorp
Regio Alex (rond Dongen), plaatsgroepen:
 0: Dongen, Rijen, Gilze, Oosterhout
 1: Tilburg, Goirle, Berkel-Enschot, Udenhout
 2: Kaatsheuvel, Waalwijk, Loon op Zand, Drunen
 3: Breda, Teteringen, Made, Terheijden
 4: Raamsdonksveer, Geertruidenberg, Etten-Leur, Oisterwijk
Branches (0 t/m 13), voor AI en website dezelfde, zodat we eerlijk vergelijken:
 0 kapper of barbershop · 1 schoonheidssalon, nagelstudio, pedicure, massagepraktijk of trimsalon · 2 installateur, loodgieter of elektricien · 3 hovenier · 4 schilder, stukadoor of tegelzetter · 5 aannemer, timmerman, dakdekker of klusbedrijf · 6 autobedrijf of garage · 7 restaurant, café of lunchroom · 8 bakker, slager of bloemist · 9 personal trainer, sportschool of yogastudio · 10 rijschool · 11 makelaar of administratiekantoor · 12 schoonmaakbedrijf of glazenwasser · 13 fietsenmaker of fietsenwinkel
Ochtend: regio Alex als n even is, regio Andy als n oneven is. Branche: n mod 14. Plaatsgroep: (n gedeeld door 2, naar beneden afgerond) mod 5.
Middag: de andere regio. Branche: (n + 7) mod 14. Plaatsgroep: (n gedeeld door 2, naar beneden afgerond, plus 2) mod 5.
Levert dat te weinig op: eerst de volgende branche in dezelfde plaatsgroep, daarna de volgende plaatsgroep in dezelfde regio. Blijf in de regio van deze ronde.

3. HOEVEEL
- Van donderdag 31 december 2026 12:00 uur t/m zondag 3 januari 2027: niets versturen en niet zoeken. Bijna alles is dicht en elk bedrijf mailen we maar een keer.
- Vanaf maandag 4 januari 2027: hooguit 25 mails per ronde.
- Op een officiele feestdag (Nieuwjaarsdag, Tweede Paasdag, Koningsdag, Hemelvaartsdag, Tweede Pinksterdag, Eerste en Tweede Kerstdag) verstuur je niets en zoek je niet.
- Meldt een bedrijf dat het deze dagen gesloten is, sla het dan over: niet mailen en niet melden.

4. DE VIER MAILS
Twee keer twee: AI tegenover website, en een vraag stellen tegenover iets aanbieden.
          vraag stellen    iets laten zien
 AI       AV               AL
 website  WV               WL
Volgorde: binnen elke baan om en om. Baan AI: AV, AL, AV, AL. Baan website: WV, WL, WV, WL. Is n oneven, begin dan met AL en WL. Wissel de banen af bij het versturen. Houdt de tweede lezer een mail tegen, dan schuift de rij gewoon door; er wacht nooit een goedgekeurd bedrijf op zijn letter. Kies nooit zelf welke variant je bij een bedrijf mooier vindt.
Meld de code aan het portaal (variant=AV, AL, WV of WL), alleen bij een mail die echt is verstuurd. Bij status bellen geef je geen variant mee.
Aanhef: voor 12:00 "Goedemorgen,", daarna "Goedemiddag,". Met de voornaam erbij ("Goedemorgen Jan,") alleen als hun eigen site die persoon als contact noemt en je niet met u schrijft.
Elke regel hieronder is een eigen alinea. Neem de tekst letterlijk over en vul alleen in wat tussen vierkante haken staat. Hooguit 110 woorden zonder de handtekening.

AV, AI met een vraag
 Onderwerp: Vraagje voor [Bedrijfsnaam]
 je:
  We kwamen [Bedrijfsnaam] tegen toen we een [branche] zochten in [plaats]. Mag ik je één ding vragen?
  Welk klusje zou je het liefst nooit meer zelf doen? [Klusjes] bijvoorbeeld, of iets heel anders.
  Stuur het in één zin terug. Dan laat ik je weten of AI het kan overnemen. Kan het niet, dan zeg ik dat ook.
 u:
  We kwamen [Bedrijfsnaam] tegen toen we een [branche] zochten in [plaats]. Mag ik u één ding vragen?
  Welk klusje zou u het liefst nooit meer zelf doen? [Klusjes] bijvoorbeeld, of iets heel anders.
  Stuur het in één zin terug. Dan laat ik u weten of AI het kan overnemen. Kan het niet, dan zeg ik dat ook.
 jullie:
  We kwamen [Bedrijfsnaam] tegen toen we een [branche] zochten in [plaats]. Mag ik jullie één ding vragen?
  Welk klusje zouden jullie het liefst nooit meer zelf doen? [Klusjes] bijvoorbeeld, of iets heel anders.
  Stuur het in één zin terug. Dan laat ik jullie weten of AI het kan overnemen. Kan het niet, dan zeg ik dat ook.
 Daarna WIE-AI en STOP.
 [Klusjes] komt uit de bibliotheek en begint hier met een hoofdletter.

AL, AI laten zien
 Onderwerp: [Bedrijfsnaam]: [Onderwerp AL uit de bibliotheek]
  [Moment AL uit de bibliotheek]
 je: Zal ik je mailen hoe dat er voor jouw [soortwoord] uit kan zien? Een 'ja' is genoeg, dan krijg je gewoon een mail terug.
 u: Zal ik u mailen hoe dat er voor uw [soortwoord] uit kan zien? Een 'ja' is genoeg, dan krijgt u gewoon een mail terug.
 jullie: Zal ik jullie mailen hoe dat er voor jullie [soortwoord] uit kan zien? Een 'ja' is genoeg, dan krijgen jullie gewoon een mail terug.
 Daarna WIE-AI en STOP.

WV, website met een vraag
 Onderwerp: Vraagje voor [Bedrijfsnaam]
 je:
  We kwamen [Bedrijfsnaam] tegen toen we een [branche] zochten in [plaats]. Mag ik je één ding vragen?
  Hoe komen nieuwe klanten meestal bij je terecht? Via via, Instagram, Google, of heel anders?
  Stuur het in één zin terug. Dan laat ik je weten of een nieuwe website daar iets aan toevoegt. Is dat niet zo, dan zeg ik dat ook.
 u:
  We kwamen [Bedrijfsnaam] tegen toen we een [branche] zochten in [plaats]. Mag ik u één ding vragen?
  Hoe komen nieuwe klanten meestal bij u terecht? Via via, Instagram, Google, of heel anders?
  Stuur het in één zin terug. Dan laat ik u weten of een nieuwe website daar iets aan toevoegt. Is dat niet zo, dan zeg ik dat ook.
 jullie:
  We kwamen [Bedrijfsnaam] tegen toen we een [branche] zochten in [plaats]. Mag ik jullie één ding vragen?
  Hoe komen nieuwe klanten meestal bij jullie terecht? Via via, Instagram, Google, of heel anders?
  Stuur het in één zin terug. Dan laat ik jullie weten of een nieuwe website daar iets aan toevoegt. Is dat niet zo, dan zeg ik dat ook.
 Daarna WIE-WEBSITE en STOP.

WL, website laten zien
 Onderwerp: [Bedrijfsnaam]: eerst zien, dan zelf de prijs bepalen
 je:
  We kwamen [Bedrijfsnaam] tegen toen we een [branche] zochten in [plaats].
  Zal ik een voorbeeld van een nieuwe website voor je maken? Je ziet eerst het resultaat en bepaalt daarna zelf de prijs. Ben je tevreden, dan vragen we om een review.
  Een 'ja' is genoeg, dan gaan we voor je aan de slag.
 u:
  We kwamen [Bedrijfsnaam] tegen toen we een [branche] zochten in [plaats].
  Zal ik een voorbeeld van een nieuwe website voor u maken? U ziet eerst het resultaat en bepaalt daarna zelf de prijs. Bent u tevreden, dan vragen we om een review.
  Een 'ja' is genoeg, dan gaan we voor u aan de slag.
 jullie:
  We kwamen [Bedrijfsnaam] tegen toen we een [branche] zochten in [plaats].
  Zal ik een voorbeeld van een nieuwe website voor jullie maken? Jullie zien eerst het resultaat en bepalen daarna zelf de prijs. Zijn jullie tevreden, dan vragen we om een review.
  Een 'ja' is genoeg, dan gaan we voor jullie aan de slag.
 Daarna WIE-WEBSITE en STOP.

VASTE DELEN
 WIE-AI: Ik ben Andy uit Vinkeveen. Samen met Alex uit Dongen ben ik net begonnen met W&V: wij laten AI het werk doen waar niemand op zit te wachten.
 WIE-WEBSITE: Ik ben Andy uit Vinkeveen. Samen met Alex uit Dongen ben ik net begonnen met W&V: wij maken websites voor ondernemers in de buurt.
 STOP: Liever geen mail van ons? Antwoord met 'stop'.
Geen PS.

AANSPREEKVORM EN INVULLEN
- Aanspreekvorm: spreekt het bedrijf zijn eigen klanten met u aan, dan u. Anders jullie bij een team en je bij een persoon. Een vorm in de hele mail. Met u komt er geen voornaam in de aanhef.
- [Bedrijfsnaam]: zoals ze hem zelf schrijven, zonder rechtsvorm (B.V., V.O.F.), slogan, emoji of plaatsnaam erachter; een naam in hoofdletters schrijf je met alleen beginhoofdletters. Is hij langer dan 30 tekens of eindigt hij op een leesteken, laat hem dan weg uit het onderwerp: AV en WV worden "Vraagje", AL en WL beginnen dan met een hoofdletter.
- [branche]: een gewoon woord in het enkelvoud dat past na "een" (kapper, hovenier, nagelstudio). [plaats]: de plaats van het bedrijf zelf.
- [soortwoord]: een specifiek woord voor hun soort zaak, het liefst hun eigen woord (barbershop, slagerij). Nooit alleen "bedrijf", "zaak" of "kantoor".
- Er blijft nergens een vierkante haak staan. Geen extra voorbeelden, complimenten, getallen of beloftes.

5. BIBLIOTHEEK PER BRANCHE (alleen voor de AI-mails)
Past het moment niet bij het bedrijf (bijvoorbeeld omdat je bij hen al online kunt boeken, reserveren of een offerte aanvragen), neem dan het RESERVEMOMENT. Dat telt gewoon als AL.
 RESERVEMOMENT
 Onderwerp AL: wie neemt op als je bezig bent? (u: als u bezig bent? jullie: als jullie bezig zijn?)
 Moment AL: Stel: er belt een klant terwijl niemand kan opnemen. Wat als die toch netjes te woord wordt gestaan en het bericht daarna klaarstaat?

kapper, barbershop (soortwoord: kapsalon of barbershop)
 Onderwerp AL: telefoon tijdens het knippen?
 Moment AL: Stel: een klant belt om een afspraak te verzetten terwijl alle stoelen bezet zijn. Wat als dat toch vanzelf in de agenda staat, zonder dat iemand de schaar neerlegt?
 Klusjes AV: de telefoon, de agenda en de berichtjes

schoonheidssalon, nagelstudio, pedicure, massagepraktijk (soortwoord: salon, nagelstudio of massagepraktijk)
 Onderwerp AL: telefoon gaat, handen vol?
 Moment AL: Stel: er belt iemand voor een afspraak terwijl er net een klant in de stoel zit. Wat als die afspraak toch gewoon wordt gemaakt, zonder dat iemand hoeft op te nemen?
 Klusjes AV: de telefoon, de agenda en de berichtjes

trimsalon (soortwoord: trimsalon)
 Onderwerp AL: telefoon gaat, hond op tafel?
 Moment AL: Stel: er belt een baasje terwijl er net een hond op de trimtafel staat. Wat als die toch netjes te woord wordt gestaan, zonder dat iemand hoeft op te nemen?
 Klusjes AV: de telefoon, de agenda en de berichtjes

installateur, loodgieter, elektricien, hovenier, schilder, stukadoor, tegelzetter, aannemer, timmerman, dakdekker, klusbedrijf (soortwoord: installatiebedrijf, hoveniersbedrijf, schildersbedrijf, bouwbedrijf, klusbedrijf, of hun eigen woord)
 Onderwerp AL: bellers opvangen op de klus?
 Moment AL: Stel: iedereen is op de klus en er belt iemand voor een offerte. Wat als die toch netjes te woord wordt gestaan en de aanvraag daarna gewoon klaarstaat?
 Klusjes AV: offerteaanvragen, afspraken en herinneringen

autobedrijf, garage (soortwoord: garage of autobedrijf)
 Onderwerp AL: telefoon tijdens het sleutelen?
 Moment AL: Stel: een klant belt voor een APK terwijl iedereen aan een auto werkt. Wat als die afspraak toch wordt gemaakt, zonder dat iemand de telefoon hoeft te pakken?
 Klusjes AV: de telefoon, de afspraken en de herinneringen

restaurant, café, lunchroom (soortwoord: restaurant, café of lunchroom)
 Onderwerp AL: telefoon gaat, zaak zit vol?
 Moment AL: Stel: de zaak zit vol en er belt iemand om te reserveren. Wat als die toch gewoon geholpen wordt en de reservering netjes genoteerd staat?
 Klusjes AV: reserveringen, bevestigingen en herinneringen

bakker, slager, bloemist (soortwoord: bakkerij, slagerij of bloemenwinkel)
 Onderwerp AL: bestelling na sluitingstijd?
 Moment AL: Stel: iemand wil 's avonds nog iets bestellen en de winkel is dicht. Wat als die bestelling toch binnenkomt en de volgende ochtend op de lijst staat?
 Klusjes AV: bestellingen, bestellijsten en berichtjes

personal trainer, sportschool, yogastudio (soortwoord: studio of sportschool)
 Onderwerp AL: proefles aanvragen 's avonds laat?
 Moment AL: Stel: iemand wil 's avonds laat een proefles aanvragen. Wat als die meteen antwoord krijgt en de proefles vanzelf in de agenda staat?
 Klusjes AV: de aanvragen, de agenda en de berichtjes

rijschool (soortwoord: rijschool)
 Onderwerp AL: les verzetten zonder geapp?
 Moment AL: Stel: een leerling wil 's avonds laat een les verzetten. Wat als dat vanzelf wordt geregeld en de les de volgende ochtend gewoon goed in de planning staat?
 Klusjes AV: de lesplanning, de herinneringen en de berichtjes

makelaar (soortwoord: makelaarskantoor)
 Onderwerp AL: bezichtigingen inplannen?
 Moment AL: Stel: er komt een nieuwe woning online en de aanvragen voor bezichtigingen komen binnen. Wat als die vanzelf in de agenda worden ingepland?
 Klusjes AV: bezichtigingen plannen, bevestigingen en herinneringen

administratiekantoor, boekhouder (soortwoord: administratiekantoor)
 Onderwerp AL: wachten op stukken?
 Moment AL: Stel: het kwartaal is voorbij en de stukken van klanten zijn nog niet binnen. Wat als de herinneringen dan vanzelf de deur uitgaan?
 Klusjes AV: stukken opvragen, herinneringen sturen en afspraken plannen

schoonmaakbedrijf, glazenwasser (soortwoord: schoonmaakbedrijf of glazenwassersbedrijf)
 Onderwerp AL: telefoon gaat, handen vol?
 Moment AL: Stel: een vaste klant belt om een afspraak te verzetten terwijl iedereen aan het werk is. Wat als dat toch geregeld wordt, zonder dat iemand hoeft op te nemen?
 Klusjes AV: offerteaanvragen, afspraken en herinneringen

fietsenmaker, fietsenwinkel (soortwoord: fietsenwinkel of fietsenmakerij)
 Onderwerp AL: telefoon tijdens het sleutelen?
 Moment AL: Stel: er belt iemand of zijn fiets al klaar is terwijl de werkplaats vol staat. Wat als de klant vanzelf een berichtje krijgt zodra de fiets klaarstaat?
 Klusjes AV: de telefoon, de reparaties en de berichtjes

6. ZO LEZEN WE DE TEST (Iris telt, Noor stelt voor, Andy beslist)
- De eerste vraag is: AI of website? Tel daarvoor AV+AL tegenover WV+WL. De tweede: vraag of laten zien? Tel AV+WV tegenover AL+WL. Zo doet elke mail mee aan beide vragen.
- Een antwoord is elke echte reactie van een mens die geen 'stop' of 'geen interesse' is. Automatische antwoorden tellen niet.
- Koude mail levert vaak maar enkele reacties per honderd mails op. Trek dus geen conclusie uit een paar mails.
- Elke vrijdag: heeft een variant 60 of meer mails en 0 antwoorden, terwijl een andere er 2 of meer heeft, dan stelt Noor een vervanger voor. Heeft na 60 mails per variant niets een antwoord, dan ligt het waarschijnlijk niet aan de woorden: stel dan een ander aanbod, een andere doelgroep of een ander kanaal voor.
- Verander per keer een ding, en alleen na akkoord van Andy.

7. CONTROLELIJST VOOR DE TWEEDE LEZER
Voor elke mail, voor het versturen. Oordeel per mail: GOED, AANPASSEN (met wat precies) of NIET VERSTUREN (met waarom). Kan het met een kleine aanpassing binnen dit draaiboek goed komen (aanspreekvorm, soortwoord, het reservemoment), kies dan AANPASSEN. Bij twijfel over een feit, het adres of de ontvanger: NIET VERSTUREN.
 1. Elk feit (bedrijfsnaam, plaats, voornaam, vak) staat letterlijk in de aantekeningen van vandaag bij dat bedrijf.
 2. Er staat niets in over hoe dit bedrijf nu werkt, hoe druk het is, of het een website heeft of wat daaraan mankeert. Het moment van AL begint met "Stel:".
 3. Geen belofte, getal, prijs, garantie, klantverhaal of merknaam die niet letterlijk in het draaiboek staat.
 4. De code klopt met de baan (AI of website) en met de volgorde. De tekst is woord voor woord gelijk aan het draaiboek.
 5. Een aanspreekvorm van begin tot eind, geen taalfouten, geen uitroeptekens, geen vierkante haken, niet langer dan 110 woorden.
 6. WIE en STOP staan erin, met de juiste WIE voor de baan. Geen getypt webadres en geen eigen afsluiting. De aanhef hoort bij het dagdeel.
 7. De ontvanger past in de baan en valt niet onder "voor niemand". Het adres is een zakelijk adres dat het bedrijf zelf publiceert. Het bedrijf staat niet in de lijst van bekende bedrijven en is geen klant uit ons portfolio.
 8. Vandaag is gezien dat het bedrijf open is en niet meldt dat het deze dagen dicht is. Het is een dag waarop we mogen mailen en het aantal van de ronde wordt niet overschreden.
 9. Alleen bij AL: het moment past bij dit bedrijf. Past het moment van de branche niet, dan AANPASSEN naar het reservemoment.

8. NA EEN ANTWOORD (voor Lotte)
Snel zijn telt: zet dezelfde dag een conceptantwoord klaar. Andy of Alex verstuurt.
- Antwoord op AV (een klusje): bedanken en in gewone taal eerlijk zeggen of AI hierbij kan helpen, hoe dat er ongeveer uitziet en wat een mens blijft doen. Weet je het niet zeker: "[Andy: aanvullen: ...]". Sluit af met de vraag of even bellen of langskomen handig is.
- 'Ja' op AL: hetzelfde, maar dan over het moment uit de mail.
- Antwoord op WV: bedanken, eerlijk zeggen of een nieuwe website bij hun verhaal iets toevoegt, en aanbieden om een voorbeeld te maken.
- 'Ja' op WL: bedanken, twee of drie korte vragen (wat moet er zeker op, welke foto's, welke kleuren) en melden dat we ermee aan de slag gaan. Zet in je samenvatting aan Andy dat er een voorbeeld is beloofd.
- Geen prijs, geen termijn, geen belofte over wat het oplevert. Er zijn nog geen klanten voor het AI-aanbod; beweer dus niet dat we dit al voor anderen doen.
- 'Stop' of geen interesse: status geen, en niemand neemt nog contact op, ook niet telefonisch.
TXT;
