import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { optionId, amount } = await req.json();

  if (!optionId || !amount || amount <= 0) {
    return NextResponse.json({ error: "Invalid bet" }, { status: 400 });
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      // Get option with category and match
      const option = await tx.option.findUnique({
        where: { id: optionId },
        include: {
          category: {
            include: { match: true },
          },
        },
      });

      if (!option) throw new Error("Option not found");
      if (option.category.status !== "OPEN") throw new Error("Betting is closed for this category");
      if (new Date() >= option.category.match.startTime) throw new Error("Match has already started");

      // Check user credits
      const user = await tx.user.findUnique({ where: { id: session.user.id } });
      if (!user) throw new Error("User not found");
      if (user.credits < amount) throw new Error("Insufficient credits");

      // Deduct credits and create bet
      await tx.user.update({
        where: { id: user.id },
        data: { credits: { decrement: amount } },
      });

      const bet = await tx.bet.create({
        data: {
          userId: user.id,
          optionId,
          amount,
        },
      });

      return { bet, newCredits: user.credits - amount };
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to place bet";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
