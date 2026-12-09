import { api } from "@/lib/api";
import type { Leaderboard } from "@/lib/api-types";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { LeaderboardView } from "./LeaderboardView";

export const metadata = { title: "Leaderboard" };

export default async function LeaderboardPage() {
  const user = await requireUser(["STUDENT"]);
  const [board, photo] = await Promise.all([
    api<Leaderboard>("/leaderboard"),
    prisma.userPhoto.findUnique({ where: { userId: user.id }, select: { userId: true } }),
  ]);
  return <LeaderboardView board={board} hasPhoto={Boolean(photo)} />;
}
