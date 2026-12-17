-- Link each Triple profile to a real login account (Neon Auth user id).
alter table users add column if not exists auth_id text unique;
