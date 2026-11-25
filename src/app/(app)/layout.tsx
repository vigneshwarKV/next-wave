import { Suspense } from "react";
import { AccountFallback, AccountNavItem, HeaderJoin } from "@/components/join-button";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getJoinUser } from "@/lib/membership";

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
        account={
          <Suspense fallback={<AccountFallback />}>
            <HeaderAccount />
          </Suspense>
        }
        action={
          <Suspense fallback={null}>
            <HeaderJoinSlot />
          </Suspense>
        }
      />
      <main>{children}</main>
      <SiteFooter />
    </div>
  );
}

/** "Account" in the nav pill: the user's photo, opening the account pop-up. */
async function HeaderAccount() {
  return <AccountNavItem user={await getJoinUser()} />;
}

/** Join NextWave at the header's right, until the user joins. */
async function HeaderJoinSlot() {
  return <HeaderJoin user={await getJoinUser()} />;
}
