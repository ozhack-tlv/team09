import "server-only";
import { sql } from "./db";

export async function notify(userId: string, text: string, href: string) {
  await sql`insert into notifications (user_id, text, href) values (${userId}, ${text}, ${href})`;
}
