-- Revisão oficial somente leitura. Não cria estruturas, não altera Auth/configuração.
-- Conferir externamente o projeto V2G-SITE/ushccxpoxjikzqnwhgfd antes de executar.
begin transaction read only;
select public.comercial_oficial_schema_v1() as schema_comercial_existente;
select n.nspname as schema_name,p.proname,md5(p.prosrc) as body_md5,
 p.prosecdef,p.proconfig,pg_get_userbyid(p.proowner) as owner,
 p.proacl::text as acl
from pg_proc p join pg_namespace n on n.oid=p.pronamespace
where (n.nspname='private' and p.proname='handle_new_user')
   or (n.nspname='public' and p.proname='claim_businesses');
select v.name,to_regclass('public.'||v.name) is not null as exists_now
from (values ('commercial_precontract_registrations_v1'),
 ('commercial_contract_enrollments_v1'),('commercial_contract_versions_v1'),
 ('commercial_contract_reservations_v1'),('commercial_precontract_registrations_qa'),
 ('commercial_contract_enrollments_qa'),('commercial_contract_versions_qa'),
 ('commercial_contract_reservations_qa')) v(name);
commit;
