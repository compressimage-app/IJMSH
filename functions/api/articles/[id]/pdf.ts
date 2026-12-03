import { sanitizePdfFilename } from "../../../../lib/validation";
import { errorResponse, type Env } from "../../../_lib/helpers";

interface ArticleDownloadRow {
  id: string;
  r2_key: string;
  original_filename: string;
  status: string;
}

export const onRequestGet: PagesFunction<Env> = async ({ params, request, env, waitUntil }) => {
  const id = String(params.id || "").trim();
  if (!id) {
    return errorResponse("INVALID_ID", "Missing article identifier.", 400);
  }

  const row = await env.DB.prepare(
    "SELECT id, r2_key, original_filename, status FROM submitted_articles WHERE id = ? AND status = 'approved'"
  )
    .bind(id)
    .first<ArticleDownloadRow>();

  if (!row) {
    return errorResponse("NOT_FOUND", "Approved article PDF not found.", 404);
  }

  const object = await env.PDF_BUCKET.get(row.r2_key);
  if (!object) {
    return errorResponse("FILE_MISSING", "PDF object not found in storage.", 404);
  }

  const url = new URL(request.url);
  const isAttachment = url.searchParams.get("download") === "1";
  const dispositionType = isAttachment ? "attachment" : "inline";
  const safeName = sanitizePdfFilename(row.original_filename);

  waitUntil(
    env.DB.prepare(
      "UPDATE submitted_articles SET download_count = download_count + 1 WHERE id = ?"
    )
      .bind(row.id)
      .run()
      .catch((err) => console.error("Failed to increment download_count:", err))
  );

  const headers = new Headers();
  headers.set("Content-Type", "application/pdf");
  headers.set("Content-Disposition", `${dispositionType}; filename="${safeName}"`);
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Cache-Control", "public, max-age=3600");
  if (typeof object.size === "number") {
    headers.set("Content-Length", String(object.size));
  }

  return new Response(object.body, {
    status: 200,
    headers,
  });
};
