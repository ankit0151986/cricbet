import "dotenv/config";
import pg from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  const match = await prisma.match.create({
    data: {
      title: "India vs New Zealand",
      description: "ICC Cricket World Cup Final",
      startTime: new Date("2026-03-15T14:00:00+05:30"),
      categories: {
        create: [
          {
            question: "Who will win the match?",
            options: { create: [{ label: "India" }, { label: "New Zealand" }] },
          },
          {
            question: "Who will score the most runs?",
            options: {
              create: [
                { label: "Virat Kohli" },
                { label: "Rohit Sharma" },
                { label: "Kane Williamson" },
                { label: "Devon Conway" },
                { label: "Other" },
              ],
            },
          },
          {
            question: "Who will take the most wickets?",
            options: {
              create: [
                { label: "Jasprit Bumrah" },
                { label: "Mohammed Siraj" },
                { label: "Trent Boult" },
                { label: "Tim Southee" },
                { label: "Other" },
              ],
            },
          },
          {
            question: "Total runs in the match?",
            options: {
              create: [
                { label: "Under 500" },
                { label: "500 - 600" },
                { label: "Over 600" },
              ],
            },
          },
        ],
      },
    },
    include: { categories: { include: { options: true } } },
  });

  console.log("Created match:", match.title);
  console.log("Categories:", match.categories.length);
  for (const c of match.categories) {
    console.log(`  - ${c.question} (${c.options.length} options)`);
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
