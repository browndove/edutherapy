import { requireUser } from "@/lib/auth";
import { fmtDate } from "@/lib/format";
import { PageHero } from "@/components/PageHero";
import { LockIcon } from "@/components/chat/Icons";
import { ChangePasswordForm } from "./ChangePasswordForm";
import { PhotoEditor } from "./PhotoEditor";
import { prisma } from "@/lib/db";

const ROLE_LABEL = { STUDENT: "Student", COUNSELLOR: "Counsellor", ADMIN: "Administrator" } as const;

export default async function AccountPage() {
  const user = await requireUser();
  const photo = await prisma.userPhoto.findUnique({ where: { userId: user.id }, select: { updatedAt: true } });
  return (
    <div className="bento">
      <div className="span-12">
        <PageHero eyebrow="Your account" icon={<LockIcon size={15} />} title="Account & password" text="Your login details. Only you can change your password." art="plant" />
      </div>
      <section className="tile span-5 bento-start account-card">
        <div>
          <strong style={{ fontSize: "1.05rem" }}>{user.fullName}</strong>
          <div className="muted small">{ROLE_LABEL[user.role]}</div>
        </div>
        <PhotoEditor name={user.fullName} userId={user.id} version={photo ? String(photo.updatedAt.getTime()) : null} />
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
