import { getEntry } from "@/cms";
import { toPlainMarkdown } from "@joshadamsaus/cms/domain/content-views";

// An entry's plain markdown copy, served at its URL plus .md by the rewrite in next.config.ts.
export async function GET(
  _request: Request,
  { params }: RouteContext<"/md/[...path]">,
) {
  const document = await getEntry((await params).path);
  if (!document) return new Response("Not found", { status: 404 });

  return new Response(toPlainMarkdown(document), {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
}
