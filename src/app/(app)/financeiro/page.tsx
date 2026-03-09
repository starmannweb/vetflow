"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Plus, Search, DollarSign, TrendingUp, CreditCard } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "@/components/ui/use-toast"
import { formatCurrency, formatDate, PAYMENT_STATUS, PAYMENT_METHODS } from "@/lib/utils"

interface Payment {
  id: string
  description: string
  grossAmount: number
  discount: number
  finalAmount: number
  paymentMethod: string | null
  dueDate: string | null
  paymentDate: string | null
  status: string
  pet: { name: string } | null
  tutor: { name: string } | null
}

export default function FinanceiroPage() {
  const [payments, setPayments] = useState<Payment[]>([])
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [stats, setStats] = useState({ total: 0, paid: 0, pending: 0, overdue: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => { fetchPayments() }, [search, statusFilter])

  async function fetchPayments() {
    try {
      const params = new URLSearchParams()
      if (search) params.append("q", search)
      if (statusFilter !== "all") params.append("status", statusFilter)
      const response = await fetch(`/api/payments?${params}`)
      if (response.ok) {
        const data = await response.json()
        setPayments(data.payments)
        setStats(data.stats)
      }
    } catch (error) { console.error("Error:", error) }
    finally { setLoading(false) }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Financeiro</h1>
          <p className="text-muted-foreground">Controle de receitas e pagamentos</p>
        </div>
        <Link href="/financeiro/novo">
          <Button><Plus className="mr-2 h-4 w-4" />Novo Lançamento</Button>
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Total</CardTitle></CardHeader>
          <CardContent><div className="text-2xl font-bold">{formatCurrency(stats.total)}</div></CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-green-600">Recebido</CardTitle></CardHeader>
          <CardContent><div className="text-2xl font-bold text-green-600">{formatCurrency(stats.paid)}</div></CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-yellow-600">Pendente</CardTitle></CardHeader>
          <CardContent><div className="text-2xl font-bold text-yellow-600">{formatCurrency(stats.pending)}</div></CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-red-600">Vencido</CardTitle></CardHeader>
          <CardContent><div className="text-2xl font-bold text-red-600">{formatCurrency(stats.overdue)}</div></CardContent></Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Buscar..." className="pl-8" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                <SelectItem value="pending">Pendentes</SelectItem>
                <SelectItem value="paid">Pagos</SelectItem>
                <SelectItem value="overdue">Vencidos</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (<p className="text-center text-muted-foreground">Carregando...</p>) : 
           payments.length === 0 ? (<p className="text-center text-muted-foreground">Nenhum lançamento encontrado</p>) : (
            <div className="space-y-3">
              {payments.map((payment) => {
                const status = PAYMENT_STATUS.find((s) => s.value === payment.status)
                const method = PAYMENT_METHODS.find((m) => m.value === payment.paymentMethod)
                return (
                  <div key={payment.id} className="flex items-center justify-between rounded-lg border p-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-medium">{payment.description}</p>
                        <Badge className={status?.color || "bg-gray-100"}>{status?.label}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {payment.pet?.name} • {payment.tutor?.name}
                      </p>
                      <div className="flex flex-wrap gap-2 text-xs text-muted-foreground mt-1">
                        {payment.dueDate && (<span>Venc: {formatDate(payment.dueDate)}</span>)}
                        {payment.paymentDate && (<span>Pago: {formatDate(payment.paymentDate)}</span>)}
                        {method && (<span>{method.label}</span>)}
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold">{formatCurrency(payment.finalAmount)}</p>
                      {payment.discount > 0 && (
                        <p className="text-xs text-muted-foreground">Desc: {formatCurrency(payment.discount)}</p>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
