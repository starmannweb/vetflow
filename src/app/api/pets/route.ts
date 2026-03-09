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
  const tutorId = searchParams.get("tutorId")

  const pets = await prisma.pet.findMany({
    where: {
      companyId,
      AND: [
        {
          OR: [
            { name: { contains: q, mode: "insensitive" } },
            { breed: { contains: q, mode: "insensitive" } },
            { microchip: { contains: q, mode: "insensitive" } },
          ],
        },
        tutorId ? { petTutors: { some: { tutorId } } } : {},
      ],
    },
    include: {
      petTutors: { include: { tutor: true } },
    },
    orderBy: { name: "asc" },
  })

  return NextResponse.json(pets)
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return new NextResponse("Unauthorized", { status: 401 })

  const companyId = (session.user as any).companyId
  const body = await req.json()
  const { tutorIds, ...petData } = body

  const pet = await prisma.pet.create({
    data: {
      ...petData,
      companyId,
      petTutors: {
        create: tutorIds?.map((tutorId: string, index: number) => ({
          tutorId,
          isPrimary: index === 0,
        })) || [],
      },
    },
    include: { petTutors: { include: { tutor: true } } },
  })

  return NextResponse.json(pet, { status: 201 })
}
