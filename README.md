# YGO-Collection

Web-App zum Verwalten einer Yu-Gi-Oh-Sammlung: Decks, Binder und Kisten anlegen, Kartenlisten pflegen,
sehen wo welche Karte liegt, und den Wert der Sammlung mit Cardmarket-Preisen pro Druck (Set + Rarität) verfolgen.
Läuft im Browser auf PC und Handy und lässt sich als App installieren (PWA).

- **Hosting:** GitHub Pages (kostenlos)
- **Daten und Login:** Supabase (kostenloser Plan), Anmeldung mit E-Mail und Passwort (es werden keine Mails verschickt)
- **Preise:** Eine GitHub Action baut jeden Morgen `data/cards.json` (YGOPRODeck) und `data/prints.json`
  (Cardmarket-Preisliste pro Druck) neu und veröffentlicht die App.

## Einrichtung (einmalig)

1. **Supabase-Projekt anlegen:** auf https://supabase.com mit GitHub anmelden, „New project“, Region Frankfurt (eu-central-1).
2. **Datenbank einrichten:** im Projekt „SQL Editor“ öffnen, den Inhalt von `supabase/schema.sql` einfügen,
   in der letzten Zeile deine E-Mail-Adresse eintragen, „Run“ klicken.
3. **Zugangsdaten eintragen:** unter „Project Settings → API“ die *Project URL* und den *anon public* Schlüssel
   in `config.js` eintragen. Der anon-Schlüssel ist öffentlich gedacht; geschützt werden die Daten durch die Regeln im Schema.
   Den *service_role*-Schlüssel niemals hier eintragen.
4. **E-Mail-Bestätigung ausschalten:** unter „Authentication → Sign In / Providers → Email“ den Schalter
   *Confirm email* ausschalten. Neue Konten können nur mit freigeschalteten Adressen erstellt werden (`supabase/nur-mitglieder.sql`).
5. **GitHub Pages einschalten:** Repo auf öffentlich stellen (Settings → General → Danger Zone → Change visibility),
   dann Settings → Pages → Source: „GitHub Actions“. Danach unter Actions den Workflow „Daten bauen und veröffentlichen“ starten.

## Mitglieder

Der Besitzer schaltet andere in der App unter „Mitglieder“ frei (Bearbeiter oder Leser).
Wer nicht freigeschaltet ist, kann kein Konto erstellen. Ein vergessenes Passwort setzt der Besitzer in Supabase unter Authentication → Users zurück.

## Hinweise zu Preisen

- Preis eines Drucks = Cardmarket-Preistrend aus der täglichen Cardmarket-Preisliste.
- Cardmarket unterscheidet im Preis nicht zwischen 1. Auflage und Unlimitiert.
- Führt Cardmarket eine Karte im selben Set in mehreren Raritäten, ist die Zuordnung geschätzt und in der App mit „≈“ markiert.
- Ohne gewählten Druck gilt die günstigste Version (YGOPRODeck). Ein eigener Preis in der Zeile hat immer Vorrang.

Kartendaten: [YGOPRODeck API](https://ygoprodeck.com/api-guide/). Preise: Cardmarket.

## Foto-Erkennung

**Gratis:** „Liste einfügen → Fotos erkennen (gratis)“ liest im Browser per Texterkennung (Tesseract.js)
die Set-Codes auf den Karten und ordnet sie dem Druck zu. Karten dafür gerade und scharf fotografieren.
Die Rarität wählst du danach in der Zeile.

**Mit KI (optional):** „Fotos mit KI erkennen“ schickt Fotos an die Supabase Edge Function `scan-cards`,
die Kartennamen und Set-Codes mit Claude (Anthropic API) ausliest. Einrichtung:

1. API-Schlüssel auf https://platform.claude.com anlegen (Guthaben aufladen; ein Foto kostet grob 2 bis 5 Cent).
2. Supabase → Edge Functions → Secrets: `ANTHROPIC_API_KEY` mit dem Schlüssel anlegen.
3. Supabase → Edge Functions → „Deploy a new function“ → „Via Editor“, Name `scan-cards`,
   Inhalt von `supabase/functions/scan-cards/index.ts` einfügen und veröffentlichen.

Nur Bearbeiter und der Besitzer können die Erkennung nutzen. Der Schlüssel bleibt auf dem Server.
