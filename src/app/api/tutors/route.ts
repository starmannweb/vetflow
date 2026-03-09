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

  const tutors = await prisma.tutor.findMany({
    where: {
      companyId,
      OR: [
        { name: { contains: q, mode: "insensitive" } },
        { phone: { contains: q, mode: "insensitive" } },
        { email: { contains: q, mode: "insensitive" } },
      ],
    },
    include: { _count: { select: { petTutors: true } } },
    orderBy: { name: "asc" },
  })

  return NextResponse.json(tutors)
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return new NextResponse("Unauthorized", { status: 401 })

  const companyId = (session.user as any).companyId
  const body = await req.json()

  const tutor = await prisma.tutor.create({
    data: { ...body, companyId },
  })

  return NextResponse.json(tutor, { status: 201 })
}
