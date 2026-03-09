"use client"

import { useState, useEffect } from "react"
import { Building2, Phone, Mail, MapPin, Save } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { toast } from "@/components/ui/use-toast"

interface Company {
  id: string
  tradeName: string
  legalName: string | null
  cnpj: string | null
  phone: string | null
  whatsapp: string | null
  email: string | null
  address: string | null
  city: string | null
  state: string | null
  zipCode: string | null
  operationType: string | null
  vaccineAlertDays: number
}

export default function EmpresaPage() {
  const [company, setCompany] = useState<Company | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetchCompany()
  }, [])

  async function fetchCompany() {
    try {
      const response = await fetch("/api/company")
      if (response.ok) {
        const data = await response.json()
        setCompany(data)
      }
    } catch (error) { console.error("Error:", error) }
    finally { setLoading(false) }
  }

  async function handleSave() {
    if (!company) return
    setSaving(true)
    try {
      const response = await fetch("/api/company", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(company),
      })
      if (response.ok) {
        toast({ title: "Dados salvos com sucesso", variant: "success" })
      } else {
        toast({ title: "Erro ao salvar", variant: "destructive" })
      }
    } catch (error) {
      toast({ title: "Erro ao salvar", variant: "destructive" })
    } finally {
      setSaving(false)
    }
  }

  if (loading || !company) return <p className="text-center">Carregando...</p>

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dados da Empresa</h1>
        <p className="text-muted-foreground">Configure as informações da sua clínica ou pet shop</p>
      </div>

      <Card>
        <CardHeader><CardTitle>Informações Básicas</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Nome Fantasia</Label>
              <Input value={company.tradeName} onChange={(e) => setCompany({...company, tradeName: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label>Razão Social</Label>
              <Input value={company.legalName || ""} onChange={(e) => setCompany({...company, legalName: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label>CNPJ</Label>
              <Input value={company.cnpj || ""} onChange={(e) => setCompany({...company, cnpj: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label>Tipo de Operação</Label>
              <Input value={company.operationType || ""} onChange={(e) => setCompany({...company, operationType: e.target.value})} placeholder="clínica, petshop, híbrido" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Contato</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Telefone</Label>
              <Input value={company.phone || ""} onChange={(e) => setCompany({...company, phone: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label>WhatsApp</Label>
              <Input value={company.whatsapp || ""} onChange={(e) => setCompany({...company, whatsapp: e.target.value})} />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label>E-mail</Label>
              <Input value={company.email || ""} onChange={(e) => setCompany({...company, email: e.target.value})} />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Endereço</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2 md:col-span-2">
              <Label>Endereço</Label>
              <Input value={company.address || ""} onChange={(e) => setCompany({...company, address: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label>Cidade</Label>
              <Input value={company.city || ""} onChange={(e) => setCompany({...company, city: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label>Estado</Label>
              <Input value={company.state || ""} onChange={(e) => setCompany({...company, state: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label>CEP</Label>
              <Input value={company.zipCode || ""} onChange={(e) => setCompany({...company, zipCode: e.target.value})} />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Configurações</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-2 max-w-xs">
            <Label>Alerta de Vacina (dias antes)</Label>
            <Input 
              type="number" 
              value={company.vaccineAlertDays} 
              onChange={(e) => setCompany({...company, vaccineAlertDays: parseInt(e.target.value)})} 
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={saving}>
          <Save className="mr-2 h-4 w-4" />
          {saving ? "Salvando..." : "Salvar Alterações"}
        </Button>
      </div>
    </div>
  )
}
