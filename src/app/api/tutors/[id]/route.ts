import { NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return new NextResponse("Unauthorized", { status: 401 })

  const companyId = (session.user as any).companyId

  const tutor = await prisma.tutor.findFirst({
    where: { id: params.id, companyId },
    include: {
      petTutors: { include: { pet: true } },
    },
  })

  if (!tutor) return new NextResponse("Tutor not found", { status: 404 })

  return NextResponse.json(tutor)
}

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return new NextResponse("Unauthorized", { status: 401 })

  const companyId = (session.user as any).companyId
  const body = await req.json()

  const tutor = await prisma.tutor.updateMany({
    where: { id: params.id, companyId },
    data: body,
  })

  if (tutor.count === 0) return new NextResponse("Tutor not found", { status: 404 })

  return NextResponse.json({ success: true })
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return new NextResponse("Unauthorized", { status: 401 })

  const companyId = (session.user as any).companyId

  const tutor = await prisma.tutor.deleteMany({
    where: { id: params.id, companyId },
  })

  if (tutor.count === 0) return new NextResponse("Tutor not found", { status: 404 })

  return NextResponse.json({ success: true })
}
