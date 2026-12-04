"use client";

import { useEffect, useRef, useState } from "react";

// "" (puste) = same-origin przez reverse-proxy (produkcja). Nieustawione = localhost (dev).
const API_BASE = process.env.NEXT_PUBLIC_API_BASE ?? "http://localhost:8000";

export default function Chat({ onState }) {
  const [messages, setMessages] = useState([
    {
      role: "bot",
      text: "Cześć! Jestem asystentem AI Wiktora. Zapytaj o jego projekty, umiejętności, doświadczenie albo kontakt. 👋",
    },
  ]);
  const [typing, setTyping] = useState(false);
  const [busy, setBusy] = useState(false);
  const [value, setValue] = useState("");
  const listRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages, typing]);

  async function send() {
    const text = value.trim();
    if (!text || busy) return;
    setMessages((m) => [...m, { role: "me", text }]);
    setValue("");
    setBusy(true);
    setTyping(true);
    onState?.("thinking");
    // historia rozmowy: mapujemy nasze role na format modelu i dokładamy nowe pytanie
    const history = messages.map((m) => ({
      role: m.role === "me" ? "user" : "assistant",
      content: m.text,
    }));
    history.push({ role: "user", content: text });
    try {
      const r = await fetch(API_BASE + "/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history, model: "qwen" }),
      });
      const data = await r.json();
      setTyping(false);
      setMessages((m) => [...m, { role: "bot", text: data.reply }]);
      onState?.("speaking");               // -> awatar: stukanie w klawiaturę
      setTimeout(() => onState?.("idle"), 1200);
    } catch (err) {
      setTyping(false);
      setMessages((m) => [
        ...m,
        { role: "bot", text: "[nie mogę połączyć się z asystentem — sprawdź, czy backend mojeai działa]" },
      ]);
      onState?.("idle");
    } finally {
      setBusy(false);
      inputRef.current?.focus();
    }
  }

  function onKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  }

  return (
    <>
      <h1>
        Wiktor <span>Makowski</span>
      </h1>
      <div className="sub">AI · Automation · DevOps — porozmawiaj z moim asystentem</div>

      <div id="chat" ref={listRef}>
        {messages.map((m, i) => (
          <div key={i} className={"msg " + (m.role === "me" ? "me" : "bot")}>
            {m.text}
          </div>
        ))}
        {typing && <div className="msg bot typing">pisze…</div>}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
      >
        <textarea
          id="input"
          ref={inputRef}
          rows={1}
          placeholder="Napisz wiadomość…"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={onKeyDown}
          autoComplete="off"
        />
        <button type="submit" disabled={busy}>
          Wyślij
        </button>
      </form>

      <div className="links">
        <a href="https://github.com/diablak04" target="_blank" rel="noopener noreferrer">GitHub</a>
        <a href="https://www.linkedin.com/in/wiktor4makowski/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
        <a href="mailto:wiktormakowski.bsns04@gmail.com">E-mail</a>
      </div>
    </>
  );
}
