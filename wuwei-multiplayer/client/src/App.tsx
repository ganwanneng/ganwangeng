import { useEffect, useRef, useState } from "react";
import { api, type ApiResponse } from "./api";
import { GAME_CSS, GAME_HTML } from "./game-source";
import { netBridge } from "./net";
import { startGame } from "./game.js";
import coverUrl from "./assets/cover.jpg";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../server/src/actions";

const FIELDS = actionFields<typeof Actions>();

type Snapshot = ApiResponse<typeof api, "tick">;

function getPid(): string {
  let pid = localStorage.getItem("wq-pid");
  if (!pid) {
    pid = `p-${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`;
    localStorage.setItem("wq-pid", pid);
  }
  return pid;
}

const panelStyle: React.CSSProperties = {
  position: "fixed", zIndex: 60, right: 12, top: "calc(max(12px, env(safe-area-inset-top)) + 52px)",
  width: "min(360px, calc(100vw - 24px))", maxHeight: "calc(100dvh - 24px)", overflowY: "auto",
  background: "rgba(10,16,20,.92)", color: "#eef3f8", border: "1px solid rgba(47,214,200,.45)",
  borderRadius: 14, padding: 16, fontFamily: "'Noto Sans SC', system-ui, sans-serif",
  boxShadow: "0 18px 50px rgba(0,0,0,.55)", backdropFilter: "blur(6px)",
};
const btn: React.CSSProperties = {
  minHeight: 44, padding: "10px 14px", borderRadius: 9, border: "1px solid rgba(255,255,255,.18)",
  background: "#1b2831", color: "#eef3f8", fontSize: 15, fontWeight: 700, cursor: "pointer",
};
const primaryBtn: React.CSSProperties = { ...btn, background: "#0e7a6a", borderColor: "#2fd6c8" };
const inputStyle: React.CSSProperties = {
  width: "100%", minHeight: 44, padding: "10px 12px", borderRadius: 9, boxSizing: "border-box",
  border: "1px solid rgba(255,255,255,.22)", background: "#0d151b", color: "#fff", fontSize: 16,
};

