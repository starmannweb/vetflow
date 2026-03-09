import { NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { hash } from "bcryptjs"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return new NextResponse("Unauthorized", { status: 401 })

  const companyId = (session.user as any).companyId
  const { searchParams } = new URL(req.url)
  const q = searchParams.get("q") || ""

  const users = await prisma.user.findMany({
    where: {
      companyId,
      OR: [
        { name: { contains: q, mode: "insensitive" } },
        { email: { contains: q, mode: "insensitive" } },
      ],
    },
    select: { id: true, name: true, email: true, role: true, phone: true, active: true },
    orderBy: { name: "asc" },
  })

  return NextResponse.json(users)
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return new NextResponse("Unauthorized", { status: 401 })

  const companyId = (session.user as any).companyId
  const body = await req.json()

  const hashedPassword = await hash(body.password, 12)

  const user = await prisma.user.create({
    data: {
      ...body,
      password: hashedPassword,
      companyId,
    },
    select: { id: true, name: true, email: true, role: true, phone: true, active: true },
  })

  return NextResponse.json(user, { status: 201 })
}
