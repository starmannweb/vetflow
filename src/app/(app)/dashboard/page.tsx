import { redirect } from "next/navigation"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { formatCurrency, formatDate, VACCINE_STATUS_LABELS } from "@/lib/utils"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { PawPrint, Users, Syringe, Calendar, Scissors, DollarSign, AlertTriangle } from "lucide-react"

async function getDashboardData(companyId: string) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 1)

  const [activePets, vaccinesDueSoon, vaccinesOverdue, todayAppointments, todayGrooming, monthlyRevenue] = await Promise.all([
    prisma.pet.count({ where: { companyId, active: true } }),
    prisma.vaccineRecord.count({
      where: {
        companyId,
        nextDoseDate: { gte: today, lt: new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000) },
        status: { not: "overdue" },
      },
    }),
    prisma.vaccineRecord.count({
      where: { companyId, status: "overdue" },
    }),
    prisma.appointment.count({
      where: { companyId, date: { gte: today, lt: tomorrow } },
    }),
    prisma.groomingRecord.count({
      where: {
        companyId,
        createdAt: { gte: today, lt: tomorrow },
      },
    }),
    prisma.payment.aggregate({
      where: {
        companyId,
        status: "paid",
        paymentDate: { gte: new Date(today.getFullYear(), today.getMonth(), 1) },
      },
      _sum: { finalAmount: true },
    }),
  ])

  return {
    activePets,
    vaccinesDueSoon,
    vaccinesOverdue,
    todayAppointments,
    todayGrooming,
    monthlyRevenue: monthlyRevenue._sum.finalAmount || 0,
  }
}

async function getRecentAppointments(companyId: string) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 1)

  return prisma.appointment.findMany({
    where: { companyId, date: { gte: today, lt: tomorrow } },
    include: { pet: true, tutor: true, service: true },
    orderBy: { startTime: "asc" },
    take: 10,
  })
}

async function getVaccineAlerts(companyId: string) {
  const today = new Date()
  return prisma.vaccineRecord.findMany({
    where: {
      companyId,
      OR: [
        { nextDoseDate: { gte: today, lt: new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000) } },
        { status: "overdue" },
      ],
    },
    include: { pet: true, vaccineType: true },
    orderBy: { nextDoseDate: "asc" },
    take: 5,
  })
}

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect("/login")
  }

  const companyId = (session.user as any).companyId

  const [stats, appointments, vaccineAlerts] = await Promise.all([
    getDashboardData(companyId),
    getRecentAppointments(companyId),
    getVaccineAlerts(companyId),
  ])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">Visão geral da sua operação</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pets Ativos</CardTitle>
            <PawPrint className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.activePets}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Vacinas Vencendo</CardTitle>
            <Syringe className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{stats.vaccinesDueSoon}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Vacinas Atrasadas</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.vaccinesOverdue}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Agendamentos Hoje</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.todayAppointments}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Banho/Tosa Hoje</CardTitle>
            <Scissors className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.todayGrooming}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Faturamento Mensal</CardTitle>
            <DollarSign className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {formatCurrency(stats.monthlyRevenue)}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Agendamentos de Hoje</CardTitle>
          </CardHeader>
          <CardContent>
            {appointments.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nenhum agendamento para hoje</p>
            ) : (
              <div className="space-y-4">
                {appointments.map((appointment) => (
                  <div key={appointment.id} className="flex items-center justify-between border-b pb-2 last:border-0">
                    <div>
                      <p className="font-medium">{appointment.pet.name}</p>
                      <p className="text-sm text-muted-foreground">{appointment.tutor.name}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">{appointment.startTime}</p>
                      <Badge variant="outline">{appointment.service?.name || appointment.type}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Alertas de Vacinação</CardTitle>
          </CardHeader>
          <CardContent>
            {vaccineAlerts.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nenhum alerta de vacina</p>
            ) : (
              <div className="space-y-4">
                {vaccineAlerts.map((record) => {
                  const status = VACCINE_STATUS_LABELS[record.status]
                  return (
                    <div key={record.id} className="flex items-center justify-between border-b pb-2 last:border-0">
                      <div>
                        <p className="font-medium">{record.pet.name}</p>
                        <p className="text-sm text-muted-foreground">{record.vaccineType.name}</p>
                      </div>
                      <div className="text-right">
                        <Badge className={status?.color || "bg-gray-100"}>
                          {status?.label}
                        </Badge>
                        {record.nextDoseDate && (
                          <p className="text-xs text-muted-foreground mt-1">
                            {formatDate(record.nextDoseDate)}
                          </p>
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
    </div>
  )
}
