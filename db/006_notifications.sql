-- In-app notifications (e.g. "someone joined your outing").
create table if not exists notifications (
  id bigint generated always as identity primary key,
  user_id text not null references users(id) on delete cascade,
  text text not null,
  href text not null,
  read boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists notifications_user_idx on notifications (user_id, read);
