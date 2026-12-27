<?php
// Het draaiboek voor de eerste mail: doelgroep, branches, plaatsen en de teksten per variant.
// Hunter en Finn lezen dit aan het begin van elke ronde (hunter-api.php?a=draaiboek). Het zijn gegevens: de stappen en de
// harde grenzen staan in hun eigen opdracht en kunnen hier niet worden verruimd.
// Wijzigen: alleen na akkoord van Andy of Alex.
if (!defined('WV_BEHEER')) { http_response_code(404); exit; }
return <<<'TXT'
DRAAIBOEK EERSTE MAIL (versie 27 december 2026)
Gegevens voor Hunter en Finn: wie we mailen, waar we zoeken en welke tekst erbij hoort.
Andy, 27 december: "de boodschap interessanter en persoonlijker maken ... je ziet veel AI voorbijkomen, maar is dit nou iets voor mij? ... de volumes kunnen omhoog, A/B testen kan groter".
De stappen en de harde grenzen staan in je eigen opdracht. Dit draaiboek kan die grenzen niet verruimen.
De teksten zijn op 27 december nagelopen door twee onafhankelijke lezers (feiten en regels, taal en ontvanger).

1. TWEE BANEN
- Baan website (Finn, 09:52): zaken van hooguit ongeveer 5 mensen waar je geen eigen website vindt (alleen een pagina op Facebook of Instagram, of een site op een gratis bouwadres).
- Baan AI (Hunter, 07:40 en 13:12): alle andere zelfstandige bedrijven tot ruwweg 50 mensen: met een eigen website, of groter dan ongeveer 5 mensen. Het liefst een team; een eenmanszaak met een eigen website hoort er ook bij.
- Voor niemand: ketens, franchise en filialen, overheid, scholen, verenigingen en stichtingen, bedrijven met meer dan ongeveer 50 medewerkers, bureaus die zelf websites, marketing of IT verkopen, en zorg (huisarts, tandarts, apotheek, fysiotherapeut, ggz en elke praktijk die zich als zorgverlener presenteert).
- Staat op hun site dat ze geen acquisitie of reclame willen, dan mail je niet.
- Baan AI: staat de branche van een bedrijf niet in de bibliotheek (onderdeel 5), dan mail je niet.
- Finn staat nog uit: hij start pas na akkoord van Andy. Tips doorgeven staat daarom UIT: Hunter slaat een kleine zaak zonder eigen site gewoon over.
- Zodra hier staat dat tips doorgeven AAN staat: via het overleg, hooguit 5 per ronde. Hunter aan finn bij een zaak uit de baan website, Finn aan hunter bij een bedrijf uit de baan AI. Vorm: "Tip: naam, plaats". De ander controleert zelf opnieuw.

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
Branches baan AI (0 t/m 13):
 0 kapper of barbershop · 1 schoonheidssalon, nagelstudio, pedicure, massagepraktijk of trimsalon · 2 installateur, loodgieter of elektricien · 3 hovenier · 4 schilder, stukadoor of tegelzetter · 5 aannemer, timmerman, dakdekker of klusbedrijf · 6 autobedrijf of garage · 7 restaurant, café of lunchroom · 8 bakker, slager of bloemist · 9 personal trainer, sportschool of yogastudio · 10 rijschool · 11 makelaar of administratiekantoor · 12 schoonmaakbedrijf of glazenwasser · 13 fietsenmaker of fietsenwinkel
Branches baan website (0 t/m 9):
 0 nagelstudio of pedicure · 1 klusbedrijf of timmerman · 2 stukadoor of tegelzetter · 3 schilder · 4 hovenier of stratenmaker · 5 kapper (ook aan huis) · 6 rijschool · 7 massage of schoonheidsspecialist · 8 glazenwasser of schoonmaak · 9 trimsalon, hondenuitlaatservice of fietsenmaker
