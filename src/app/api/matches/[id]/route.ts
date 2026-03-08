import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const match = await prisma.match.findUnique({
    where: { id },
    include: {
      categories: {
        include: {
          options: {
            include: {
              bets: { select: { amount: true, userId: true } },
            },
          },
        },
      },
    },
  });

  if (!match) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const result = {
    ...match,
    categories: match.categories.map((cat) => ({
      ...cat,
      totalPool: cat.options.reduce(
        (sum, opt) => sum + opt.bets.reduce((s, b) => s + b.amount, 0),
        0
      ),
      options: cat.options.map((opt) => ({
        id: opt.id,
        label: opt.label,
        isWinner: opt.isWinner,
        categoryId: opt.categoryId,
        totalPool: opt.bets.reduce((s, b) => s + b.amount, 0),
        betCount: opt.bets.length,
      })),
    })),
  };

  return NextResponse.json(result);
}
