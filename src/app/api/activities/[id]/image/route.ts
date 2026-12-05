import { db } from "@/lib/db";

// Serve l'immagine di un'attività salvata nel database.
// L'URL contiene ?v=<updatedAt>, quindi il browser può tenerla in cache a lungo.
export async function GET(_req: Request, ctx: RouteContext<"/api/activities/[id]/image">) {
  const { id } = await ctx.params;
  const activity = await db.activity.findUnique({
    where: { id },
    select: { image: true, imageType: true },
  });
  if (!activity?.image || !activity.imageType) {
    return new Response("Immagine non trovata", { status: 404 });
  }
  return new Response(new Uint8Array(activity.image), {
    headers: {
      "Content-Type": activity.imageType,
      "Cache-Control": "private, max-age=31536000, immutable",
    },
  });
}
