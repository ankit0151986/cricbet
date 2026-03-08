import "dotenv/config";
import pg from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  // Delete old match
  const existing = await prisma.match.findMany();
  for (const m of existing) {
    await prisma.match.delete({ where: { id: m.id } });
  }
  console.log("Deleted old matches");

  // Create updated match
  const match = await prisma.match.create({
    data: {
      title: "India vs New Zealand",
      description: "ICC T20 World Cup 2026 Final - Narendra Modi Stadium, Ahmedabad",
      startTime: new Date("2026-03-08T19:00:00+05:30"),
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
                // India batsmen
                { label: "Abhishek Sharma" },
                { label: "Sanju Samson" },
                { label: "Suryakumar Yadav" },
                { label: "Tilak Varma" },
                { label: "Hardik Pandya" },
                { label: "Rinku Singh" },
                // NZ batsmen
                { label: "Finn Allen" },
                { label: "Rachin Ravindra" },
                { label: "Glenn Phillips" },
                { label: "Daryl Mitchell" },
                { label: "Mark Chapman" },
                { label: "Other" },
              ],
            },
          },
          {
            question: "Who will take the most wickets?",
            options: {
              create: [
                // India bowlers
                { label: "Jasprit Bumrah" },
                { label: "Arshdeep Singh" },
                { label: "Varun Chakravarthy" },
                { label: "Axar Patel" },
                { label: "Hardik Pandya" },
                // NZ bowlers
                { label: "Lockie Ferguson" },
                { label: "Matt Henry" },
                { label: "Mitchell Santner" },
                { label: "Ish Sodhi" },
                { label: "Other" },
              ],
            },
          },
          {
            question: "How many runs will India score?",
            options: {
              create: [
                { label: "Less than 150" },
                { label: "150 - 180" },
                { label: "180 - 220" },
                { label: "221 - 250" },
                { label: "250+" },
              ],
            },
          },
        ],
      },
    },
    include: { categories: { include: { options: true } } },
  });

  console.log("Created match:", match.title);
  console.log("Description:", match.description);
  console.log("Start time:", match.startTime);
  console.log("Categories:", match.categories.length);
  for (const c of match.categories) {
    console.log(`  - ${c.question}`);
    for (const o of c.options) {
      console.log(`      ${o.label}`);
    }
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
