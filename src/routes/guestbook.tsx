import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { Heart, Pencil, RefreshCw, Trash2 } from "lucide-react";
import { DrawingPad, DrawingView, type Stroke } from "@/components/DrawingPad";

export const Route = createFileRoute("/guestbook")({
  head: () => ({ meta: [{ title: "the wall ★ glitterweb" }] }),
  component: Wall,
});

type WallPost = {
  id: string;
  nickname: string;
  message: string;
  drawing: Stroke[] | null;
  created_at: string;
  author_username: string | null;
};

const NOTE_COLORS = ["#fff59d", "#ffc1e3", "#b9f6ff", "#d4ffb0", "#e2c8ff"];

function Wall() {
  const { user } = useAuth();
  const [posts, setPosts] = useState<WallPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [showPad, setShowPad] = useState(false);
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await apiFetch<any>("/wall?limit=60");
      setPosts(Array.isArray(res) ? res : res.data || []);
    } catch {
      setPosts([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load, user]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!message.trim() && strokes.length === 0) {
      toast.error("write something or draw something ♡");
      return;
    }
    setBusy(true);
    try {
      const body: Record<string, unknown> = { message: message.trim() };
      if (strokes.length) body.drawing = strokes;
      const res = await apiFetch<any>("/wall", { method: "POST", body: JSON.stringify(body) });
      const created: WallPost = res.data || res;
      setPosts((p) => [created, ...p]);
      setMessage("");
      setStrokes([]);
      setShowPad(false);
      toast.success("you left your mark ★");
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string) {
    try {
      await apiFetch(`/wall/${id}`, { method: "DELETE" });
      setPosts((p) => p.filter((x) => x.id !== id));
    } catch (err: any) {
      toast.error(err.message);
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      <div className="y2k-panel pattern-hearts">
        <div className="y2k-titlebar">the wall ♡ guestbook.exe</div>
        <div className="p-4 bg-paper space-y-3">
          <h1 className="text-3xl font-display">★ leave your mark ★</h1>
          <p className="text-sm">
            a wall for the whole community: write a hello or doodle something. everyone can read it; you need an account to write — {user ? <>you're signing as <b>@{user.username}</b>.</> : <><Link to="/auth" className="y2k-link">log in or join</Link> to leave your mark.</>}
          </p>

          {user ? (
          <form onSubmit={submit} className="space-y-2">
            <textarea
              data-testid="wall-message"
              className="y2k-input min-h-20"
              placeholder="say hi to the internet…"
              maxLength={200}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
            <div className="text-[10px] text-right opacity-70">{message.length}/200</div>

            <button type="button" className="y2k-button cyan" onClick={() => setShowPad((s) => !s)}>
              <Pencil size={14} /> {showPad ? "hide chalkboard" : "draw on the chalkboard"}
            </button>
            {showPad && <DrawingPad strokes={strokes} onChange={setStrokes} />}

            <button data-testid="wall-submit" className="y2k-button hot w-full justify-center" type="submit" disabled={busy}>
              <Heart size={14} /> {busy ? "posting…" : "stick it on the wall"}
            </button>
          </form>
          ) : (
            <Link to="/auth" className="y2k-button hot inline-flex">★ log in to write on the wall ★</Link>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between">
        <h2 className="text-xl font-display">★ the wall ({posts.length})</h2>
        <button className="y2k-button" onClick={() => { setLoading(true); void load(); }}>
          <RefreshCw size={14} /> refresh
        </button>
      </div>

      {loading ? (
        <div className="y2k-panel p-4">loading the wall…</div>
      ) : posts.length === 0 ? (
        <div className="y2k-panel p-4 text-sm">nothing here yet — be the first ♡</div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((p, i) => (
            <li
              key={p.id}
              className="border-2 border-foreground p-2 text-[#2a0a3a] shadow-[4px_4px_0_var(--fg)]"
              style={{ background: NOTE_COLORS[i % NOTE_COLORS.length], transform: `rotate(${(i % 5) - 2}deg)` }}
            >
              {p.drawing && p.drawing.length > 0 && <DrawingView strokes={p.drawing} className="border-2 border-foreground mb-2" />}
              {p.message && <p className="text-sm break-words whitespace-pre-wrap">{p.message}</p>}
              <div className="mt-2 flex items-center justify-between text-[11px]">
                <span className="font-bold">
                  {p.author_username ? (
                    <Link to="/u/$username" params={{ username: p.author_username }} className="y2k-link">@{p.author_username}</Link>
                  ) : (
                    <>~ {p.nickname}</>
                  )}
                  <span className="opacity-60 font-normal"> · {new Date(p.created_at).toLocaleDateString()}</span>
                </span>
                {user && p.author_username === user.username && (
                  <button aria-label="delete" className="y2k-link" onClick={() => remove(p.id)}>
                    <Trash2 size={12} />
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
