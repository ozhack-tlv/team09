create table if not exists taxi_rides (
  outing_id int primary key references outings(id) on delete cascade,
  seats int not null check (seats between 2 and 6),
  created_by text not null,
  created_at timestamptz not null default now()
);
create table if not exists taxi_riders (
  outing_id int not null references taxi_rides(outing_id) on delete cascade,
  user_id text not null,
  pickup_address text not null,
  created_at timestamptz not null default now(),
  primary key (outing_id, user_id)
);
