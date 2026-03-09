"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Plus, Search, AlertTriangle, CheckCircle2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { toast } from "@/components/ui/use-toast"
import { formatDate, VACCINE_STATUS_LABELS } from "@/lib/utils"

interface VaccineRecord {
  id: string
  applicationDate: string
  nextDoseDate: string | null
  batch: string | null
  manufacturer: string | null
  notes: string | null
  status: string
  pet: { id: string; name: string }
  vaccineType: { name: string }
}

export default function VacinasPage() {
  const [records, setRecords] = useState<VaccineRecord[]>([])
  const [search, setSearch] = useState("")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchRecords()
  }, [search])

  async function fetchRecords() {
    try {
      const response = await fetch(`/api/vaccines?q=${encodeURIComponent(search)}`)
      if (response.ok) {
        const data = await response.json()
        setRecords(data)
      }
    } catch (error) {
      console.error("Error fetching vaccines:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Vacinação</h1>
          <p className="text-muted-foreground">Controle de vacinas aplicadas e próximas doses</p>
        </div>
        <Link href="/vacinas/novo">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Registrar Vacina
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Buscar Registros</CardTitle>
          <div className="relative">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por pet ou tipo de vacina..."
              className="pl-8"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-center text-muted-foreground">Carregando...</p>
          ) : records.length === 0 ? (
            <p className="text-center text-muted-foreground">Nenhum registro encontrado</p>
          ) : (
            <div className="space-y-4">
              {records.map((record) => {
                const status = VACCINE_STATUS_LABELS[record.status]
                return (
                  <div key={record.id} className="flex items-center justify-between rounded-lg border p-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-medium">{record.pet.name}</p>
                        <Badge className={status?.color || "bg-gray-100"}>
                          {status?.label}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {record.vaccineType.name}
                      </p>
                      <div className="flex flex-wrap gap-3 text-xs text-muted-foreground mt-1">
                        <span>Aplicada: {formatDate(record.applicationDate)}</span>
                        {record.nextDoseDate && (
                          <span>Próxima: {formatDate(record.nextDoseDate)}</span>
                        )}
                        {record.batch && <span>Lote: {record.batch}</span>}
                        {record.manufacturer && <span>Fab: {record.manufacturer}</span>}
                      </div>
                    </div>
                    <Link href={`/vacinas/${record.id}`}>
                      <Button variant="ghost" size="sm">
                        Editar
                      </Button>
                    </Link>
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