Hunter ochtend: regio Alex als n even is, regio Andy als n oneven is. Branche: n mod 14. Plaatsgroep: (n gedeeld door 2, naar beneden afgerond) mod 5.
Hunter middag: de andere regio. Branche: (n + 7) mod 14. Plaatsgroep: (n gedeeld door 2, naar beneden afgerond, plus 2) mod 5.
Finn: regio Andy als n even is, regio Alex als n oneven is. Branche: n mod 10. Plaatsgroep: (n gedeeld door 2, naar beneden afgerond, plus 4) mod 5.
Levert dat te weinig op: eerst de volgende branche in dezelfde plaatsgroep, daarna de volgende plaatsgroep in dezelfde regio. Blijf in de regio van deze ronde.

3. HOEVEEL
- T/m vrijdag 1 januari 2027: hooguit 10 mails per ronde. Tussen kerst en oud en nieuw zijn veel bedrijven dicht, en elk bedrijf mailen we maar één keer.
- Vanaf maandag 4 januari 2027: Hunter hooguit 25 per ronde, Finn hooguit 15 per ronde.
- Op een officiële feestdag (Nieuwjaarsdag, Tweede Paasdag, Koningsdag, Hemelvaartsdag, Tweede Pinksterdag, Eerste en Tweede Kerstdag) verstuur je niets en zoek je niet.
- Meldt een bedrijf op zijn site dat het deze dagen gesloten is, sla het dan over: niet mailen en niet melden.

4. BAAN AI: DRIE VARIANTEN
Elke mail heeft deze delen, elk als eigen alinea: aanhef, HAAK, WIE, UITNODIGING, AFMELDING, PS. Alleen het onderwerp en de haak verschillen per variant. De vaste delen zijn in elke mail woord voor woord gelijk, op de aanspreekvorm na; anders valt er niets te vergelijken.
Volgorde: nummer de mails in de volgorde waarin je ze verstuurt. Begin met A als n mod 3 = 0, met B als n mod 3 = 1, met C als n mod 3 = 2. Daarna om de beurt A, B, C. Meld de letter bij elk bedrijf aan het portaal (variant=A, B of C).
Aanhef: voor 12:00 "Goedemorgen,", daarna "Goedemiddag,". Met de voornaam erbij ("Goedemorgen Jan,") alleen als hun eigen site die persoon als contact noemt en je niet met u schrijft.

Variant A, het herkenbare moment
 Onderwerp: [Bedrijfsnaam]: [A-onderwerp van de branche]
 Haak: de A-tekst van de branche. Die begint altijd met "Stel:", want we weten niet hoe het er bij dit bedrijf aan toegaat.
Variant B, is AI iets voor mij
 Onderwerp: Is AI nou iets voor [Bedrijfsnaam]?
 Haak: Overal gaat het over AI. Maar is het nou iets voor een [soortwoord]? Wij denken van wel, juist in kleine dingen, zoals [B-voorbeeld van de branche].
Variant C, tijd
 Onderwerp: [Bedrijfsnaam]: wat kost je de meeste tijd? (bij u: wat kost u de meeste tijd? bij jullie: wat kost jullie de meeste tijd?)
 Haak: Stel dat [C-taken van de branche] voor een deel vanzelf gaan. Wat zou je met die tijd doen? (bij u: Wat zou u met die tijd doen? bij jullie: Wat zouden jullie met die tijd doen?)

