-- Demo user "Gal": quiet is now a preference (no real place publishes verified noise-level info),
-- while wheelchair / step-free / accessible toilet stay mandatory.
update users set prefs = jsonb_set(prefs, '{access}', '["wheelchair","stepFree","toilet"]'::jsonb) where id = 'demo-gal';
update participants set prefs = jsonb_set(prefs, '{access}', '["wheelchair","stepFree","toilet"]'::jsonb) where user_id = 'demo-gal';
