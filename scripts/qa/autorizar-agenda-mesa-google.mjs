import { randomBytes } from "node:crypto";
import { createServer } from "node:http";

const origin = "http://localhost:8765";
const callback = `${origin}/oauth/callback`;
const scope = "https://www.googleapis.com/auth/calendar.events.owned.readonly";
const [calendar, clientId] = process.argv.slice(2);
if (!/^[a-z0-9._+-]+@v2gmidia\.com\.br$/i.test(calendar ?? "")
  || !/^[a-z0-9-]+\.apps\.googleusercontent\.com$/i.test(clientId ?? "")) {
  process.stderr.write("Uso: node scripts/qa/autorizar-agenda-mesa-google.mjs <email-corporativo> <oauth-client-id>\n");
  process.exit(1);
}
const csrf = randomBytes(24).toString("hex");
let pending;
let result;

function etapa(mensagem) {
  process.stdout.write(`${mensagem}\n`);
}

function page(res, status, content, script = "") {
  const nonce = randomBytes(18).toString("base64");
  res.writeHead(status, {
    "Content-Type": "text/html; charset=utf-8",
    "Cache-Control": "no-store",
    "Referrer-Policy": "same-origin",
    "X-Content-Type-Options": "nosniff",
    "Content-Security-Policy": `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'nonce-${nonce}'; base-uri 'none'; frame-ancestors 'none'`,
  });
  res.end(`<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width">
  <title>V2G · Google Agenda em QA</title><style nonce="${nonce}">body{font:17px/1.55 system-ui;margin:4rem auto;padding:0 1.2rem;max-width:38rem;color:#152538}label{display:block;margin:1rem 0}input,button{display:block;font:inherit;padding:.6rem}input{width:min(100%,32rem)}button{background:#153bd0;color:white;border:0;border-radius:.3rem;cursor:pointer}</style>
  <main><h1>Google Agenda em QA</h1>${content}</main>${script ? `<script nonce="${nonce}">${script}</script>` : ""}</html>`);
}

