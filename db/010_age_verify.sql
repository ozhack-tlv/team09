alter table users add column if not exists birth_month text check (birth_month ~ '^[0-9]{4}-[0-9]{2}$');
alter table users add column if not exists id_verified boolean not null default false;
