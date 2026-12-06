import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { WEEKDAYS, fmtDate } from "@/lib/format";
import { toDayKeyAccra } from "@/lib/chat-format";
import { TimeOffPanel } from "./TimeOffPanel";
import { saveAvailability, saveCounsellorProfile } from "@/actions/counsellor";
import { SubmitButton } from "@/components/SubmitButton";
import { PageHero } from "@/components/PageHero";
import { Avatar } from "@/components/chat/Avatar";
import { Watermark } from "@/components/Illustrations";
import { AlertIcon, AwardIcon, BriefcaseIcon, CalendarIcon, CheckIcon, ClockIcon, MapPinIcon, PhoneIcon, UserIcon, VideoIcon } from "@/components/chat/Icons";

// Show Monday first.
const ORDER = [1, 2, 3, 4, 5, 6, 0];

export default async function AvailabilityPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const user = await requireUser(["COUNSELLOR"]);
  const { saved, error } = await searchParams;
  const today = toDayKeyAccra(new Date());
  const [hours, profile, timeOff] = await Promise.all([
    prisma.availability.findMany({ where: { counsellorId: user.id } }),
    prisma.counsellorProfile.findUnique({ where: { userId: user.id } }),
    prisma.timeOff.findMany({ where: { counsellorId: user.id, day: { gte: today } }, orderBy: { day: "asc" } }),
  ]);
  const byDay = new Map(hours.map((h) => [h.weekday, h]));
  const weeklyHours = hours.reduce((sum, h) => {
    const [sh, sm] = h.startTime.split(":").map(Number);
    const [eh, em] = h.endTime.split(":").map(Number);
    return sum + Math.max(0, eh * 60 + em - (sh * 60 + sm)) / 60;
  }, 0);

  return (
    <div className="bento">
      <div className="span-12">
        <PageHero
          eyebrow="Counsellor settings"
          icon={<ClockIcon size={15} />}
          title="Hours & profile"
          text="Students can only book one-hour sessions inside the hours you set here. Your profile is what they see when choosing a counsellor."
          art="plant"
        />
      </div>

      {(saved || error) && (
        <div className="span-12">
          {saved === "hours" && <p className="form-ok"><CheckIcon size={16} /> Your working hours have been saved.</p>}
          {saved === "profile" && <p className="form-ok"><CheckIcon size={16} /> Your profile has been saved.</p>}
          {error === "hours" && <p className="form-error"><AlertIcon /> Each working day needs a start time earlier than its end time.</p>}
          {error === "types" && <p className="form-error"><AlertIcon /> Please offer at least one session type.</p>}
        </div>
      )}

      <form action={saveAvailability} className="tile span-12">
        <div className="spread">
          <h2 className="tile-title"><span className="icon-circle"><CalendarIcon size={18} /></span> Weekly hours</h2>
          <span className="badge badge-primary">{hours.length} days · {weeklyHours} hours a week</span>
        </div>
        <div className="day-tiles">
          {ORDER.map((d) => {
            const h = byDay.get(d);
            return (
              <div key={d} className="day-tile">
                <span className="day-name">
                  {WEEKDAYS[d].slice(0, 3)}
                  <input type="checkbox" name={`enabled_${d}`} defaultChecked={Boolean(h)} aria-label={`Working on ${WEEKDAYS[d]}`} />
                </span>
                <div>
                  <label htmlFor={`start_${d}`}>From</label>
                  <input id={`start_${d}`} type="time" name={`start_${d}`} defaultValue={h?.startTime ?? "09:00"} step={3600} />
                </div>
                <div>
                  <label htmlFor={`end_${d}`}>To</label>
                  <input id={`end_${d}`} type="time" name={`end_${d}`} defaultValue={h?.endTime ?? "17:00"} step={3600} />
                </div>
              </div>
            );
          })}
        </div>
        <div className="tile-foot">
          <SubmitButton pendingText="Saving...">Save hours</SubmitButton>
          <span className="muted small">Tick the days you work. Existing bookings are not affected.</span>
        </div>
      </form>

      <form action={saveCounsellorProfile} className="tile span-7 form-premium">
        <h2 className="tile-title"><span className="icon-circle sand"><UserIcon size={18} /></span> Your profile</h2>
        <div className="grid grid-2">
          <div className="field">
            <label htmlFor="specialization">Areas of focus</label>
            <div className="input-icon"><AwardIcon /><input id="specialization" name="specialization" type="text" defaultValue={profile?.specialization ?? ""} placeholder="e.g. Academic stress, anxiety" /></div>
          </div>
          <div className="field">
            <label htmlFor="yearsExperience">Years of experience</label>
            <div className="input-icon"><BriefcaseIcon /><input id="yearsExperience" name="yearsExperience" type="number" min={0} max={60} defaultValue={profile?.yearsExperience ?? 0} /></div>
          </div>
        </div>
        <div className="field">
          <label htmlFor="officeLocation">Office location (for in-person sessions)</label>
          <div className="input-icon"><MapPinIcon size={16} /><input id="officeLocation" name="officeLocation" type="text" defaultValue={profile?.officeLocation ?? ""} placeholder="e.g. Counselling Unit, Room 4" /></div>
        </div>
        <div className="field">
          <label htmlFor="bio">Short introduction</label>
          <textarea id="bio" name="bio" maxLength={1000} defaultValue={profile?.bio ?? ""} placeholder="A few friendly sentences about how you work with students." />
        </div>
        <span className="label">Session types you offer</span>
        <div className="type-grid">
          <label className="type-option"><input type="checkbox" name="offersInPerson" defaultChecked={profile?.offersInPerson ?? true} /><span><MapPinIcon size={16} /> In person</span></label>
          <label className="type-option"><input type="checkbox" name="offersVideo" defaultChecked={profile?.offersVideo ?? true} /><span><VideoIcon size={16} /> Video call</span></label>
          <label className="type-option"><input type="checkbox" name="offersPhone" defaultChecked={profile?.offersPhone ?? true} /><span><PhoneIcon size={16} /> Phone call</span></label>
        </div>
        <div className="tile-foot"><SubmitButton pendingText="Saving...">Save profile</SubmitButton></div>
      </form>

      <div className="span-5 bento-start stack">
        <section className="tile tile-sand">
          <Watermark corner="br" size={180} />
          <span className="eyebrow">Preview: what students see</span>
          <div className="counsellor-top">
            <Avatar name={user.fullName} seed={user.id} />
            <div>
              <h3 style={{ margin: 0 }}>{user.fullName}</h3>
              <span className="muted small">{profile?.specialization || "Counsellor"}</span>
            </div>
          </div>
          <p className="small muted" style={{ margin: 0 }}>{profile?.bio || "Add a short introduction so students know what to expect."}</p>
          <div className="meta-row">
            <span><CalendarIcon size={14} /> {hours.length ? ORDER.filter((d) => byDay.has(d)).map((d) => WEEKDAYS[d].slice(0, 3)).join(", ") : "No hours set"}</span>
            {profile?.officeLocation && <span><MapPinIcon size={14} /> {profile.officeLocation}</span>}
          </div>
        </section>
        <TimeOffPanel
          today={today}
          days={timeOff.map((t) => ({ id: t.id, day: t.day, note: t.note, label: fmtDate(new Date(`${t.day}T12:00:00Z`)) }))}
        />
      </div>
    </div>
  );
}