const server = createServer(async (req, res) => {
  try {
    if (req.headers.host !== "localhost:8765") return page(res, 403, "<p>Abra esta página pelo endereço local cadastrado.</p>");
    const url = new URL(req.url, origin);
    const session = (req.headers.cookie ?? "").match(/(?:^|;\s*)v2g_agenda_qa=([a-f0-9]{48})(?:;|$)/)?.[1];
    if (req.method === "GET" && url.pathname === "/") {
      if (result?.state && result.state === session) {
        return page(res, 200, '<p>Leitura confirmada. <a href="/resultado">Abrir o token</a></p>');
      }
      return page(res, 200, `<p>Autorize a V2G a ler os eventos das agendas que você possui, usando a conta corporativa <strong>${calendar}</strong>.</p>
        <form method="post" action="/autorizar" autocomplete="off">
          <input type="hidden" name="csrf" value="${csrf}">
          <label>ID do cliente <input value="${clientId}" readonly></label>
          <label>Chave do cliente OAuth <input type="password" name="chave" autocomplete="off" required></label>
          <button>Continuar no Google</button>
        </form>`);
    }
    if (req.method === "POST" && url.pathname === "/autorizar") {
      const origem = req.headers.origin;
      const navegacaoLocal = req.headers["sec-fetch-site"] === "same-origin";
      if (origem !== origin && !((origem === "null" || !origem) && navegacaoLocal)) {
        return page(res, 403, '<p>Use esta página para iniciar o consentimento. <a href="/">Voltar ao formulário</a></p>');
      }
      let body = "";
      for await (const chunk of req) {
        body += chunk;
        if (body.length > 4096) return page(res, 413, "<p>Formulário inválido.</p>");
      }
      const form = new URLSearchParams(body);
      const secret = form.get("chave")?.trim();
      if (form.get("csrf") !== csrf || !secret) {
        return page(res, 400, '<p>Confira o cliente. <a href="/">Voltar</a></p>');
      }
      const state = randomBytes(24).toString("hex");
      pending = { secret, state };
      result = undefined;
      const params = new URLSearchParams({
        client_id: clientId, redirect_uri: callback, response_type: "code", scope,
        access_type: "offline", prompt: "consent", login_hint: calendar, state,
      });
      etapa("Pedido de consentimento enviado ao Google.");
      res.writeHead(303, { Location: `https://accounts.google.com/o/oauth2/v2/auth?${params}`,
        "Referrer-Policy": "no-referrer", "Cache-Control": "no-store",
        "Set-Cookie": `v2g_agenda_qa=${state}; HttpOnly; SameSite=Lax; Path=/; Max-Age=1800` }).end();
      return;
    }
    if (req.method === "GET" && url.pathname === "/oauth/callback") {
      if (result?.state && result.state === session && session === url.searchParams.get("state")) {
        res.writeHead(303, { Location: "/resultado", "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" }).end();
        return;
      }
      if (!pending || pending.state !== session || session !== url.searchParams.get("state")) {
        etapa("Retorno do Google fora da sessão iniciada.");
        return page(res, 400, '<p>Esta sessão expirou. <a href="/">Recomeçar</a></p>');
      }
      const { secret, state } = pending;
      pending = undefined;
      const code = url.searchParams.get("code");
      if (!code || url.searchParams.has("error")) {
        etapa("Consentimento de leitura não concedido.");
        return page(res, 400, '<p>O Google não concedeu a leitura. <a href="/">Voltar</a></p>');
      }
      const exchange = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST", signal: AbortSignal.timeout(10000), redirect: "error",
        body: new URLSearchParams({ code, client_id: clientId, client_secret: secret, redirect_uri: callback, grant_type: "authorization_code" }),
      });
      if (!exchange.ok) {
        etapa(`Troca do código recusada pelo Google (HTTP ${exchange.status}).`);
        return page(res, 400, '<p>O Google recusou a troca do código. Confira a chave do cliente. <a href="/">Voltar</a></p>');
      }
      const data = await exchange.json();
      if (data.scope !== scope || typeof data.refresh_token !== "string" || !/^[A-Za-z0-9._~+\/=-]+$/.test(data.refresh_token)) {
        etapa("Resposta do Google sem o token de leitura esperado.");
        return page(res, 400, '<p>O Google não retornou a credencial de leitura esperada. <a href="/">Voltar</a></p>');
      }
      const verified = await fetch(`https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calendar)}/events?maxResults=1&fields=accessRole`, {
        headers: { Authorization: `Bearer ${data.access_token}` }, signal: AbortSignal.timeout(10000), redirect: "error",
      });
      if (!verified.ok || (await verified.json()).accessRole !== "owner") {
        etapa(`Leitura da agenda do piloto recusada pelo Google (HTTP ${verified.status}).`);
        return page(res, 400, '<p>A conta autorizada precisa ser a proprietária da agenda corporativa indicada no formulário. <a href="/">Voltar</a></p>');
      }
      result = { token: data.refresh_token, state };
      etapa("Leitura do calendário confirmada. Token disponível na página local.");
      res.writeHead(303, { Location: "/resultado", "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" }).end();
      return;
    }
    if (req.method === "GET" && url.pathname === "/resultado" && result && result.state === session) {
      const { token } = result;
      return page(res, 200, `<h2>Leitura confirmada</h2><p>Copie o token e cole no campo <strong>Value</strong> da linha <code>V2G_AGENDA_MESA_REFRESH_TOKEN</code>, na Vercel.</p>
        <input type="password" readonly id="token" aria-label="Token de leitura" value="${token}">
        <p><button id="copiar">Copiar token</button></p><p id="aviso" role="status"></p>`,
      `document.getElementById("copiar").onclick=async()=>{const campo=document.getElementById("token");const aviso=document.getElementById("aviso");try{await navigator.clipboard.writeText(campo.value);aviso.textContent="Token copiado. Cole diretamente no QA."}catch{campo.focus();campo.select();aviso.textContent="Pressione Ctrl+C para copiar o token selecionado."}}`);
    }
    if (req.method === "GET" && url.pathname === "/resultado") {
      return page(res, 400, '<p>Abra o resultado na mesma sessão em que autorizou ou <a href="/">recomece</a>.</p>');
    }
    page(res, 404, "<p>Página indisponível.</p>");
  } catch {
    page(res, 502, '<p>Não foi possível concluir a autorização. <a href="/">Voltar</a></p>');
  }
});

export { server };
server.listen(8765, "127.0.0.1", () => etapa("Página de autorização local pronta."));
setTimeout(() => server.close(), 30 * 60 * 1000).unref();
