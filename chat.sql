create table if not exists chats(id uuid primary key default gen_random_uuid(), token uuid unique not null, name text, created_at timestamptz default now(), last_at timestamptz default now());
create table if not exists chat_messages(id bigint generated always as identity primary key, chat_id uuid not null references chats on delete cascade, sender text not null default 'owner' check(sender in('owner','visitor')), body text not null check(length(body) between 1 and 2000), seen boolean not null default false, created_at timestamptz default now());
alter table chats enable row level security; alter table chat_messages enable row level security;
create or replace function is_chat_owner() returns boolean language sql security definer set search_path=public as
$$ select exists(select 1 from owners o, jsonb_each_text(to_jsonb(o)) v where v.value = auth.uid()::text) $$;
create policy chats_owner on chats for all to authenticated using(is_chat_owner()) with check(is_chat_owner());
create policy msgs_owner on chat_messages for all to authenticated using(is_chat_owner()) with check(is_chat_owner());
create or replace function chat_sync(p_token uuid, p_body text default null, p_name text default null, p_seen boolean default false)
returns jsonb language plpgsql security definer set search_path=public as $$
declare c uuid;
begin
  select id into c from chats where token=p_token;
  if nullif(trim(p_body),'') is not null then
    if (select count(*) from chat_messages where sender='visitor' and created_at>now()-interval '1 minute' and chat_id=c)>=8
       or (select count(*) from chat_messages where sender='visitor' and created_at>now()-interval '1 hour')>=200 then
      raise exception 'Too many messages. Wait a minute and try again.'; end if;
    if c is null then
      if (select count(*) from chats where created_at>now()-interval '1 hour')>=30 then raise exception 'Chat is busy. Try again later.'; end if;
      insert into chats(token,name) values(p_token,left(p_name,80)) returning id into c; end if;
    insert into chat_messages(chat_id,sender,body) values(c,'visitor',left(trim(p_body),2000));
    update chats set last_at=now(), name=coalesce(nullif(left(p_name,80),''),name) where id=c;
  end if;
  if p_seen then update chat_messages set seen=true where chat_id=c and sender='owner' and not seen; end if;
  return coalesce((select jsonb_agg(to_jsonb(m)-'chat_id' order by m.id) from (select * from chat_messages where chat_id=c order by id desc limit 100) m),'[]');
end $$;
grant execute on function chat_sync to anon, authenticated;
