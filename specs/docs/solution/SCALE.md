# SCALE - Infrastruktur, Deployment & Kostnader
## Nuvarande Arkitektur (V1)
```
┌─────────────────┐
┌─────────────────────────────────┐
│  User Browser                   │
│  (Static SPA)                   │
└─────────────────────────────────┘
         │
         v
┌─────────────────────────────────┐
│  CDN (Vercel/Netlify)           │
│  - Serve HTML/CSS/JS globally   │
│  - Cache headers optimized      │
│  - Gzip + Brotli compression    │
└─────────────────────────────────┘
         │
         v
┌─────────────────────────────────┐
│  SMHI Open Data API             │
│  (Public, no auth needed)       │
│  - 48h hourly + 7d daily        │
└─────────────────────────────────┘
         │
         v
┌─────────────────────────────────┐
│  Browser IndexedDB              │
│  - Local cache (30-min TTL)     │
│  - Survives offline             │
└─────────────────────────────────┘
```
**Varför Denna Arkitektur:**
- **Ingen backend behövs** — SMHI är en offentlig API, ingen autentisering
- **Ultra-snabb** — CDN serverar statiska tillgångar globalt
- **Resilient** — All logik körs på clientsidan, IndexedDB hanterar offline
- **Gratis** — Inga serverkostnader, minimala bandbreddskostnader

## Distribution Strategi

### **Värdalternativ (Rankade)**

| Plattform | Kostnad | Prestanda | Enkelhet | Rekommendation |
|----------|------|-------------|------|-----------------|
| **Vercel** | $0-20/mo | Utomordentlig (edge-funktioner) | Mycket enkel | ✅ **Rekommenderas** |
| **Netlify** | $0-19/mo | Utomordentlig (edge-funktioner) | Mycket enkel | ✅ **Även bra** |
| **GitHub Pages** | Gratis | Bra (statiskt endast) | Enkel | ✓ Fungerar, men inga edge-funktioner |
| **AWS S3 + CloudFront** | $1-5/mo | Utomordentlig | Måttlig | ✓ Bra om du vill ha kontroll |
| **Självvärd** | $5-50/mo + tid | Beroende på | Svår | ✗ Överdrivet för V1 |

**Rekommendation: Vercel eller Netlify**
- Gratis nivå hanterar obegränsad trafik för väderappen
- Automatiska distributioner på git push
- Edge-caching för snabb global leverans
- Inbyggd analys

## Distribution Pipeline

```
┌──────────────┐
│ Push till main │
└───────┬──────┘
        │
        v
┌──────────────────────┐
│ GitHub Actions CI    │
│ - Lint (ESLint)      │
│ - Typkontroll (TS)    │
│ - Tester (Jest)       │
│ - Bygge (Vite)       │
│ - Lighthouse CI      │
│ - A11y-sökning (axe)    │
└───────┬──────────────┘
        │
    ┌───┴────┐
    v        v
  Pass     Fail
   │        │
   v        v
 Distribuera   Meddela utvecklare
          (PR-kommentar)
   │
   v
┌─────────────────────┐
│ Distribuera till Vercel    │
│ - Byggartefakter   │
│ - Distribuera till edge    │
│ - Kör E2E-tester     │
│ - Röktest        │
└─────────────────────┘
   │
   v
┌─────────────────────┐
│ Produktion Live     │
│ - Övervaka med RUM  │
│ - Titta på Sentry      │
│ - Kontrollera mått     │
└─────────────────────┘
```

**Byggtidsmål:** < 5 minuter (Vercel/Netlify uppnår detta)

## Prestanda i Skala

### **Trafikprognoser (Hypotetiska)**

Antagande att appen växer över tid:

| Fas | Användare | Dagliga förfrågningar | Topplast | Kostnadspåverkan |
|-------|-------|-----------------|-----------|-------------|
| **V1 Lansering** | 100 | 300 | Låg | $0 (gratis nivå) |
| **3 Månader** | 1,000 | 3K | Låg | $0 (gratis nivå) |
| **6 Månader** | 10,000 | 30K | Medel | $10-20/mo (CDN) |
| **1 År** | 100,000 | 300K | Hög | $50-100/mo |

**Nyckelinsikt:** CDN-utgång är den största kostnadsposten, inte beräkning (eftersom vi är statiska).

### **Hur Vi Skalar Utan Ansträngning**

1. **CDN skalar automatiskt** — Vercel/Netlify hanterar trafiktoppar
2. **SMHI API** — Hanterar redan tusentals förfrågningar/timme (det är en offentlig API)
3. **Klientsidig bearbetning** — Inga serverbottleneck
4. **Cachning är aggressiv** — 30-minuters cache + webbläsarcache = få färska förfrågningar

**Resultat:** Appen kan hantera 1M+ användare med < $100/mo infrastrukturkostnad.

## Övervakning & Iakttagelse

### **Riktiga Användarövervakning (RUM)**

