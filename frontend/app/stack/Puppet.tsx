/* eslint-disable @next/next/no-img-element -- Cropped puppet layers use their exported dimensions. */
"use client";
import { useEffect, useRef, useState } from "react";
import "./puppet.css";

export type Mood = "idle" | "talk" | "angry" | "bonk" | "surprised" | "sleepy" | "side" | "skeptical" | "resigned" | "proud" | "inviting" | "focused";

const POS: Record<string, { left: string; top: string; width: string }> = {
 "body": {
  "left": "6.55%",
  "top": "56.26%",
  "width": "87.70%"
 },
 "face": {
  "left": "18.85%",
  "top": "18.52%",
  "width": "59.11%"
 },
 "mouth_gritted": {
  "left": "43.05%",
  "top": "48.68%",
  "width": "10.22%"
 },
 "mouth_open": {
  "left": "42.73%",
  "top": "48.52%",
  "width": "10.54%"
 },
 "brow_l": {
  "left": "28.83%",
  "top": "28.57%",
  "width": "14.54%"
 },
 "brow_r": {
  "left": "49.52%",
  "top": "24.66%",
  "width": "11.18%"
 },
 "hair": {
  "left": "17.81%",
  "top": "2.55%",
  "width": "63.82%"
 },
 "cap": {
  "left": "14.06%",
  "top": "2.87%",
  "width": "59.90%"
 },
 "eyes": {
  "left": "30.51%",
  "top": "30.81%",
  "width": "35.54%"
 },
 "eyes_closed": {
  "left": "31.87%",
  "top": "33.52%",
  "width": "33.55%"
 },
 "fx": {
  "left": "7.91%",
  "top": "37.59%",
  "width": "83.79%"
 }
};
const SRC = "/PAG/puppet/";

export default function Puppet({ mood = "idle", speaking = false, followCursor = true, className = "", reduce = false }: { mood?: Mood; speaking?: boolean; followCursor?: boolean; className?: string; reduce?: boolean }) {
  const eyes = useRef<HTMLSpanElement>(null);
  const [look, setLook] = useState({ x: 0, y: 0 });
  // eyes follow the cursor, wander when idle
  useEffect(() => {
    if (reduce || !followCursor) return;
    let last = 0;
    const move = (e: PointerEvent) => {
      if (!followCursor || !eyes.current) return;
      const r = eyes.current.getBoundingClientRect();
      const c = (v: number) => Math.max(-1, Math.min(1, v * 1.6));
      setLook({ x: c((e.clientX - (r.left + r.width / 2)) / (innerWidth / 2)), y: c((e.clientY - (r.top + r.height / 2)) / (innerHeight / 2)) });
      last = Date.now();
    };
    addEventListener("pointermove", move);
    const wander = reduce ? undefined : setInterval(() => { if (Date.now() - last > 4000 && Math.random() < .5) setLook({ x: Math.random() * 2 - 1, y: Math.random() * 1.4 - .7 }); }, 1800);
    return () => { removeEventListener("pointermove", move); if (wander) clearInterval(wander); };
  }, [followCursor, reduce]);

  const cls = ["np", `np-${mood}`, mood === "sleepy" ? "np-closed" : "", speaking ? "np-talk" : "", className].join(" ");
  // Individual cropped layers share the positions exported from Krita.
  const img = (n: string, c: string) => <img className={c} src={SRC + n + ".png"} alt="" style={POS[n]} />;

  return (
    <span className={cls} role="img" aria-label="Nazar, hand-drawn cartoon">
      <span className="np-rig">
        {img("body", "np-body")}
        <span className="np-head">
          {img("face", "np-face")}
          {img("mouth_gritted", "np-m-gritted")}
          {img("mouth_open", "np-m-open")}
          {img("brow_l", "np-bl")}
          {img("brow_r", "np-br")}
          {img("hair", "np-hair")}
          {img("cap", "np-cap")}
          <span ref={eyes} className="np-eyes" style={POS.eyes}>
            <img src={SRC + "eyes_white.png"} alt="" />
            <span className="np-pmask"><img className="np-pupils" src={SRC + "pupils.png"} alt="" style={{ translate: `${(look.x * 4.5).toFixed(2)}% ${(look.y * 7).toFixed(2)}%` }} /></span>
          </span>
          {img("eyes_closed", "np-e-closed")}
          <span className="np-zzz" aria-hidden="true"><span>z</span><span>z</span><span>Z</span></span>
        </span>
        {img("fx", "np-fx")}
      </span>
    </span>
  );
}
