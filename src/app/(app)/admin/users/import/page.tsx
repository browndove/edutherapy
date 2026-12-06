import { requireUser } from "@/lib/auth";
import { PageHero } from "@/components/PageHero";
import { UsersIcon } from "@/components/chat/Icons";
import { StudentImport } from "./StudentImport";

export default async function ImportStudentsPage() {
  await requireUser(["ADMIN"]);
  return (
    <div className="stack">
      <PageHero
        back={{ href: "/admin/users", label: "Users & counsellors" }}
        eyebrow="Administration"
        icon={<UsersIcon size={15} />}
        title="Import students"
        text="Add a whole class, faculty or year at once from a spreadsheet. We check every row before anything is saved, and students activate their own accounts."
        art="talking"
      />
      <StudentImport />
    </div>
  );
}
