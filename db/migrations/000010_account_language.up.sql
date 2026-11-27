-- Interface language preference; follows the account across devices.
ALTER TABLE accounts ADD COLUMN language text NOT NULL DEFAULT 'tr' CHECK (language IN ('tr', 'en'));
