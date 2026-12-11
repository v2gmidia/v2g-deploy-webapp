-- Candidata local para o QA de cadastro de agências. Fora das migrations automáticas.
begin;

create schema mesa_google_qa_interno;
revoke all on schema mesa_google_qa_interno from public, anon, authenticated, service_role;
grant usage on schema mesa_google_qa_interno to authenticated, service_role;

create table mesa_google_qa_interno.vinculos (
  business_id uuid primary key references public.businesses(id),
  agency_id uuid not null references public.businesses(id),
  owner_profile_id uuid not null references public.profiles(id),
  mcc_id text not null check (mcc_id ~ '^[0-9]{10}$'),
  customer_id text not null unique check (customer_id ~ '^[0-9]{10}$'),
  fonte_relatorios text not null default 'google_ads_api' check (fonte_relatorios in ('google_ads_api', 'teste_local')),
  referencia_autorizacao text not null check (length(btrim(referencia_autorizacao)) between 1 and 240),
  autorizado_em timestamptz not null default statement_timestamp(),
  vinculado_em timestamptz,
  vinculado_por uuid references public.profiles(id),
  revogado_em timestamptz,
  unique (business_id, mcc_id, customer_id, fonte_relatorios),
  check (fonte_relatorios <> 'teste_local' or customer_id ~ '^999999[0-9]{4}$'),
  check (agency_id <> business_id and mcc_id <> customer_id),
  check ((vinculado_em is null) = (vinculado_por is null))
);
alter table mesa_google_qa_interno.vinculos enable row level security;
revoke all on mesa_google_qa_interno.vinculos from public, anon, authenticated, service_role;

create table mesa_google_qa_interno.relatorios (
  id bigint generated always as identity primary key,
  business_id uuid not null,
  mcc_id text not null,
  customer_id text not null,
  fonte text not null,
  cadencia text not null check (cadencia in ('semanal', 'mensal')),
  desde date not null,
  ate date not null,
  fuso text not null check (length(btrim(fuso)) between 1 and 80),
  moeda text not null check (moeda ~ '^[A-Z]{3}$'),
  coletado_em timestamptz not null,
  revisao text not null check (revisao ~ '^[a-f0-9]{64}$'),
  texto text not null check (length(btrim(texto)) between 1 and 20000),
  foreign key (business_id, mcc_id, customer_id, fonte)
    references mesa_google_qa_interno.vinculos(business_id, mcc_id, customer_id, fonte_relatorios),
  unique (business_id, cadencia, desde, ate, revisao),
  check ((
    cadencia = 'semanal' and extract(isodow from desde) = 1 and ate = desde + 6
  ) or (
    cadencia = 'mensal' and extract(day from desde) = 1 and ate = (desde + interval '1 month')::date - 1
  )),
  check ((coletado_em at time zone fuso)::date > ate)
);
alter table mesa_google_qa_interno.relatorios enable row level security;
revoke all on mesa_google_qa_interno.relatorios from public, anon, authenticated, service_role;

-- O operador confirma uma autorização preparada por responsável autorizado no banco.
-- A tabela não recebe privilégios do navegador nem permite obter acesso informando um customer.
create function mesa_google_qa_interno.escopo() returns table (
  business_id uuid, agency_id uuid, owner_profile_id uuid, nome text
) language sql stable security definer set search_path = '' as $$
  select r.advertiser_business_id, r.agency_business_id, r.owner_profile_id, b.name
    from public.agency_advertisers r
    join public.businesses b on b.id = r.advertiser_business_id and b.profile_id = r.owner_profile_id
    join public.businesses a on a.id = r.agency_business_id and a.profile_id = r.owner_profile_id
    join public.agency_enrollment_qa g on g.agency_business_id = a.id and g.owner_profile_id = a.profile_id
    join public.manager_accounts m on m.business_id = a.id and m.operator_profile_id = auth.uid()
    join auth.users u on u.id = m.operator_profile_id
   where auth.uid() is not null
     and auth.jwt()->'app_metadata'->>'papel' = 'operador'
     and u.raw_app_meta_data->>'papel' = 'operador'
     and a.is_active and a.dados_ficticios and b.is_active and b.dados_ficticios
     and r.revoked_at is null and not r.legacy_shared_business
     and g.expires_at > statement_timestamp()
     and g.slots >= (select count(*) from public.agency_advertisers x
       where x.agency_business_id = a.id and x.revoked_at is null)
