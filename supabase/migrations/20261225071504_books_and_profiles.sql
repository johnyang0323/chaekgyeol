-- 책결: 계정마다 자기 책과 취향만 읽고 쓴다.

create table public.books (
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id          text not null check (id ~ '^[A-Za-z0-9_-]{1,40}$'),
  title       text not null check (char_length(title) between 1 and 120),
  author      text check (char_length(author) <= 80),
  genre       text check (char_length(genre) <= 20),
  themes      text[] not null default '{}' check (cardinality(themes) <= 40),
  status      text not null check (status in ('reading', 'done', 'want', 'dropped')),
  rating      numeric(2, 1) check (rating between 0.5 and 5),
  pages       integer check (pages between 1 and 9999),
  page        integer check (page between 0 and 9999),
  started_on  date,
  finished_on date,
  one_line    text check (char_length(one_line) <= 100),
  review      text check (char_length(review) <= 20000),
  quotes      jsonb not null default '[]' check (jsonb_typeof(quotes) = 'array' and octet_length(quotes::text) <= 200000),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  primary key (user_id, id)
);

create table public.profiles (
  user_id    uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  data       jsonb not null default '{}' check (jsonb_typeof(data) = 'object' and octet_length(data::text) <= 50000),
  updated_at timestamptz not null default now()
);

alter table public.books enable row level security;
alter table public.profiles enable row level security;

create policy "own books" on public.books for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own profile" on public.profiles for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- 로그인하지 않은 방문자는 아무것도 할 수 없다
revoke all on public.books, public.profiles from anon, authenticated;
grant select, insert, update, delete on public.books, public.profiles to authenticated;
