import { prisma } from "./prisma";

export async function settleCategory(categoryId: string, winnerOptionId: string) {
  return await prisma.$transaction(async (tx) => {
    const category = await tx.category.findUnique({
      where: { id: categoryId },
      include: {
        options: {
          include: {
            bets: true,
          },
        },
      },
    });

    if (!category) throw new Error("Category not found");
    if (category.status !== "OPEN" && category.status !== "LOCKED") {
      throw new Error("Category already settled or cancelled");
    }

    const allBets = category.options.flatMap((o) => o.bets);
    const totalPool = allBets.reduce((sum, b) => sum + b.amount, 0);
    const winnerOption = category.options.find((o) => o.id === winnerOptionId);

    if (!winnerOption) throw new Error("Invalid winner option");

    const winnerBets = winnerOption.bets;
    const winnerPool = winnerBets.reduce((sum, b) => sum + b.amount, 0);

    // Mark winning option
    await tx.option.update({
      where: { id: winnerOptionId },
      data: { isWinner: true },
    });

    if (winnerPool === 0) {
      // No one bet on the winner — refund everyone
      for (const bet of allBets) {
        await tx.bet.update({
          where: { id: bet.id },
          data: { status: "REFUNDED", payout: bet.amount },
        });
        await tx.user.update({
          where: { id: bet.userId },
          data: { credits: { increment: bet.amount } },
        });
      }
    } else {
      // Pay winners proportionally, distributing remainder to largest bettor
      const payouts = winnerBets.map((bet) => ({
        bet,
        payout: Math.floor((bet.amount / winnerPool) * totalPool),
      }));
      const totalPaid = payouts.reduce((sum, p) => sum + p.payout, 0);
      const remainder = totalPool - totalPaid;
      if (remainder > 0 && payouts.length > 0) {
        payouts.sort((a, b) => b.bet.amount - a.bet.amount);
        payouts[0].payout += remainder;
      }

      for (const { bet, payout } of payouts) {
        await tx.bet.update({
          where: { id: bet.id },
          data: { status: "WON", payout },
        });
        await tx.user.update({
          where: { id: bet.userId },
          data: { credits: { increment: payout } },
        });
      }

      // Mark losers
      const losingBets = allBets.filter(
        (b) => !winnerBets.some((wb) => wb.id === b.id)
      );
      for (const bet of losingBets) {
        await tx.bet.update({
          where: { id: bet.id },
          data: { status: "LOST", payout: 0 },
        });
      }
    }

    // Update category status
    await tx.category.update({
      where: { id: categoryId },
      data: { status: "SETTLED" },
    });

    // Check if all categories in the match are settled
    const match = await tx.match.findUnique({
      where: { id: category.matchId },
      include: { categories: true },
    });

    if (match) {
      const allDone = match.categories.every(
        (c) => c.status === "SETTLED" || c.status === "CANCELLED" || c.id === categoryId
      );
      if (allDone) {
        await tx.match.update({
          where: { id: match.id },
          data: { status: "SETTLED" },
        });
      }
    }

    return { totalPool, winnerPool, winnersCount: winnerBets.length };
  });
}

export async function cancelCategory(categoryId: string) {
  return await prisma.$transaction(async (tx) => {
    const category = await tx.category.findUnique({
      where: { id: categoryId },
      include: {
        options: {
          include: { bets: true },
        },
      },
    });

    if (!category) throw new Error("Category not found");
    if (category.status === "SETTLED" || category.status === "CANCELLED") {
      throw new Error("Category already settled or cancelled");
    }

    const allBets = category.options.flatMap((o) => o.bets);

    for (const bet of allBets) {
      await tx.bet.update({
        where: { id: bet.id },
        data: { status: "REFUNDED", payout: bet.amount },
      });
      await tx.user.update({
        where: { id: bet.userId },
        data: { credits: { increment: bet.amount } },
      });
    }

    await tx.category.update({
      where: { id: categoryId },
      data: { status: "CANCELLED" },
    });
  });
}
