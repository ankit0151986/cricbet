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

  if (!Number.isInteger(amount)) {
    return NextResponse.json({ error: "Bet amount must be a whole number" }, { status: 400 });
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

      // Atomically deduct credits with a WHERE guard to prevent race conditions
      const result = await tx.user.updateMany({
        where: { id: session.user.id, credits: { gte: amount } },
        data: { credits: { decrement: amount } },
      });
      if (result.count === 0) throw new Error("Insufficient credits");

      const bet = await tx.bet.create({
        data: {
          userId: session.user.id,
          optionId,
          amount,
        },
      });

      const updatedUser = await tx.user.findUnique({
        where: { id: session.user.id },
        select: { credits: true },
      });

      return { bet, newCredits: updatedUser?.credits ?? 0 };
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to place bet";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
