-- Quest Financeira: cole este script em Supabase > SQL Editor > Run

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nome text not null default 'Herói',
  xp integer not null default 0,
  saved numeric(14,2) not null default 0,
  paid_count integer not null default 0,
  log jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.bills (
  user_id uuid not null references auth.users(id) on delete cascade,
  id bigint not null,
  name text not null,
  value numeric(14,2) not null check (value >= 0),
  due date not null default current_date,
  paid boolean not null default false,
  primary key (user_id, id)
);

create table if not exists public.transactions (
  user_id uuid not null references auth.users(id) on delete cascade,
  id bigint not null,
  kind text not null check (kind in ('in','out')),
  description text not null,
  value numeric(14,2) not null check (value > 0),
  category text not null default 'Outros',
  date date not null,
  primary key (user_id, id)
);
create index if not exists transactions_user_date on public.transactions (user_id, date);

-- Segurança: cada usuário só enxerga e altera os próprios dados
alter table public.profiles enable row level security;
alter table public.bills enable row level security;
alter table public.transactions enable row level security;

drop policy if exists "profiles_own" on public.profiles;
drop policy if exists "bills_own" on public.bills;
drop policy if exists "transactions_own" on public.transactions;
create policy "profiles_own" on public.profiles for all to authenticated using (auth.uid() = id) with check (auth.uid() = id);
create policy "bills_own" on public.bills for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "transactions_own" on public.transactions for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Cria o perfil automaticamente quando alguém se cadastra
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, nome)
  values (new.id, coalesce(new.raw_user_meta_data->>'nome', 'Herói'))
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

-- Permissões: só usuários logados acessam as tabelas; visitantes (anon) não.
revoke all on public.profiles, public.bills, public.transactions from anon;
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.profiles, public.bills, public.transactions to authenticated;

-- ===== Atualização: personagem, objetivos e baús =====
create table if not exists public.game_extra (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
create table if not exists public.chests (
  user_id uuid not null references auth.users(id) on delete cascade,
  id bigint not null,
  name text not null check (char_length(name) <= 60),
  target numeric(14,2) not null check (target > 0),
  saved numeric(14,2) not null default 0 check (saved >= 0),
  icon text not null default '🎯',
  done boolean not null default false,
  primary key (user_id, id)
);
alter table public.game_extra enable row level security;
alter table public.chests enable row level security;
drop policy if exists "game_extra_own" on public.game_extra;
drop policy if exists "chests_own" on public.chests;
create policy "game_extra_own" on public.game_extra for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "chests_own" on public.chests for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
revoke all on public.game_extra, public.chests from anon;
grant select, insert, update, delete on public.game_extra, public.chests to authenticated;
