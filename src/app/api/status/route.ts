import { tabel } from "@/lib/data/repo";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await tabel("Unit");
    return Response.json({ tersambung: true });
  } catch (e) {
    console.error(e);
    return Response.json({ tersambung: false }, { status: 503 });
  }
}
