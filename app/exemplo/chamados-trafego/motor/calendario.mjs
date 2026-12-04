export const VERSAO = 'supergestor-rascunho-v1';
const DIA = 86400000;
export function dataCivil(s) {
  return typeof s === 'string' && /^[1-9]\d{3}-\d{2}-\d{2}$/.test(s)
    && Number.isFinite(Date.parse(`${s}T00:00:00Z`)) && new Date(`${s}T00:00:00Z`).toISOString().slice(0, 10) === s;
}
export function deslocar(s, n) {
  if (!dataCivil(s) || !Number.isSafeInteger(n)) throw new Error('data_invalida');
  const resultado = new Date(Date.parse(`${s}T00:00:00Z`) + n * DIA).toISOString().slice(0, 10);
  if (!dataCivil(resultado)) throw new Error('data_fora_do_limite');
  return resultado;
}
export function dias(p) {
  if (!p || !dataCivil(p.desde) || !dataCivil(p.ate) || p.desde > p.ate) throw new Error('periodo_invalido');
  const tamanho = (Date.parse(p.ate) - Date.parse(p.desde)) / DIA + 1;
  if (tamanho > 366) throw new Error('periodo_excedido');
  return Array.from({ length: tamanho }, (_, i) => deslocar(p.desde, i));
}
export function diaNoFuso(instante, fuso) {
  if (typeof instante !== 'string' || !/T.*(?:Z|[+-]\d{2}:\d{2})$/.test(instante) || !Number.isFinite(Date.parse(instante))) throw new Error('instante_invalido');
  if (typeof fuso !== 'string' || !fuso) throw new Error('fuso_ausente');
  const partes = new Intl.DateTimeFormat('en', { timeZone: fuso, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date(instante));
  const parte = t => partes.find(p => p.type === t).value;
  return `${parte('year')}-${parte('month')}-${parte('day')}`;
}
const mesAntes = inicio => ({ desde: `${deslocar(inicio, -1).slice(0, 7)}-01`, ate: deslocar(inicio, -1) });
/** Planejamento puro. Repetições do mesmo dia são resolvidas pelo registro local. Sem relógio implícito. */
export function planejar(instante, fuso) {
  const hoje = diaNoFuso(instante, fuso), planos = [];
  if (new Date(`${hoje}T00:00:00Z`).getUTCDay() === 1) {
    const periodo = { desde: deslocar(hoje, -7), ate: deslocar(hoje, -1) };
    planos.push({ cadencia: 'semanal', periodo, anterior: { desde: deslocar(hoje, -14), ate: deslocar(hoje, -8) }, fuso });
  }
  if (hoje.endsWith('-01')) {
    const periodo = mesAntes(hoje);
    planos.push({ cadencia: 'mensal', periodo, anterior: mesAntes(periodo.desde), fuso });
  }
  return planos;
}
export function validarPlano(p) {
  if (!p || !['semanal', 'mensal'].includes(p.cadencia)) throw new Error('plano_invalido');
  dias(p.periodo); dias(p.anterior);
  const dataExecucao = deslocar(p.periodo.ate, 1);
  const esperado = planejar(`${dataExecucao}T12:00:00Z`, 'UTC').find(x => x.cadencia === p.cadencia);
  if (!esperado || ['periodo', 'anterior'].some(k => ['desde', 'ate'].some(d => esperado[k][d] !== p[k][d]))) throw new Error('plano_invalido');
  diaNoFuso(`${dataExecucao}T12:00:00Z`, p.fuso);
}
