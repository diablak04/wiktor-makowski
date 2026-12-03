"use client";

import { useState } from "react";
import Avatar from "../components/Avatar";
import Chat from "../components/Chat";

export default function Home() {
  // wspólny stan awatara, sterowany z czatu: 'idle' | 'thinking' | 'speaking'
  const [avatarState, setAvatarState] = useState("idle");

  return (
    <div className="layout">
      <aside className="avatar-col">
        <Avatar state={avatarState} />
      </aside>
      <section className="chat-col">
        <Chat onState={setAvatarState} />
      </section>
    </div>
  );
}
