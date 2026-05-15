import React, { useEffect, useState } from "react";
import ReactDOM from "react-dom/client";
import "./style.css";

const STORAGE_KEY = "site-lock-mvp";

function usd(value) {
  return Number(value || 0).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });
}

function formatDate(value) {
  return new Date(value).toLocaleDateString("ja-JP", {
    month: "2-digit",
    day: "2-digit",
  });
}

function App() {
  const [locks, setLocks] = useState([]);
  const [site, setSite] = useState("");
  const [duration, setDuration] = useState("");
  const [fee, setFee] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) setLocks(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(locks));
  }, [locks]);

  function addLock() {
    if (!site.trim()) return;

    const endAt = new Date();
    const amount = Number(duration || 1);

    endAt.setDate(endAt.getDate() + amount);

    setLocks([
      {
        id: crypto.randomUUID(),
        site: site.trim(),
        duration: amount,
        fee: Number(fee || 0),
        endAt: endAt.toISOString(),
        unlocked: false,
      },
      ...locks,
    ]);

    setSite("");
    setDuration("");
    setFee("");
  }

  function unlock(id) {
    setLocks(
      locks.map((lock) =>
        lock.id === id ? { ...lock, unlocked: true } : lock
      )
    );
  }

  function remove(id) {
    setLocks(locks.filter((lock) => lock.id !== id));
  }

  const activeLocks = locks.filter((lock) => !lock.unlocked);

  return (
    <main className="min-h-screen bg-zinc-950 text-white p-6">
      <div className="mx-auto max-w-xl space-y-6">
        <header className="space-y-2">
          <h1 className="text-3xl font-bold">Site Lock</h1>
        </header>

        <section className="rounded-2xl bg-zinc-900 p-5 space-y-3">
          <div className="space-y-2">
            <p className="text-sm font-medium">Website URL</p>
            <input
              value={site}
              onChange={(e) => setSite(e.target.value)}
              placeholder="youtube.com"
              className="w-full rounded-xl bg-zinc-800 px-4 py-3 outline-none"
            />
          </div>

          <div className="space-y-3">
            <div className="space-y-2">
              <p className="text-sm font-medium">Lock Duration (Days)</p>
              <input
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                type="number"
                min="1"
                placeholder="7"
                className="w-full rounded-xl bg-zinc-800 px-4 py-3 outline-none"
              />
            </div>

            <div className="space-y-2">
              <p className="text-sm font-medium">Unlock Fee (USD)</p>
              <input
                value={fee}
                onChange={(e) => setFee(e.target.value)}
                type="number"
                min="0"
                placeholder="20"
                className="w-full rounded-xl bg-zinc-800 px-4 py-3 outline-none"
              />
            </div>
          </div>

          <button
            onClick={addLock}
            className="w-full rounded-xl bg-white text-zinc-950 py-3 font-bold"
          >
            Lock Website
          </button>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold">Locked Websites</h2>

          {activeLocks.length === 0 && (
            <p className="rounded-2xl border border-zinc-800 p-5 text-zinc-500">
              No locked websites.
            </p>
          )}

          {activeLocks.map((lock) => (
            <div key={lock.id} className="rounded-2xl bg-zinc-900 p-5 space-y-3">
              <div>
                <p className="text-lg font-bold">{lock.site}</p>
                <p className="text-sm text-zinc-400">
                  Unlocks: {formatDate(lock.endAt)} / Duration: {lock.duration} days / Fee: {usd(lock.fee)}
                </p>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => unlock(lock.id)}
                  className="flex-1 rounded-xl bg-red-500 py-2 font-bold"
                >
                  Unlock
                </button>
                <button
                  onClick={() => remove(lock.id)}
                  className="rounded-xl bg-zinc-800 px-4 py-2"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </section>
      </div>
    </main>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
