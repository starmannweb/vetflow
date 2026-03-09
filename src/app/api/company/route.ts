import { NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session) return new NextResponse("Unauthorized", { status: 401 })

  const companyId = (session.user as any).companyId

  const company = await prisma.company.findUnique({
    where: { id: companyId },
  })

  if (!company) return new NextResponse("Company not found", { status: 404 })

  return NextResponse.json(company)
}

export async function PUT(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return new NextResponse("Unauthorized", { status: 401 })

  const companyId = (session.user as any).companyId
  const body = await req.json()

  const company = await prisma.company.update({
    where: { id: companyId },
    data: body,
  })

  return NextResponse.json(company)
}
