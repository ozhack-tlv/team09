-- Remove the test user and test outing created while checking the site (keeps the demo clean).
delete from outings where title = 'בדיקה: סוף מבחנים' and is_demo = false;
delete from users where name = 'בודקת' and is_demo = false;
