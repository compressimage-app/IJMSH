import { sanitizePdfFilename } from "../../../../../lib/validation";
import { errorResponse, requireAdmin, type Env } from "../../../../_lib/helpers";

export const onRequestGet: PagesFunction<Env> = async ({ params, request, env }) => {
  const authError = await requireAdmin(request, env);
  if (authError) return authError;

  const id = String(params.id || "").trim();
  if (!id) return errorResponse("INVALID_ID", "Missing article ID.", 400);

  const row = await env.DB.prepare(
    "SELECT r2_key, original_filename FROM submitted_articles WHERE id = ?"
  )
    .bind(id)
    .first<{ r2_key: string; original_filename: string }>();

  if (!row) {
    return errorResponse("NOT_FOUND", "Submitted article not found.", 404);
  }

  const object = await env.PDF_BUCKET.get(row.r2_key);
  if (!object) {
    return errorResponse("FILE_MISSING", "PDF object not found in storage.", 404);
  }

  const safeName = sanitizePdfFilename(row.original_filename);
  const headers = new Headers();
  headers.set("Content-Type", "application/pdf");
  headers.set("Content-Disposition", `inline; filename="${safeName}"`);
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Cache-Control", "no-store");

  return new Response(object.body, { status: 200, headers });
};
