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
  const type = searchParams.get("type")

  const history = await prisma.petHistory.findMany({
    where: {
      companyId,
      eventType: type || undefined,
      OR: [
        { title: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
        { pet: { name: { contains: q, mode: "insensitive" } } },
      ],
    },
    include: { pet: true },
    orderBy: { date: "desc" },
    take: 50,
  })

  return NextResponse.json(history)
}
