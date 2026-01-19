# QUALITY - Kritiska Flöden, Prestanda & Testning
## Introduktion
Denna sektion beskriver de kritiska flödena, prestandamål, teststrategier och framgångskriterier för vår väderapp. Vi fokuserar på att säkerställa att appen möter användarnas förväntningar och fungerar som avsett.

## Kritiska Användarflöden (Måste Fungera Flawless)
Dessa flöden definierar framgång eller misslyckande för appen:

### 1. "Morgonkollen" - Snabb Väderkontroll
*Praktiske Pelle öppnar appen, ser väder inom 5 sekunder, fattar beslut*

**Framgångskriterier:**
- Appen öppnas och visar cached väder direkt (< 500ms)
- All kritisk information är synlig utan att scrolla (nuvarande temperatur, förhållanden, vind, fuktighet)
- Bakgrundssynkning slutförs inom 5 sekunder (eller visar gammal cache)
- Användaren kan förstå väderläget på en Blick

**Felhanteringslägen & Återhämtning:**
| Fel | Upptäckt | Återhämtning |
|---------|-----------|----------|
| Cache saknas vid första öppning | Appen öppnas, ingen data visas | Visa skelettladdare, hämta från API |
| SMHI API-tidöverstigande | Nätverksbegäran > 5s | Visa cached data + "Uppdaterar..."-märke |
| Ogiltigt svar från SMHI | JSON-parsningsfel | Logga fel, visa cached data + felmeddelande |
| Användare offline | Nätverksfel | Visa "Offline"-märke + senaste synktid |

**Övervakning:**
- Spåra tid från appöppning till första rendering
- Spåra tid till "fullständig data laddad" (cache + färsk API)
- Varna om > 2 sekunder för någon användarsession

### 2. "Aktivitetsplanering" - Nästa 24-48 Timmar Vind & Regn
*Aktiva Anna kontrollerar timvis prognos för vind/regn för att bestämma aktivitet*

**Framgångskriterier:**
- Timvis prognos laddas med minst 24 timmars data
- Kan se vindhastighet, nederbörd och sannolikhet för varje timme
- Kan trycka på valfri timme för att se detaljerad nedbrytning
- Prognosen är korrekt inom 1 timmes granularitet

**Felhanteringslägen & Återhämtning:**
| Fel | Upptäckt | Återhämtning |
|---------|-----------|----------|
| Timvis data ofullständig | < 24 timmar i svar | Visa tillgängliga timmar + varningsbanderoll |
| Nederbördsprobabilitet saknas | Fältet null/undefined | Använd standardvärde 0%, visa "-" i UI |
| Vindriktning renderingsfel | Ikoner visas inte | Visa textalternativ (t.ex. "V 4 m/s") |

**Övervakning:**
- Spåra fullständigheten av timvis data (bör vara 48+ timmar)
- Varna om någon prognostimme saknar kritiska fält

### 3. "Veckoberedskap" - 7-Dagars Trend
*Företagande Erik scannar veckan framåt för temperaturtrend och regn*

**Framgångskriterier:**
- 7-dagarsprognos alltid tillgänglig (eller delvis om 3+ dagar)
- Visar min/max temperatur och primär förhållanden för varje dag
- Kan skilja på soliga, molniga och regniga dagar
- Data kräver inte manuell uppdatering för att se 7 dagar

**Felhanteringslägen & Återhämtning:**
| Fel | Upptäckt | Återhämtning |
|---------|-----------|----------|
| Endast 2 dagar tillgängliga | Otillräckligt svar | Visa tillgängliga dagar + "Mer data kommer"-meddelande |
| Temperaturdata saknas | tempMin eller tempMax null | Visa intervall som "-" |
| Okänd förhållandskod | Okänd WeatherCondition | Använd standard "molnigt" + logga okänd kod |

**Övervakning:**
- Spåra procenten av dagar med fullständig data
- Varna om < 5 dagar tillgängliga

## Prestandamål (Oförhandlingsbara)
Dessa är hårda krav, inte aspirationer:

