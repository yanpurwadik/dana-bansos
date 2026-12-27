import { env, mintaToken, panggil } from "@/lib/google/client";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { access_token } = await mintaToken({
      grant_type: "refresh_token",
      refresh_token: env("GOOGLE_REFRESH_TOKEN"),
    });
    await panggil(
      `https://sheets.googleapis.com/v4/spreadsheets/${env("SPREADSHEET_ID")}/values/Unit!B2`,
      { headers: { Authorization: `Bearer ${access_token}` } },
    );
    return Response.json({ tersambung: true });
  } catch (e) {
    console.error(e);
    return Response.json({ tersambung: false }, { status: 503 });
  }
}
