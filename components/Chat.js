"use client";

import { useEffect, useRef, useState } from "react";

// "" (puste) = same-origin przez reverse-proxy (produkcja). Nieustawione = localhost (dev).
const API_BASE = process.env.NEXT_PUBLIC_API_BASE ?? "http://localhost:8000";
const GREETING = {
  role: "bot",
  text: "Cześć! Jestem asystentem AI Wiktora. Zapytaj o jego projekty, umiejętności, doświadczenie albo kontakt. 👋",
};

export default function Chat({ onState }) {
  const [messages, setMessages] = useState([GREETING]);
  const [typing, setTyping] = useState(false);
  const [busy, setBusy] = useState(false);
  const [value, setValue] = useState("");
  const listRef = useRef(null);
  const inputRef = useRef(null);

  const convId = useRef(null);
  const lastId = useRef(0);
  const typingRef = useRef(false);

  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages, typing]);

  // wczytaj istniejącą rozmowę po odświeżeniu
  useEffect(() => {
    const saved = typeof window !== "undefined" && window.localStorage.getItem("mojeai_conv");
    if (saved) convId.current = saved;
    const id = setInterval(poll, 2500);
    poll();
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function roleToCls(role) {
    if (role === "user") return "me";
    if (role === "wiktor") return "wiktor";
    return "bot";
  }

  async function poll() {
    const cid = convId.current;
    if (!cid) return;
    try {
      const r = await fetch(`${API_BASE}/conv/${cid}/messages?after=${lastId.current}`);
      const data = await r.json();
      const fresh = data.messages || [];
      if (fresh.length) {
        setMessages((m) => [...m, ...fresh.map((x) => ({ role: roleToCls(x.role), text: x.content }))]);
        lastId.current = Math.max(lastId.current, ...fresh.map((x) => x.id));
        // jeśli przyszła odpowiedź (bot/wiktor) - zakończ "pisze" + reakcja awatara
        if (fresh.some((x) => x.role !== "user")) {
          if (typingRef.current) { typingRef.current = false; setTyping(false); }
          onState?.("speaking");
          setTimeout(() => onState?.("idle"), 1200);
        }
      }
    } catch (e) {}
  }

  async function send() {
    const text = value.trim();
    if (!text || busy) return;
    setMessages((m) => [...m, { role: "me", text }]);
    setValue("");
    setBusy(true);
    setTyping(true);
    typingRef.current = true;
    onState?.("thinking");
    try {
      const r = await fetch(`${API_BASE}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, conv_id: convId.current }),
      });
      const data = await r.json();
      if (data.conv_id) {
        convId.current = data.conv_id;
        if (typeof window !== "undefined") window.localStorage.setItem("mojeai_conv", data.conv_id);
      }
      if (typeof data.user_mid === "number") lastId.current = data.user_mid;
      if (data.error === "rate_limited") {
        setTyping(false); typingRef.current = false;
        setMessages((m) => [...m, { role: "bot", text: data.reply }]);
        onState?.("idle");
      } else {
        // odpowiedź (bot) dociągnie polling; przy braku backendu pokaż błąd
        poll();
      }
    } catch (err) {
      setTyping(false); typingRef.current = false;
      setMessages((m) => [...m, { role: "bot", text: "[nie mogę połączyć się z asystentem — sprawdź, czy backend mojeai działa]" }]);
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
      <h1>Wiktor <span>Makowski</span></h1>
      <div className="sub">AI · Automation · DevOps — porozmawiaj z moim asystentem</div>

      <div id="chat" ref={listRef}>
        {messages.map((m, i) => (
          <div key={i} className={"msg " + m.role}>
            {m.role === "wiktor" && <span className="who">Wiktor</span>}
            {m.text}
          </div>
        ))}
        {typing && <div className="msg bot typing">pisze…</div>}
      </div>

      <form onSubmit={(e) => { e.preventDefault(); send(); }}>
        <textarea
          id="input" ref={inputRef} rows={1} placeholder="Napisz wiadomość…"
          value={value} onChange={(e) => setValue(e.target.value)} onKeyDown={onKeyDown} autoComplete="off"
        />
        <button type="submit" disabled={busy}>Wyślij</button>
      </form>

      <div className="links">
        <a href="https://github.com/diablak04" target="_blank" rel="noopener noreferrer">GitHub</a>
        <a href="https://www.linkedin.com/in/wiktor4makowski/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
        <a href="mailto:wiktormakowski.bsns04@gmail.com">E-mail</a>
      </div>
    </>
  );
}
