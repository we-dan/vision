# VISION - En snabb väderapp för Göteborg
## Problem Statement
Göteborgare behöver snabb, tydlig information om lokalt väder utan att behöva navigera genom irrelevant data. Befintliga väderapplikationer överbelastar användaren med för mycket information, kartinsamtal och onödig komplexitet för det enklaste behovet: "Hur är väder **just nu** och **imorgon**?"

## Solution Thesis
En single-page väderapp som fokuserar på **snabbhet och clarité**. Användaren kan på en blick se:
- Nuvarande väder i Göteborg (temperatur, vind, nederbörd, luftfuktighet)
- 24-timmar-prognos
- Nästa 5-7 dagars överblick

Ingen navigation, inga kartor, ingen clutter. Bara väder. Driven av SMHI:s pålitliga öppna data.

## Success Metrics
- Sida laddas < 2 sekunder
- All väderinformation synlig utan att scrolla (primary view)
- Uppdatering från SMHI minst var 30:e minut
- Användare kan förstå väder på < 5 sekunder efter öppning

## In Scope (V1)
- Aktuellt väder för Göteborg
- Timsvis prognos (nästa 24 timmar)
- Daglig prognos (nästa 7 dagar)
- Dark mode
- Offline support (cached data från senaste uppdatering)

## Out of Scope (Post-V1)
- Flera städer/platser
- Kartor eller radar
- Luftkvalitet
- Push-notifikationer för väderalert
- GPS-baserad platsdetektering

## Competitive Landscape
Befintliga väderappar (SMHI:s egen app, YR.no, Väderappen) fokuserar på completeness - många funktioner men långsam UX. Vår fördel är **fokus**: en page, ett syfte, snabbhet.

## Technical Foundation
- SMHI Open Data API (gratis, öppen) för väderprognoser
- One-page SPA (Single Page Application) för instant-load
- Progressive Web App (PWA) för offline + installability

## Reference Materials
- [SMHI Open Data API Documentation](https://opendata.smhi.se/apidocs/)
- [SMHI API för väderprognosdata](https://www.smhi.se/data/oppna-data/meteorologiska-data/api-for-vaderprognosdata-1.34233)
- [Beautifully Designed Weather Mobile Apps](https://designmodo.com/weather-mobile-apps/)
- [Weather Website Design Examples](https://www.subframe.com/tips/weather-website-design-examples)