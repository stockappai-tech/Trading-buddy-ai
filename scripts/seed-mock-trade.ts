import { prisma } from "../lib/prisma";
import { TradeStatus, TradeSide } from "@prisma/client";

async function seed() {
  // 1. Ensure we have a user
  let user = await prisma.user.findFirst();
  if (!user) {
    user = await prisma.user.create({
      data: {
        email: "test@engine.truth",
        displayName: "Test User"
      }
    });
  }

  // 2. Insert the specific trade used in the test script
  const tradeId = "d0a8-4bbd-8959-1234abcd5678";
  
  await prisma.trade.upsert({
    where: { id: tradeId },
    update: {},
    create: {
      id: tradeId,
      userId: user.id,
      ticker: "AAPL",
      side: TradeSide.long,
      status: TradeStatus.open,
    }
  });

  console.log("Mock trade seeded successfully.");
}

seed().catch(console.error);
