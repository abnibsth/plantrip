"use client";

import { CircleAlert, Loader } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { Button } from "@/components/ui";
import { QueryProvider } from "@/lib/query";
import { ApiProblem, fetchMe, type User } from "@/lib/api/client";
import { tandaiMasuk } from "@/lib/tanda-masuk";

type State =
  | { status: "memuat" }
  | { status: "masuk"; user: User }
  | { status: "keluar" }
  | { status: "error"; pesan: string };

const SessionContext = createContext<User | null>(null);

/**
 * The signed-in person. Only callable below SessionProvider, which does not
 * render its children until there is one, so this never returns null in
 * practice -- and throws rather than handing back a fake user if it is ever
 * used outside.
 */
export function useSession(): User {
  const user = useContext(SessionContext);
  if (!user) {
    throw new Error("useSession dipakai di luar SessionProvider");
  }
  return user;
}

/**
 * Resolves the session once for a whole section of the site and gates it.
 *
 * Every page under it is a data page, so it needs the three states
 * CLAUDE.md asks for: loading while /me is in flight, an error panel that can
 * be retried, and -- the "empty" case for a session -- a redirect to sign in.
 *
 * Signed out is told apart from unreachable on purpose. A network failure that
 * bounced someone to the sign-in page would look like being logged out, and
 * they would sign in again to fix a problem that was never theirs.
 */
export function SessionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [state, setState] = useState<State>({ status: "memuat" });
  // Bumped by the retry button to run the effect again.
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    fetchMe({ signal: controller.signal })
      .then((user) => {
        tandaiMasuk(true);
        setState({ status: "masuk", user });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        if (error instanceof ApiProblem && error.needsLogin) {
          tandaiMasuk(false);
          setState({ status: "keluar" });
          return;
        }
        setState({
          status: "error",
          pesan:
            error instanceof ApiProblem
              ? error.message
              : "Nggak bisa menghubungi server.",
        });
      });

    return () => controller.abort();
  }, [attempt]);

  // Navigating is a side effect of the answer, so it belongs in an effect of
  // its own rather than inside the fetch's then().
  useEffect(() => {
    if (state.status !== "keluar") return;
    router.replace(`/masuk?next=${encodeURIComponent(pathname)}`);
  }, [state.status, pathname, router]);

  const retry = useCallback(() => {
    setState({ status: "memuat" });
    setAttempt((n) => n + 1);
  }, []);

  if (state.status === "masuk") {
    return (
      <SessionContext.Provider value={state.user}>
        {/* Keyed by person, so one account's cached trips never outlive it. */}
        <QueryProvider key={state.user.id}>{children}</QueryProvider>
      </SessionContext.Provider>
    );
  }

  if (state.status === "error") {
    return (
      <Pesan icon={<CircleAlert size={20} strokeWidth={1.75} aria-hidden="true" />}>
        <p className="text-base text-tinta">{state.pesan}</p>
        <p className="mt-1 text-small text-batu">
          Cek koneksi, atau pastikan API-nya jalan dengan <code>make dev</code>.
        </p>
        <Button variant="halus" className="mt-4" onClick={retry}>
          Coba lagi
        </Button>
      </Pesan>
    );
  }

  // "memuat" and "keluar" look the same: both are a short wait, one for the
  // answer and one for the redirect.
  return <Memuat pesan={state.status === "keluar" ? "Mengarahkan ke halaman masuk…" : undefined} />;
}

/** The full-page wait, also used as the Suspense fallback around the provider. */
export function Memuat({ pesan = "Memuat…" }: { pesan?: string }) {
  return (
    <Pesan
      icon={
        <Loader size={20} strokeWidth={1.75} className="animate-spin" aria-hidden="true" />
      }
    >
      <p className="text-base text-batu">
        {pesan}
      </p>
    </Pesan>
  );
}

function Pesan({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <div
      // Announced when it replaces the spinner, which is the only way someone
      // using a screen reader learns the wait ended badly.
      role="status"
      className="flex min-h-full flex-1 flex-col items-center justify-center gap-3 bg-kabut px-4 py-16 text-center text-batu"
    >
      {icon}
      <div>{children}</div>
    </div>
  );
}
