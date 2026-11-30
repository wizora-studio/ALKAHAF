"use client";

import dynamic from "next/dynamic";

const LiveChatWidget = dynamic(() => import("./live-chat-widget"), {
  ssr: false,
});

export default function DeferredLiveChat() {
  return <LiveChatWidget />;
}
