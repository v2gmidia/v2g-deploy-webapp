-- Somente leitura. IDs confirmados da agência, titular, ficha e Cauã em $1..$4.
-- Dados declarados no cadastro são uma checagem de identidade, sem efeito de autorização Google.
with esperado as (
  select $1::uuid as agencia, $2::uuid as titular, $3::uuid as anunciante, $4::uuid as gestor
), ficha as (
  select b.onboarding #> '{respostas,_entrada_agencia}' as entrada
  from esperado e join public.businesses b on b.id = e.anunciante
  where b.profile_id = e.titular and b.is_active and b.dados_ficticios
), checagens as (
  select
    exists (select 1 from auth.users u join public.profiles p on p.id = u.id
      where u.id = e.titular and u.email_confirmed_at is not null) as titular_qa_confirmado,
    exists (select 1 from public.businesses b where b.id = e.agencia
      and b.profile_id = e.titular and b.is_active and b.dados_ficticios) as agencia_de_ensaio,
    exists (select 1 from public.agency_enrollment_qa g
      where g.agency_business_id = e.agencia and g.owner_profile_id = e.titular
      and g.slots = 1 and g.expires_at > statement_timestamp()
      and (select count(*) from public.agency_advertisers r
        where r.agency_business_id = e.agencia and r.revoked_at is null) = 1) as concessao_vigente_uma_vaga_ocupada,
    exists (select 1 from public.agency_advertisers r where r.agency_business_id = e.agencia
      and r.advertiser_business_id = e.anunciante and r.owner_profile_id = e.titular
      and r.revoked_at is null and not r.legacy_shared_business) as relacao_ativa,
    exists (select 1 from public.manager_accounts m join auth.users u on u.id = m.operator_profile_id
      where m.business_id = e.agencia and u.id = e.gestor and u.raw_app_meta_data->>'papel' = 'operador') as gestor_da_agencia,
    exists (select 1 from ficha where entrada->>'canal' = 'google' and entrada->>'canalDaConta' = 'google'
      and entrada->>'contaId' = '8853948773' and entrada #>> '{ficha,tipoDocumento}' = 'cnpj'
      and regexp_replace(entrada #>> '{ficha,documento}', '[^0-9]', '', 'g') = '21428334000130'
      and entrada #>> '{ficha,municipioId}' = '3303302' and entrada #>> '{ficha,uf}' = 'RJ') as ficha_google_reconferida,
    to_regprocedure('public.ler_relatorios_google_mesa_qa(uuid)') is not null as leitura_mesa_instalada
  from esperado e
)
select * from checagens;
