import { NextResponse, type NextRequest } from "next/server";
import { sql } from "@/lib/db";
import { getUser } from "@/lib/session";

// Marks a notification as read and sends the person to the relevant page.
export async function GET(req: NextRequest) {
  const user = await getUser();
  const id = Number(req.nextUrl.searchParams.get("id"));
  if (!user || !Number.isInteger(id)) return NextResponse.redirect(new URL("/notifications", req.url));
  const rows = await sql`update notifications set read = true where id = ${id} and user_id = ${user.id} returning href`;
  const href = rows[0]?.href;
  return NextResponse.redirect(new URL(href && href.startsWith("/") ? href : "/notifications", req.url));
}
