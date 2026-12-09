import { api } from "@/lib/api";
import type { Person, Reminder } from "@/lib/api-types";
import { requireUser } from "@/lib/auth";
import { RemindersView } from "./RemindersView";

export const metadata = { title: "Reminders" };

export default async function RemindersPage() {
  const user = await requireUser(["STUDENT", "COUNSELLOR"]);
  const isCounsellor = user.role === "COUNSELLOR";
  const [reminders, students] = await Promise.all([
    api<Reminder[]>("/reminders"),
    isCounsellor ? api<Person[]>("/reminders/students") : Promise.resolve<Person[]>([]),
  ]);
  return <RemindersView reminders={reminders} students={students} isCounsellor={isCounsellor} />;
}
