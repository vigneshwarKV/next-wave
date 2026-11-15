import type { NextRequest } from "next/server";

/**
 * The origin the browser used (honours proxies). `request.nextUrl.origin` can be the
 * server's bind address (e.g. http://0.0.0.0:3000 in Docker), which breaks redirects.
 */
export function requestOrigin(request: NextRequest) {
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!host) return request.nextUrl.origin;
  const proto = request.headers.get("x-forwarded-proto") ?? request.nextUrl.protocol.replace(":", "");
  return `${proto}://${host}`;
}
