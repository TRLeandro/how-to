import { NextResponse, type NextRequest } from "next/server";
import { resolveSubdomainRoute } from "@/core/routing/resolve-host";

export function proxy(request: NextRequest): NextResponse {
  const rawHost =
    request.headers.get("x-forwarded-host")?.split(",")[0] ??
    request.headers.get("host") ??
    "";
  const host = rawHost.trim();
  const forwardedProto = request.headers
    .get("x-forwarded-proto")
    ?.split(",")[0]
    ?.trim()
    .toLowerCase();
  const protocol: "http" | "https" =
    forwardedProto === "https" || request.nextUrl.protocol === "https:"
      ? "https"
      : "http";

  const result = resolveSubdomainRoute({
    host,
    pathname: request.nextUrl.pathname,
    search: request.nextUrl.search,
    protocol,
  });

  switch (result.action) {
    case "pass-through":
    case "next":
      return NextResponse.next();
    case "not-found":
      return new NextResponse("Not Found", { status: 404 });
    case "redirect":
      return new NextResponse(null, {
        status: result.status,
        headers: { Location: result.destination },
      });
    case "rewrite": {
      const rewriteUrl = request.nextUrl.clone();
      rewriteUrl.pathname = result.destinationPath;
      return NextResponse.rewrite(rewriteUrl);
    }
  }
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
