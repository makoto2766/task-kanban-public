create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(btrim(title)) between 1 and 100),
  description text not null default '' check (char_length(description) <= 1000),
  status text not null default 'todo' check (status in ('todo', 'in_progress', 'done')),
  created_at timestamptz not null default now()
);

alter table public.tasks enable row level security;

revoke all on table public.tasks from anon, authenticated;
grant select, insert, update, delete on table public.tasks to anon, authenticated;

-- ログイン機能がないため、全員に全操作を許可する。認証を導入するときは所有者で絞り込む
create policy "Anyone can read tasks"
on public.tasks for select to anon, authenticated using (true);

create policy "Anyone can create tasks"
on public.tasks for insert to anon, authenticated with check (true);

create policy "Anyone can update tasks"
on public.tasks for update to anon, authenticated using (true) with check (true);

create policy "Anyone can delete tasks"
on public.tasks for delete to anon, authenticated using (true);
