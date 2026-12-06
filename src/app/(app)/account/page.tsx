import { requireUser } from "@/lib/auth";
import { fmtDate } from "@/lib/format";
import { PageHero } from "@/components/PageHero";
import { Avatar } from "@/components/chat/Avatar";
import { LockIcon } from "@/components/chat/Icons";
import { ChangePasswordForm } from "./ChangePasswordForm";

const ROLE_LABEL = { STUDENT: "Student", COUNSELLOR: "Counsellor", ADMIN: "Administrator" } as const;

export default async function AccountPage() {
  const user = await requireUser();
  return (
    <div className="bento">
      <div className="span-12">
        <PageHero eyebrow="Your account" icon={<LockIcon size={15} />} title="Account & password" text="Your login details. Only you can change your password." art="plant" />
      </div>
      <section className="tile span-5 bento-start account-card">
        <div className="row" style={{ gap: "0.9rem" }}>
          <Avatar name={user.fullName} seed={user.id} size="md" />
          <div>
            <strong style={{ fontSize: "1.05rem" }}>{user.fullName}</strong>
            <div className="muted small">{ROLE_LABEL[user.role]}</div>
          </div>
        </div>
        <dl className="detail-list">
          <div><dt>Email</dt><dd>{user.email}</dd></div>
          {user.studentNumber && <div><dt>Student ID</dt><dd>{user.studentNumber}</dd></div>}
          <div><dt>Member since</dt><dd>{fmtDate(user.createdAt)}</dd></div>
          <div><dt>Password last changed</dt><dd>{user.passwordChangedAt ? fmtDate(user.passwordChangedAt) : "Not yet"}</dd></div>
        </dl>
        <p className="small muted" style={{ margin: 0 }}>To change your name or email, contact the ATU Counselling Unit.</p>
      </section>
      <ChangePasswordForm temporary={user.mustChangePassword} />
    </div>
  );
}
