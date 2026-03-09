import { NextResponse } from "next/server"
import { hash } from "bcryptjs"
import { prisma } from "@/lib/prisma"

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { name, email, password, companyName } = body

    if (!name || !email || !password || !companyName) {
      return NextResponse.json({ error: "Dados obrigatórios não informados" }, { status: 400 })
    }

    const existingUser = await prisma.user.findUnique({ where: { email } })
    if (existingUser) {
      return NextResponse.json({ error: "E-mail já cadastrado" }, { status: 409 })
    }

    const hashedPassword = await hash(password, 12)

    const company = await prisma.company.create({
      data: {
        tradeName: companyName,
        vaccineAlertDays: 7,
      },
    })

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: "admin",
        companyId: company.id,
      },
    })

    // Create default services
    await prisma.service.createMany({
      data: [
        { name: "Consulta", category: "consultation", duration: 30, price: 150, companyId: company.id },
        { name: "Retorno", category: "return", duration: 20, price: 0, companyId: company.id },
        { name: "Vacinação", category: "vaccine", duration: 15, price: 80, companyId: company.id },
        { name: "Banho Pequeno", category: "grooming", duration: 60, price: 50, companyId: company.id },
        { name: "Banho Médio", category: "grooming", duration: 60, price: 65, companyId: company.id },
        { name: "Banho Grande", category: "grooming", duration: 90, price: 85, companyId: company.id },
        { name: "Tosa Higiênica", category: "grooming", duration: 30, price: 35, companyId: company.id },
        { name: "Tosa Completa", category: "grooming", duration: 60, price: 70, companyId: company.id },
        { name: "Combo Banho + Tosa", category: "grooming", duration: 90, price: 100, companyId: company.id },
      ],
    })

    // Create default vaccine types
    await prisma.vaccineType.createMany({
      data: [
        { name: "V8/V10 (Polivalente)", species: "dog", intervalDays: 365, companyId: company.id },
        { name: "Antirrábica", species: "dog", intervalDays: 365, companyId: company.id },
        { name: "Gripe Canina", species: "dog", intervalDays: 365, companyId: company.id },
        { name: "Giárdia", species: "dog", intervalDays: 365, companyId: company.id },
        { name: "V3/V4 (Tríplice/Quádrupla Felina)", species: "cat", intervalDays: 365, companyId: company.id },
        { name: "Antirrábica Felina", species: "cat", intervalDays: 365, companyId: company.id },
        { name: "FeLV (Leucemia Felina)", species: "cat", intervalDays: 365, companyId: company.id },
      ],
    })

    return NextResponse.json({ message: "Empresa e usuário criados com sucesso", userId: user.id, companyId: company.id }, { status: 201 })
  } catch (error: any) {
    console.error("Register error:", error)
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}
