import { createHash } from 'node:crypto';
import { dataCivil, deslocar } from './calendario.mjs';

const normalizar = texto => texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().replace(/\s+/g, ' ').trim();
const hash = (...partes) => createHash('sha256').update(JSON.stringify(partes)).digest('hex');
const textoValido = (valor, maximo = 400) => typeof valor === 'string' && valor.trim().length > 0 && valor.length <= maximo;
const midia = /\b(trafego pago|anuncios?|campanhas?|leads? pagos?|meta ads|google ads|conjuntos? de anuncios)\b/;
const criativo = /\b(criar|produzir|gravar|editar|refazer|desenhar|fazer)\b.*\b(criativos?|videos?|arte|artes|roteiros?|pecas?)\b/;
const regras = [
  {
    id: 'localizacao', sinal: /\b(outros? estados?|fora (d[oa] |da nossa )?(area|regiao|estado|cidade|uf)|segmentacao geografica|localizacao incorreta)\b/,
    acao: 'Investigar a origem dos contatos e conferir a segmentação geográfica.',
    titulo: 'Contatos fora da região atendida',
  },
  {
    id: 'veiculacao', sinal: /\b(nao (esta |estao )?(rodando|entregando|veiculando)|parou de (rodar|entregar|veicular))\b/,
    acao: 'Verificar o status e o histórico de entrega da campanha.',
    titulo: 'Interrupção de veiculação',
  },
  {
    id: 'orcamento', sinal: /\b(ajustar|reduzir|aumentar|revisar|excedeu|ultrapassou)\b.*\b(verba|orcamento|gasto)\b/,
    acao: 'Conferir o gasto e revisar o pedido de ajuste com o gestor responsável.',
    titulo: 'Revisão de orçamento de mídia',
  },
];
const estadosAbertos = ['A fazer', 'Em andamento', 'Aguardando informação'];
const diaDeRetorno = dia => [1, 3, 5].includes(new Date(dia + 'T12:00:00Z').getUTCDay());
const dataBr = dia => dia.split('-').reverse().join('/');
const inicialMinuscula = texto => texto[0].toLowerCase() + texto.slice(1);

function proximoDiaDeRetorno(dia) {
  let proximo = deslocar(dia, 1);
  while (!diaDeRetorno(proximo)) proximo = deslocar(proximo, 1);
  return proximo;
}

export function criarQuadroLocal() {
  return { chamados: [] };
}

// O chamador deve obter os papéis e o vínculo da sessão antes de invocar este módulo.
function escopo(c) {
  if (![c?.negocioId, c?.agenciaId, c?.contaId, c?.gestorId].every(v => textoValido(v, 100))
      || !['meta', 'google'].includes(c.canal) || !textoValido(c.anunciante)) throw new Error('escopo_incompleto');
  return [c.negocioId, c.agenciaId, c.canal, c.contaId];
}

function temAcesso(chamado, escopoAutorizado, pessoa) {
  if (chamado.escopoId !== hash(...escopo(escopoAutorizado))) return false;
  if (pessoa?.papel === 'gestor') return pessoa.id === chamado.gestorId && pessoa.id === escopoAutorizado.gestorId;
  return pessoa?.papel === 'agencia' && pessoa.id === chamado.agenciaId;
}

export function analisarColagem(entrada, contexto) {
  escopo(contexto);
  if (!['whatsapp', 'meet'].includes(entrada?.fonte) || !textoValido(entrada.texto, 20000)) throw new Error('colagem_invalida');
  const propostas = [];
  for (const trecho of entrada.texto.split(/(?:[.!?;]+\s+|\r?\n+|,?\s+e\s+(?=(?:criar|produzir|gravar|editar|refazer|desenhar|fazer)\b))/iu)) {
    const frase = normalizar(trecho);
    if (!frase || criativo.test(frase)) continue;
    const canalCitado = /\bgoogle ads\b/.test(frase) ? 'google' : /\bmeta ads\b/.test(frase) ? 'meta' : null;
    if (canalCitado && canalCitado !== contexto.canal) continue;
    // Uma frase sobre localização sem atribuição à mídia pode ser de outro canal.
    if (!midia.test(frase)) continue;
    for (const regra of regras) {
      if (regra.sinal.test(frase)) propostas.push({
        tipo: regra.id, titulo: regra.titulo, acao: regra.acao, trecho: trecho.trim().slice(0, 500),
        chaveTrecho: hash(frase.replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim()),
      });
    }
  }
  return propostas;
}

function rascunho(tipo, texto) {
  return { tipo, destinatario: 'agencia', autoria: 'Assistente de tráfego da equipe do gestor', texto, envio: false };
}