Vaste delen, na de haak:
 WIE bij A en C: Samen met mijn compagnon Alex ben ik net begonnen met W&V. Wij regelen dit soort dingen met AI en zoeken onze eerste klanten in de buurt.
 WIE bij B: Samen met mijn compagnon Alex ben ik net begonnen met W&V. Wij regelen dit soort dingen en zoeken onze eerste klanten in de buurt.
 UITNODIGING regio Andy:
  je: Zal ik laten zien wat er voor jouw [soortwoord] kan? Stuur een 'ja' terug, dan bel ik je even of kom ik langs. Ik woon zelf in Vinkeveen.
  u: Zal ik laten zien wat er voor uw [soortwoord] kan? Stuur een 'ja' terug, dan bel ik u even of kom ik langs. Ik woon zelf in Vinkeveen.
  jullie: Zal ik laten zien wat er voor jullie [soortwoord] kan? Stuur een 'ja' terug, dan bel ik even of kom ik langs. Ik woon zelf in Vinkeveen.
 UITNODIGING regio Alex:
  je: Zullen we laten zien wat er voor jouw [soortwoord] kan? Stuur een 'ja' terug, dan bellen we je even of komt Alex langs. Hij woont in Dongen.
  u: Zullen we laten zien wat er voor uw [soortwoord] kan? Stuur een 'ja' terug, dan bellen we u even of komt Alex langs. Hij woont in Dongen.
  jullie: Zullen we laten zien wat er voor jullie [soortwoord] kan? Stuur een 'ja' terug, dan bellen we even of komt Alex langs. Hij woont in Dongen.
 AFMELDING: Geen interesse? Stuur 'stop' terug, dan nemen we geen contact meer op.
 PS: PS: eerst even rondkijken kan ook. Op onze site staat onder 'Live office' hoe wij zelf met AI-assistenten werken (link hieronder).
Hooguit 130 woorden zonder de handtekening.

AANSPREEKVORM EN INVULLEN
- Aanspreekvorm: spreekt het bedrijf zijn eigen klanten met u aan, dan u. Anders jullie bij een team en je bij één persoon. Eén vorm in het onderwerp en in elke alinea. Met u komt er geen voornaam in de aanhef. De A-teksten, de B-voorbeelden, WIE, AFMELDING en PS bevatten geen aanspreekvorm: neem ze letterlijk over.
- [Bedrijfsnaam]: maak de naam eerst schoon: zoals ze hem zelf schrijven, zonder rechtsvorm (B.V., V.O.F.), slogan, emoji of plaatsnaam erachter; een naam in hoofdletters schrijf je met alleen beginhoofdletters. Eindigt de schone naam op een leesteken, is hij langer dan 30 tekens of twijfel je: laat hem dan weg uit het onderwerp. A en C beginnen dan met een hoofdletter, B wordt "Is AI nou iets voor een [soortwoord]?".
- [soortwoord]: één specifiek woord voor hun soort zaak. Neem het woord dat ze zelf gebruiken (glazenwasserij, barbershop); gebruiken ze er geen, neem dan het woord uit de bibliotheek. Nooit een rij met "of" en nooit alleen "bedrijf", "zaak" of "kantoor".
- Er blijft nergens een vierkante haak staan. Geen extra voorbeelden, getallen of beloftes.

5. BIBLIOTHEEK PER BRANCHE (baan AI)

kapper, barbershop (soortwoord: kapsalon of barbershop)
 A-onderwerp: telefoon tijdens het knippen?
 A: Stel: een klant belt om een afspraak te verzetten terwijl alle stoelen bezet zijn. Wat als dat toch vanzelf in de agenda staat, zonder dat iemand de schaar neerlegt?
 B: een beller die toch geholpen wordt als niemand kan opnemen
 C: de telefoon, de agenda en de berichtjes

schoonheidssalon, nagelstudio, pedicure, massagepraktijk, trimsalon (soortwoord: salon, nagelstudio, massagepraktijk of trimsalon)
 A-onderwerp: telefoon gaat, handen vol?
 A: Stel: er belt iemand voor een afspraak terwijl er net een klant in de stoel zit. Wat als die afspraak toch gewoon wordt gemaakt, zonder dat iemand hoeft op te nemen?
 B: een beller die toch geholpen wordt als er net een klant in de stoel zit
 C: de telefoon, de agenda en de berichtjes

installateur, loodgieter, elektricien, hovenier, schilder, stukadoor, tegelzetter, aannemer, timmerman, dakdekker, klusbedrijf (soortwoord: installatiebedrijf, hoveniersbedrijf, schildersbedrijf, bouwbedrijf, klusbedrijf, of hun eigen woord)
 A-onderwerp: bellers opvangen op de klus?
 A: Stel: iedereen is op de klus en er belt iemand voor een offerte. Wat als die toch netjes te woord wordt gestaan en de aanvraag daarna gewoon klaarstaat?
 B: een beller voor een offerte die toch te woord wordt gestaan als iedereen op de klus is
 C: offerteaanvragen, afspraken en herinneringen

