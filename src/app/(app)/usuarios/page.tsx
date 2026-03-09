"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Plus, Search, UserCog, Shield, MoreHorizontal, Pencil, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { toast } from "@/components/ui/use-toast"
import { ROLES } from "@/lib/utils"

interface User {
  id: string
  name: string
  email: string
  role: string
  phone: string | null
  active: boolean
}

export default function UsuariosPage() {
  const [users, setUsers] = useState<User[]>([])
  const [search, setSearch] = useState("")
  const [loading, setLoading] = useState(true)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  useEffect(() => { fetchUsers() }, [search])

  async function fetchUsers() {
    try {
      const response = await fetch(`/api/users?q=${encodeURIComponent(search)}`)
      if (response.ok) { const data = await response.json(); setUsers(data) }
    } catch (error) { console.error("Error:", error) }
    finally { setLoading(false) }
  }

  async function handleDelete() {
    if (!deleteId) return
    try {
      const response = await fetch(`/api/users/${deleteId}`, { method: "DELETE" })
      if (response.ok) {
        toast({ title: "Usuário excluído", variant: "success" })
        fetchUsers()
      } else { toast({ title: "Erro ao excluir", variant: "destructive" }) }
    } catch (error) { toast({ title: "Erro ao excluir", variant: "destructive" }) }
    finally { setDeleteId(null) }
  }

  async function toggleActive(id: string, active: boolean) {
    try {
      const response = await fetch(`/api/users/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !active }),
      })
      if (response.ok) { toast({ title: "Status atualizado", variant: "success" }); fetchUsers() }
    } catch (error) { toast({ title: "Erro ao atualizar", variant: "destructive" }) }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Usuários</h1>
          <p className="text-muted-foreground">Gerencie a equipe e permissões de acesso</p>
        </div>
        <Link href="/usuarios/novo">
          <Button><Plus className="mr-2 h-4 w-4" />Novo Usuário</Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <div className="relative">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Buscar usuários..." className="pl-8" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (<p className="text-center text-muted-foreground">Carregando...</p>) : 
           users.length === 0 ? (<p className="text-center text-muted-foreground">Nenhum usuário encontrado</p>) : (
            <div className="space-y-3">
              {users.map((user) => {
                const role = ROLES.find((r) => r.value === user.role)
                return (
                  <div key={user.id} className="flex items-center justify-between rounded-lg border p-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                        <UserCog className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-medium">{user.name}</p>
                          {!user.active && <Badge variant="secondary">Inativo</Badge>}
                        </div>
                        <p className="text-sm text-muted-foreground">{user.email}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline">{role?.label || user.role}</Badge>
                          {user.phone && <span className="text-xs text-muted-foreground">{user.phone}</span>}
                        </div>
                      </div>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild><Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild><Link href={`/usuarios/${user.id}`}><Pencil className="mr-2 h-4 w-4" />Editar</Link></DropdownMenuItem>
                        <DropdownMenuItem onClick={() => toggleActive(user.id, user.active)}>
                          {user.active ? "Desativar" : "Ativar"}
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-red-600" onClick={() => setDeleteId(user.id)}>
                          <Trash2 className="mr-2 h-4 w-4" />Excluir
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

      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmar exclusão</DialogTitle>
            <DialogDescription>Tem certeza que deseja excluir este usuário?</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteId(null)}>Cancelar</Button>
            <Button variant="destructive" onClick={handleDelete}>Excluir</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
