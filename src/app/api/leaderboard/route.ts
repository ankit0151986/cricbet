import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      image: true,
      credits: true,
    },
    orderBy: { credits: "desc" },
    take: 50,
  });

  return NextResponse.json(users);
}