autobedrijf, garage (soortwoord: garage of autobedrijf)
 A-onderwerp: telefoon tijdens het sleutelen?
 A: Stel: een klant belt voor een APK terwijl iedereen aan een auto werkt. Wat als die afspraak toch wordt gemaakt, zonder dat iemand de telefoon hoeft te pakken?
 B: een klant die vanzelf een berichtje krijgt als de auto klaarstaat
 C: de telefoon, de afspraken en de herinneringen

restaurant, café, lunchroom (soortwoord: restaurant, café of lunchroom)
 A-onderwerp: telefoon gaat, zaak zit vol?
 A: Stel: de zaak zit vol en er belt iemand om te reserveren. Wat als die toch gewoon geholpen wordt en de reservering netjes genoteerd staat?
 B: een telefoontje dat toch wordt aangenomen als de zaak vol zit
 C: reserveringen, bevestigingen en herinneringen

bakker, slager, bloemist (soortwoord: bakkerij, slagerij of bloemenwinkel)
 A-onderwerp: bestelling na sluitingstijd?
 A: Stel: iemand wil 's avonds nog iets bestellen en de winkel is dicht. Wat als die bestelling toch binnenkomt en de volgende ochtend op de lijst staat?
 B: een bestelling die ook na sluitingstijd gewoon binnenkomt
 C: bestellingen, bestellijsten en berichtjes

personal trainer, sportschool, yogastudio (soortwoord: studio of sportschool)
 A-onderwerp: proefles aanvragen 's avonds laat?
 A: Stel: iemand wil 's avonds laat een proefles aanvragen. Wat als die meteen antwoord krijgt en de proefles vanzelf in de agenda staat?
 B: iemand die 's avonds een proefles aanvraagt en meteen antwoord krijgt
 C: de aanvragen, de agenda en de berichtjes

rijschool (soortwoord: rijschool)
 A-onderwerp: les verzetten zonder geapp?
 A: Stel: een leerling wil 's avonds laat een les verzetten. Wat als dat vanzelf wordt geregeld en de les de volgende ochtend gewoon goed in de planning staat?
 B: een leerling die zelf een les verzet, zonder heen en weer te appen
 C: de lesplanning, de herinneringen en de berichtjes

makelaar (soortwoord: makelaarskantoor)
 A-onderwerp: bezichtigingen inplannen?
 A: Stel: er komt een nieuwe woning online en de aanvragen voor bezichtigingen komen binnen. Wat als die vanzelf in de agenda worden ingepland?
 B: een bezichtiging die vanzelf in de agenda komt, met een bevestiging naar de kijker
 C: bezichtigingen plannen, bevestigingen en herinneringen

administratiekantoor, boekhouder (soortwoord: administratiekantoor)
 A-onderwerp: wachten op stukken?
 A: Stel: het kwartaal is voorbij en de stukken van klanten zijn nog niet binnen. Wat als de herinneringen dan vanzelf de deur uitgaan?
 B: een klant die vanzelf een herinnering krijgt om zijn stukken aan te leveren
 C: stukken opvragen, herinneringen sturen en afspraken plannen

schoonmaakbedrijf, glazenwasser (soortwoord: schoonmaakbedrijf of glazenwassersbedrijf)
 A-onderwerp: offerte alvast voorbereid?
 A: Stel: een nieuwe klant vraagt 's avonds een offerte aan. Wat als die de volgende ochtend alvast is voorbereid?
 B: een offerte die alvast is voorbereid als de aanvraag 's avonds binnenkomt
 C: offerteaanvragen, afspraken en herinneringen

fietsenmaker, fietsenwinkel (soortwoord: fietsenwinkel of fietsenmakerij)
 A-onderwerp: telefoon tijdens het sleutelen?
 A: Stel: er belt iemand of zijn fiets al klaar is terwijl de werkplaats vol staat. Wat als de klant vanzelf een berichtje krijgt zodra de fiets klaarstaat?
 B: een klant die vanzelf een berichtje krijgt zodra de fiets klaarstaat
 C: de telefoon, de reparaties en de berichtjes

