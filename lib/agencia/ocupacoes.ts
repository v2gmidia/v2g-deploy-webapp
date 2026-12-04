export type OcupacaoDeVaga = {
  vagaId: string;
  anuncianteId: string;
  contaId: string;
  inicio: string;
  fim: string | null;
};

const instante = (valor: string): number | null => {
  const data = Date.parse(valor);
  return Number.isFinite(data) ? data : null;
};

/** Intervalos usam [início, fim): a troca pode encerrar e começar no mesmo instante. */
export function ocupacoesDaVagaSaoValidas(ocupacoes: OcupacaoDeVaga[]): boolean {
  const porVaga = new Map<string, Array<{ inicio: number; fim: number }>>();
  for (const ocupacao of ocupacoes) {
    const inicio = instante(ocupacao.inicio);
    const fim = ocupacao.fim === null ? Number.POSITIVE_INFINITY : instante(ocupacao.fim);
    if (!ocupacao.vagaId || !ocupacao.anuncianteId || !ocupacao.contaId || inicio === null || fim === null || fim <= inicio)
      return false;
    const intervalos = porVaga.get(ocupacao.vagaId) ?? [];
    intervalos.push({ inicio, fim });
    porVaga.set(ocupacao.vagaId, intervalos);
  }
  for (const intervalos of porVaga.values()) {
    intervalos.sort((a, b) => a.inicio - b.inicio);
    for (let indice = 1; indice < intervalos.length; indice += 1)
      if (intervalos[indice]!.inicio < intervalos[indice - 1]!.fim) return false;
  }
  return true;
}

export function ocupanteDaVagaEm(ocupacoes: OcupacaoDeVaga[], vagaId: string, em: string): OcupacaoDeVaga | null {
  const momento = instante(em);
  if (momento === null || !ocupacoesDaVagaSaoValidas(ocupacoes)) return null;
  return ocupacoes.find(ocupacao => ocupacao.vagaId === vagaId && instante(ocupacao.inicio)! <= momento
    && (ocupacao.fim === null || instante(ocupacao.fim)! > momento)) ?? null;
}

export function planejarTrocaDeOcupante(ocupacaoAtual: OcupacaoDeVaga, entrada: {
  anuncianteId: string; contaId: string; em: string;
}): { encerrada: OcupacaoDeVaga; nova: OcupacaoDeVaga } | null {
  const troca = instante(entrada.em), inicioAtual = instante(ocupacaoAtual.inicio);
  if (ocupacaoAtual.fim !== null || troca === null || inicioAtual === null || troca <= inicioAtual
    || !entrada.anuncianteId || !entrada.contaId) return null;
  const encerrada = { ...ocupacaoAtual, fim: entrada.em };
  const nova = { vagaId: ocupacaoAtual.vagaId, anuncianteId: entrada.anuncianteId,
    contaId: entrada.contaId, inicio: entrada.em, fim: null };
  return ocupacoesDaVagaSaoValidas([encerrada, nova]) ? { encerrada, nova } : null;
}

