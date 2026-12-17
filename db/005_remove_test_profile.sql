-- Remove the empty test profile that was used to check the new login flow.
delete from users where name = 'טסט' and not is_demo and prefs is null;