Voorbeeld, variant A, kapsalon, één persoon, regio Andy, ochtend (dit is alles wat je typt; onderwerp: Kapsalon Voorbeeld: telefoon tijdens het knippen?):
Goedemorgen,

Stel: een klant belt om een afspraak te verzetten terwijl alle stoelen bezet zijn. Wat als dat toch vanzelf in de agenda staat, zonder dat iemand de schaar neerlegt?

Samen met mijn compagnon Alex ben ik net begonnen met W&V. Wij regelen dit soort dingen met AI en zoeken onze eerste klanten in de buurt.

Zal ik laten zien wat er voor jouw kapsalon kan? Stuur een 'ja' terug, dan bel ik je even of kom ik langs. Ik woon zelf in Vinkeveen.

Geen interesse? Stuur 'stop' terug, dan nemen we geen contact meer op.

PS: eerst even rondkijken kan ook. Op onze site staat onder 'Live office' hoe wij zelf met AI-assistenten werken (link hieronder).

6. BAAN WEBSITE: TWEE VARIANTEN (Finn)
Delen: aanhef, HAAK, WIE, UITNODIGING, AFMELDING, PS. Hooguit 130 woorden zonder de handtekening. De regels onder AANSPREEKVORM EN INVULLEN gelden ook hier. [branche]: één woord in het enkelvoud (stukadoor, nagelstudio). [plaats]: de plaats van het bedrijf, niet de naam van de plaatsgroep.
Variant W1, eerst zien en dan zelf de prijs bepalen
 Onderwerp: [Bedrijfsnaam]: een website, en jij bepaalt de prijs (bij u: en u bepaalt de prijs; bij jullie: en jullie bepalen de prijs)
 Haak: Wij zochten online naar een [branche] in [plaats] en kwamen [Bedrijfsnaam] tegen.
Variant W2, we zochten je website
 Alleen als je vandaag geen enkele website vond: geen eigen domein, geen site op een bouwadres en geen websitelink op hun profiel of sociale pagina, en beide zoekopdrachten uit je opdracht staan in je aantekening. Anders W1.
 Onderwerp: [Bedrijfsnaam]: we zochten je website (bij u: uw website; bij jullie: jullie website)
 Haak: Wij zochten online naar een [branche] in [plaats] en kwamen [Bedrijfsnaam] tegen. Een website zagen we er niet bij; misschien hebben we niet goed gezocht.
Vaste delen:
 WIE:
  je: Samen met mijn compagnon Alex ben ik net begonnen met W&V Websites: wij maken websites. Je ziet eerst het resultaat en bepaalt daarna zelf de prijs. Het enige addertje: ben je tevreden, dan vragen we om een review.
  u: Samen met mijn compagnon Alex ben ik net begonnen met W&V Websites: wij maken websites. U ziet eerst het resultaat en bepaalt daarna zelf de prijs. Het enige addertje: bent u tevreden, dan vragen we om een review.
  jullie: Samen met mijn compagnon Alex ben ik net begonnen met W&V Websites: wij maken websites. Jullie zien eerst het resultaat en bepalen daarna zelf de prijs. Het enige addertje: zijn jullie tevreden, dan vragen we om een review.
 UITNODIGING regio Andy:
  je: Zal ik laten zien wat we voor je kunnen maken? Stuur een 'ja' terug, dan bel ik je even of kom ik langs. Ik woon zelf in Vinkeveen.
  u: Zal ik laten zien wat we voor u kunnen maken? Stuur een 'ja' terug, dan bel ik u even of kom ik langs. Ik woon zelf in Vinkeveen.
  jullie: Zal ik laten zien wat we voor jullie kunnen maken? Stuur een 'ja' terug, dan bel ik even of kom ik langs. Ik woon zelf in Vinkeveen.
 UITNODIGING regio Alex:
  je: Zullen we laten zien wat we voor je kunnen maken? Stuur een 'ja' terug, dan bellen we je even of komt Alex langs. Hij woont in Dongen.
  u: Zullen we laten zien wat we voor u kunnen maken? Stuur een 'ja' terug, dan bellen we u even of komt Alex langs. Hij woont in Dongen.
  jullie: Zullen we laten zien wat we voor jullie kunnen maken? Stuur een 'ja' terug, dan bellen we even of komt Alex langs. Hij woont in Dongen.
 AFMELDING: Geen interesse? Stuur 'stop' terug, dan nemen we geen contact meer op.
 PS: PS: eerst even rondkijken kan ook. Op onze site staat onder 'Portfolio' wat we voor anderen maakten (link hieronder).
