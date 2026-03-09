"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Plus, Search, Phone, Mail, MapPin, MoreHorizontal, Pencil, Trash2, PawPrint } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { toast } from "@/components/ui/use-toast"
import { formatPhone } from "@/lib/utils"

interface Tutor {
  id: string
  name: string
  phone: string | null
  whatsapp: string | null
  email: string | null
  city: string | null
  state: string | null
  active: boolean
  _count?: { petTutors: number }
}

export default function TutorsPage() {
  const [tutors, setTutors] = useState<Tutor[]>([])
  const [search, setSearch] = useState("")
  const [loading, setLoading] = useState(true)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const router = useRouter()

  useEffect(() => {
    fetchTutors()
  }, [search])

  async function fetchTutors() {
    try {
      const response = await fetch(`/api/tutors?q=${encodeURIComponent(search)}`)
      if (response.ok) {
        const data = await response.json()
        setTutors(data)
      }
    } catch (error) {
      console.error("Error fetching tutors:", error)
    } finally {
      setLoading(false)
    }
  }

  async function handleDelete() {
    if (!deleteId) return
    try {
      const response = await fetch(`/api/tutors/${deleteId}`, { method: "DELETE" })
      if (response.ok) {
        toast({ title: "Tutor excluído com sucesso", variant: "success" })
        fetchTutors()
      } else {
        toast({ title: "Erro ao excluir tutor", variant: "destructive" })
      }
    } catch (error) {
      toast({ title: "Erro ao excluir tutor", variant: "destructive" })
    } finally {
      setDeleteId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Tutores</h1>
          <p className="text-muted-foreground">Gerencie os responsáveis pelos pets</p>
        </div>
        <Link href="/tutores/novo">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Novo Tutor
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Buscar Tutores</CardTitle>
          <div className="relative">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por nome, telefone ou pet..."
              className="pl-8"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-center text-muted-foreground">Carregando...</p>
          ) : tutors.length === 0 ? (
            <p className="text-center text-muted-foreground">Nenhum tutor encontrado</p>
          ) : (
            <div className="space-y-4">
              {tutors.map((tutor) => (
                <div
                  key={tutor.id}
                  className="flex items-center justify-between rounded-lg border p-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <p className="font-medium">{tutor.name}</p>
                      {!tutor.active && (
                        <Badge variant="secondary">Inativo</Badge>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
                      {tutor.phone && (
                        <span className="flex items-center gap-1">
                          <Phone className="h-3 w-3" />
                          {formatPhone(tutor.phone)}
                        </span>
                      )}
                      {tutor.whatsapp && tutor.whatsapp !== tutor.phone && (
                        <span className="flex items-center gap-1">
                          <Phone className="h-3 w-3" />
                          WhatsApp: {formatPhone(tutor.whatsapp)}
                        </span>
                      )}
                      {tutor.email && (
                        <span className="flex items-center gap-1">
                          <Mail className="h-3 w-3" />
                          {tutor.email}
                        </span>
                      )}
                      {(tutor.city || tutor.state) && (
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {tutor.city}{tutor.city && tutor.state && ", "}{tutor.state}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <PawPrint className="h-3 w-3" />
                      {tutor._count?.petTutors || 0} pet(s) vinculado(s)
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
                        <Link href={`/tutores/${tutor.id}`}>
                          <Pencil className="mr-2 h-4 w-4" />
                          Editar
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="text-red-600"
                        onClick={() => setDeleteId(tutor.id)}
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Excluir
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmar exclusão</DialogTitle>
            <DialogDescription>
              Tem certeza que deseja excluir este tutor? Esta ação não pode ser desfeita.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteId(null)}>
              Cancelar
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              Excluir
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
