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

  const records = await prisma.vaccineRecord.findMany({
    where: {
      companyId,
      OR: [
        { pet: { name: { contains: q, mode: "insensitive" } } },
        { vaccineType: { name: { contains: q, mode: "insensitive" } } },
      ],
    },
    include: { pet: true, vaccineType: true },
    orderBy: { applicationDate: "desc" },
  })

  return NextResponse.json(records)
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return new NextResponse("Unauthorized", { status: 401 })

  const companyId = (session.user as any).companyId
  const userId = (session.user as any).id
  const body = await req.json()

  // Calculate status based on nextDoseDate
  const nextDoseDate = body.nextDoseDate ? new Date(body.nextDoseDate) : null
  let status = "upToDate"
  if (nextDoseDate) {
    const today = new Date()
    const diffDays = Math.ceil((nextDoseDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
    if (diffDays < 0) status = "overdue"
    else if (diffDays <= 7) status = "dueSoon"
  }

  const record = await prisma.vaccineRecord.create({
    data: {
      ...body,
      companyId,
      veterinarianId: userId,
      applicationDate: new Date(body.applicationDate),
      nextDoseDate: nextDoseDate || null,
      status,
    },
    include: { pet: true, vaccineType: true },
  })

  // Create pet history entry
  await prisma.petHistory.create({
    data: {
      petId: body.petId,
      eventType: "vaccine",
      title: `Vacina: ${record.vaccineType.name}`,
      description: body.notes || undefined,
      date: new Date(),
      companyId,
    },
  })

  return NextResponse.json(record, { status: 201 })
}
