import Link from "next/link";
import { CRISIS_MESSAGE } from "@/lib/crisis";
import { LifeBuoyIcon } from "@/components/chat/Icons";

export function CrisisNotice({ showBooking = true }: { showBooking?: boolean }) {
  return (
    <div className="notice notice-crisis" role="alert">
      <span className="notice-icon"><LifeBuoyIcon /></span>
      <div>
        <strong>You don&apos;t have to go through this alone.</strong>
        <p>{CRISIS_MESSAGE}</p>
        {showBooking && (
          <Link href="/counsellors" className="btn btn-small">
            Talk to an ATU counsellor
          </Link>
        )}
      </div>
    </div>
  );
}
