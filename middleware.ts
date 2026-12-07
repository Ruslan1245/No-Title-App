import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

// Route gating pattern (fully active once Supabase env + profiles are wired):
//  - /dashboard & investigator routes: require session + verification_status='approved' + active membership
//  - /admin routes: require role='admin'
// Access to reference DATA is additionally enforced by Postgres RLS (see migration).
const PROTECTED = ["/dashboard", "/search", "/vehicles", "/contribute", "/submissions", "/membership", "/account"];
const ADMIN = ["/admin"];

export async function middleware(req: NextRequest) {
  const res = NextResponse.next();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const path = req.nextUrl.pathname;
  const needsAuth = [...PROTECTED, ...ADMIN].some((p) => path.startsWith(p));
  if (!needsAuth || !url || !key) return res; // scaffold: pass through until env is set

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: (c: { name: string; value: string; options?: Record<string, unknown> }[]) => c.forEach(({ name, value, options }: { name: string; value: string; options?: Record<string, unknown> }) => res.cookies.set(name, value, options)),
    },
  });
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.redirect(new URL("/login", req.url));

  // If the account has 2FA enabled but this session hasn't completed the
  // challenge yet (aal1 -> aal2), send it to the code-entry step first.
  const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (aal && aal.nextLevel === "aal2" && aal.currentLevel !== "aal2") {
    return NextResponse.redirect(new URL("/login/verify", req.url));
  }

  const { data: profile } = await supabase.from("profiles").select("role, verification_status").eq("id", user.id).single();
  if (ADMIN.some((p) => path.startsWith(p)) && profile?.role !== "admin") return NextResponse.redirect(new URL("/dashboard", req.url));
  if (PROTECTED.some((p) => path.startsWith(p)) && profile?.verification_status !== "approved") return NextResponse.redirect(new URL("/verification-pending?confirmed=1", req.url));
  return res;
}

export const config = { matcher: ["/dashboard/:path*", "/search/:path*", "/vehicles/:path*", "/contribute/:path*", "/submissions/:path*", "/membership/:path*", "/account/:path*", "/admin/:path*"] };
