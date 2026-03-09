"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Plus, Calendar, Clock, User, PawPrint, MoreHorizontal, Check, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { toast } from "@/components/ui/use-toast"
import { formatDate, APPOINTMENT_TYPES, APPOINTMENT_STATUS } from "@/lib/utils"
import { addDays, startOfWeek, endOfWeek, startOfMonth, endOfMonth, format, isSameDay } from "date-fns"
import { ptBR } from "date-fns/locale"

interface Appointment {
  id: string
  date: string
  startTime: string
  endTime: string | null
  type: string
  status: string
  notes: string | null
  pet: { id: string; name: string }
  tutor: { id: string; name: string }
  service: { name: string } | null
  professional: { name: string } | null
}

export default function AgendaPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [view, setView] = useState<"day" | "week" | "month">("day")
  const [currentDate, setCurrentDate] = useState(new Date())
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAppointments()
  }, [view, currentDate])

  async function fetchAppointments() {
    try {
      let start, end
      if (view === "day") {
        start = currentDate
        end = currentDate
      } else if (view === "week") {
        start = startOfWeek(currentDate, { weekStartsOn: 1 })
        end = endOfWeek(currentDate, { weekStartsOn: 1 })
      } else {
        start = startOfMonth(currentDate)
        end = endOfMonth(currentDate)
      }

      const response = await fetch(
        `/api/appointments?start=${format(start, "yyyy-MM-dd")}&end=${format(end, "yyyy-MM-dd")}`
      )
      if (response.ok) {
        const data = await response.json()
        setAppointments(data)
      }
    } catch (error) {
      console.error("Error fetching appointments:", error)
    } finally {
      setLoading(false)
    }
  }

  async function updateStatus(id: string, status: string) {
    try {
      const response = await fetch(`/api/appointments/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      })
      if (response.ok) {
        toast({ title: "Status atualizado", variant: "success" })
        fetchAppointments()
      }
    } catch (error) {
      toast({ title: "Erro ao atualizar", variant: "destructive" })
    }
  }

  const filteredAppointments = appointments.filter((a) => {
    if (view === "day") return isSameDay(new Date(a.date), currentDate)
    return true
  })

  const statusConfig = APPOINTMENT_STATUS.find((s) => s.value) || { color: "bg-gray-100 text-gray-800" }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Agenda</h1>
          <p className="text-muted-foreground">Gerencie os agendamentos da sua operação</p>
        </div>
        <Link href="/agenda/novo">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Novo Agendamento
          </Button>
        </Link>
      </div>

      <div className="flex items-center gap-4">
        <Select value={view} onValueChange={(v) => setView(v as any)}>
          <SelectTrigger className="w-[140px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="day">Dia</SelectItem>
            <SelectItem value="week">Semana</SelectItem>
            <SelectItem value="month">Mês</SelectItem>
          </SelectContent>
        </Select>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => setCurrentDate(addDays(currentDate, view === "day" ? -1 : view === "week" ? -7 : -30))}
          >
            ←
          </Button>
          <span className="min-w-[150px] text-center font-medium">
            {format(currentDate, "dd 'de' MMMM", { locale: ptBR })}
          </span>
          <Button
            variant="outline"
            onClick={() => setCurrentDate(addDays(currentDate, view === "day" ? 1 : view === "week" ? 7 : 30))}
          >
            →
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>
            {view === "day" && `Agendamentos do Dia`}
            {view === "week" && `Agendamentos da Semana`}
            {view === "month" && `Agendamentos do Mês`}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-center text-muted-foreground">Carregando...</p>
          ) : filteredAppointments.length === 0 ? (
            <p className="text-center text-muted-foreground">Nenhum agendamento encontrado</p>
          ) : (
            <div className="space-y-3">
              {filteredAppointments
                .sort((a, b) => a.startTime.localeCompare(b.startTime))
                .map((appointment) => {
                  const status = APPOINTMENT_STATUS.find((s) => s.value === appointment.status)
                  const type = APPOINTMENT_TYPES.find((t) => t.value === appointment.type)
                  return (
                    <div
                      key={appointment.id}
                      className="flex items-center justify-between rounded-lg border p-4"
                    >
                      <div className="flex items-center gap-4">
                        <div className="text-center min-w-[60px]">
                          <p className="font-bold">{appointment.startTime}</p>
                          <p className="text-xs text-muted-foreground">
                            {appointment.endTime || "--:--"}
                          </p>
                        </div>
                        <div className="h-10 w-px bg-border" />
                        <div>
                          <div className="flex items-center gap-2">
                            <PawPrint className="h-4 w-4 text-muted-foreground" />
                            <p className="font-medium">{appointment.pet.name}</p>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            <User className="inline h-3 w-3 mr-1" />
                            {appointment.tutor.name}
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge className={status?.color || "bg-gray-100"}>
                              {status?.label}
                            </Badge>
                            <span className="text-xs text-muted-foreground">
                              {type?.label || appointment.type}
                            </span>
                            {appointment.professional && (
                              <span className="text-xs text-muted-foreground">
                                • {appointment.professional.name}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild>
                            <Link href={`/agenda/${appointment.id}`}>
                              <Clock className="mr-2 h-4 w-4" />
                              Editar
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => updateStatus(appointment.id, "confirmed")}>
                            <Check className="mr-2 h-4 w-4" />
                            Confirmar
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => updateStatus(appointment.id, "completed")}>
                            <Check className="mr-2 h-4 w-4" />
                            Concluir
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => updateStatus(appointment.id, "cancelled")}>
                            <X className="mr-2 h-4 w-4" />
                            Cancelar
                          </DropdownMenuItem>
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
