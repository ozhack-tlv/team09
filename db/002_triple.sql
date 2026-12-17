-- Triple: users, inner-circle outings (group planning) and open-circle outings.
-- Preferences are stored as JSON (see src/lib/types.ts for the shape).

create table if not exists users (
  id text primary key default gen_random_uuid()::text,
  name text not null check (char_length(name) between 1 and 40),
  age int not null check (age between 10 and 99),
  city text not null,
  prefs jsonb,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

-- Inner circle: a group outing that friends join with an invite code
create table if not exists outings (
  id bigint generated always as identity primary key,
  code text not null unique,
  title text not null check (char_length(title) between 1 and 80),
  creator_id text not null references users(id) on delete cascade,
  date date not null,
  window_from text not null,
  window_to text not null,
  duration_min int not null default 120,
  chosen_venue text,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

-- Each participant's answers to the questionnaire (private, never shown to others)
create table if not exists participants (
  outing_id bigint not null references outings(id) on delete cascade,
  user_id text not null references users(id) on delete cascade,
  prefs jsonb not null,
  created_at timestamptz not null default now(),
  primary key (outing_id, user_id)
);

create table if not exists votes (
  outing_id bigint not null references outings(id) on delete cascade,
  user_id text not null references users(id) on delete cascade,
  venue_id text not null,
  primary key (outing_id, user_id)
);

-- Open circle: public outings others can ask to join
create table if not exists open_outings (
  id bigint generated always as identity primary key,
  creator_id text not null references users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 80),
  category text not null,
  date date not null,
  time text not null,
  city text not null,
  price int not null default 0 check (price >= 0),
  capacity int not null check (capacity between 1 and 30),
  age_min int not null default 14,
  age_max int not null default 19,
  access text[] not null default '{}',
  description text not null default '',
  public_place boolean not null default true,
  status text not null default 'open',
  created_at timestamptz not null default now()
);

create table if not exists join_requests (
  id bigint generated always as identity primary key,
  open_id bigint not null references open_outings(id) on delete cascade,
  user_id text not null references users(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  message text not null default '',
  guardian_ok boolean not null default false,
  created_at timestamptz not null default now(),
  unique (open_id, user_id)
);

create table if not exists reports (
  id bigint generated always as identity primary key,
  reporter_id text references users(id) on delete set null,
  target_type text not null,
  target_id text not null,
  reason text not null,
  created_at timestamptz not null default now()
);

create table if not exists blocks (
  blocker_id text not null references users(id) on delete cascade,
  blocked_id text not null references users(id) on delete cascade,
  primary key (blocker_id, blocked_id)
);

-- ===== Demo data (clearly marked as demo in the UI) =====

insert into users (id, name, age, city, is_demo, prefs) values
('demo-noa', 'נועה', 16, 'tel-aviv', true, '{"interests":["cafe","cinema","chill"],"vegetarian":true,"vegan":false,"kosher":false,"glutenFree":false,"celiac":false,"cuisines":["italian"],"avoid":"","budgetMax":60,"wantsFree":false,"payMoreForSpecial":false,"city":"tel-aviv","maxTravelMin":45,"willingOtherCity":true,"transport":["transit","walk"],"availableFrom":"17:00","availableTo":"22:00","access":[],"accessRequired":false,"accessOther":""}'),
('demo-itay', 'איתי', 16, 'ramat-gan', true, '{"interests":["sport","bowling","games"],"vegetarian":false,"vegan":false,"kosher":false,"glutenFree":false,"celiac":false,"cuisines":["burgers"],"avoid":"","budgetMax":120,"wantsFree":false,"payMoreForSpecial":true,"city":"ramat-gan","maxTravelMin":50,"willingOtherCity":true,"transport":["transit","walk"],"availableFrom":"16:00","availableTo":"23:00","access":[],"accessRequired":false,"accessOther":""}'),
('demo-maya', 'מאיה', 17, 'tel-aviv', true, '{"interests":["cinema","games","cafe"],"vegetarian":false,"vegan":false,"kosher":false,"glutenFree":false,"celiac":false,"cuisines":[],"avoid":"","budgetMax":100,"wantsFree":false,"payMoreForSpecial":false,"city":"tel-aviv","maxTravelMin":45,"willingOtherCity":false,"transport":["car","transit"],"availableFrom":"17:30","availableTo":"22:30","access":["wheelchair","stepFree","toilet"],"accessRequired":true,"accessOther":""}'),
('demo-yoav', 'יואב', 16, 'rishon', true, '{"interests":["bowling","escape","fastfood"],"vegetarian":false,"vegan":false,"kosher":false,"glutenFree":false,"celiac":false,"cuisines":["burgers","asian"],"avoid":"","budgetMax":90,"wantsFree":false,"payMoreForSpecial":false,"city":"rishon","maxTravelMin":40,"willingOtherCity":true,"transport":["transit"],"availableFrom":"17:00","availableTo":"21:30","access":[],"accessRequired":false,"accessOther":""}'),
('demo-shira', 'שירה', 16, 'tel-aviv', true, '{"interests":["food","fastfood","social"],"vegetarian":false,"vegan":false,"kosher":true,"glutenFree":false,"celiac":false,"cuisines":["asian","middle-eastern"],"avoid":"פטריות","budgetMax":90,"wantsFree":false,"payMoreForSpecial":false,"city":"tel-aviv","maxTravelMin":40,"willingOtherCity":true,"transport":["transit","walk"],"availableFrom":"18:00","availableTo":"23:00","access":[],"accessRequired":false,"accessOther":""}'),
('demo-lior', 'ליאור', 17, 'haifa', true, '{"interests":["escape","games","fastfood"],"vegetarian":false,"vegan":false,"kosher":false,"glutenFree":false,"celiac":false,"cuisines":[],"avoid":"","budgetMax":110,"wantsFree":false,"payMoreForSpecial":true,"city":"haifa","maxTravelMin":100,"willingOtherCity":true,"transport":["train","transit"],"availableFrom":"12:00","availableTo":"20:00","access":[],"accessRequired":false,"accessOther":""}'),
('demo-adi', 'עדי', 16, 'jerusalem', true, '{"interests":["escape","cafe","creative"],"vegetarian":false,"vegan":true,"kosher":true,"glutenFree":false,"celiac":false,"cuisines":[],"avoid":"","budgetMax":100,"wantsFree":false,"payMoreForSpecial":false,"city":"jerusalem","maxTravelMin":90,"willingOtherCity":true,"transport":["train","transit"],"availableFrom":"11:00","availableTo":"19:00","access":[],"accessRequired":false,"accessOther":""}'),
('demo-ron', 'רון', 17, 'tel-aviv', true, '{"interests":["escape","games","sport"],"vegetarian":false,"vegan":false,"kosher":false,"glutenFree":false,"celiac":false,"cuisines":[],"avoid":"","budgetMax":120,"wantsFree":false,"payMoreForSpecial":true,"city":"tel-aviv","maxTravelMin":90,"willingOtherCity":true,"transport":["transit","train"],"availableFrom":"10:00","availableTo":"22:00","access":[],"accessRequired":false,"accessOther":""}'),
('demo-gal', 'גל', 16, 'tel-aviv', true, '{"interests":["cinema","cafe","creative","games"],"vegetarian":false,"vegan":false,"kosher":false,"glutenFree":true,"celiac":true,"cuisines":[],"avoid":"","budgetMax":80,"wantsFree":false,"payMoreForSpecial":false,"city":"tel-aviv","maxTravelMin":40,"willingOtherCity":false,"transport":["car","transit"],"availableFrom":"16:00","availableTo":"21:00","access":["wheelchair","stepFree","toilet","quiet"],"accessRequired":true,"accessOther":""}'),
('demo-tamar', 'תמר', 15, 'ramat-gan', true, '{"interests":["games","creative","chill","cinema"],"vegetarian":false,"vegan":false,"kosher":false,"glutenFree":false,"celiac":false,"cuisines":[],"avoid":"","budgetMax":40,"wantsFree":true,"payMoreForSpecial":false,"city":"ramat-gan","maxTravelMin":40,"willingOtherCity":true,"transport":["transit","walk"],"availableFrom":"16:00","availableTo":"21:00","access":[],"accessRequired":false,"accessOther":""}')
on conflict (id) do nothing;

insert into outings (code, title, creator_id, date, window_from, window_to, duration_min, is_demo) values
('demo-friends', 'הדגמה 1: חמישה חברים, חמישה רצונות', 'demo-noa', current_date + 2, '16:00', '23:00', 120, true),
('demo-cities', 'הדגמה 3: חיפה, ירושלים ותל אביב', 'demo-ron', current_date + 3, '10:00', '20:00', 150, true),
('demo-access', 'הדגמה 4: נגישות ותקציב', 'demo-gal', current_date + 4, '16:00', '21:00', 120, true)
on conflict (code) do nothing;

insert into participants (outing_id, user_id, prefs)
select o.id, u.id, u.prefs from outings o
join users u on (
  (o.code = 'demo-friends' and u.id in ('demo-noa', 'demo-itay', 'demo-maya', 'demo-yoav', 'demo-shira')) or
  (o.code = 'demo-cities' and u.id in ('demo-lior', 'demo-adi', 'demo-ron')) or
  (o.code = 'demo-access' and u.id in ('demo-gal', 'demo-tamar', 'demo-noa'))
)
on conflict do nothing;

insert into open_outings (creator_id, title, category, date, time, city, price, capacity, age_min, age_max, access, description)
select * from (values
  ('demo-itay', 'באולינג של חמישי בערב', 'bowling', current_date + 1, '19:00', 'ramat-gan', 55, 4, 15, 18, array['wheelchair','toilet'], 'מחפשים עוד 4 אנשים להצטרף אלינו לבאולינג ביום חמישי באזור המרכז. מתאים למי שאוהב להכיר אנשים חדשים וליהנות!'),
  ('demo-adi', 'קבוצת למידה לבגרות במתמטיקה', 'study', current_date + 2, '16:00', 'jerusalem', 0, 5, 15, 18, array['wheelchair','elevator','toilet','quiet'], 'נפגשים בספרייה הציבורית, פותרים יחד שאלונים קודמים. בלי לחץ, כל רמה מתקבלת.'),
  ('demo-lior', 'טיול שקיעה בכרמל', 'nature', current_date + 4, '15:30', 'haifa', 0, 6, 15, 19, array[]::text[], 'מסלול קליל של שעה וחצי במסלול מסומן ועמוס מטיילים, נגמר בתצפית. להביא מים!'),
  ('demo-maya', 'סדנת ציור על כוסות', 'creative', current_date + 5, '17:00', 'tel-aviv', 45, 3, 14, 18, array['wheelchair','stepFree','toilet'], 'סדנה בסטודיו נגיש. כל אחד יוצא עם כוס שצייר. מתאים גם למי שאין לו שום ניסיון בציור.')
) as v(creator_id, title, category, date, time, city, price, capacity, age_min, age_max, access, description)
where not exists (select 1 from open_outings);

insert into join_requests (open_id, user_id, status, message, guardian_ok)
select o.id, r.user_id, r.status, r.message, true
from open_outings o
join (values
  ('באולינג של חמישי בערב', 'demo-shira', 'approved', 'אני בעניין! אף פעם לא שיחקתי אבל רוצה ללמוד'),
  ('באולינג של חמישי בערב', 'demo-yoav', 'pending', 'אשמח להצטרף, אני מגיע מראשון'),
  ('קבוצת למידה לבגרות במתמטיקה', 'demo-ron', 'pending', 'צריך עזרה בהסתברות')
) as r(title, user_id, status, message) on r.title = o.title
on conflict do nothing;
