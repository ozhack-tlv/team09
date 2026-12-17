-- Reset the demo outings after testing the voting rules.
delete from votes where outing_id in (select id from outings where is_demo);
update outings set chosen_venue = null, vote_round = 0, runoff = '{}' where is_demo;
delete from notifications where user_id like 'demo-%';
