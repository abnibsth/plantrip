"use client";

import { CircleAlert, Wrench } from "lucide-react";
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
      <a
        href={googleLoginHref(next)}
        className={buttonClass({
          size: "besar",
          className: "bg-langit-hero hover:bg-laut active:bg-rimba",
        })}
      >
        <span className="grid size-8 place-items-center rounded-input bg-awan">
          <LogoGoogle />
        </span>
        Lanjut dengan Google
      </a>

      {serverPengembangan ? <MasukPengembangan next={next} /> : null}
    </div>
  );
}

/** Google's mark, in its own colours, on the white tile its rules ask for. */
function LogoGoogle() {
  return (
    <svg viewBox="0 0 18 18" className="size-[18px]" aria-hidden="true" focusable="false">
      <path
        fill="var(--color-google-biru)"
        d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.615z"
      />
      <path
        fill="var(--color-google-hijau)"
        d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332C2.438 15.983 5.482 18 9 18z"
      />
      <path
        fill="var(--color-google-kuning)"
        d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A9 9 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332z"
      />
      <path
        fill="var(--color-google-merah)"
        d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0 5.482 0 2.438 2.017.957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z"
      />
    </svg>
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
    <section className="mt-2 rounded-card bg-langit-siang/60 p-5">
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
        <Button
          type="submit"
          variant="halus"
          className="border-laut/50 bg-awan text-laut hover:bg-langit-siang"
          loading={state.status === "kirim"}>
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
