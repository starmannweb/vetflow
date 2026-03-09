"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Plus, Search, Syringe, Calendar, User } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { toast } from "@/components/ui/use-toast"
import { formatDate, calculateAge, SPECIES_OPTIONS, SEX_OPTIONS } from "@/lib/utils"

interface Pet {
  id: string
  name: string
  species: string
  breed: string | null
  sex: string | null
  birthDate: string | null
  photo: string | null
  active: boolean
  petTutors: { tutor: { id: string; name: string } }[]
}

export default function PetsPage() {
  const [pets, setPets] = useState<Pet[]>([])
  const [search, setSearch] = useState("")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchPets()
  }, [search])

  async function fetchPets() {
    try {
      const response = await fetch(`/api/pets?q=${encodeURIComponent(search)}`)
      if (response.ok) {
        const data = await response.json()
        setPets(data)
      }
    } catch (error) {
      console.error("Error fetching pets:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Pets</h1>
          <p className="text-muted-foreground">Gerencie os animais cadastrados</p>
        </div>
        <Link href="/pets/novo">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Novo Pet
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Buscar Pets</CardTitle>
          <div className="relative">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por nome, raça ou microchip..."
              className="pl-8"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-center text-muted-foreground">Carregando...</p>
          ) : pets.length === 0 ? (
            <p className="text-center text-muted-foreground">Nenhum pet encontrado</p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {pets.map((pet) => (
                <Link key={pet.id} href={`/pets/${pet.id}`}>
                  <Card className="cursor-pointer transition-colors hover:bg-accent">
                    <CardContent className="p-4">
                      <div className="flex items-start gap-4">
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-xl">
                          {pet.species === "dog" ? "🐕" : pet.species === "cat" ? "🐈" : "🐾"}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="font-medium truncate">{pet.name}</p>
                            {!pet.active && <Badge variant="secondary">Inativo</Badge>}
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {SPECIES_OPTIONS.find((s) => s.value === pet.species)?.label}
                            {pet.breed && ` • ${pet.breed}`}
                          </p>
                          {pet.birthDate && (
                            <p className="text-xs text-muted-foreground">
                              {calculateAge(pet.birthDate)}
                            </p>
                          )}
                          <p className="text-sm text-muted-foreground mt-1 truncate">
                            <User className="inline h-3 w-3 mr-1" />
                            {pet.petTutors.map((pt) => pt.tutor.name).join(", ")}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