$$;

create function mesa_google_qa_interno.operar(p_business_id uuid, p_confirmar boolean)
returns table (business_id uuid, nome text, estado text, mcc_id text, customer_id text)
language plpgsql security definer set search_path = '' as $$
declare
  cliente record;
  vinculo mesa_google_qa_interno.vinculos%rowtype;
begin
  select * into cliente from mesa_google_qa_interno.escopo() e where e.business_id = p_business_id;
  if not found then return; end if;
  if p_confirmar is true then
    -- A atualização atômica só usa o ator autenticado e a autorização vigente da ficha.
    update mesa_google_qa_interno.vinculos v
       set vinculado_em = statement_timestamp(), vinculado_por = auth.uid()
     where v.business_id = p_business_id and v.agency_id = cliente.agency_id
       and v.owner_profile_id = cliente.owner_profile_id and v.revogado_em is null
       and v.vinculado_em is null
       and exists (select 1 from mesa_google_qa_interno.escopo() e
         where e.business_id = v.business_id and e.agency_id = v.agency_id and e.owner_profile_id = v.owner_profile_id);
  end if;
  select v.* into vinculo from mesa_google_qa_interno.vinculos v
   where v.business_id = p_business_id and v.agency_id = cliente.agency_id
     and v.owner_profile_id = cliente.owner_profile_id and v.revogado_em is null;
  if not found then
    return query select cliente.business_id, cliente.nome, 'pendente'::text, null::text, null::text;
    return;
  end if;
  return query select cliente.business_id, cliente.nome,
    case when vinculo.vinculado_em is null then 'pronto'::text else 'vinculado'::text end,
    vinculo.mcc_id, vinculo.customer_id;
end;
$$;

revoke all on function mesa_google_qa_interno.escopo(), mesa_google_qa_interno.operar(uuid, boolean)
  from public, anon, authenticated, service_role;
grant execute on function mesa_google_qa_interno.escopo(), mesa_google_qa_interno.operar(uuid, boolean) to authenticated;

create function public.listar_fichas_google_mesa_qa()
returns table (business_id uuid, nome text) language sql stable security invoker set search_path = '' as $$
  select e.business_id, e.nome from mesa_google_qa_interno.escopo() e order by e.nome, e.business_id
$$;

create function public.vinculo_google_mesa_qa(p_business_id uuid, p_confirmar boolean default false)
returns table (business_id uuid, nome text, estado text, mcc_id text, customer_id text)
language sql security invoker set search_path = '' as $$
  select * from mesa_google_qa_interno.operar(p_business_id, p_confirmar)
$$;

revoke all on function public.listar_fichas_google_mesa_qa(), public.vinculo_google_mesa_qa(uuid, boolean)
  from public, anon, authenticated, service_role;
grant execute on function public.listar_fichas_google_mesa_qa(), public.vinculo_google_mesa_qa(uuid, boolean) to authenticated;

create function mesa_google_qa_interno.gravar(p_business_id uuid, p_mcc text, p_customer text, p_fonte text, p_itens jsonb)
returns integer language plpgsql security definer set search_path = '' as $$
declare
  novos integer;
