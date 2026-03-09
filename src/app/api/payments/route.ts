import { NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return new NextResponse("Unauthorized", { status: 401 })

  const companyId = (session.user as any).companyId
  const { searchParams } = new URL(req.url)
  const q = searchParams.get("q") || ""
  const status = searchParams.get("status")

  const where = {
    companyId,
    status: status || undefined,
    OR: [
      { description: { contains: q, mode: "insensitive" } },
      { pet: { name: { contains: q, mode: "insensitive" } } },
      { tutor: { name: { contains: q, mode: "insensitive" } } },
    ],
  }

  const [payments, stats] = await Promise.all([
    prisma.payment.findMany({
      where,
      include: { pet: true, tutor: true },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
    prisma.payment.groupBy({
      by: ["status"],
      where: { companyId },
      _sum: { finalAmount: true },
    }),
  ])

  const statsMap = { total: 0, paid: 0, pending: 0, overdue: 0 }
  stats.forEach((s) => {
    const amount = s._sum.finalAmount || 0
    statsMap.total += amount
    if (s.status === "paid") statsMap.paid += amount
    if (s.status === "pending") statsMap.pending += amount
    if (s.status === "overdue") statsMap.overdue += amount
  })

  return NextResponse.json({ payments, stats: statsMap })
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return new NextResponse("Unauthorized", { status: 401 })

  const companyId = (session.user as any).companyId
  const body = await req.json()

  const payment = await prisma.payment.create({
    data: {
      ...body,
      companyId,
      dueDate: body.dueDate ? new Date(body.dueDate) : null,
      paymentDate: body.paymentDate ? new Date(body.paymentDate) : null,
    },
    include: { pet: true, tutor: true },
  })

  // Create pet history entry
  if (body.petId) {
    await prisma.petHistory.create({
      data: {
        petId: body.petId,
        eventType: "occurrence",
        title: `Pagamento: ${body.description}`,
        description: `Valor: ${body.finalAmount}`,
        date: new Date(),
        companyId,
      },
    })
  }

  return NextResponse.json(payment, { status: 201 })
}