**Verktygsalternativ:**
- **Vercel Analytics** (inbyggt, gratis för Vercel-användare)
- **Google Analytics 4** (gratis)
- **Sentry** (gratis nivå)

**Nyckelmetriker att Spåra:**
- Web Vitals (LCP, FID, CLS)
- SMHI API-svarstider
- Träffsäkerhet för cache
- Felhändelse + typer
- Användar geografi (var är användarna?)
- Enhetssammansättning (mobil vs stationär)

**Instrumentpanel:**
```
┌──────────────────────────────────────┐
│ Göteborg Weather App — Live Monitor  │
├──────────────────────────────────────┤
│ LCP:           1.2s ✓                │
│ FID:           45ms ✓                │
│ CLS:           0.05 ✓                │
│ API Response:  0.8s (avg)            │
│ Cache Hit:     94%                   │
│ Errors (24h):  2 (0.01%)             │
│ Users (24h):   2,341                 │
├──────────────────────────────────────┤
│ Top Errors:                          │
│ 1. SMHI API 503 (1)                  │
│ 2. IndexedDB kvot överskriden (1)      │
└──────────────────────────────────────┘
```

### **Felsspårning**

**Verktyg: Sentry (gratis nivå)**

Konfigurera för att fånga:
- Oupptäckta JavaScript-fel
- Valideringsfel
- SMHI API-fel
- Cache-fel
- Prestandaproblem

**Varningsregler:**
- Varna vid ny felmönster
- Varna om felhändelse > 1%
- Varna om SMHI API-svarstid > 5s (p95)

## Kostnadsfördelning (Stabil Tillstånd)

**Månatliga Driftkostnader:**

| Komponent | Kostnad | Noteringar |
|-----------|------|-------|
| **Värd (Vercel/Netlify)** | $0-20 | Gratis nivå räcker för < 100K användare |
| **CDN-utgång** | $0-10 | Vanligtvis täckt av värd |
| **Sentry (Felsspårning)** | Gratis | Gratis nivå fungerar |
| **Google Analytics** | Gratis | Inbyggd GA4 |
| **Domän** | ~$10 | DNS för dinweatherapp.se |
| **SSL/TLS** | Gratis | Automatiskt hanterat av Vercel/Netlify |
| **E-postaviseringar** | Gratis | Via Sentry/Vercel |
| **Övervakningsinstrumentpanel** | Gratis | Vercel-instrumentpanel |
| **Totalt** | **~$10-30/mo** | Skalar till 100K+ användare |

**Jämförelse med Backend-tung App:**
- Backend-API-server: $50-200/mo
- Databas: $20-100/mo
- Cache-lager: $20-50/mo
- Övervakningsverktyg: $30-100/mo
- **Totalt:** $120-450/mo

**Vår Fördel:** 10-20x billigare infrastruktur.

## Framtida Tillväxtscenarier

### **Scenario 1: Stöd för Flera Städer (Post-V1)**

**Förändring:** Stöd för 10-50 svenska städer

**Arkitektur:**
- Lägg till platsväljare i UI (dropdown eller geolokalisering)
- Hämta olika SMHI-koordinater per stad
- Cache stadsdata i IndexedDB (nyckelad med lat/lon)
- Bandbreddspåverkan: ~2x (användare kontrollerar flera städer)

**Kostnadspåverkan:** +$5-10/mo (minimal, fortfarande gratis nivå)

**Tidsplan:** 2-3 veckors utveckling

---

### **Scenario 2: Push-notiser för Allvarligt Väder**

**Förändring:** Varan användare för åska, kraftigt regn etc.

**Arkitektur:**
- Kräver backend-tjänst (Node.js + databas)
- Web Push API (webbläsaraviseringar)
- Bakgrundsjobb för att kontrollera prognoser var 10:e minut
- Databas för att lagra användarabonnemang

**Ny Infrastruktur:**
- Server: $10-50/mo (litet Node.js-program på Railway/Render)
- Databas: $10-20/mo (PostgreSQL på Railway)
- Push-tjänst: Gratis (använder native Web Push)

**Kostnadspåverkan:** +$20-70/mo

**Tidsplan:** 4-6 veckors utveckling

---

### **Scenario 3: Nativa Appar (iOS/Android)**

**Förändring:** Fristående appar istället för bara PWA

**Arkitektur:**
- React Native-kodbas (delar logik med webb)
- Samma backend-API (eller gör det offentligt)
- App Store + Google Play-distribution

**Kostnadspåverkan:**
- Utvecklingstid: 6-12 veckor
- Infrastruktur: +$0 (samma backend)
- App Store-avgifter: $99/år (Apple) + $25/år (Google)
- Totalt: ~$100/år

**Notering:** PWA är redan installerbart från hemskärmen, så nativa appar har lägre prioritet.

---

### **Scenario 4: Monetarisering**

**Alternativ 1: Freemium**
- Gratis: Nuvarande väder + 24-timmarsprognos
- Premium ($2.99/mo): 7-dagarsprognos, flera städer, inga annonser

