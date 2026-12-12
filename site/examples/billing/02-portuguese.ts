import type { Html } from "effect/ui/html"
import { Billing, type BillingLabels } from "#ui/billing"

export const meta = {
  title: "In Portuguese",
  about: "Pass `labels` and `locale` together: the words come from `labels`, and prices, counts and dates from `Intl` in `pt-BR`, such as `R$ 4,00`."
}

const labels: BillingLabels = {
  currentPlan: "Plano atual",
  free: "Gratuito",
  perLearnerMonth: "por aluno por mês",
  renews: ({ date }) => `Renova em ${date}`,
  upgrade: "Mudar de plano",
  manage: "Gerenciar pagamento",
  usage: "Uso",
  usageOf: ({ limit, used }) => `${used} de ${limit}`,
  usageAtLimit: ({ limit, used }) => `${used} de ${limit}, limite atingido`,
  usageNoLimit: ({ used }) => `${used}, sem limite`,
  nearLimit: ({ label, limit, used }) => `${label}: você está usando ${used} de ${limit}`,
  nearLimitDetail: "Você está perto do limite do seu plano. Mude de plano para ter mais espaço.",
  atLimit: ({ label, limit, used }) => `${label}: você atingiu o limite, ${used} de ${limit}`,
  atLimitDetail: "Nada mais pode ser adicionado até você mudar de plano.",
  invoices: "Faturas",
  noInvoices: "Nenhuma fatura ainda.",
  date: "Data",
  amount: "Valor",
  status: "Situação",
  file: "Fatura",
  statuses: { paid: "Paga", open: "Em aberto", failed: "Pagamento recusado" },
  download: "Baixar",
  downloadInvoice: ({ date }) => `Baixar a fatura de ${date}`
}

export default <Msg>(h: Html.H<Msg>) =>
  h.div.class("w-full max-w-3xl").attr("lang", "pt-BR").children(
    Billing(h, {
      key: "example-portuguese",
      locale: "pt-BR",
      labels,
      plan: { name: "Equipe", price: { amount: 4, currency: "BRL", per: "learner-month" }, renews: new Date(2027, 2, 1) },
      usage: [
        { label: "Alunos ativos", used: 25, limit: 25 },
        { label: "Cursos", used: 1, limit: 3 }
      ],
      invoices: [
        { id: "fat-11", date: new Date(2026, 10, 1), amount: 100, currency: "BRL", status: "failed", href: "#fatura-11" },
        { id: "fat-10", date: new Date(2026, 9, 1), amount: 96, currency: "BRL", status: "paid", href: "#fatura-10" }
      ]
    })
  )
