import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { settleCategory, cancelCategory } from "@/lib/settlement";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const adminEmails = (process.env.ADMIN_EMAILS || "").split(",").map((e) => e.trim());
  if (!adminEmails.includes(session.user.email!)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { categoryId, winnerOptionId, action } = await req.json();

  try {
    if (action === "cancel") {
      await cancelCategory(categoryId);
      return NextResponse.json({ message: "Category cancelled, all bets refunded" });
    }

    if (!winnerOptionId) {
      return NextResponse.json({ error: "winnerOptionId required" }, { status: 400 });
    }

    const result = await settleCategory(categoryId, winnerOptionId);
    return NextResponse.json({ message: "Category settled", ...result });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Settlement failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
