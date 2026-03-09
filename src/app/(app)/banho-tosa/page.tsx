"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Plus, Search, CheckCircle2, Clock, Camera, MoreHorizontal } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { toast } from "@/components/ui/use-toast"
import { GROOMING_TYPES, formatDateTime } from "@/lib/utils"

interface GroomingRecord {
  id: string
  serviceType: string
  checkInTime: string | null
  status: string
  tutorNotes: string | null
  photoBefore: string | null
  photoAfter: string | null
  pet: { id: string; name: string; species: string }
  professional: { name: string } | null
}

const STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  pending: { label: "Pendente", color: "bg-gray-100 text-gray-800" },
  checkedIn: { label: "Check-in", color: "bg-blue-100 text-blue-800" },
  inProgress: { label: "Em Andamento", color: "bg-yellow-100 text-yellow-800" },
  completed: { label: "Concluído", color: "bg-green-100 text-green-800" },
  cancelled: { label: "Cancelado", color: "bg-red-100 text-red-800" },
}

export default function BanhoTosaPage() {
  const [records, setRecords] = useState<GroomingRecord[]>([])
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [loading, setLoading] = useState(true)

  useEffect(() => { fetchRecords() }, [search, statusFilter])

  async function fetchRecords() {
    try {
      const params = new URLSearchParams()
      if (search) params.append("q", search)
      if (statusFilter !== "all") params.append("status", statusFilter)
      const response = await fetch(`/api/grooming?${params}`)
      if (response.ok) { const data = await response.json(); setRecords(data) }
    } catch (error) { console.error("Error:", error) }
    finally { setLoading(false) }
  }

  async function updateStatus(id: string, status: string) {
    try {
      const response = await fetch(`/api/grooming/${id}`, {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      })
      if (response.ok) { toast({ title: "Status atualizado", variant: "success" }); fetchRecords() }
    } catch (error) { toast({ title: "Erro ao atualizar", variant: "destructive" }) }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Banho e Tosa</h1>
          <p className="text-muted-foreground">Gerencie os serviços de estética pet</p>
        </div>
        <Link href="/banho-tosa/novo">
          <Button><Plus className="mr-2 h-4 w-4" />Novo Serviço</Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Buscar por pet..." className="pl-8" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                <SelectItem value="pending">Pendentes</SelectItem>
                <SelectItem value="checkedIn">Check-in</SelectItem>
                <SelectItem value="inProgress">Em Andamento</SelectItem>
                <SelectItem value="completed">Concluídos</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (<p className="text-center text-muted-foreground">Carregando...</p>) : 
           records.length === 0 ? (<p className="text-center text-muted-foreground">Nenhum serviço encontrado</p>) : (
            <div className="space-y-4">
              {records.map((record) => {
                const status = STATUS_CONFIG[record.status]
                const serviceType = GROOMING_TYPES.find((t) => t.value === record.serviceType)
                return (
                  <div key={record.id} className="flex items-start justify-between rounded-lg border p-4">
                    <div className="flex gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-xl">
                        {record.pet.species === "dog" ? "🐕" : record.pet.species === "cat" ? "🐈" : "🐾"}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-medium">{record.pet.name}</p>
                          <Badge className={status?.color}>{status?.label}</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{serviceType?.label || record.serviceType}</p>
                        <div className="flex flex-wrap gap-3 text-xs text-muted-foreground mt-1">
                          {record.checkInTime && (<span>Entrada: {formatDateTime(record.checkInTime)}</span>)}
                          {record.professional && (<span>Prof: {record.professional.name}</span>)}
                          {record.photoBefore && (<span className="flex items-center gap-1"><Camera className="h-3 w-3" />Foto antes</span>)}
                          {record.photoAfter && (<span className="flex items-center gap-1"><Camera className="h-3 w-3" />Foto depois</span>)}
                        </div>
                      </div>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild><Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild><Link href={`/banho-tosa/${record.id}`}>Ver detalhes</Link></DropdownMenuItem>
                        <DropdownMenuItem onClick={() => updateStatus(record.id, "checkedIn")}><CheckCircle2 className="mr-2 h-4 w-4" />Check-in</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => updateStatus(record.id, "inProgress")}><Clock className="mr-2 h-4 w-4" />Iniciar</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => updateStatus(record.id, "completed")}><CheckCircle2 className="mr-2 h-4 w-4" />Concluir</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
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
