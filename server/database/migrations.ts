/**
 * Migrace schématu. Každá se spustí jednou (eviduje se v tabulce schema_migrations).
 * Nikdy neupravujte už nasazenou migraci – přidejte novou na konec pole.
 */
export const MIGRATIONS: Array<{ id: number; name: string; sql: string }> = [
  {
    id: 1,
    name: 'zakladni-schema',
    sql: /* sql */ `
      CREATE TABLE events (
        id          INTEGER PRIMARY KEY AUTOINCREMENT,
        slug        TEXT NOT NULL UNIQUE,
        title       TEXT NOT NULL CHECK (length(title) <= 120),
        type        TEXT NOT NULL CHECK (type IN ('webinar', 'prezencni', 'individualni')),
        start_at    TEXT,
        end_at      TEXT,
        place       TEXT,
        lecturer    TEXT NOT NULL DEFAULT 'Ing. Ernest Illés',
        price_czk   INTEGER CHECK (price_czk IS NULL OR price_czk >= 0),
        capacity    INTEGER NOT NULL CHECK (capacity > 0),
        perex       TEXT NOT NULL DEFAULT '',
        program     TEXT NOT NULL DEFAULT '[]',
        audience    TEXT NOT NULL DEFAULT '',
        status      TEXT NOT NULL DEFAULT 'koncept' CHECK (status IN ('koncept', 'zverejneno', 'probehlo', 'zruseno')),
        published   INTEGER NOT NULL DEFAULT 0,
        created_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
        updated_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
      );
      CREATE INDEX events_start ON events (start_at);

      CREATE TABLE reservations (
        id              INTEGER PRIMARY KEY AUTOINCREMENT,
        event_id        INTEGER NOT NULL REFERENCES events (id) ON DELETE CASCADE,
        number          TEXT NOT NULL UNIQUE,
        kind            TEXT NOT NULL DEFAULT 'rezervace' CHECK (kind IN ('rezervace', 'zajem')),
        status          TEXT NOT NULL DEFAULT 'nova' CHECK (status IN ('nova', 'potvrzena', 'zrusena')),
        persons         INTEGER NOT NULL DEFAULT 1 CHECK (persons >= 0),
        name            TEXT,
        email           TEXT,
        phone           TEXT,
        company         TEXT,
        ico             TEXT,
        billing         TEXT,
        note            TEXT,
        newsletter      INTEGER NOT NULL DEFAULT 0,
        terms_accepted_at TEXT,
        personal_data_deleted_at TEXT,
        created_at      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
        updated_at      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
      );
      CREATE INDEX reservations_event ON reservations (event_id);
      CREATE INDEX reservations_status ON reservations (status);

      CREATE TABLE news (
        id           INTEGER PRIMARY KEY AUTOINCREMENT,
        slug         TEXT NOT NULL UNIQUE,
        title        TEXT NOT NULL,
        body         TEXT NOT NULL DEFAULT '',
        published_at TEXT,
        published    INTEGER NOT NULL DEFAULT 0,
        created_at   TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
        updated_at   TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
      );

      CREATE TABLE service_categories (
        id          INTEGER PRIMARY KEY AUTOINCREMENT,
        key         TEXT NOT NULL UNIQUE,
        title       TEXT NOT NULL,
        description TEXT NOT NULL DEFAULT '',
        visible     INTEGER NOT NULL DEFAULT 1,
        sort        INTEGER NOT NULL DEFAULT 0
      );

      CREATE TABLE contact_messages (
        id         INTEGER PRIMARY KEY AUTOINCREMENT,
        name       TEXT,
        email      TEXT,
        phone      TEXT,
        message    TEXT,
        topic      TEXT,
        handled    INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
      );

      CREATE TABLE admin_users (
        id            INTEGER PRIMARY KEY AUTOINCREMENT,
        email         TEXT NOT NULL UNIQUE,
        name          TEXT NOT NULL,
        password_hash TEXT NOT NULL,
        created_at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
      );

      -- Kategorie služeb na webu (přepínač Zobrazit na webu v administraci)
      INSERT INTO service_categories (key, title, description, sort) VALUES
        ('vzdelavani', 'Vzdělávání', 'Webináře a kurzy k programu ÚČTO. Individuální kurz připravíme podle toho, co ve své práci opravdu potřebujete.', 1),
        ('ucetni-sluzby', 'Účetní služby', 'Vedení účetnictví, daňové evidence a mezd pro živnostníky a malé firmy z regionu.', 2),
        ('poradenstvi', 'Poradenství', 'Poradíme s účetnictvím a pracovním právem, srozumitelně a bez zbytečných odborných výrazů.', 3);
    `,
  },
  {
    id: 2,
    name: 'rezervace-token-a-souhlas',
    sql: /* sql */ `
      -- Náhodný token pro stránku „Rezervace přijata“ (číslo rezervace jde uhodnout, token ne)
      ALTER TABLE reservations ADD COLUMN public_token TEXT;
      CREATE UNIQUE INDEX reservations_token ON reservations (public_token);
      -- Doklad o udělení marketingového souhlasu
      ALTER TABLE reservations ADD COLUMN newsletter_consent_at TEXT;
    `,
  },
  {
    id: 3,
    name: 'poptavky-podrobnosti',
    sql: /* sql */ `
      -- Poptávky z formulářů (kontakt, individuální kurz, účetní služby, poradenství)
      ALTER TABLE contact_messages ADD COLUMN company TEXT;
      ALTER TABLE contact_messages ADD COLUMN details TEXT;
      CREATE INDEX contact_messages_created ON contact_messages (created_at);
    `,
  },
  {
    id: 4,
    name: 'potvrzeni-rezervace-emailem',
    sql: /* sql */ `
      -- Kdy odešel e-mail „Rezervace potvrzena“ (posílá se jen jednou, i když správce stav přepne víckrát)
      ALTER TABLE reservations ADD COLUMN confirmation_sent_at TEXT;
    `,
  },
]
