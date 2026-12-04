import { NextRequest, NextResponse } from "next/server";
import {
  concluirConsentimentoDaAgendaQA, configuracaoDaAgendaQA, COOKIE_AGENDA_QA,
  ORIGEM_AGENDA_QA, PAGINA_AGENDA_QA, sessaoDaAgendaQA, verificadorDoConsentimentoDaAgendaQA,
} from "@/lib/agencia/agenda-da-mesa-google-qa";

function retornar(estado: string) {
  const url = new URL(PAGINA_AGENDA_QA, ORIGEM_AGENDA_QA);
  url.searchParams.set("estado", estado);
  const resposta = NextResponse.redirect(url, { status: 303, headers: { "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" } });
  resposta.cookies.set(COOKIE_AGENDA_QA, "", { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 0 });
  return resposta;
}

export async function GET(request: NextRequest) {
  const config = configuracaoDaAgendaQA();
  if (!config || request.nextUrl.origin !== ORIGEM_AGENDA_QA) return new NextResponse(null, { status: 404 });
  try {
    if (!(await sessaoDaAgendaQA(config))) return retornar("sessao");
    const params = request.nextUrl.searchParams;
    const state = params.get("state");
    const cookie = request.cookies.get(COOKIE_AGENDA_QA)?.value;
    const verifier = state && cookie && verificadorDoConsentimentoDaAgendaQA(config, cookie, state);
    if (!verifier) return retornar("sessao");
    if (params.has("error")) return retornar("cancelada");
    const codigo = params.get("code");
    if (!codigo) return retornar("falhou");
    return retornar(await concluirConsentimentoDaAgendaQA(config, codigo, verifier));
  } catch {
    return retornar("falhou");
  }
}
