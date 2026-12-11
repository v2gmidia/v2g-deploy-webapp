import { desfechos, devolutivas, type Desfecho } from "../devolutiva";

export async function gerarDevolutiva(titulo: string, desfecho: Desfecho) {
  const opcoes = devolutivas[desfecho];
  const padrao = { texto: opcoes[0], geradoPorIa: false };
  // O modelo local só pode escolher redações compatíveis com o desfecho confirmado.
  // A transcrição, o nome do cliente e a evidência interna ficam fora do pedido.
  try {
    const resposta = await fetch("http://127.0.0.1:3139/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(4_000),
      redirect: "error",
      body: JSON.stringify({
        messages: [
          { role: "system", content: "Escolha a devolutiva mais clara e direta para a agência. Responda somente com uma das frases fornecidas." },
          { role: "user", content: JSON.stringify({ assunto: titulo, resultadoConfirmado: desfechos[desfecho], opcoes }) },
        ],
        grammar: `root ::= ${opcoes.map(texto => JSON.stringify(texto)).join(" | ")}`,
        max_tokens: 64,
        temperature: 0,
        stream: false,
      }),
    });
    if (!resposta.ok) return padrao;
    const resultado: { choices?: { message?: { content?: unknown } }[] } = await resposta.json();
    const texto = resultado.choices?.[0]?.message?.content;
    return typeof texto === "string" && opcoes.includes(texto.trim()) ? { texto: texto.trim(), geradoPorIa: true } : padrao;
  } catch {
    return padrao;
  }
}
