"use client";

import { CircleAlert, LogIn, Wrench } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { Button, Input, buttonClass } from "@/components/ui";
import { ApiProblem, devLogin, fetchHealth, googleLoginHref } from "@/lib/api/client";

interface PanelMasukProps {
  /** Where to go after signing in. Already narrowed by safeNext. */
  next: string;
}

type State =
  | { status: "diam" }
  | { status: "kirim" }
  /**
   * A failure is either about the email field or about everything else, never
   * both, so the two messages are separate and only one is ever set.
   */
  | { status: "gagal"; pesan?: string; pesanField?: string };

/**
 * The two ways in: Google for everyone, and a sample account while developing.
 *
 * The Google side is a plain link, not a fetch. The flow is a chain of
 * redirects between us, Google, and back, and the browser has to walk it
 * itself; an XHR would be stopped by Google's own framing rules at the first
 * step.
 */
export function PanelMasuk({ next }: PanelMasukProps) {
  // Whether to offer the development login is the API's business, not this
  // build's: a production bundle is exactly what runs against a development
  // server during `npm start`, so NODE_ENV here would say "production" while
  // DEV_LOGIN on the server is on. /health reports the server's own
  // environment and is public, so one call answers it with no new contract and
  // no second copy of DEV_LOGIN in the frontend's config.
  const [serverPengembangan, setServerPengembangan] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetchHealth({ signal: controller.signal })
      .then((health) => setServerPengembangan(health.env !== "production"))
      .catch(() => {
        // Hidden is the safe answer. If the API is unreachable the development
        // login could not work anyway.
      });
    return () => controller.abort();
  }, []);

  return (
    <div className="mt-6 flex flex-col gap-4">
      <a href={googleLoginHref(next)} className={buttonClass({ size: "besar" })}>
        <LogIn size={18} strokeWidth={1.75} aria-hidden="true" />
        Lanjut dengan Google
      </a>

      {serverPengembangan ? <MasukPengembangan next={next} /> : null}
    </div>
  );
}

/**
 * Shown when the API is not a production server. DEV_LOGIN can still be off
 * there, so the endpoint behind this panel may answer 404 -- which is why that
 * case gets its own message instead of looking like a bug.
 */
function MasukPengembangan({ next }: { next: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [state, setState] = useState<State>({ status: "diam" });

  async function masuk() {
    setState({ status: "kirim" });
    try {
      await devLogin(email.trim() === "" ? {} : { email: email.trim() });
      router.push(next);
      // The session lives in a cookie the server reads, so anything already
      // rendered has to be fetched again rather than reused from the cache.
      router.refresh();
    } catch (error) {
      setState({ status: "gagal", ...bacaError(error) });
    }
  }

  return (
    <section className="mt-2 rounded-input border border-batu/20 bg-kabut/60 p-4">
      <h2 className="flex items-center gap-2 text-small font-semibold text-batu">
        <Wrench size={16} strokeWidth={1.75} aria-hidden="true" />
        Login pengembangan
      </h2>
      <p className="mt-1 text-small text-batu">
        Masuk tanpa Google. Kosongkan email untuk jadi pengguna contoh, atau isi
        alamat lain untuk berpura-pura jadi orang kedua.
      </p>

      <form
        className="mt-3 flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          if (state.status !== "kirim") void masuk();
        }}
      >
        <Input
          type="email"
          name="email"
          label="Email"
          placeholder="budi@contoh.test"
          autoComplete="off"
          value={email}
          // A rejected address belongs on the field it came from, not in the
          // box at the bottom.
          error={state.status === "gagal" ? state.pesanField : undefined}
          onChange={(event) => {
            setEmail(event.target.value);
            // Clearing on edit, so a stale complaint does not sit under a
            // field the person has already fixed.
            if (state.status === "gagal") setState({ status: "diam" });
          }}
        />
        <Button type="submit" variant="halus" loading={state.status === "kirim"}>
          Masuk
        </Button>
      </form>

      {state.status === "gagal" && state.pesan ? (
        <p role="alert" className="mt-3 flex items-start gap-2 text-small text-bahaya">
          <CircleAlert
            size={16}
            strokeWidth={1.75}
            className="mt-px shrink-0"
            aria-hidden="true"
          />
          {state.pesan}
        </p>
      ) : null}
    </section>
  );
}

function bacaError(error: unknown): { pesan?: string; pesanField?: string } {
  if (!(error instanceof ApiProblem)) {
    return { pesan: "Login gagal. Coba lagi, ya." };
  }
  if (error.code === "not_found") {
    // The panel is shown by build mode, the endpoint is opened by DEV_LOGIN, so
    // the two can disagree. Say which one to change rather than showing the
    // server's bare "not found".
    return {
      pesan:
        "Login pengembangan dimatikan di server. Set DEV_LOGIN=true di .env, lalu jalankan ulang API-nya.",
    };
  }
  // A validation_failed names the field it is about; there is only one here.
  const field = error.fields.email;
  return field ? { pesanField: field } : { pesan: error.message };
}
