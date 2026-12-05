
import { db, client } from "../src/db";
import {
  lifeDimensions,
  users,
  userPreferences,
} from "../src/db/schema";

const dimensions = [
  ["business", "Business", "Build and operate the work that matters."],
  ["health", "Health", "Physical and mental wellbeing."],
  ["learning", "Learning", "Skills, study and deliberate practice."],
  [
    "relationships",
    "Relationships",
    "Family, friends and meaningful connections.",
  ],
  ["wealth", "Wealth", "Financial stability and long-term assets."],
  ["content", "Content", "Writing, publishing and creative output."],
  [
    "spirituality",
    "Spirituality",
    "Reflection, meditation and inner development.",
  ],
] as const;

async function main() {
  try {
    const ownerId = process.env.OWNER_USER_ID;
    const ownerEmail = process.env.OWNER_EMAIL;

    if (!ownerId || !ownerEmail) {
      throw new Error(
        "Set OWNER_USER_ID and OWNER_EMAIL in your .env file first."
      );
    }

    // Create the single owner account.
    await db
      .insert(users)
      .values({
        id: ownerId,
        email: ownerEmail,
      })
      .onConflictDoNothing();

    // Create the seven LifeOS dimensions.
    await db
      .insert(lifeDimensions)
      .values(
        dimensions.map(([slug, name, description], sortOrder) => ({
          slug,
          name,
          description,
          sortOrder,
        }))
      )
      .onConflictDoNothing();

    // Create default preferences for the owner.
    await db
      .insert(userPreferences)
      .values({
        userId: ownerId,
      })
      .onConflictDoNothing();

    console.log("LifeOS database seeding completed successfully.");
    console.log("Owner account, seven dimensions and preferences are ready.");
  } finally {
    await client.end();
  }
}

main().catch((error) => {
  console.error("Database seeding failed:", error);
  process.exitCode = 1;
});