begin
  if jsonb_typeof(p_itens) is distinct from 'array' or jsonb_array_length(p_itens) not between 1 and 2 then
    raise exception 'lote_google_invalido';
  end if;

  perform 1 from mesa_google_qa_interno.vinculos v
    join public.agency_advertisers r on r.advertiser_business_id = v.business_id
      and r.agency_business_id = v.agency_id and r.owner_profile_id = v.owner_profile_id
    join public.agency_enrollment_qa g on g.agency_business_id = v.agency_id and g.owner_profile_id = v.owner_profile_id
    join public.businesses a on a.id = v.agency_id and a.profile_id = v.owner_profile_id
    join public.businesses b on b.id = v.business_id and b.profile_id = v.owner_profile_id
   where v.business_id = p_business_id and v.mcc_id = p_mcc and v.customer_id = p_customer
     and v.fonte_relatorios = p_fonte and v.revogado_em is null and v.vinculado_em is not null
     and r.revoked_at is null and not r.legacy_shared_business and g.expires_at > statement_timestamp()
     and a.is_active and a.dados_ficticios and b.is_active and b.dados_ficticios
     and exists (select 1 from public.manager_accounts m join auth.users u on u.id = m.operator_profile_id
       where m.business_id = a.id and u.raw_app_meta_data->>'papel' = 'operador')
     and g.slots >= (select count(*) from public.agency_advertisers x where x.agency_business_id = a.id and x.revoked_at is null)
   for share of v, r, g, a, b;
  if not found then raise exception 'vinculo_google_nao_confirmado'; end if;

  insert into mesa_google_qa_interno.relatorios
    (business_id, mcc_id, customer_id, fonte, cadencia, desde, ate, fuso, moeda, coletado_em, revisao, texto)
  select p_business_id, p_mcc, p_customer, p_fonte,
    i.cadencia, i.desde, i.ate, i.fuso, i.moeda, i.coletado_em, i.revisao, i.texto
  from jsonb_to_recordset(p_itens) as i
    (cadencia text, desde date, ate date, fuso text, moeda text, coletado_em timestamptz, revisao text, texto text)
  on conflict (business_id, cadencia, desde, ate, revisao) do nothing;
  get diagnostics novos = row_count;
  return novos;
end;
$$;

create function mesa_google_qa_interno.ler_relatorios(p_business_id uuid)
returns table (business_id uuid, mcc_id text, customer_id text, fonte text, cadencia text,
  desde date, ate date, fuso text, moeda text, coletado_em timestamptz, texto text)
language sql stable security definer set search_path = '' as $$
  select distinct on (r.cadencia) r.business_id, r.mcc_id, r.customer_id, r.fonte, r.cadencia,
    r.desde, r.ate, r.fuso, r.moeda, r.coletado_em, r.texto
  from mesa_google_qa_interno.escopo() e
  join mesa_google_qa_interno.vinculos v on (v.business_id, v.agency_id, v.owner_profile_id)
    = (e.business_id, e.agency_id, e.owner_profile_id)
  join mesa_google_qa_interno.relatorios r on (r.business_id, r.mcc_id, r.customer_id, r.fonte)
    = (v.business_id, v.mcc_id, v.customer_id, v.fonte_relatorios)
  where e.business_id = p_business_id and v.vinculado_em is not null and v.revogado_em is null
  order by r.cadencia, r.ate desc, r.coletado_em desc, r.id desc
$$;

create function public.gravar_relatorios_google_mesa_qa(
  p_business_id uuid, p_mcc text, p_customer text, p_fonte text, p_itens jsonb
) returns integer language sql security invoker set search_path = '' as $$
  select mesa_google_qa_interno.gravar(p_business_id, p_mcc, p_customer, p_fonte, p_itens)
$$;

create function public.ler_relatorios_google_mesa_qa(p_business_id uuid)
returns table (business_id uuid, mcc_id text, customer_id text, fonte text, cadencia text,
  desde date, ate date, fuso text, moeda text, coletado_em timestamptz, texto text)
language sql stable security invoker set search_path = '' as $$
  select * from mesa_google_qa_interno.ler_relatorios(p_business_id)
$$;

revoke all on function mesa_google_qa_interno.gravar(uuid, text, text, text, jsonb),
  public.gravar_relatorios_google_mesa_qa(uuid, text, text, text, jsonb),
  mesa_google_qa_interno.ler_relatorios(uuid), public.ler_relatorios_google_mesa_qa(uuid)
  from public, anon, authenticated, service_role;
grant execute on function mesa_google_qa_interno.gravar(uuid, text, text, text, jsonb),
  public.gravar_relatorios_google_mesa_qa(uuid, text, text, text, jsonb) to service_role;
grant execute on function mesa_google_qa_interno.ler_relatorios(uuid),
  public.ler_relatorios_google_mesa_qa(uuid) to authenticated;

commit;
