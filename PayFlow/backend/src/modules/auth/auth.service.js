
import bcrypt from "bcryptjs";
import prisma from "../../config/db.js";
import {
  generateAccessToken,
  generateRefreshToken,
  hashRefreshToken,
} from "./token.service.js";

// import {
//   generateAccessToken,
//   generateRefreshToken,
//   hashRefreshToken,
// } from "./token.service.js";

export const loginUser = async ({ email, password }) => {
  // Find user by email
  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) {
    throw new Error("INVALID_CREDENTIALS");
  }

  // Compare submitted password with stored bcrypt hash
  const isPasswordValid = await bcrypt.compare(
    password,
    user.passwordHash
  );

  if (!isPasswordValid) {
    throw new Error("INVALID_CREDENTIALS");
  }

  // Generate tokens
  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken();

  // Hash refresh token before storing it
  const tokenHash = hashRefreshToken(refreshToken);

  // Refresh session expires in 7 days
  const expiresAt = new Date(
    Date.now() + 7 * 24 * 60 * 60 * 1000
  );

  // Save refresh session in PostgreSQL
  await prisma.refreshSession.create({
    data: {
      userId: user.id,
      tokenHash,
      expiresAt,
    },
  });

  return {
    accessToken,
    refreshToken,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
    },
  };
};

export const registerUser = async (userData) => {
  const { name, email, phone, password } = userData;

  // 1. Hash the password
  const passwordHash = await bcrypt.hash(password, 12);

  // 2. Create User and Wallet atomically
  const user = await prisma.$transaction(async (tx) => {
    const newUser = await tx.user.create({
      data: {
        name,
        email,
        phone,
        passwordHash,

        wallet: {
          create: {},
        },
      },

      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        createdAt: true,

        wallet: {
          select: {
            id: true,
            balancePaise: true,
            createdAt: true,
          },
        },
      },
    });

    return newUser;
  });

  // 3. Convert BigInt into string for JSON serialization
  return {
    ...user,
    wallet: {
      ...user.wallet,
      balancePaise: user.wallet.balancePaise.toString(),
    },
  };
};


export const refreshUserSession = async (refreshToken) => {
  if (!refreshToken) {
    throw new Error("INVALID_REFRESH_TOKEN");
  }

  // 1. Hash the incoming refresh token
  const tokenHash = hashRefreshToken(refreshToken);

  // 2. Find the matching session
  const session = await prisma.refreshSession.findUnique({
    where: { tokenHash },
    include: {
      user: true,
    },
  });

  if (!session || session.revokedAt || session.expiresAt <= new Date()) {
    throw new Error("INVALID_REFRESH_TOKEN");
  }

  // 3. Generate new tokens
  const newAccessToken = generateAccessToken(session.user);
  const newRefreshToken = generateRefreshToken();
  const newRefreshTokenHash = hashRefreshToken(newRefreshToken);

  const newExpiresAt = new Date(
    Date.now() + 7 * 24 * 60 * 60 * 1000
  );

  // 4. Rotate refresh token atomically
  await prisma.$transaction(async (tx) => {
    await tx.refreshSession.update({
      where: { id: session.id },
      data: {
        revokedAt: new Date(),
      },
    });

    await tx.refreshSession.create({
      data: {
        userId: session.userId,
        tokenHash: newRefreshTokenHash,
        expiresAt: newExpiresAt,
      },
    });
  });

  return {
    accessToken: newAccessToken,
    refreshToken: newRefreshToken,
  };
};


export const logoutUser = async (refreshToken) => {
  if (!refreshToken) return;

  const tokenHash = hashRefreshToken(refreshToken);

  await prisma.refreshSession.updateMany({
    where: {
      tokenHash,
      revokedAt: null,
    },
    data: {
      revokedAt: new Date(),
    },
  });
};
