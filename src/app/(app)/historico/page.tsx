"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Search, History, Syringe, Calendar, Scissors, FileText } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { formatDate } from "@/lib/utils"

interface HistoryItem {
  id: string
  eventType: string
  title: string
  description: string | null
  date: string
  pet: { id: string; name: string }
}

const EVENT_ICONS: Record<string, any> = {
  vaccine: Syringe,
  consultation: FileText,
  return: Calendar,
  grooming: Scissors,
  observation: FileText,
  medication: FileText,
}

const EVENT_LABELS: Record<string, string> = {
  vaccine: "Vacina",
  consultation: "Consulta",
  return: "Retorno",
  grooming: "Banho/Tosa",
  observation: "Observação",
  medication: "Medicação",
  attachment: "Anexo",
  occurrence: "Ocorrência",
}

export default function HistoricoPage() {
  const [history, setHistory] = useState<HistoryItem[]>([])
  const [search, setSearch] = useState("")
  const [typeFilter, setTypeFilter] = useState<string>("all")
  const [loading, setLoading] = useState(true)

  useEffect(() => { fetchHistory() }, [search, typeFilter])

  async function fetchHistory() {
    try {
      const params = new URLSearchParams()
      if (search) params.append("q", search)
      if (typeFilter !== "all") params.append("type", typeFilter)
      const response = await fetch(`/api/history?${params}`)
      if (response.ok) { const data = await response.json(); setHistory(data) }
    } catch (error) { console.error("Error:", error) }
    finally { setLoading(false) }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Histórico</h1>
        <p className="text-muted-foreground">Timeline consolidado dos pets</p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Buscar..." className="pl-8" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-[180px]"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                <SelectItem value="vaccine">Vacinas</SelectItem>
                <SelectItem value="consultation">Consultas</SelectItem>
                <SelectItem value="grooming">Banho/Tosa</SelectItem>
                <SelectItem value="observation">Observações</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (<p className="text-center text-muted-foreground">Carregando...</p>) : 
           history.length === 0 ? (<p className="text-center text-muted-foreground">Nenhum registro encontrado</p>) : (
            <div className="space-y-4">
              {history.map((item) => {
                const Icon = EVENT_ICONS[item.eventType] || History
                return (
                  <div key={item.id} className="flex gap-4 rounded-lg border p-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10">
                      <Icon className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className="font-medium">{item.title}</p>
                        <Badge variant="outline">{EVENT_LABELS[item.eventType] || item.eventType}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{item.pet.name}</p>
                      {item.description && (<p className="text-sm mt-1">{item.description}</p>)}
                      <p className="text-xs text-muted-foreground mt-2">{formatDate(item.date)}</p>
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
