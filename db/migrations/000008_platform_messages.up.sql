ALTER TABLE platform_settings
 ADD COLUMN announcement_text text NOT NULL DEFAULT '' CHECK (char_length(announcement_text) <= 500),
 ADD COLUMN support_message text NOT NULL DEFAULT '' CHECK (char_length(support_message) <= 500);
