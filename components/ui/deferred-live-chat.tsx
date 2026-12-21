"use client";

import { useCallback, useState, type ComponentType } from "react";
import { FaWhatsapp } from "./social-icons";
import styles from "./live-chat-widget.module.css";

type LiveChatComponent = ComponentType<{ initialOpen?: boolean }>;

let widgetPromise: Promise<LiveChatComponent> | undefined;

function loadLiveChatWidget(): Promise<LiveChatComponent> {
  widgetPromise ??= import("./live-chat-widget")
    .then((mod) => mod.default)
    .catch((err) => {
      widgetPromise = undefined;
      throw err;
    });
  return widgetPromise;
}

export default function DeferredLiveChat() {
  const [Widget, setWidget] = useState<LiveChatComponent | null>(null);
  const [openOnMount, setOpenOnMount] = useState(false);
  const [loading, setLoading] = useState(false);

  const preload = useCallback(() => {
    void loadLiveChatWidget().catch(() => {});
  }, []);

  const handleOpen = useCallback(() => {
    setOpenOnMount(true);
    setLoading(true);
    loadLiveChatWidget()
      .then((Loaded) => setWidget(() => Loaded))
      .catch(() => {
        setOpenOnMount(false);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  if (Widget) {
    return <Widget initialOpen={openOnMount} />;
  }

  return (
    <button
      type="button"
      className={styles.trigger}
      aria-label="Chat on WhatsApp"
      aria-expanded={false}
      aria-haspopup="dialog"
      aria-busy={loading || undefined}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") preload();
      }}
      onTouchStart={preload}
      onFocus={preload}
      onClick={handleOpen}
    >
      <FaWhatsapp />
    </button>
  );
}
