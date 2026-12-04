import { NextRequest, NextResponse } from "next/server";
import {
  configuracaoDaAgendaQA, COOKIE_AGENDA_QA, DURACAO_CONSENTIMENTO_S,
  iniciarConsentimentoDaAgendaQA, ORIGEM_AGENDA_QA, sessaoDaAgendaQA,
} from "@/lib/agencia/agenda-da-mesa-google-qa";

export async function POST(request: NextRequest) {
  const config = configuracaoDaAgendaQA();
  if (!config || request.nextUrl.origin !== ORIGEM_AGENDA_QA || request.headers.get("origin") !== ORIGEM_AGENDA_QA
    || !(await sessaoDaAgendaQA(config))) return new NextResponse(null, { status: 404 });
  const { url, cookie } = iniciarConsentimentoDaAgendaQA(config);
  const resposta = NextResponse.redirect(url, { status: 303, headers: { "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" } });
  resposta.cookies.set(COOKIE_AGENDA_QA, cookie, {
    httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: DURACAO_CONSENTIMENTO_S,
  });
  return resposta;
}