| Mått | Mål | Tolerans | Konsekvens av Misslyckande |
|--------|--------|-----------|------------------------|
| **Sidor Laddning (First Paint)** | < 1s | ±200ms | Skelettladdare visas istället |
| **Tid till Interaktiv (TTI)** | < 2s | ±300ms | Nuvarande väder interaktivt |
| **Cached Laddning (Återbesök)** | < 500ms | ±100ms | Omedelbar visning, ingen fördröjning |
| **SMHI API Hämtning** | < 3s | ±1s | Visa cached data + "Uppdaterar" |
| **Full Sida Interaktiv** | < 5s | ±1s | Alla sektioner klickbara |
| **Bakgrundssynk** | < 30s | — | Måste slutföras före nästa manuell synk |
| **App Storlek (JS-paket)** | < 150 KB | ±20 KB | Gzip-komprimerad |
| **CSS+HTML** | < 50 KB | ±10 KB | Kombinerad minifierad |

**Hur Vi Mäter:**
- Använd Web Vitals (LCP, FID, CLS) för realanvändarövervakning
- Testa på begränsad nätverksanslutning (3G, 4G) för att simulera riktiga förhållanden
- Mät på lågkvalitetsenheter (iPhone SE, Samsung A10)

## Offline & Felhantering

### Offline Scenarier

**Scenario 1: Användare offline, cache finns**
- Visa cached data med "Offline — senast uppdaterad 14:32"-märke
- Inaktivera uppdateringsknapp eller visa "Kan inte uppdatera (offline)"
- Automatisk återkoppling när anslutning återställs
- Ta bort märke när färsk data anländer

**Scenario 2: Användare offline, ingen cache**
- Visa vänligt meddelande: "Ingen internetanslutning. Vänligen kontrollera din nätverksanslutning och försök igen."
- Visa "Försök igen"-knapp
- Spara detta feltilstånd i localStorage för felsökning

**Scenario 3: Användare kommer tillbaka online**
- Upptäck anslutningsförändring (addEventListener('online'))
- Automatiskt hämta från SMHI
- Smidig uppdatering av UI utan sidomladdning
- Visa lyckat toast eller uppdatera tidsstämpel

**Scenario 4: Cached data äldre än 7 dagar**
- Ta bort den från IndexedDB
- Om offline och ingen nyare cache, visa "Ingen väderdata tillgänglig"
- Vägled användaren att gå online och uppdatera

### API Felhantering

**SMHI API Returnerar 503 (Service Unavailable):**
- Omedelbart: Visa cached data + "Väderdata otillgänglig, försöker igen..."
- Efter 3 försök: Visa felmärke, behåll cached data synlig
- Försök automatiskt var 60:e sekund i 10 minuter

**SMHI API Returnerar Felaktig JSON:**
- Logga fullständigt svar till felspårning (Sentry/Rollbar)
- Visa cached data + felmärke
- Försök igen om 5 minuter

**Nätverkstidöverstigande (> 5 sekunder):**
- Avbryt begäran
- Visa cached data + "Anslutning långsam, använder senaste data"
- Tillåt manuell återförsök

**Ogiltig Data i Svar (Validering Misslyckas):**
- Logga vilka fält som misslyckades med validering
- Använd standardvärden för ogiltiga fält:
  - Saknad temperatur: Visa "-"
  - Saknad vind: Visa "0 m/s"
  - Okänd förhållandskod: Standard "molnigt" + logga okänd kod
- Behåll resten av data (delvis framgång)

## Data Validering & Sunt Förnuft
Innan någon väderdata renderas, validera:

```typescript
function ärSuntVäderData(data: CurrentWeather): boolean {
  const kontroller = [
    // Temperatur sunt förnuft
    data.temperature >= -50 && data.temperature <= 50,
    
    // Vind sunt förnuft
    data.windSpeed >= 0 && data.windSpeed <= 50,
    
    // Fuktighet sunt förnuft
    data.humidity >= 0 && data.humidity <= 100,
    
    // Tryck sunt förnuft (Sverige-intervall)
    data.pressure >= 870 && data.pressure <= 1050,
    
    // Tidsstämpel är nylig (inte äldre än 3 timmar)
    new Date().getTime() - new Date(data.timestamp).getTime() < 3 * 60 * 60 * 1000,
    
    // Obligatoriska fält existerar
    !!data.location && !!data.coordinates && !!data.condition,
  ];
  
  return kontroller.every(kontroll => kontroll);
}
```

Om data misslyckas med validering, använd cached data eller visa feltilstånd.