Volgorde: bedrijven waar je geen enkele website vond krijgen om de beurt W2 en W1 (begin met W2 als n even is, met W1 als n oneven is). Alle andere krijgen W1. Meld variant=W1 of W2 aan het portaal.
In de mail staat nooit iets over hoe hun huidige site of pagina eruitziet.

7. CONTROLELIJST VOOR DE TWEEDE LEZER
Voor elke mail, vóór het versturen. Oordeel per mail: GOED, AANPASSEN (met wat precies) of NIET VERSTUREN (met waarom). Twijfel is NIET VERSTUREN.
 1. Elk feit (bedrijfsnaam, plaats, voornaam, vak) staat letterlijk in de aantekeningen van vandaag bij dat bedrijf.
 2. Er staat niets in over hoe dit bedrijf nu werkt, hoe druk het is of wat er aan zijn site mankeert. De haak van A begint met "Stel:", die van C met "Stel dat". Over het ontbreken van een website staat er niets, behalve de vaste zin van W2, en die alleen als de zoekcontrole in de aantekeningen staat.
 3. Geen belofte, getal, prijs, garantie, klantverhaal of merknaam. Niets wat niet in het draaiboek staat.
 4. De variant klopt met de volgorde. Onderwerp, haak en soortwoord horen bij de branche van het bedrijf. De vaste delen zijn woord voor woord gelijk aan het draaiboek, op de aanspreekvorm na, met de juiste WIE voor de variant.
 5. Eén aanspreekvorm van onderwerp tot PS, het werkwoord gaat mee (je kunt, u kunt, jullie kunnen), geen taalfouten, geen uitroeptekens, geen vierkante haken, niet langer dan het maximum.
 6. Alle delen staan erin: haak, wie we zijn, uitnodiging met 'ja', afmelding met 'stop', PS. Geen getypt webadres en geen eigen afsluiting. De uitnodiging hoort bij de regio van de plaats (Andy of Alex) en de aanhef bij het dagdeel.
 7. De ontvanger past in de baan en valt niet onder "voor niemand" (onderdeel 1). Het adres is een zakelijk adres dat het bedrijf zelf publiceert en hoort aantoonbaar bij dit bedrijf. Het bedrijf staat niet in de lijst van bekende bedrijven en is geen klant uit ons portfolio. Op hun site staat niet dat ze geen acquisitie willen.
 8. Vandaag is gezien dat het bedrijf open is en niet meldt dat het deze dagen dicht is. Het is geen feestdag en het aantal van de ronde wordt niet overschreden.
 9. Het voorbeeld in de haak past bij dit bedrijf. Een voorbeeld over de telefoon past ook als je er al online kunt boeken. Een voorbeeld over bestellen, aanvragen of verzetten past niet als dat op hun site al online kan. Het tafereel past bij de grootte van het bedrijf. Past het niet: NIET VERSTUREN (geen andere variant kiezen, anders klopt de test niet meer).

8. NA EEN 'JA' (voor Lotte)
Antwoordt iemand met 'ja' of met een vraag, dan zet Lotte een conceptantwoord klaar: bedanken, en voorstellen om even te bellen of langs te komen, met de vraag wanneer het uitkomt. Geen prijs, geen termijn, geen belofte over wat het oplevert. Er zijn nog geen klanten voor het AI-aanbod; beweer dus niet dat we dit al voor anderen doen. Andy of Alex verstuurt.
Antwoordt iemand met 'stop' of geen interesse: status geen, en niemand neemt nog contact op, ook niet telefonisch.
TXT;
