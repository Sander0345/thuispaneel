# Thuispaneel

Een woningdashboard voor de iPad in de gang en een kleine klok voor de Google Nest Hub in de slaapkamer.

[Open de iPad-demo](https://sander0345.github.io/thuispaneel/) · [Open de nachtkastdemo](https://sander0345.github.io/thuispaneel/?view=nest) · [Download het installatiepakket](https://sander0345.github.io/thuispaneel/thuispaneel-installatie.zip)

Op GitHub Pages zijn de lampen, afspraken en wekker voorbeelden. Alleen het weer voor Culemborg komt uit een echte API. De demo vraagt nooit om een Home Assistant-token. Je huis en agenda worden pas bereikbaar in de lokaal geïnstalleerde kaart, via je bestaande Home Assistant-sessie.

## Bediening op de iPad

De grote schakelaar toont wat de volgende tik doet. **Alles uit** stopt de gekoppelde apparaten. Als alles uit is, zet **Thuiskomen** alleen de gang en de woonkamer aan. Een actieve slaapkamerlamp telt ook mee voor Alles uit.

Tik op een tegel om een groep te schakelen. De schuif op de tegel dimt de groep. Houd de tegel een halve seconde vast of tik op de drie puntjes voor de lampen apart. In dat venster bedien je elke lamp en open je de kamer. Bij tv-verlichting staan de ledstrip en de twee Play Bars. De ventilator heeft een eigen tegel met snelheidsbediening als het apparaat die functie ondersteunt.

De agenda opent als een weekrooster met uren, een aparte rij voor de hele dag en Vandaag. Afspraken die tegelijk plaatsvinden staan naast elkaar. Een tik op de dagkop opent alle afspraken van die dag met grotere aanraakvlakken. In de wekker veeg je over de uren en minuten en tik je op Wekker opslaan. Je kunt ook op een waarde tikken of de wielen met pijltjestoetsen bedienen.

## Installatie

1. Download en pak het installatiepakket uit. Gebruik op je Home Assistant-server de map waar je bestaande `configuration.yaml` staat als configuratiemap. Op Home Assistant OS is dat `/config`.
2. Kopieer de map `config/www/thuispaneel`, het bestand `config/dashboards/thuispaneel.yaml` en het bestand `config/packages/thuispaneel.yaml` naar dezelfde plekken in je configuratiemap. Maak alleen ontbrekende mappen aan. Laat bestaande bestanden van andere dashboards staan.
3. Kopieer `media/thuispaneel-wekker.wav` naar `/media/thuispaneel-wekker.wav`. Bij Home Assistant Container moet de mediamap ook in de container als `/media` beschikbaar zijn. Gebruik je geen `default_config`, schakel dan ook `media_source:` in. Controleer in de mediabrowser onder Mijn media of de toon afspeelt op je Nest Hub.
4. Voeg de onderdelen uit `configuratievoorbeeld.yaml` samen met je bestaande `configuration.yaml`. Gebruik bestaande blokken voor `homeassistant` en `lovelace`. Heb je al een map voor packages, plaats het pakket daar. Vervang je bestaande configuratie niet. Voer de configuratiecontrole in Home Assistant uit en herstart.
5. Voeg bij Instellingen, Dashboards, menu rechtsboven, Bronnen de URL `/local/thuispaneel/paneel.js?v=2.1` als JavaScript-module toe. Zie je Bronnen niet, schakel Geavanceerde modus in je profiel in. Beheer je dashboardbronnen al in YAML, voeg deze URL met `type: module` aan je bestaande bronnenlijst toe. Vernieuw de pagina.
6. Open **Thuis** in de zijbalk en tik op Instellen. Kies als beheerder je apparaten en agenda uit de lijst. De server bewaart je keuzes voor beide schermen.
7. Open op de iPad `/thuis-paneel/gang` op je eigen Home Assistant-adres. In Safari kun je via Deel en Zet op beginscherm een vaste knop maken. Kies voor de Nest Hub in Instellen **Toon op Nest Hub**. Daarvoor gebruikt Home Assistant het dashboard `thuis-paneel` en de view `nachtkast`.

Wil je een eigen dashboard behouden, voeg dan de kaart `type: custom:thuis-paneel` met `view: home` toe aan een view. Houd de meegeleverde nachtkastview beschikbaar voor Cast. Elke gewone kaart gebruikt standaard echte Home Assistant-states. De Pages-demo zet zelf de optie `demo: true`.

## Bijwerken vanaf de eerste versie

Pak het nieuwe pakket uit en vervang de bestanden van Thuispaneel in je configuratiemap. Laat andere dashboards ongemoeid. Vervang ook het Thuispaneel-package om de lichtsensor toe te voegen. Controleer de configuratie, herstart Home Assistant en wijzig de bestaande resource naar `/local/thuispaneel/paneel.js?v=2.1`. Je bestaande apparaatkeuzes blijven bewaard via dezelfde helpers.

## Apparaten kiezen

| Onderdeel | Wat je in Home Assistant koppelt |
| --- | --- |
| Hue Bridge | Voeg de integratie Philips Hue toe en autoriseer via de knop op de bridge. Kies daarna de 13 losse lichtentiteiten in het dashboard. Gebruik ieder fysiek licht één keer. |
| Woonkamer | Kies de vier spots, de ledstrip van 55 inch en de twee Play Bars. De woonkamertegel bedient de vier spots. Tv-verlichting heeft een eigen tegel. De hoofdschakelaar bedient alle zeven samen met de gang. |
| Gang en badkamer | Kies de ganglamp en beide badkamerspots. De badkamerspots hebben samen één knop. |
| Slaapkamer | Kies twee spots en één losse lamp. Koppel de plafondventilator via de integratie van het betreffende merk en kies de bijbehorende fan-entiteit. |
| Tv en Apple TV | Voeg LG webOS Smart TV, Samsung Smart TV en Apple TV toe voor de betreffende apparaten. Bevestig koppeling of code op de tv als daarom wordt gevraagd. Aan- en uitzetten hangt af van model, netwerkstand-by en HDMI-CEC. |
| Apple Woning | De Apple TV kan gewoon woninghub blijven. De Apple TV-integratie bedient de mediaspeler en importeert geen Apple Woning-scènes. Dit dashboard voert Thuiskomen en Alles uit zelf uit. Exporteer dezelfde Hue-lampen niet nogmaals naar Apple Woning als ze daar al via Hue staan. |
| Nest Hub | Voeg Google Cast toe en kies specifiek de mediaspeler van de slaapkamer-Hub. De geselecteerde Hub is de enige ontvanger van het wekkergeluid. |
| Agenda | Koppel Google Agenda, CalDAV voor een ondersteunde Apple/iCloud-agenda of een andere Home Assistant-agendaprovider. Kies onder Instellen één agenda. Het overzicht is alleen-lezen en toont ook meerdaagse afspraken. Afspraken worden niet naar Pages geschreven. |

### Hue Sync voor het tv-beeld

Maak of behoud in de Hue-app twee entertainmentruimtes. De eerste bevat alleen de ledstrip en beide Play Bars. In de tweede zitten ook de vier woonkamerspots. Je bestaande bron voor beeldsynchronisatie moet echt de kleuren uit het tv-beeld leveren.

Kies onder Instellen de switch voor **lichtsynchronisatie**, de select voor **entertainmentruimte** en de twee juiste opties. Gebruik bij een ondersteunde Hue HDMI Sync Box bijvoorbeeld de [Sync Box-integratie](https://github.com/mvdwetering/huesyncbox). Alleen de Hue Bridge of een HDMI-audiosplitter levert geen beeldsynchronisatie. Als jouw Hue Sync TV-app geen bedienbare switch en ruimtekeuze aan Home Assistant geeft, blijven deze bedieningselementen uitgeschakeld. Een statische scène vervangt beeldsync niet.

In de stand **Tv-verlichting** blijven de vier spots per stuk bedienbaar. In **Hele woonkamer** beheert Hue alle zeven lampen. **Sync uit** geeft de handbediening weer vrij.

### Knoppen in de gang

**Thuiskomen** stopt een gekoppelde synchronisatie en zet alleen de ganglamp en de zeven woonkamerlampen aan. Slaapkamer en badkamer behouden hun huidige stand.

**Alles uit** stopt een gekoppelde synchronisatie en schakelt de dertien lampen en de gekoppelde tv’s, Apple TV en ventilator uit. De Nest Hub en bridges blijven bereikbaar en de ingestelde wekker blijft staan. Zolang een lamp voor een groepsactie ontbreekt of offline is, blijft die knop uitgeschakeld. Individuele gekoppelde kamers zijn dan nog bruikbaar.

### Wekker en zonsopkomst

Stel de wektijd in op de Hub of iPad en kies dagelijks, werkdagen of weekend. De gekozen lichtduur is 10, 20 of 30 minuten. Na opslaan blijft de tijd op de server bewaard. De iPad is voor de uitvoering overbodig.

Home Assistant stuurt de nachtkastweergave bij aanvang van de zonsopkomst naar de Nest Hub. De twee slaapspots en de slaapkamerlamp worden geleidelijk helderder. De schermanimatie volgt dezelfde ingestelde tijd. Op de wektijd ontvangt alleen de slaapkamer-Hub een rustige toon van 20 seconden. Google Cast kan tijdens de toon de mediaspeler tonen. Na de toon vraagt de server de nachtkastweergave opnieuw op. In de gang wordt geen geluid afgespeeld en start geen automatische schermanimatie. De testknop in het wekkerformulier laat alleen een versnelde schermanimatie zien.

De server controleert elke minuut en ook bij een herstart. Binnen de oplichtperiode pakt de verlichting de fase weer op. Binnen vijf minuten na de wektijd kan een gemist signaal nog starten. Een dagmarkering voorkomt herhaling na een normale herstart. Na vijf minuten klinkt geen laat alarm meer. Op een dag met een klokwissel kan een niet-bestaande lokale tijd overslaan of verschuiven. Zet de Home Assistant-tijdzone op Europe/Amsterdam.

Dit is een wekkerautomatisering in Home Assistant. Hij verschijnt niet in de lijst met native Google-wekkers. De Asus, het netwerk en de Hub moeten aan staan. Gebruik Home Assistant Cast met een voor de Hub bereikbaar, geldig HTTPS-adres. Een bestaande Home Assistant Cloud-verbinding kan hiervoor dienen. Controleer volume, mediamap en bereikbaarheid eerst met een echte proefwekker op een tijdstip enkele minuten vooruit. Test ook met de iPad vergrendeld. Tot die proef slaagt kun je een native Nest-wekker als reserve gebruiken.

### Donkere slaapkamer

De nachtkast gebruikt een donkere kleurverlooplaag boven de weerfoto. **Scherm zwart** maakt het beeld zwart. Een tik maakt de bediening weer zichtbaar. In automatische nachtstand blijft het scherm na die tik één minuut leesbaar.

De ingebouwde sensor van de Nest Hub regelt Ambient EQ. De [standaard Google Cast-integratie](https://www.home-assistant.io/integrations/cast/) geeft geen afzonderlijke luxentiteit door. Open de Google Home-app, kies je Hub en kijk onder Scherminstellingen naar de optie voor weinig licht. [Google beschrijft hier de scherminstellingen](https://support.google.com/googlenest/answer/9137130?hl=nl).

Voor de automatische zwartstand van dit dashboard kies je onder **Instellen, Slaapkamer** een beschikbare sensor die in lux meet. Als je weergave zelf echte lichtmetingen aanbiedt, kan de speciale nachtkastview die ook gebruiken. Bij maximaal 1 lux gedurende acht seconden wordt de weergave zwart. Vanaf 4 lux gedurende drie seconden komt de klok terug. Zonder geldige meting blijft de klok zichtbaar. Een zonsopkomst heeft voorrang. Zwart betekent zwarte beeldinhoud. Het dashboard schakelt de achtergrondverlichting van het lcd niet uit.

### Weer

Het dashboard vraagt elke vijftien minuten actuele temperatuur, weersomstandigheden, een uurverwachting en vijf dagen verwachting op bij [Open-Meteo](https://open-meteo.com/). Alleen de vaste coördinaten van Culemborg worden meegestuurd. Bij een storing toont de kaart de leeftijd van de laatste meting of een foutmelding. Na 24 uur vervalt de oude meting. Bij een andere woonplaats pas je de coördinaten in web/model.js en het plaatslabel in web/paneel.js aan. De openbare API wordt hier voor persoonlijk gebruik ingezet.

## Ontwikkeling

De kaart gebruikt ES-modules zonder bouwstap. Start vanuit de repository bijvoorbeeld `python3 -m http.server 8080`. Voer de tests uit met `node --test tests/*.test.js`. Het installatiearchief bouw je met `python3 scripts/package.py`. De weerfoto’s en vier gewichten van Poppins staan lokaal in het pakket. Bekijk de [bronnen en licenties](ASSETS.md). De foto's laten het weertype zien en zijn geen livebeelden uit Culemborg. Bij regen beweegt een fijne regenlaag. Bij de toegankelijkheidsinstelling voor minder beweging blijft die laag stil. Het pakket gebruikt geen trackers of geheime sleutels.

[Home Assistant Cast](https://www.home-assistant.io/integrations/cast/) · [Philips Hue](https://www.home-assistant.io/integrations/hue/) · [Agenda](https://www.home-assistant.io/integrations/calendar/) · [CalDAV](https://www.home-assistant.io/integrations/caldav/) · [Open-Meteo API](https://open-meteo.com/en/docs)
