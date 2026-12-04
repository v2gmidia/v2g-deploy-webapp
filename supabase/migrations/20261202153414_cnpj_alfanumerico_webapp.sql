-- Candidata local. Requer a cadeia comercial oficial e conferência do destino antes de aplicar.
begin;

create or replace function public.documento_contratante_valido(p_documento text)
returns boolean language plpgsql immutable security invoker set search_path='' as $validador$
declare n integer; tamanho integer; pos integer; soma integer; peso integer; digito integer;
begin
  if p_documento is null or p_documento !~ '^([0-9]{11}|[0-9A-Z]{12}[0-9]{2})$'
    or p_documento ~ '^([0-9])\1+$' then return false; end if;
  n:=length(p_documento);
  for tamanho in (n-2)..(n-1) loop
    soma:=0;
    for pos in 1..tamanho loop
      peso:=case when n=11 then tamanho+2-pos else ((tamanho-pos)%8)+2 end;
      -- Receita Federal: usa o código ASCII de cada caractere menos 48.
      soma:=soma+(ascii(substr(p_documento,pos,1))-48)*peso;
    end loop;
    if n=11 then
      digito:=(soma*10)%11;
      if digito=10 then digito:=0; end if;
    else
      digito:=case when soma%11<2 then 0 else 11-soma%11 end;
    end if;
    if substr(p_documento,tamanho+1,1)::integer<>digito then return false; end if;
  end loop;
  return true;
end;
$validador$;

do $tabelas$
declare
  tabela text; coluna text; nome_check text; def text;
  anterior constant text := '^([0-9]{11}|[0-9]{14})$';
  novo constant text := '^([0-9]{11}|[0-9A-Z]{12}[0-9]{2})$';
begin
  foreach tabela in array array['commercial_orders','onboarding_meetings','commercial_manual_evidence','commercial_leads_v1'] loop
    coluna:=case when tabela='commercial_manual_evidence' then 'claimed_cnpj' else 'cnpj' end;
    nome_check:=tabela||'_'||coluna||'_check';
    select pg_get_constraintdef(oid) into def from pg_constraint
      where conrelid=to_regclass('public.'||tabela) and conname=nome_check and contype='c';
    if def=format('CHECK ((%I ~ %L::text))',coluna,novo) then continue; end if;
    if def is distinct from format('CHECK ((%I ~ %L::text))',coluna,anterior) then
      raise exception 'constraint_documental_divergente: %',tabela;
    end if;
    execute format('alter table public.%I drop constraint %I, add constraint %I check (%I ~ %L)',
      tabela,nome_check,nome_check,coluna,novo);
    execute format('comment on column public.%I.%I is %L',tabela,coluna,
      'CPF numérico ou CNPJ alfanumérico em maiúsculas, sem máscara. Nome legado preservado.');
  end loop;
end;
$tabelas$;

commit;
