import "dotenv/config";
import bcrypt from "bcryptjs";
import prisma from "../src/config/db.js";
import { fundWallet } from "../src/modules/wallet/wallet.service.js";

const demoPassword = "PayFlowDemo123!";
const demoUsers = [
  { name: "PayFlow Demo", email: "demo@payflow.test", initialBalancePaise: 500000 },
  { name: "Demo Recipient", email: "receiver@payflow.test", initialBalancePaise: 0 },
  { name: "PayFlow Admin", email: "admin@payflow.test", role: "ADMIN", initialBalancePaise: 0 },
];

try {
  const passwordHash = await bcrypt.hash(demoPassword, 12);

  for (const demo of demoUsers) {
    let user = await prisma.user.findUnique({ where: { email: demo.email } });
    if (!user) {
      user = await prisma.user.create({
        data: {
          name: demo.name,
          email: demo.email,
          passwordHash,
          ...(demo.role ? { role: demo.role } : {}),
          wallet: { create: {} },
        },
      });
      console.log(`Created ${demo.email}`);
    }

    let wallet = await prisma.wallet.findUnique({ where: { userId: user.id } });
    if (!wallet) {
      wallet = await prisma.wallet.create({ data: { userId: user.id } });
    }

    if (demo.initialBalancePaise > 0) {
      const existingTopUp = await prisma.transaction.count({
        where: { type: "TOP_UP", receiverWalletId: wallet.id },
      });
      if (existingTopUp === 0) {
        await fundWallet(user.id, demo.initialBalancePaise);
        console.log(`Added the initial simulated balance to ${demo.email}`);
      }
    }
  }

  console.log("Demo accounts are ready. See README.md for sign-in details.");
} finally {
  await prisma.$disconnect();
}
