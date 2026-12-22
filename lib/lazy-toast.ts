"use client";

type ToastApi = typeof import("sonner")["toast"];
type ToastLevel = "success" | "error" | "info";

let toastPromise: Promise<ToastApi> | undefined;

function ensureLazyToaster(): Promise<ToastApi> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Toast unavailable on server"));
  }
  toastPromise ??= (async () => {
    const [{ createElement }, { createRoot }, { Toaster, toast }] =
      await Promise.all([
        import("react"),
        import("react-dom/client"),
        import("sonner"),
      ]);

    const existing = document.querySelector("[data-lazy-toaster]");
    if (!existing) {
      const container = document.createElement("div");
      container.setAttribute("data-lazy-toaster", "true");
      document.body.appendChild(container);
      createRoot(container).render(
        createElement(Toaster, { position: "top-center", richColors: true }),
      );
      // Let Toaster's subscriber effect mount before dispatching the first toast.
      await new Promise<void>((resolve) => {
        window.requestAnimationFrame(() => window.setTimeout(resolve, 0));
      });
    }

    return toast;
  })().catch((err) => {
    toastPromise = undefined;
    throw err;
  });

  return toastPromise;
}

function show(level: ToastLevel, message: string) {
  void ensureLazyToaster()
    .then((toast) => {
      toast[level](message);
    })
    .catch(() => {
      // Never break form completion if the toast chunk fails to load.
    });
}

export const toast = {
  success: (message: string) => show("success", message),
  error: (message: string) => show("error", message),
  info: (message: string) => show("info", message),
};