export function abrirChamados(quadro, entrada, contexto, publicacao) {
  const escopoId = hash(...escopo(contexto));
  if (!dataCivil(publicacao?.dia) || !Array.isArray(publicacao.aprovados)) throw new Error('publicacao_invalida');
  const referencia = { escopoId, gestorId: contexto.gestorId, agenciaId: contexto.agenciaId };
  if (!temAcesso(referencia, contexto, publicacao.pessoa)) throw new Error('publicacao_sem_acesso');
  const propostas = analisarColagem(entrada, contexto);
  if (publicacao.aprovados.some(i => !Number.isInteger(i) || !propostas[i])) throw new Error('proposta_inexistente');
  const publicados = [];
  for (const i of new Set(publicacao.aprovados)) {
    const proposta = propostas[i];
    const id = hash(escopoId, proposta.tipo, proposta.chaveTrecho);
    if (quadro.chamados.some(c => c.id === id)) continue;
    const retornoEm = proximoDiaDeRetorno(publicacao.dia);
    const chamado = {
      id, escopoId, agenciaId: contexto.agenciaId, gestorId: contexto.gestorId,
      anunciante: contexto.anunciante, canal: contexto.canal, abertura: publicacao.dia,
      titulo: proposta.titulo, origem: { fonte: entrada.fonte, trecho: proposta.trecho },
      status: 'A fazer', revisao: 0, retornoEm, proximoPasso: proposta.acao,
      resultado: null, evidencia: null,
      cartoes: [{ id: hash(id, proposta.acao), acao: proposta.acao }],
      avisos: [{ id: hash(id, 'abertura'), tipo: 'novo_chamado', destinatario: contexto.gestorId, simulado: true }],
      rascunhos: [rascunho('abertura', `Registrei o chamado “${proposta.titulo}” para ${contexto.anunciante}. O gestor responsável vai ${inicialMinuscula(proposta.acao)} Próxima atualização prevista para ${dataBr(retornoEm)}.`)],
      chaves: [],
    };
    quadro.chamados.push(chamado);
    publicados.push(chamado.id);
  }
  return publicados;
}

export function atualizarChamado(quadro, id, contexto, pessoa, atualizacao) {
  const c = quadro.chamados.find(x => x.id === id);
  if (!c || pessoa?.papel !== 'gestor' || !temAcesso(c, contexto, pessoa)) throw new Error('chamado_sem_acesso');
  if (c.status === 'Concluído' || !['Em andamento', 'Aguardando informação', 'Concluído'].includes(atualizacao?.status)
      || !dataCivil(atualizacao.dia) || atualizacao.dia < (c.atualizadoEm ?? c.abertura)) throw new Error('atualizacao_invalida');
  if (atualizacao.status === 'Concluído') {
    if (!textoValido(atualizacao.resultado) || !textoValido(atualizacao.evidencia)) throw new Error('conclusao_sem_evidencia');
    c.resultado = atualizacao.resultado.trim();
    c.evidencia = atualizacao.evidencia.trim();
    c.proximoPasso = null;
    c.retornoEm = null;
  } else {
    if (!textoValido(atualizacao.proximoPasso) || !dataCivil(atualizacao.retornoEm)
        || atualizacao.retornoEm < atualizacao.dia) throw new Error('retorno_sem_proximo_passo');
    const proximoPasso = atualizacao.proximoPasso.trim();
    if (c.status === atualizacao.status && c.proximoPasso === proximoPasso && c.retornoEm === atualizacao.retornoEm) return;
    c.proximoPasso = proximoPasso;
    c.retornoEm = atualizacao.retornoEm;
  }
  c.status = atualizacao.status;
  c.atualizadoEm = atualizacao.dia;
  c.revisao++;
}

export function prepararRetornos(quadro, dia) {
  if (!dataCivil(dia)) throw new Error('dia_invalido');
  if (!diaDeRetorno(dia)) return [];
  const novos = [];
  for (const c of quadro.chamados) {
    if (dia < (c.atualizadoEm ?? c.abertura)) continue;
    const vencido = estadosAbertos.includes(c.status) && c.retornoEm && c.retornoEm <= dia;
    const mudou = c.revisao > (c.revisaoComunicada ?? 0);
    const chavePrazo = 'prazo:' + c.retornoEm;
    const prazoNovo = vencido && !c.chaves.includes(chavePrazo);
    if (prazoNovo) {
      c.avisos.push({ id: hash(c.id, chavePrazo), tipo: 'prazo_chegou', destinatario: c.gestorId, simulado: true });
      c.chaves.push(chavePrazo);
    }
    if (!mudou && !prazoNovo) continue;
    let mensagem;
    if (c.status === 'Concluído') {
      mensagem = `O gestor concluiu o chamado “${c.titulo}”. ${c.resultado}`;
    } else {
      const prazo = vencido ? 'A data combinada chegou e a confirmação do próximo prazo está pendente.' : `Próxima atualização prevista para ${dataBr(c.retornoEm)}.`;
      const estado = c.status === 'A fazer' ? 'aguarda o início da análise' : `está ${c.status.toLowerCase()}`;
      mensagem = `O chamado “${c.titulo}” ${estado}. O próximo passo é ${inicialMinuscula(c.proximoPasso)} ${prazo}`;
    }
    const retorno = { ...rascunho('retorno', mensagem), dia, revisao: c.revisao };
    c.rascunhos.push(retorno);
    c.revisaoComunicada = c.revisao;
    novos.push({ chamadoId: c.id, ...retorno });
  }
  return novos;
}

export function consultarQuadro(quadro, contexto, pessoa) {
  escopo(contexto);
  return quadro.chamados.filter(c => temAcesso(c, contexto, pessoa)).map(c => {
    const visao = { titulo: c.titulo, id: c.id, anunciante: c.anunciante, status: c.status, resultado: c.resultado,
      cartoes: c.cartoes.map(cartao => ({ ...cartao, status: c.status })) };
    if (pessoa.papel === 'gestor') return structuredClone({ ...visao, avisos: c.avisos, origem: c.origem, evidencia: c.evidencia });
    return visao;
  });
}
