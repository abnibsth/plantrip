import { ToastProvider } from "@/components/ui/toast";

/**
 * The gallery is the one route today that raises toasts, so it carries the
 * provider itself rather than the root layout handing it to every page.
 * The app routes will do the same when they arrive in task 1.5.
 */
export default function UiLayout({ children }: LayoutProps<"/ui">) {
  return <ToastProvider>{children}</ToastProvider>;
}
