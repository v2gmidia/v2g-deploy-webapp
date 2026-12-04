-- Credencial do piloto QA, cifrada no servidor antes de chegar ao banco.
create table public.manager_qa_google_calendar (
  operator_profile_id uuid primary key references public.profiles(id) on delete cascade,
  calendar_id text not null,
  encrypted_refresh_token text not null,
  authorized_at timestamptz not null,
  expires_at timestamptz
);

-- Cada marcação pertence ao intervalo confirmado daquela reserva Google.
create table public.manager_access_meeting_completions (
  reservation_key text primary key check (reservation_key ~ '^[0-9a-f]{64}$'),
  agency_business_id uuid not null references public.businesses(id) on delete cascade,
  advertiser_business_id uuid not null references public.businesses(id) on delete cascade,
  operator_profile_id uuid not null references public.profiles(id) on delete cascade,
  completed_at timestamptz not null default now()
);

alter table public.manager_qa_google_calendar enable row level security;
alter table public.manager_access_meeting_completions enable row level security;
revoke all on public.manager_qa_google_calendar, public.manager_access_meeting_completions
  from public, anon, authenticated, service_role;
grant select, insert, update on public.manager_qa_google_calendar to service_role;
grant select on public.manager_access_meeting_completions to service_role;

create function public.set_manager_access_meeting_completion(
  p_reservation_key text, p_agency uuid, p_advertiser uuid, p_operator uuid, p_completed boolean
) returns boolean language plpgsql security definer set search_path = '' as $$
begin
  perform 1
    from public.manager_accounts m
    join public.agency_advertisers a on a.agency_business_id = m.business_id
    where m.business_id = p_agency and m.operator_profile_id = p_operator
      and a.advertiser_business_id = p_advertiser and a.revoked_at is null
      and not a.legacy_shared_business
    for share of m, a;
  if not found then return false; end if;

  if p_completed then
    insert into public.manager_access_meeting_completions
      (reservation_key, agency_business_id, advertiser_business_id, operator_profile_id)
      values (p_reservation_key, p_agency, p_advertiser, p_operator)
      on conflict (reservation_key) do nothing;
  else
    delete from public.manager_access_meeting_completions
      where reservation_key = p_reservation_key and agency_business_id = p_agency
        and advertiser_business_id = p_advertiser and operator_profile_id = p_operator;
  end if;
  return true;
end;
$$;

revoke all on function public.set_manager_access_meeting_completion(text, uuid, uuid, uuid, boolean)
  from public, anon, authenticated;
grant execute on function public.set_manager_access_meeting_completion(text, uuid, uuid, uuid, boolean)
  to service_role;