export function App() {
  const gameRef = useRef<HTMLDivElement>(null);
  const mountedRef = useRef(false);
  const [pid] = useState(getPid);
  const [name, setName] = useState(() => localStorage.getItem("wq-name") ?? "");
  // Room code carried by an invite link (?room=XXXXXX): recognized on open
  // so a friend only needs a nickname to join, no manual code entry.
  const [inviteCode] = useState(() => {
    try {
      return (new URLSearchParams(window.location.search).get("room") ?? "").toUpperCase().slice(0, 6);
    } catch { return ""; }
  });
  const [codeInput, setCodeInput] = useState(inviteCode);
  const [showManual, setShowManual] = useState(false);
  const [autoJoining, setAutoJoining] = useState(false);
  const [snap, setSnap] = useState<Snapshot | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [panelOpen, setPanelOpen] = useState(true);
  const [ping, setPing] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [loginName, setLoginName] = useState("");
  const [loginError, setLoginError] = useState("");
  const [inGame, setInGame] = useState(false);
  useEffect(() => {
    const enter = () => { setInGame(true); setPanelOpen(false); };
    const exit = () => { setInGame(false); setPanelOpen(true); };
    document.addEventListener("wq-enter-game", enter);
    document.addEventListener("wq-exit-game", exit);
    return () => {
      document.removeEventListener("wq-enter-game", enter);
      document.removeEventListener("wq-exit-game", exit);
    };
  }, []);
  const tokenRef = useRef<string>("");
  const snapRef = useRef<Snapshot | null>(null);
  snapRef.current = snap;
  const inRoom = !!snap?.room;
  const phase = snap?.room?.phase ?? "lobby";
  const isHost = snap?.room?.hostId === pid;

  // Mount the single-player game once, with the net bridge injected.
  useEffect(() => {
    if (mountedRef.current || !gameRef.current) return;
    mountedRef.current = true;
    const w = window as unknown as Record<string, unknown>;
    w.__WQ_NAME = localStorage.getItem("wq-name") || "用户";
    const style = document.createElement("style");
    style.textContent = GAME_CSS.split("__COVER_URL__").join(coverUrl);
    document.head.appendChild(style);
    gameRef.current.innerHTML = GAME_HTML;
    startGame();
  }, []);

  // Keep ?room=CODE in the address while in a room (preserving any other
  // params) so reopening this page lands back in the same room; cleared
  // on leave so it never auto-rejoins a room you left.
  const setRoomParam = (code: string | null) => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (code) params.set("room", code); else params.delete("room");
      const qs = params.toString();
      window.history.replaceState(null, "", qs ? `?${qs}` : window.location.pathname);
    } catch { /* address sync is best-effort */ }
  };

  const applySnap = (s: Snapshot) => {
    if (s.myToken && s.room) {
      tokenRef.current = s.myToken;
      localStorage.setItem(`wq-token-${s.room.code}`, s.myToken);
    }
    if (s.room) setRoomParam(s.room.code);
    setSnap(s);
    const bridge = netBridge();
    if (bridge && s.room) {
      bridge.on = true;
      bridge.applySnapshot(s, pid);
    }
  };

  // Tick loop: 10Hz in match, slower in lobby. Each tick uploads local
  // state/events and applies the returned room snapshot.
  useEffect(() => {
    if (!inRoom) return;
    let stopped = false;
    let timer = 0;
    const loop = async () => {
      if (stopped) return;
      const bridge = netBridge();
      const room = snapRef.current?.room;
      const t0 = performance.now();
      try {
        const s = await api.tick({
          code: room?.code ?? "",
          pid,
          token: tokenRef.current,
          state: bridge?.getLocalState() as never,
          events: (bridge?.drainEvents() ?? []) as never,
          hostBots: bridge?.getHostBots() as never,
          expectedBots: undefined,
        });
        setPing(Math.round(performance.now() - t0));
        if (!s.ok || !s.room) {
          setError(s.error ?? "房间已解散");
          setSnap(null);
          setRoomParam(null);
          setShowManual(true);
          bridge?.exitNet();
          return;
        }
        applySnap(s);
      } catch {
        // transient network hiccup: keep ticking, next snapshot resyncs
      }
      if (stopped) return;
      const ph = snapRef.current?.room?.phase;
      timer = window.setTimeout(loop, ph === "playing" || ph === "roundEnd" ? 100 : 700);
    };
    timer = window.setTimeout(loop, 60);
    return () => { stopped = true; window.clearTimeout(timer); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inRoom, pid]);

  const validName = (): string | null => {
    const n = name.trim();
    if (!n) { setError("先填个名字，朋友在游戏里靠它认你"); return null; }
    localStorage.setItem("wq-name", n);
    (window as unknown as Record<string, unknown>).__WQ_NAME = n;
    return n;
  };

  const saveLogin = () => {
    const n = loginName.trim();
    if (!n) { setLoginError("请输入你的昵称"); return; }
    setName(n);
    localStorage.setItem("wq-name", n);
    (window as unknown as Record<string, unknown>).__WQ_NAME = n;
    setLoginError("");
    setLoginOpen(false);
    // Came in from an invite link: saving the nickname joins that room.
    if (inviteCode.length === 6 && !snapRef.current?.room && !autoJoinRef.current) {
      autoJoinRef.current = true;
      setAutoJoining(true);
      void (async () => {
        const ok = await joinWith(inviteCode, n);
        setAutoJoining(false);
        if (!ok) setShowManual(true);
      })();
    }
  };

  const run = async (fn: () => Promise<Snapshot>): Promise<boolean> => {
    setBusy(true); setError("");
    try {
      const s = await fn();
      if (!s.ok || !s.room) { setError(s.error ?? "操作失败，再试一次"); return false; }
      const bridge = netBridge();
      if (bridge) {
        bridge.on = true;
        bridge.onLeaveCb = () => { void leave(); };
      }
      applySnap(s);
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : "网络出错，再试一次");
      return false;
    } finally { setBusy(false); }
  };

  const create = () => {
    const n = validName(); if (!n) return;
    void run(() => api.createRoom({ name: n, pid }));
  };
  const joinWith = async (code: string, n: string): Promise<boolean> => {
    localStorage.setItem("wq-name", n);
    (window as unknown as Record<string, unknown>).__WQ_NAME = n;
    const saved = localStorage.getItem(`wq-token-${code}`) ?? undefined;
    return run(() => api.joinRoom({ code, name: n, pid, token: saved }));
  };
  const join = () => {
    const n = validName(); if (!n) return;
    const code = codeInput.trim().toUpperCase();
    if (code.length !== 6) { setError("房间码是 6 位，检查一下再输"); return; }
    void joinWith(code, n);
  };
  // Invite-link entry: the room is already known from ?room=, so joining
  // only needs a nickname.
  const joinInvite = () => {
    const n = validName(); if (!n) return;
    void joinWith(inviteCode, n);
  };
  const leave = async () => {
    const code = snapRef.current?.room?.code;
    setSnap(null); setPanelOpen(true); setShowManual(true);
    setRoomParam(null);
    netBridge()?.exitNet();
    if (code) { try { await api.leaveRoom({ code, pid, token: tokenRef.current }); } catch { /* already gone */ } }
  };
  const copyInvite = async () => {
    const code = snap?.room?.code; if (!code) return;
    try {
      await navigator.clipboard.writeText(
        `来打五位契约联机版！点我分享的链接打开游戏，输入房间码 ${code} 就能进我的房间（已有昵称直接进，没昵称填个名字就行）。`,
      );
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch { setError("复制失败，手动把房间码发给朋友吧"); }
  };

  // Opened from an invite link with a saved nickname: join that room
  // straight away, no code entry and no extra tap. On failure (room gone
  // or full) fall back to the manual panel with the error showing.
  const autoJoinRef = useRef(false);
  useEffect(() => {
    if (autoJoinRef.current) return;
    if (inviteCode.length !== 6) return;
    const n = name.trim();
    if (!n) return;
    autoJoinRef.current = true;
    setAutoJoining(true);
    void (async () => {
      const ok = await joinWith(inviteCode, n);
      setAutoJoining(false);
      if (!ok) setShowManual(true);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const teamList = (team: "atk" | "def") => {
    const humans = (snap?.players ?? []).filter((p) => p.team === team);
    const rows = humans.map((p) => ({
      label: `${p.name}${p.pid === pid ? "（你）" : ""}${snap?.room?.hostId === p.pid ? " · 房主" : ""}${p.stale ? " · 掉线托管" : ""}`,
      human: true,
    }));
    while (rows.length < 5) rows.push({ label: "人机补位", human: false });
    return rows;
  };

  const showPanel = panelOpen && !inGame && (!inRoom || phase === "lobby" || phase === "ended");

  return (
    <>
      <div ref={gameRef} />
      {!inGame && (!inRoom || phase === "lobby" || phase === "ended") && (
        <button
          type="button" aria-label={name.trim() ? `已登录：${name.trim()}，点击修改昵称` : "登录"}
          onClick={() => { setLoginName(name); setLoginError(""); setLoginOpen(true); }}
          style={{
            position: "fixed", zIndex: 70, right: 12,
            top: "max(12px, env(safe-area-inset-top))",
            display: "flex", alignItems: "center", gap: 8, minHeight: 44,
            padding: "6px 14px 6px 7px", borderRadius: 999, cursor: "pointer",
            border: "1px solid rgba(47,214,200,.55)", background: "rgba(10,16,20,.88)",
            color: "#eef3f8", fontSize: 15, fontWeight: 700,
            fontFamily: "'Noto Sans SC', system-ui, sans-serif",
          }}
        >
          <span style={{
            width: 32, height: 32, borderRadius: "50%", display: "grid", placeItems: "center",
            background: name.trim() ? "#0e7a6a" : "#33424e", color: "#fff", fontSize: 15,
          }}>{name.trim() ? name.trim().charAt(0) : "?"}</span>
          {name.trim() ? name.trim() : "登录"}
        </button>
      )}
      {loginOpen && (
        <div
          role="dialog" aria-modal="true" aria-label="登录"
          style={{
            position: "fixed", inset: 0, zIndex: 80, display: "grid", placeItems: "center",
            background: "rgba(4,8,10,.66)", padding: 16, boxSizing: "border-box",
          }}
          onClick={() => setLoginOpen(false)}
        >
          <div
            style={{
              width: "min(360px, 100%)", background: "#0e171e", color: "#eef3f8",
              border: "1px solid rgba(47,214,200,.5)", borderRadius: 16, padding: 22,
              fontFamily: "'Noto Sans SC', system-ui, sans-serif",
              boxShadow: "0 24px 60px rgba(0,0,0,.6)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ textAlign: "center", marginBottom: 14 }}>
              <div style={{
                width: 58, height: 58, margin: "0 auto 10px", borderRadius: "50%",
                display: "grid", placeItems: "center", fontSize: 24, fontWeight: 900,
                background: "linear-gradient(145deg,#0e7a6a,#123c4a)", color: "#fff",
                border: "2px solid rgba(47,214,200,.7)",
              }}>{loginName.trim() ? loginName.trim().charAt(0) : "五"}</div>
              <h2 style={{ margin: 0, fontSize: 21 }}>{name.trim() ? "修改昵称" : "新用户登录"}</h2>
              <p style={{ color: "#9fb4c4", fontSize: 13.5, margin: "7px 0 0", lineHeight: 1.55 }}>
                请输入你的昵称，联机时朋友会看到这个名字。昵称保存在这台设备上。
              </p>
            </div>
            <label style={{ display: "block", fontSize: 13, color: "#9fb4c4", marginBottom: 6 }} htmlFor="wq-login-name">昵称</label>
            <input
              id="wq-login-name" {...FIELDS.createRoom.name} aria-label="昵称" autoFocus
              style={inputStyle} value={loginName} placeholder="请输入你的昵称"
              onChange={(e) => setLoginName(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") saveLogin(); }}
            />
            {loginError && <p role="alert" style={{ color: "#ff8b96", fontSize: 14, margin: "10px 0 0" }}>{loginError}</p>}
            <button type="button" style={{ ...primaryBtn, width: "100%", marginTop: 16 }} onClick={saveLogin}>
              {name.trim() ? "保存昵称" : "登录"}
            </button>
            <button type="button" style={{ ...btn, width: "100%", marginTop: 10 }} onClick={() => setLoginOpen(false)}>
              取消
            </button>
          </div>
        </div>
      )}
      {!showPanel && !inGame && (
        <button
          type="button" aria-label="打开联机房间面板"
          onClick={() => setPanelOpen(true)}
          style={{ ...btn, position: "fixed", zIndex: 60, right: 12, top: "calc(max(12px, env(safe-area-inset-top)) + 52px)" }}
        >
          {inRoom ? `房间 ${snap?.room?.code}` : "联机房间"}
        </button>
      )}
      {showPanel && (
        <section style={panelStyle} aria-label="联机房间">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
            <h2 style={{ margin: 0, fontSize: 20 }}>和朋友联机</h2>
            <button type="button" aria-label="收起联机面板" style={{ ...btn, minHeight: 36, padding: "6px 10px" }}
              onClick={() => setPanelOpen(false)}>收起</button>
          </div>

          {!inRoom && inviteCode.length === 6 && !showManual && (
            <>
              <div style={{ background: "rgba(47,214,200,.14)", border: "1px solid rgba(47,214,200,.5)",
                borderRadius: 10, padding: "12px 14px", margin: "12px 0" }}>
                <div style={{ fontSize: 16, fontWeight: 800 }}>
                  朋友邀请你加入房间 <span style={{ letterSpacing: 3, color: "#2fd6c8" }}>{inviteCode}</span>
                </div>
                <p style={{ color: "#b9c9d6", fontSize: 14, lineHeight: 1.55, margin: "6px 0 0" }}>
                  {autoJoining
                    ? `正在用你的昵称「${name.trim()}」加入房间…`
                    : name.trim()
                      ? `用你的昵称「${name.trim()}」直接加入，不用输房间码。`
                      : "填个昵称就能直接进，不用输房间码。"}
                </p>
              </div>
              <label style={{ display: "block", fontSize: 13, color: "#9fb4c4", marginBottom: 6 }} htmlFor="wq-name">你的昵称</label>
              <input id="wq-name" {...FIELDS.createRoom.name} aria-label="你的昵称" style={inputStyle} value={name}
                placeholder="请输入你的昵称" onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") joinInvite(); }} />
              <button type="button" style={{ ...primaryBtn, width: "100%", marginTop: 12, fontSize: 16 }}
                disabled={busy || autoJoining} onClick={joinInvite}>
                {autoJoining ? "正在加入…" : `加入房间 ${inviteCode}`}
              </button>
              <button type="button" style={{ ...btn, width: "100%", marginTop: 10 }}
                onClick={() => setShowManual(true)}>
                不是这个房间？建房 / 手动输房间码
              </button>
            </>
          )}

          {!inRoom && (inviteCode.length !== 6 || showManual) && (
            <>
              <p style={{ color: "#b9c9d6", fontSize: 14, lineHeight: 1.55, margin: "10px 0" }}>
                建个房间，用分享把链接发给朋友，再把邀请一起发过去；朋友点链接打开，
                输入房间码就进同一局。真人分攻守两队，人不够用人机补满 5v5。
                想先练手，收起面板点封面的离线人机对战。
              </p>
              {inviteCode.length === 6 && (
                <button type="button" style={{ ...btn, width: "100%", marginBottom: 12 }}
                  onClick={() => setShowManual(false)}>
                  返回邀请房间 {inviteCode}（直接加入）
                </button>
              )}
              <label style={{ display: "block", fontSize: 13, color: "#9fb4c4", marginBottom: 6 }} htmlFor="wq-name">你的名字</label>
              <input id="wq-name" {...FIELDS.createRoom.name} aria-label="你的名字" style={inputStyle} value={name}
                placeholder="比如：小明" onChange={(e) => setName(e.target.value)} />
              <button type="button" style={{ ...primaryBtn, width: "100%", marginTop: 12 }} disabled={busy} onClick={create}>
                创建房间（我是房主）
              </button>
              <div style={{ display: "flex", alignItems: "center", gap: 10, margin: "14px 0 10px", color: "#7e93a6", fontSize: 13 }}>
                <span style={{ flex: 1, height: 1, background: "rgba(255,255,255,.15)" }} />或手动输房间码加入（备用）
                <span style={{ flex: 1, height: 1, background: "rgba(255,255,255,.15)" }} />
              </div>
              <label style={{ display: "block", fontSize: 13, color: "#9fb4c4", marginBottom: 6 }} htmlFor="wq-code">房间码（6 位）</label>
              <input id="wq-code" {...FIELDS.joinRoom.code} aria-label="房间码" style={{ ...inputStyle, textTransform: "uppercase", letterSpacing: 3, fontWeight: 800 }}
                value={codeInput} placeholder="ABC123"
                onChange={(e) => setCodeInput(e.target.value.toUpperCase())} />
              <button type="button" style={{ ...btn, width: "100%", marginTop: 12 }} disabled={busy} onClick={join}>
                加入房间
              </button>
            </>
          )}

          {inRoom && phase !== "ended" && (
            <>
              <div style={{ textAlign: "center", margin: "12px 0 4px" }}>
                <div style={{ fontSize: 13, color: "#9fb4c4" }}>发链接给朋友进房间 · 房间码备用</div>
                <div style={{ fontSize: 44, fontWeight: 900, letterSpacing: 8, color: "#2fd6c8", lineHeight: 1.15 }}>
                  {snap?.room?.code}
                </div>
                <button type="button" style={{ ...primaryBtn, width: "100%" }} onClick={() => void copyInvite()}>
                  {copied ? "已复制邀请 ✓ 发给朋友吧" : "复制邀请（发给朋友）"}
                </button>
                <p style={{ color: "#9fb4c4", fontSize: 13, margin: "8px 0 0", lineHeight: 1.5 }}>
                  先用分享把这个空间的链接发给朋友，再把复制的邀请一起发过去；
                  朋友点链接打开，输入房间码就进这个房间（已有昵称直接进）。
                </p>
              </div>
              {(["atk", "def"] as const).map((team) => (
                <div key={team} style={{ marginTop: 14 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <strong style={{ color: team === "atk" ? "#ff8b96" : "#8fc6ff" }}>
                      {team === "atk" ? "攻方 · 红队" : "守方 · 蓝队"}
                    </strong>
                    <button type="button" style={{ ...btn, minHeight: 36, padding: "6px 10px", fontSize: 13 }}
                      aria-label={`加入${team === "atk" ? "攻方" : "守方"}`}
                      disabled={busy || snap?.players.find((p) => p.pid === pid)?.team === team}
                      onClick={() => void run(() => api.setTeam({ code: snap?.room?.code ?? "", pid, team, token: tokenRef.current }))}>
                      {snap?.players.find((p) => p.pid === pid)?.team === team ? "你在这队" : "换到这队"}
                    </button>
                  </div>
                  <ul style={{ listStyle: "none", margin: "8px 0 0", padding: 0, display: "grid", gap: 5 }}>
                    {teamList(team).map((r, i) => (
                      <li key={i} style={{
                        padding: "7px 10px", borderRadius: 8, fontSize: 14,
                        background: r.human ? "rgba(255,255,255,.09)" : "rgba(255,255,255,.03)",
                        color: r.human ? "#fff" : "#7e93a6",
                      }}>{r.label}</li>
                    ))}
                  </ul>
                </div>
              ))}
              {isHost ? (
                <button type="button" style={{ ...primaryBtn, width: "100%", marginTop: 16, fontSize: 17 }}
                  disabled={busy}
                  onClick={() => void run(() => api.startMatch({ code: snap?.room?.code ?? "", pid, token: tokenRef.current }))}>
                  开始游戏（人机补满 5v5）
                </button>
              ) : (
                <p style={{ textAlign: "center", color: "#ffd166", margin: "16px 0 0" }}>等房主开始游戏…</p>
              )}
              <button type="button" style={{ ...btn, width: "100%", marginTop: 10 }} onClick={() => void leave()}>
                离开房间
              </button>
            </>
          )}

          {inRoom && phase === "ended" && (
            <>
              <p style={{ textAlign: "center", fontSize: 18, margin: "14px 0 4px" }}>
                {snap?.room?.winner === "atk" ? "攻方" : "守方"}获胜 · {snap?.room?.scoreAtk} : {snap?.room?.scoreDef}
              </p>
              <ul style={{ listStyle: "none", padding: 0, margin: "10px 0", display: "grid", gap: 5 }}>
                {(snap?.players ?? []).map((p) => (
                  <li key={p.pid} style={{ display: "flex", justifyContent: "space-between", padding: "7px 10px", borderRadius: 8, background: "rgba(255,255,255,.07)", fontSize: 14 }}>
                    <span style={{ color: p.team === "atk" ? "#ff8b96" : "#8fc6ff" }}>{p.name}</span>
                    <span>击杀 {p.kills} · 阵亡 {p.deaths}</span>
                  </li>
                ))}
              </ul>
              {isHost ? (
                <>
                  <button type="button" style={{ ...primaryBtn, width: "100%" }} disabled={busy}
                    onClick={() => void run(() => api.startMatch({ code: snap?.room?.code ?? "", pid, token: tokenRef.current }))}>
                    再来一局
                  </button>
                  <button type="button" style={{ ...btn, width: "100%", marginTop: 10 }} disabled={busy}
                    onClick={() => void run(() => api.backToLobby({ code: snap?.room?.code ?? "", pid, token: tokenRef.current }))}>
                    回到房间大厅（换队/等人）
                  </button>
                </>
              ) : (
                <p style={{ textAlign: "center", color: "#ffd166" }}>等房主决定再来一局还是回大厅…</p>
              )}
              <button type="button" style={{ ...btn, width: "100%", marginTop: 10 }} onClick={() => void leave()}>
                离开房间
              </button>
            </>
          )}

          {error && <p role="alert" style={{ color: "#ff8b96", fontSize: 14, margin: "12px 0 0" }}>{error}</p>}
          <p style={{ color: "#7e93a6", fontSize: 12.5, lineHeight: 1.6, margin: "14px 0 0" }}>
            联机说明：最多 10 名真人（5v5），人不够用人机补。位置/开枪约每 0.1 秒同步一次，
            延迟大约 100–300 毫秒（看各自网络{ping != null ? `，你当前往返约 ${ping} 毫秒` : ""}），
            手感比不上无畏契约，适合朋友图一乐。开局自动全屏（封面也有「全屏游玩」按钮），
            按 Esc 退出全屏打开菜单，返回战场恢复全屏。掉线超过 8 秒自动人机托管，
            用同一台设备重新打开会自动重连回你的位置。死亡后按鼠标左键切换存活队友视角。
          </p>
        </section>
      )}
    </>
  );
}
