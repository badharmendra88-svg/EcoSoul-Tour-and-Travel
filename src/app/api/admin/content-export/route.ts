import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/admin-auth";
import { can } from "@/lib/permissions";

function cell(value: unknown) {
  if (value == null) return "";
  const raw = typeof value === "string"
    ? value
    : value instanceof Date
      ? value.toISOString()
      : typeof value === "object"
        ? JSON.stringify(value) ?? ""
        : String(value);
  const safe = /^\s*[=+\-@|]/.test(raw) || /^[\t\r]/.test(raw) ? "'" + raw : raw;
  return /[",\n\r]/.test(safe) ? '"' + safe.replace(/"/g, '""') + '"' : safe;
}

function csv(columns: readonly string[], rows: Record<string, unknown>[]) {
  return "\uFEFF" + [columns.join(","), ...rows.map((row) => columns.map((key) => cell(row[key])).join(","))].join("\r\n");
}

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) return new Response("Unauthorized", { status: 401 });
  if (user.mustChangePassword) return new Response("Set your own password first", { status: 403 });
  if (!can(user.role, "content.edit")) return new Response("Forbidden", { status: 403 });

  const type = new URL(request.url).searchParams.get("type");
  let body: string;
  let filename: string;
  if (type === "destinations") {
    const rows = await db.destination.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }] });
    const columns = ["id", "name", "slug", "region", "cluster", "scene", "bestFor", "imageUrl", "imageAlt", "imageCredit", "summary", "intro", "bestTime", "howToReach", "suggestedDuration", "experiences", "practical", "faqs", "seoTitle", "seoDescription", "status", "sortOrder", "reviewedAt", "createdAt", "updatedAt"] as const;
    body = csv(columns, rows as unknown as Record<string, unknown>[]);
    filename = "ecosoul-destinations";
  } else if (type === "packages") {
    const rows = await db.package.findMany({
      orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
      include: { destinations: { select: { name: true, slug: true } } },
    });
    const columns = ["id", "title", "slug", "summary", "durationDays", "durationLabel", "tripType", "audience", "startingPrice", "currency", "priceBasis", "season", "itinerary", "inclusions", "exclusions", "notes", "imageUrl", "imageAlt", "imageCredit", "destinations", "featured", "status", "seoTitle", "seoDescription", "sortOrder", "createdAt", "updatedAt"] as const;
    body = csv(columns, rows.map((row) => ({ ...row, destinations: JSON.stringify(row.destinations) })));
    filename = "ecosoul-packages";
  } else {
    return new Response("Use type=destinations or type=packages", { status: 400 });
  }

  const date = new Date().toISOString().slice(0, 10);
  return new Response(body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": "attachment; filename=\"" + filename + "-" + date + ".csv\"",
      "Cache-Control": "no-store",
    },
  });
}
