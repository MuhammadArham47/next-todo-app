import { createHash, randomBytes } from "node:crypto";
import connect from "./db";
import sessionModel from "../models/session";
import { cookies } from "next/headers";
import userModel from "../models/user";

const SESSION_DURATION = 7 * 24 * 60 * 60 * 1000;

const SESSION_NAME = "session";

function hashToken(token) {
  return createHash("sha256").update(token).digest("hex");
}

export async function createSession(userId) {
  await connect();

  const token = randomBytes(32).toString("hex");

  const hashedToken = hashToken(token);

  const expiresAt = Date.now() + SESSION_DURATION;

  const session = await sessionModel.create({
    userId,
    hashedToken,
    expiresAt,
  });

  const cookieStore = await cookies();
  cookieStore.set(SESSION_NAME, token, {
    httpOnly: true,
    maxAge: SESSION_DURATION,
    path: "/",
    sameSite: "lax",
  });
  return session;
}

export async function checkSession(token) {
  await connect();
  if (!token) {
    return null;
  }
  const hashedToken = hashToken(token);
  const sessionFind = await sessionModel
    .findOne({ hashedToken, expiresAt: { $gt: Date.now() } })
  if (!sessionFind) {
    return null;
  }

  sessionFind.updatedAt = Date.now();
  await sessionFind.save();
  
  const userFind = await userModel
    .findById(sessionFind.userId)
    .select("-password -__v -_id");
    if (!userFind) {
        return null;
    }
    return { userFind };
};

export async function deleteSession(token) {
  await connect();
  if (!token) {
    return null;
  }
  const hashedToken = hashToken(token);
  const sessionfind = await sessionModel.findOne({ hashedToken });
  if (!sessionfind) {
    return null;
  }
  await sessionfind.remove();
  const userUpdate = await userModel.findById(sessionfind.userId);
  if (!userUpdate) {
    return null;
  }
  userUpdate.isVerified = false;
  await userUpdate.save();
  return true;
};