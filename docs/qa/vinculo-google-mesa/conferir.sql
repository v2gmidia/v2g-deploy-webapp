-- Somente catálogo. Usar antes da instalação e novamente depois, no projeto QA.
with colunas_exigidas(esquema, tabela, campo, tipo) as (values
  ('auth', 'users', 'id', 'uuid'),
  ('auth', 'users', 'raw_app_meta_data', 'jsonb'),
  ('public', 'profiles', 'id', 'uuid'),
  ('public', 'businesses', 'id', 'uuid'),
  ('public', 'businesses', 'profile_id', 'uuid'),
  ('public', 'businesses', 'name', 'text'),
  ('public', 'businesses', 'is_active', 'boolean'),
  ('public', 'businesses', 'dados_ficticios', 'boolean'),
  ('public', 'agency_advertisers', 'advertiser_business_id', 'uuid'),
  ('public', 'agency_advertisers', 'agency_business_id', 'uuid'),
  ('public', 'agency_advertisers', 'owner_profile_id', 'uuid'),
  ('public', 'agency_advertisers', 'revoked_at', 'timestamp with time zone'),
  ('public', 'agency_advertisers', 'legacy_shared_business', 'boolean'),
  ('public', 'agency_enrollment_qa', 'agency_business_id', 'uuid'),
  ('public', 'agency_enrollment_qa', 'owner_profile_id', 'uuid'),
  ('public', 'agency_enrollment_qa', 'slots', 'smallint'),
  ('public', 'agency_enrollment_qa', 'expires_at', 'timestamp with time zone'),
  ('public', 'manager_accounts', 'business_id', 'uuid'),
  ('public', 'manager_accounts', 'operator_profile_id', 'uuid')
), pendencias as (
  select concat_ws('.', r.esquema, r.tabela, r.campo) as item
  from colunas_exigidas r
  left join pg_catalog.pg_attribute a
    on a.attrelid = to_regclass(format('%I.%I', r.esquema, r.tabela))
    and a.attname = r.campo and a.attnum > 0 and not a.attisdropped
  where format_type(a.atttypid, null) is distinct from r.tipo
  union all select 'auth.uid()' where to_regprocedure('auth.uid()') is null
  union all select 'auth.jwt()' where to_regprocedure('auth.jwt()') is null
  union all select origem from unnest(array['anon','authenticated','service_role']) origem
    where to_regrole(origem) is null
), objetos as (
  select
    to_regnamespace('mesa_google_qa_interno') as interno,
    to_regclass('mesa_google_qa_interno.vinculos') as vinculos,
    to_regclass('mesa_google_qa_interno.relatorios') as relatorios
), funcoes(rotina, papel, interna) as (
  select to_regprocedure(assinatura), papel, interna
  from (values
    ('public.listar_fichas_google_mesa_qa()', 'authenticated', false),
    ('public.vinculo_google_mesa_qa(uuid,boolean)', 'authenticated', false),
    ('public.ler_relatorios_google_mesa_qa(uuid)', 'authenticated', false),
    ('public.gravar_relatorios_google_mesa_qa(uuid,text,text,text,jsonb)', 'service_role', false),
    ('mesa_google_qa_interno.escopo()', 'authenticated', true),
    ('mesa_google_qa_interno.operar(uuid,boolean)', 'authenticated', true),
    ('mesa_google_qa_interno.ler_relatorios(uuid)', 'authenticated', true),
    ('mesa_google_qa_interno.gravar(uuid,text,text,text,jsonb)', 'service_role', true)
  ) as previstas(assinatura, papel, interna)
), papeis(papel) as (values ('anon'), ('authenticated'), ('service_role')
), conferencias as (
  select num_nonnulls(interno, vinculos, relatorios) + (select count(rotina) from funcoes) as presentes,
    case when exists(select 1 from pendencias) then false else
      coalesce((select count(*) = 2 and bool_and(c.relrowsecurity)
        from pg_catalog.pg_class c where c.oid in (vinculos, relatorios)), false)
      and not exists (
        select 1 from funcoes f cross join papeis p
        left join pg_catalog.pg_proc r on r.oid = f.rotina
        where r.prosecdef is distinct from f.interna
           or has_function_privilege(p.papel, f.rotina, 'execute') is distinct from (p.papel = f.papel)
      )
      and not exists (
        select 1 from papeis p
        where has_schema_privilege(p.papel, interno, 'usage') is distinct from (p.papel <> 'anon')
           or has_schema_privilege(p.papel, interno, 'create')
           or has_table_privilege(p.papel, vinculos, 'select,insert,update,delete,truncate,references,trigger')
           or has_table_privilege(p.papel, relatorios, 'select,insert,update,delete,truncate,references,trigger')
      )
    end as acesso_confere
  from objetos
)
select case
  when exists(select 1 from pendencias) then 'dependencias_ausentes'
  when presentes = 0 then 'pronto_para_instalar'
  when presentes = 11 and acesso_confere then 'instalado_e_conferido'
  else 'instalacao_parcial_ou_acesso_divergente'
end as estado,
array(select item from pendencias order by item) as dependencias,
presentes as objetos_presentes
from conferencias;
