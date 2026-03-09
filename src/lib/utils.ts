import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: Date | string): string {
  return new Date(date).toLocaleDateString("pt-BR")
}

export function formatDateTime(date: Date | string): string {
  return new Date(date).toLocaleString("pt-BR")
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value)
}

export function formatPhone(phone: string): string {
  const cleaned = phone.replace(/\D/g, "")
  if (cleaned.length === 11) {
    return `(${cleaned.slice(0, 2)}) ${cleaned.slice(2, 7)}-${cleaned.slice(7)}`
  }
  if (cleaned.length === 10) {
    return `(${cleaned.slice(0, 2)}) ${cleaned.slice(2, 6)}-${cleaned.slice(6)}`
  }
  return phone
}

export function calculateAge(birthDate: Date | string): string {
  const birth = new Date(birthDate)
  const now = new Date()
  const years = now.getFullYear() - birth.getFullYear()
  const months = now.getMonth() - birth.getMonth()

  if (years === 0) {
    return `${months < 0 ? 12 + months : months} meses`
  }
  if (months < 0) {
    return `${years - 1} anos e ${12 + months} meses`
  }
  return `${years} anos`
}

export function getVaccineStatus(nextDoseDate: Date | string | null, alertDays: number = 7): string {
  if (!nextDoseDate) return "upToDate"
  const next = new Date(nextDoseDate)
  const now = new Date()
  const diffDays = Math.ceil((next.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
  if (diffDays < 0) return "overdue"
  if (diffDays <= alertDays) return "dueSoon"
  return "upToDate"
}

export const SPECIES_OPTIONS = [
  { value: "dog", label: "Cachorro" },
  { value: "cat", label: "Gato" },
  { value: "bird", label: "Ave" },
  { value: "rodent", label: "Roedor" },
  { value: "reptile", label: "Réptil" },
  { value: "other", label: "Outro" },
]

export const SIZE_OPTIONS = [
  { value: "small", label: "Pequeno" },
  { value: "medium", label: "Médio" },
  { value: "large", label: "Grande" },
  { value: "giant", label: "Gigante" },
]

export const SEX_OPTIONS = [
  { value: "male", label: "Macho" },
  { value: "female", label: "Fêmea" },
]

export const APPOINTMENT_TYPES = [
  { value: "consultation", label: "Consulta" },
  { value: "return", label: "Retorno" },
  { value: "vaccine", label: "Vacina" },
  { value: "bath", label: "Banho" },
  { value: "grooming", label: "Tosa" },
  { value: "combo", label: "Combo" },
  { value: "fitIn", label: "Encaixe" },
  { value: "other", label: "Outro" },
]

export const APPOINTMENT_STATUS = [
  { value: "scheduled", label: "Agendado", color: "bg-blue-100 text-blue-800" },
  { value: "confirmed", label: "Confirmado", color: "bg-indigo-100 text-indigo-800" },
  { value: "inProgress", label: "Em Atendimento", color: "bg-yellow-100 text-yellow-800" },
  { value: "completed", label: "Concluído", color: "bg-green-100 text-green-800" },
  { value: "cancelled", label: "Cancelado", color: "bg-red-100 text-red-800" },
  { value: "noShow", label: "Faltou", color: "bg-gray-100 text-gray-800" },
]

export const PAYMENT_METHODS = [
  { value: "cash", label: "Dinheiro" },
  { value: "credit", label: "Cartão de Crédito" },
  { value: "debit", label: "Cartão de Débito" },
  { value: "pix", label: "PIX" },
  { value: "transfer", label: "Transferência" },
  { value: "other", label: "Outro" },
]

export const PAYMENT_STATUS = [
  { value: "pending", label: "Pendente", color: "bg-yellow-100 text-yellow-800" },
  { value: "paid", label: "Pago", color: "bg-green-100 text-green-800" },
  { value: "overdue", label: "Vencido", color: "bg-red-100 text-red-800" },
  { value: "cancelled", label: "Cancelado", color: "bg-gray-100 text-gray-800" },
]

export const GROOMING_TYPES = [
  { value: "bath", label: "Banho" },
  { value: "fullGrooming", label: "Tosa Completa" },
  { value: "hygienicGrooming", label: "Tosa Higiênica" },
  { value: "hydration", label: "Hidratação" },
  { value: "nailTrim", label: "Corte de Unha" },
  { value: "earCleaning", label: "Limpeza de Ouvido" },
  { value: "brushing", label: "Escovação" },
  { value: "combo", label: "Combo" },
]

export const ROLES = [
  { value: "admin", label: "Administrador" },
  { value: "manager", label: "Gerente" },
  { value: "reception", label: "Recepção" },
  { value: "veterinarian", label: "Veterinário" },
  { value: "groomer", label: "Banho e Tosa" },
]

export const VACCINE_STATUS_LABELS: Record<string, { label: string; color: string }> = {
  upToDate: { label: "Em dia", color: "bg-green-100 text-green-800" },
  dueSoon: { label: "Vence em breve", color: "bg-yellow-100 text-yellow-800" },
  overdue: { label: "Atrasada", color: "bg-red-100 text-red-800" },
}