## Teststrategi

### Enhetstester (Måste Gå)
- Data valideringsfunktioner (temperaturgränser, fuktighets%, etc.)
- Vindriktning konvertering (grader till kompass)
- Väderförhållandskod mappning (SMHI-koder till app-förhållanden)
- Cache utgångslogik (7-dagars rensning, 30-minuters TTL)
- Temperatur enhetskonvertering (Celsius ↔ Fahrenheit)

**Täckningsmål:** 80%+ för data-lagret

### IntegrationsTester
- Hämta från SMHI → Parsa → Validera → Cache → Visa
- Offline-scenario: Inga internet → Visa cached data
- Cache utgång: Data äldre än 30 minuter → Utlös uppdatering
- Felåterhämtning: API misslyckas → Visa felmärke → Återförsök lyckas → Uppdatera UI

**Testdata:** Använd SMHI riktigt API (i staging) eller mock-svar

### Slut-till-Slut-Tester (Kritiska Flöden)
1. **Lyckad Väg:** Öppna app → Se nuvarande väder → Se 24-timmarsprognos → Se 7-dagarsprognos
2. **Offline Väg:** Gå offline → Se cached data + märke → Komma tillbaka online → Auto-synk
3. **Felåterhämtning:** Simulera API-tidöverstigande → Visa gammal cache → Återförsök lyckas → Uppdatera UI
4. **Mörkt Läge:** Växla mörkt läge → Alla färger kontrastkompatibla → Inget text försvinner

**Verktyg:** Playwright eller Cypress

### Prestandatester
- Lighthouse CI: Utlös på varje commit
- Mål: LCP < 2,5s, FID < 100ms, CLS < 0,1
- Testa på 3G-begränsad nätverksanslutning

### Tillgänglighetstester
- axe-core: Kör på varje sidostatus
- Manuell WCAG 2.1 AA-granskning före lansering
- Testa med skärmläsare (NVDA på Windows, VoiceOver på Mac)

## Övervakning & Varningar

**Realanvändarövervakning (RUM) Mått:**
- Samla in Web Vitals från alla användare
- Spåra felrater per land/nätverk
- Övervaka SMHI API-svarstid

**Felsspårning:**
- Skicka fel till Sentry/Rollbar med kontext
- Varna på nya felmönster
- Spåra: API-fel, valideringsfel, cache-problem

**Nyckelvarningar:**
- Appkraschfrekvens > 1%
- SMHI API-svarstid > 5s (p95)
- Cache-träfffrekvens < 70%
- "Offline"-märke visas i > 30 minuter

## Framgångskriterier för V1 Lansering

**Måste Ha (Lanseringsblockerare):**
- ✅ Sidan laddas på < 2 sekunder (mätt i webbläsarens DevTools)
- ✅ Alla 3 kritiska flöden fungerar från slut till slut
- ✅ Offline-läge fungerar med cached data
- ✅ Mörkt läge fungerar och är kontrastkompatibelt
- ✅ Inga JavaScript-fel i konsolen på något flöde
- ✅ Responsiv design fungerar på mobil, surfplatta, stationär dator
- ✅ WCAG 2.1 AA-kompatibilitet (axe-core passerar)

**Bör Ha (Lanseringsnice-to-have):**
- Web Vitals alla gröna (LCP < 2,5s, FID < 100ms, CLS < 0,1)
- Lighthouse-poäng > 90
- Fungerar offline i 7 dagar utan färsk data
- Inställningsmodalen fungerar (mörkt läge-omkopplare, enheter)

**Nice to Have (Post-V1):**
- Animeringspolering (övergångar, laddningstillstånd)
- A/B-testa olika layouter
- Push-notiser för allvarligt väder
- Stöd för flera städer

## Regressionsförebyggande

Innan någon distribution:
1. Kör fullständig testsvit (enhet + integration + slut-till-slut)
2. Kör Lighthouse CI (får inte försämras)
3. Manuell röktest på riktigt enhet (iOS + Android)
4. Kontrollera Sentry för nya fel under de senaste 24 timmarna

**Automatiska Kontroller:**
- Pre-commit: ESLint + TypeScript strict mode
- Pre-push: Alla tester måste passera
- CI/CD: Lighthouse, axe, tester alla passerar före merge