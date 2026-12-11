import assert from "node:assert/strict";
import { test } from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ambienteTs } from "./test-utils/ts-isolado.mjs";

const origin = "https://qa.example.invalid";
const link = `${origin}/auth/confirmar?token_hash=pkce_amostra&type=email&next=%2Fconta`;

function preparar({ rejeitar = false } = {}) {
  const chamadas = [];
  const transmissao = new Map();
  const redirect = (url, status) => ({
    url: String(url), status, headers: new Headers(),
    cookies: { set: (nome, valor, opcoes) => transmissao.set(nome, { value: valor, ...opcoes }) },
  });
  const ambiente = ambienteTs({ ports: {
    "next/server": { NextResponse: { redirect } },
    "next/headers": { cookies: async () => ({ has: nome => transmissao.has(nome) }) },
    "@/components/ui/EntradaEditorial": { EntradaEditorial: ({ children }) => React.createElement("main", null, children) },
    "@/lib/supabase/server": { createClient: async () => ({ auth: {
      verifyOtp: async dados => {
        chamadas.push(["verificar", dados.type]);
        return { data: { user: rejeitar ? null : { id: "qa-ficticio" } }, error: rejeitar ? { code: "otp_expired" } : null };
      },
    } }) },
    "@/lib/auth-errors": { registrarErroAuth() {} },
    "@/lib/contratacao/vincular": { vincularComprasAprovadas: async () => chamadas.push(["vincular"]) },
  } });
  const rota = ambiente.load("app/auth/confirmar/route.ts");
  const tela = ambiente.load("app/auth/confirmar-email/page.tsx").default;
  const abrir = async (url = link) => new URL((await rota.GET({ url })).url);
  const postar = async (id, remetente = origin, cookies = transmissao) => {
    const form = new FormData();
    if (id) form.set("id", id);
    return rota.POST({ url: `${origin}/auth/confirmar`, headers: new Headers({ origin: remetente }),
      formData: async () => form, cookies });
  };
  return { chamadas, transmissao, rota, tela, abrir, postar };
}

test("abrir e seguir o link duas vezes não confirma; a tela envia somente um identificador no POST", async () => {
  const ensaio = preparar();
  const primeira = await ensaio.rota.GET({ url: link });
  const segunda = await ensaio.abrir();
  assert.equal(primeira.headers.get("cache-control"), "private, no-store");
  assert.equal(primeira.headers.get("referrer-policy"), "no-referrer");
  assert.equal(segunda.pathname, "/auth/confirmar-email");
  assert.notEqual(new URL(primeira.url).search, segunda.search);
  assert.doesNotMatch(primeira.url, /pkce_amostra|token_hash/);
  const id = segunda.searchParams.get("id");
  const cookie = ensaio.transmissao.get(`v2g_confirma_email_${id}`);
  assert.equal(cookie.httpOnly, true);
  assert.equal(cookie.secure, true);
  assert.equal(cookie.path, "/auth");
  const html = renderToStaticMarkup(await ensaio.tela({ searchParams: Promise.resolve({ id }) }));
  assert.match(html, /method="post"/);
  assert.match(html, /Confirmar meu e-mail/);
  assert.doesNotMatch(html, /pkce_amostra|token_hash/);
  assert.deepEqual(ensaio.chamadas, []);
  const resposta = await ensaio.postar(id);
  assert.equal(resposta.status, 303);
  assert.equal(resposta.url, `${origin}/conta`);
  assert.equal(ensaio.transmissao.get(`v2g_confirma_email_${id}`).maxAge, 0);
  assert.deepEqual(ensaio.chamadas, [["verificar", "email"], ["vincular"]]);
});

test("POST de outra origem ou sem o cookie não consome o link", async () => {
  const ensaio = preparar();
  const destino = await ensaio.abrir();
  const id = destino.searchParams.get("id");
  assert.equal((await ensaio.postar(id, "https://outro.example.invalid")).url, `${origin}/auth/confirmar-email`);
  assert.equal((await ensaio.postar(id, origin, new Map())).url, `${origin}/auth/confirmar-email`);
  assert.equal((await ensaio.postar("../a")).url, `${origin}/auth/confirmar-email`);
  assert.deepEqual(ensaio.chamadas, []);
});

test("signup legado aceita token, restringe destino e explica link indisponível", async () => {
  const ensaio = preparar();
  const destino = await ensaio.abrir(`${origin}/auth/confirmar?token=amostra&type=signup&next=https://fora.example.invalid`);
  assert.equal((await ensaio.postar(destino.searchParams.get("id"))).url, `${origin}/inicio`);

  const falha = preparar({ rejeitar: true });
  const id = (await falha.abrir()).searchParams.get("id");
  assert.equal((await falha.postar(id)).url, `${origin}/auth/confirmar-email`);
  assert.deepEqual(falha.chamadas, [["verificar", "email"]]);
  const tela = renderToStaticMarkup(await falha.tela({ searchParams: Promise.resolve({}) }));
  assert.match(tela, /Confira o link de confirmação/);
  assert.match(tela, /Ir para o login/);
  assert.doesNotMatch(tela, /method="post"/);
});
