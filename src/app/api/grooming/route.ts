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

  const records = await prisma.groomingRecord.findMany({
    where: {
      companyId,
      status: status || undefined,
      pet: { name: { contains: q, mode: "insensitive" } },
    },
    include: { pet: true, professional: true },
    orderBy: { createdAt: "desc" },
  })

  return NextResponse.json(records)
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return new NextResponse("Unauthorized", { status: 401 })

  const companyId = (session.user as any).companyId
  const body = await req.json()

  const record = await prisma.groomingRecord.create({
    data: { ...body, companyId },
    include: { pet: true, professional: true },
  })

  // Create pet history entry
  await prisma.petHistory.create({
    data: {
      petId: body.petId,
      eventType: "grooming",
      title: `Banho e Tosa: ${body.serviceType}`,
      description: body.teamNotes || undefined,
      date: new Date(),
      companyId,
    },
  })

  return NextResponse.json(record, { status: 201 })
}
