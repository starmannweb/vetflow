import { NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return new NextResponse("Unauthorized", { status: 401 })

  const companyId = (session.user as any).companyId
  const { searchParams } = new URL(req.url)
  const start = searchParams.get("start")
  const end = searchParams.get("end")

  const appointments = await prisma.appointment.findMany({
    where: {
      companyId,
      date: start && end ? { gte: new Date(start), lte: new Date(end) } : undefined,
    },
    include: {
      pet: true,
      tutor: true,
      service: true,
      professional: true,
    },
    orderBy: { date: "desc" },
  })

  return NextResponse.json(appointments)
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return new NextResponse("Unauthorized", { status: 401 })

  const companyId = (session.user as any).companyId
  const body = await req.json()

  // Check for conflicts
  const existing = await prisma.appointment.findFirst({
    where: {
      companyId,
      professionalId: body.professionalId,
      date: new Date(body.date),
      OR: [
        {
          AND: [
            { startTime: { lte: body.startTime } },
            { endTime: { gt: body.startTime } },
          ],
        },
        {
          AND: [
            { startTime: { lt: body.endTime } },
            { endTime: { gte: body.endTime } },
          ],
        },
      ],
    },
  })

  if (existing) {
    return NextResponse.json(
      { error: "Conflito de horário com outro agendamento" },
      { status: 409 }
    )
  }

  const appointment = await prisma.appointment.create({
    data: { ...body, companyId, date: new Date(body.date) },
    include: { pet: true, tutor: true, service: true, professional: true },
  })

  return NextResponse.json(appointment, { status: 201 })
}
