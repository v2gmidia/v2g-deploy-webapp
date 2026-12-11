import { notFound, redirect } from "next/navigation";

export const dynamic = "force-dynamic";
export const metadata = { title: "Relatórios do Google Ads · Mesa do gestor — V2G" };

export default async function RelatoriosGooglePage() {
  if (process.env.NODE_ENV !== "development") notFound();
  redirect("/exemplo/mesa-gestor");
}
