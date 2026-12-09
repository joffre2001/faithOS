-- Currency used to record and display a church's finances. Existing churches keep reais.
ALTER TABLE churches ADD COLUMN currency VARCHAR(3) NOT NULL DEFAULT 'BRL';

-- Zelle details members send donations to: the email or U.S. mobile number the church
-- enrolled with Zelle (encrypted, like the PIX key) and the name Zelle shows for it.
ALTER TABLE churches ADD COLUMN zelle_contact VARCHAR(512);
ALTER TABLE churches ADD COLUMN zelle_recipient VARCHAR(100);
