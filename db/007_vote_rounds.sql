-- Voting rounds: round 0 = everyone votes on the top options.
-- If nobody gets a majority, round 1 = a runoff only between the venues that got votes.
alter table outings add column if not exists vote_round int not null default 0;
alter table outings add column if not exists runoff text[] not null default '{}';
