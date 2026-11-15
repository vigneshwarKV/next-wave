import { Suspense } from "react";
import { JoinButton } from "@/components/join-button";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getCurrentUser } from "@/lib/auth";

/**
 * Shell for every signed-in page. Access is enforced in src/proxy.ts; people
 * data is additionally protected by Supabase RLS.
 *
 * Pages render a <Backdrop> as their first child. <main> is intentionally not
 * positioned so the backdrop anchors to this wrapper and sits behind the header.
 */
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div style={{ position: "relative", minHeight: "100vh", overflow: "hidden" }}>
      <SiteHeader
        action={
          <Suspense fallback={<JoinButton />}>
            <HeaderJoin />
          </Suspense>
        }
      />
      <main>{children}</main>
      <SiteFooter />
    </div>
  );
}

async function HeaderJoin() {
  const user = await getCurrentUser();
  return (
    <JoinButton
      user={{
        name: user.name,
        email: user.email,
        avatarUrl: user.avatarUrl,
        tier: user.person?.tier ?? "member",
        tierSince: user.person?.tierSince ?? null,
        memberSince: user.person?.memberSince ?? null,
      }}
    />
  );
}
