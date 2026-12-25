import { NextResponse, type NextRequest } from "next/server";

const PROTECTED_PREFIXES = ["/admin", "/dashboard"];
// Pages that only make sense when logged OUT — members get sent to their area.
const GUEST_ONLY_PREFIXES = ["/membership/apply"];

const matches = (pathname: string, p: string) =>
  pathname === p || pathname.startsWith(`${p}/`);

// Best-effort decode of the JWT payload to route a signed-in user to the right
// home — admins to the console, members to their dashboard. Not verified: this
// only decides *where* to send them; the destination pages do the real checks.
function dashboardFor(token: string | undefined): string {
  if (!token) return "/dashboard";
  try {
    const payload = token.split(".")[1] ?? "";
    let b64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    b64 += "=".repeat((4 - (b64.length % 4)) % 4);
    const data = JSON.parse(atob(b64)) as { role?: string };
    return data.role === "admin" ? "/admin" : "/dashboard";
  } catch {
    return "/dashboard";
  }
}

// Students sign in separately (their own cookie and pages).
const STUDENT_PROTECTED = ["/students/dashboard"];
// Not /students/login: the cookie can outlive the account (suspended, expired),
// and the dashboard sends such a student to sign in — redirecting them back
// from there would loop. The sign-in page checks the session itself instead.
const STUDENT_GUEST_ONLY = ["/students/register"];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get("wpn_token");
  const studentToken = request.cookies.get("wpn_student");

  if (STUDENT_GUEST_ONLY.some((p) => matches(pathname, p))) {
    if (studentToken) {
      return NextResponse.redirect(new URL("/students/dashboard", request.url));
    }
    return NextResponse.next();
  }
  if (STUDENT_PROTECTED.some((p) => matches(pathname, p))) {
    if (!studentToken) {
      const url = new URL("/students/login", request.url);
      url.searchParams.set("next", pathname);
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  // Already signed in? Don't show the application form again.
  if (GUEST_ONLY_PREFIXES.some((p) => matches(pathname, p))) {
    if (token) {
      return NextResponse.redirect(
        new URL(dashboardFor(token.value), request.url)
      );
    }
    return NextResponse.next();
  }

  // Members-only pages: send signed-out visitors to login.
  if (PROTECTED_PREFIXES.some((p) => matches(pathname, p))) {
    if (!token) {
      const url = new URL("/login", request.url);
      url.searchParams.set("next", pathname);
      return NextResponse.redirect(url);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/dashboard/:path*",
    "/membership/apply/:path*",
    "/students/dashboard/:path*",
    "/students/register/:path*",
  ],
};