**Alternativ 2: Sponsor**
- Diskret sponsorbanner (t.ex. "Väderdata av SMHI")
- Kunde ta betalt av lokala företag för placering

**Alternativ 3: Affiliate**
- "Planera din utomhusaktivitet" → Länk till REI, sportvarumärken

**Rekommendation:** Håll V1 gratis. Utvärdera monetarisering vid 10K+ användare.

## Säkerhet & Sekretess

### **Inga Personuppgifter Samlas In**

**Nuvarande Data:**
- Vi lagrar endast plats (hårdkodad: Göteborg)
- Cache lagras på clientsidan (användarens enhet)
- Inga användarkonton, inga inloggningar

**Sekretesspolicy:**
```
SEKRETESS: 
- Vi samlar in inga personuppgifter
- Väderdata kommer från SMHI (offentlig API)
- Cache lagras lokalt på din enhet
- Vi använder Google Analytics för anonyma användarstatistik
```

**GDPR-efterlevnad:** ✅ Noll personuppgifter = noll GDPR-problem

#### **Framtida Säkerhet (om backend läggs till)**

- Använd HTTPS överallt (automatiskt med CDN)
- Validera alla SMHI API-svar
- Begränsa API-anrop (förhindra missbruk)
- Använd miljövariabler för hemligheter (aldrig commit API-nycklar)

## Katastrofåterställning & Resiliens

### **Felmoder & Återhämtning**

| Scenario | Påverkan | Återhämtning | Återställningstid |
|----------|--------|----------|-----|
| **CDN går ner** | Appen är otillgänglig | Automatisk redundans till backup-CDN | < 5 min |
| **SMHI API ner** | Föråldrad väderdata | Använd cached data, visa "offline"-märke | N/A (graceful) |
| **Webbläsarcache skadad** | Dataförlust | Hämta färsk data från API | < 5 min |
| **DNS felkonfigurerad** | Kan inte hitta domän | Manuell korrigering via domänregistrator | < 1 timme |
| **Produktionsdistribution bugg** | Appen är trasig | Återställ till tidigare version (1-klick) | < 2 min |

**Säkerhetskopieringsstrategi:**
- Behåll alltid den senaste fungerande versionen distribuerad (Vercel sparar historik)
- 1-klicks återställning om ny distribution bryter saker
- Inga databas = inga data behöver säkerhetskopieras (tillståndslös)

## DevOps & Utgivningsprocess

### **Kontinuerlig Distribution**

**Process:**
1. Utvecklare pushar till `main`-gren
2. GitHub Actions kör tester + lintning + bygge
3. Om allt passerar: Auto-distribuera till produktion (Vercel)
4. Röktest körs i produktion
5. Sentry övervakar för fel under de första 5 minuterna

**Återställning om Problem Upptäcks:**
- Klicka "Återställ" i Vercel-instrumentpanelen
- Tidigare version distribueras på < 2 minuter
- Inga manuella driftstopp

### **Utgivningsfrekvens**

**Rekommenderat:**
- Buggfixar: Distribuera omedelbart (efter tester passerar)
- Funktioner: Veckovis utgivning (fredag eftermiddag)
- Övervakning: Titta på 1 vecka efter utgivning

**Inga formella "versionsnummer"** — Spåra endast via git-kommiter och Vercel-distributioner.

## Skalbarhetsvägkarta (Nästa 12 Månader)

| Kvartal | Mål | Infrastrukturändring | Kostnadspåverkan |
|---------|------|------------------------|-------------|
| **Q1** | Lansera V1 (Göteborg endast) | Inga (gratis nivå Vercel) | $0 |
| **Q2** | Växa till 5K användare, lägg till mörkt läge | Lägg till analysinstrumentpanel | $10/mo |
| **Q3** | Stöd för flera städer (10 städer) | Inga (fortfarande statiskt) | $10/mo |
| **Q4** | Utforska push-notiser | Prototyp-backend | +$30/mo (valfritt) |
| **År 2** | 50K+ användare, premiumnivå | Lägg till betalningsbehandling | +$50/mo |

**Nyckelprincip:** Överingenjör inte tidigt. Lägg till backend endast när det behövs.

## Hållbarhet & Underhåll

### **Pågående Underhåll**

**Månatligt (1-2 timmar):**
- Granska Sentry-fel
- Kontrollera prestandametriker
- Uppdatera beroenden (npm audit)

**Kvartalsvis (1 dag):**
- Säkerhetsgranskning (OWASP topp 10)
- Prestandaoptimeringsgranskning
- Återigen kontrollera tillgänglighet

**Årligen (1 vecka):**
- Fullständig regressions-test
- Belastningstest
- Uppdatera Node.js / beroenden

**Total ägandekostnad (Årlig):**
- Infrastruktur: ~$120-360
- Underhållsarbete: ~40 timmar/år
- **Totalt:** Minimalt

---

✓ Skala komplett.

Ally: **Infrastruktur låst. Du är redo att skicka och växa.**