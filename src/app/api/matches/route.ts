import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const matches = await prisma.match.findMany({
    include: {
      categories: {
        include: {
          options: {
            include: {
              _count: { select: { bets: true } },
              bets: { select: { amount: true } },
            },
          },
        },
      },
    },
    orderBy: { startTime: "desc" },
  });

  const result = matches.map((match) => ({
    ...match,
    categories: match.categories.map((cat) => ({
      ...cat,
      options: cat.options.map((opt) => ({
        id: opt.id,
        label: opt.label,
        isWinner: opt.isWinner,
        totalBets: opt._count.bets,
        totalPool: opt.bets.reduce((sum, b) => sum + b.amount, 0),
      })),
    })),
  }));

  return NextResponse.json(result);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const { title, description, startTime, categories } = body;

  const match = await prisma.match.create({
    data: {
      title,
      description,
      startTime: new Date(startTime),
      categories: {
        create: categories.map((cat: { question: string; options: string[] }) => ({
          question: cat.question,
          options: {
            create: cat.options.map((label: string) => ({ label })),
          },
        })),
      },
    },
    include: {
      categories: { include: { options: true } },
    },
  });

  return NextResponse.json(match, { status: 201 });
}
