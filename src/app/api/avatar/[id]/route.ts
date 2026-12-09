import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

// Profile photos for logged-in users. Avatars draw this as a background image over the initials,
// so a 404 simply leaves the initials showing. Cached briefly; your own avatar adds ?v= to refresh.
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return new Response(null, { status: 401 });
  const { id } = await params;
  const photo = await prisma.userPhoto.findUnique({ where: { userId: id }, select: { data: true, contentType: true } });
  if (!photo) {
    return new Response(null, { status: 404, headers: { "cache-control": "private, max-age=300" } });
  }
  return new Response(new Uint8Array(photo.data), {
    headers: {
      "content-type": photo.contentType,
      "cache-control": "private, max-age=300",
      "x-content-type-options": "nosniff",
    },
  });
}
