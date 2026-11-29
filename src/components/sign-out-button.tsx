/**
 * Signs the user out (POST /auth/signout, which redirects to /signin). Lives in the account pop-up.
 */
export function SignOutButton() {
  return (
    <form action="/auth/signout" method="post" style={{ display: "contents" }}>
      <button type="submit" className="signout-link">
        Sign out
      </button>
    </form>
  );
}
