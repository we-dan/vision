# JOURNEYS - Användarflöden & Skärmdesign
## Inledning
Denna sektion beskriver de olika användarflödena och skärmdesignen för vår one-page väderapp. Vi fokuserar på att skapa en snabb, tydlig och användarvänlig upplevelse för våra användare.

## Primärt Användarflöde: "Morgonkollen"
*Praktiske Pelle checkar väder innan han går hemifrån*

1. **Öppnar appen** (eller navigerar till URL)
   - Förväntar sig instant load (< 2s)
   - Ser omedelbar väderstatus för Göteborg
2. **Scannar aktuell väder** (< 5 sekunder)
   - Ser temperatur, vind, nederbörd, luftfuktighet
   - Läser "nästa 24 timmar" för att planera dagen
3. **Avslutar eller scrollar** (optional)
   - Kan se 7-dagars överblick om intresserad
   - Stänger appen — klar

## Sekundärt Användarflöde: "Aktivitetsplanering"
*Aktiva Anna planerar träningen*

1. **Öppnar appen**
2. **Fokuserar på:** Vind + nederbörd för nästa 24-48h
3. **Gör beslut:** "Cykling eller gym idag?"
4. **Möjlig action:** Kan vilja se dagsprognos för att planera helgen

## Tertiärt Användarflöde: "Veckoberedskap"
*Företagande Erik planerar arbetsveckan*

1. **Öppnar appen**
2. **Scannerar:** Aktuellt väder + 7-dagars prognos
3. **Fokuserar på:** Nederbörd och temperaturtrend
4. **Använder för:** Planering av byggplats, events, körsträckor

## Skärmlayout - En Sida, Många Tillstånd

### Skärm 1: Aktuellt Väder (Ovanför Mitten - Obligatoriskt)

```
┌─────────────────────────────────┐
│ Göteborg                         │
│                          🌤️ 7°C  │
│                                  │
│ Molnigt,                        │
│ lätt vind från väst              │
│                                  │
├─────────────────────────────────┤
│ Detaljer (1 rad, compact):       │
│ 💨 Vind: 4 m/s  💧 Fukt: 72%    │
│ 🌧️ Reg: 0mm    🔽 Tryck: 1012mb│
└─────────────────────────────────┘
```

**Element:**
- **Plats:** "Göteborg" (fast, ingen ändring i V1)
- **Stor Temperatur:** 7°C (framträdande, läsbar på avstånd)
- **Väderikon + Beskrivning:** Visuell + text (t.ex. "Molnigt, lätt vind")
- **Snabba Statistikraden:** Vind, fuktighet, nederbörd, tryck (ikoner + värden)
- **Senast Uppdaterad:** "Uppdaterad för 2 minuter sedan" (grå, liten)

**Tillståndsvarianter:**
- **Laddning:** Spinner på temperaturstationen, gamla data ghosted
- **Fel:** "Kunde inte hämta väder" + retry-knapp
- **Offline:** "Offline — visar senaste data från 14:32" + synkstatus
- **Uppdateringsanimation:** Subtil spinner vid "uppdatera"-åtgärd

### Skärm 2: Timvis Prognos (24h - Scrollbar)

```
┌─────────────────────────────────┐
│ Nästa 24 timmar                 │
├─────────────────────────────────┤
│ 10:00  🌤️  7°C  💨4 m/s         │
│ 11:00  🌤️  8°C  💨3 m/s         │
│ 12:00  ☁️   9°C  💨2 m/s         │
│ 13:00  🌧️  8°C  💨5 m/s         │
│ 14:00  🌧️  7°C  💨6 m/s         │
│ ...                              │
└─────────────────────────────────┘
```

**Element:**
- **Horisontell Tidslinje:** Kompakta kort, scrollbara horisontellt (eller vertikal lista)
- **Per Timme:** Tid + ikon + temp + vind
- **Klicka för Detalj:** Klicka för att se fullständiga detaljer (temp, fuktighet, regn%, vindriktning)

**Tillståndsvarianter:**
- **Utökad Timme:** Visar popup/modal med fullständiga detaljer
- **Tomt Tillstånd:** "Ingen prognos tillgänglig" (ska inte hända, men förberedelse för det)

### Skärm 3: 7-Dagars Prognos

```
┌─────────────────────────────────┐
│ 7-dagars prognos                │
├─────────────────────────────────┤
│ Idag        🌤️  4°C — 9°C       │
│ Imorgon     ☁️   3°C — 8°C       │
│ Dag 3       🌧️  2°C — 6°C       │
│ Dag 4       🌧️  1°C — 5°C       │
│ Dag 5       ☁️   0°C — 4°C       │
│ Dag 6       🌤️  2°C — 7°C       │
│ Dag 7       🌤️  3°C — 8°C       │
└─────────────────────────────────┘
```

**Element:**
- **Dagidentifierare:** Datum + dagens namn (t.ex. "Idag", "Imorgon", "Torsdag 23 jan")
- **Ikon + Tempområde:** Låg-hög temperatur
- **Valfria Detaljer:** Klicka för att se vind, fuktighet, regn%

## Navigering & Interaktion

**Enkel Sida - Inga Menyer**
- Allt är vertikalt scrollbart
- Inga flikar, inga modala navigeringar
- Inställningar tillgängliga via ikon i övre högra hörnet (kugghjulsikon)

**Uppdatering:**
- **Auto:** Uppdaterar var 30:e minut i bakgrunden
- **Manuell:** Drag-och-släpp-åtgärd (mobil) eller "Uppdatera"-knapp
- **Nätverkssynk:** Hämtar SMHI-API tyst

**Inställningar (Modal/Låda):**
- Temaomkopplare (Ljus/Mörk)
- Enheter (Celsius/Fahrenheit)
- Platsöverridning (Funktion efter V1, dold)
- Om + krediter
- Felsökningsinformation (API-status, cached tidsstämpel)

**Mörkt Läge:**
- Utlöses av enhetens inställningar (prefers-color-scheme)
- Manuell omkopplare i inställningar
- Alla färger kontrastkompatibla

## Kanter & Feltilstånd

| Scenario | Beteende |
|----------|----------|
| **Inget Internet** | Visa cached data + "Offline"-märke |
| **API nere (SMHI)** | Visa cached data + felmeddelande |
| **Långsam Nätverksanslutning (>5s)** | Visa skelettladdare, cache gamla data |
| **Användare offline i flera dagar** | Rensa cached data efter 7 dagar |
| **Webbläsare som inte stöder PWA** | Fungerar fortfarande som vanlig webbplats |
| **Användare nekar plats** | Använd fördefinierade Göteborgskoordinater |

## Flödesdiagram

```
┌─────────────┐
│   Öppna App  │
└──────┬──────┘
       │
       v
┌─────────────────────┐
│ Hämta från cache    │
│ (omedelbar visning)  │
└──────┬──────────────┘
       │
       v
┌─────────────────────┐
│ Försök hämta SMHI API│
│ (bakgrund)          │
└──────┬──────────────┘
       │
    ┌──┴──┐
    v     v
┌─Success─┐  ┌─Failure─┐
│ Uppdatera│  │ Behåll  │
│ visning  │  │ cached  │
└─────────┘  └─────────┘