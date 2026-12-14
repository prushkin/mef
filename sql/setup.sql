-- Выполните целиком в Supabase: SQL Editor -> New query -> Run

create table if not exists public.reviews (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) between 2 and 50),
  email text check (email is null or email ~* '^[^\s@]+@[^\s@]+\.[^\s@]{2,}$'),
  rating int not null check (rating between 1 and 5),
  category text not null check (category in ('Дизайн','Содержание','Blender','Figma','Другое')),
  message text not null check (char_length(message) between 10 and 500),
  created_at timestamptz not null default now()
);

alter table public.reviews enable row level security;

create table if not exists public.admins (user_id uuid primary key references auth.users on delete cascade);
alter table public.admins enable row level security;

drop policy if exists "own admin row" on public.admins;
create policy "own admin row" on public.admins for select to authenticated using (user_id = auth.uid());

drop policy if exists "anyone can insert" on public.reviews;
drop policy if exists "owner can read" on public.reviews;
drop policy if exists "owner can update" on public.reviews;
drop policy if exists "owner can delete" on public.reviews;
-- Посетители только добавляют, всё остальное делает владелец
create policy "anyone can insert" on public.reviews for insert to anon, authenticated with check (true);
create policy "owner can read" on public.reviews for select to authenticated
  using (exists (select 1 from public.admins where user_id = auth.uid()));
create policy "owner can update" on public.reviews for update to authenticated
  using (exists (select 1 from public.admins where user_id = auth.uid()))
  with check (exists (select 1 from public.admins where user_id = auth.uid()));
create policy "owner can delete" on public.reviews for delete to authenticated
  using (exists (select 1 from public.admins where user_id = auth.uid()));

-- Публичное представление без email, только для чтения
create or replace view public.reviews_public as
  select id, name, rating, category, message, created_at from public.reviews;
revoke all on public.reviews_public from anon, authenticated;
grant select on public.reviews_public to anon, authenticated;

-- 5 тестовых записей
insert into public.reviews (name, email, rating, category, message) values
('Алия','aliya@example.com',5,'Дизайн','Очень аккуратный дизайн, тёмная тема приятна для глаз, меню понятное.'),
('Данияр',null,4,'Blender','Модели интересные, особенно меч. Хотелось бы увидеть больше ракурсов.'),
('Мадина','madina@example.com',5,'Содержание','Все практические работы разложены по темам, легко найти нужную.'),
('Тимур',null,3,'Figma','Прототипы хорошие, но добавьте больше скриншотов экранов прямо на странице.'),
('Софья','sofia@example.com',4,'Другое','Удобный поиск и фильтры, сайт быстро открывается и на телефоне.');
