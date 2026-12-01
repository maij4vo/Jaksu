import { useState } from "react";

const THEMES = [
  { id: "mint", label: "Minttu", color: "#2f6b4f" },
  { id: "sininen", label: "Meri", color: "#2f5f8f" },
  { id: "laventeli", label: "Laventeli", color: "#6a4fa3" },
  { id: "persikka", label: "Persikka", color: "#b5573a" },
];

const KEYS = ["jaksu.moods", "jaksu.tasks", "jaksu.checks", "jaksu.settings"];
const isObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);

export default function Settings({ settings, setSettings }) {
  const [message, setMessage] = useState("");
  const set = (patch) => setSettings({ ...settings, ...patch });

  const exportData = () => {
    const data = {};
    for (const k of KEYS) {
      const raw = localStorage.getItem(k);
      if (raw) data[k] = JSON.parse(raw);
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `jaksu-varmuuskopio-${new Date().toLocaleDateString("sv-SE")}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMessage("Varmuuskopio ladattu.");
  };

  const importData = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        const ok =
          isObject(data) &&
          Object.keys(data).every((k) => KEYS.includes(k)) &&
          (data["jaksu.tasks"] === undefined || Array.isArray(data["jaksu.tasks"])) &&
          ["jaksu.moods", "jaksu.checks", "jaksu.settings"].every(
            (k) => data[k] === undefined || isObject(data[k])
          );
        if (!ok) throw new Error("Virheellinen tiedosto");
        if (!window.confirm("Tuonti korvaa nykyiset tiedot tämän selaimen Jaksussa. Jatketaanko?")) return;
        KEYS.forEach((k) => localStorage.removeItem(k));
        for (const k of KEYS) {
          if (data[k] !== undefined) localStorage.setItem(k, JSON.stringify(data[k]));
        }
        window.location.reload();
      } catch {
        setMessage("Tiedostoa ei voitu lukea. Valitse Jaksun oma varmuuskopiotiedosto.");
      }
    };
    reader.readAsText(file);
  };

  const resetAll = () => {
    if (!window.confirm("Poistetaanko kaikki tiedot (fiilikset, tehtävät ja asetukset) tästä selaimesta? Tätä ei voi perua.")) return;
    KEYS.forEach((k) => localStorage.removeItem(k));
    window.location.reload();
  };

  return (
    <>
      <section className="card calm">
        <span className="pill">⚙️ Omat valinnat</span>
        <h2>Asetukset</h2>
        <p>Tee Jaksusta omasi. Valinnat tallentuvat tämän laitteen selaimeen.</p>
      </section>

      <section className="card">
        <h2>Nimi</h2>
        <div className="field">
          <label htmlFor="user-name">Mitä Jaksu kutsuu sinua?</label>
          <input
            id="user-name"
            value={settings.name}
            maxLength={30}
            placeholder="Etunimi tai lempinimi"
            autoComplete="given-name"
            onChange={(e) => set({ name: e.target.value })}
          />
        </div>
      </section>

      <section className="card">
        <h2>Väriteema</h2>
        <div className="swatches" role="radiogroup" aria-label="Väriteema">
          {THEMES.map((t) => (
            <button
              key={t.id}
              role="radio"
              aria-checked={settings.theme === t.id}
              className="swatch"
              onClick={() => set({ theme: t.id })}
            >
              <i style={{ background: t.color }} />
              {t.label}
            </button>
          ))}
        </div>
      </section>

      <section className="card">
        <h2>Etusivu</h2>
        <label className="switch">
          <input type="checkbox" checked={settings.mascot} onChange={(e) => set({ mascot: e.target.checked })} />
          Näytä Jaksu-maskotti
        </label>
      </section>

      <section className="card">
        <h2>Omat tiedot</h2>
        <p className="empty">
          Fiilikset, tehtävät ja asetukset tallentuvat vain tämän laitteen selaimeen. Lataa varmuuskopio, jos vaihdat
          laitetta tai tyhjennät selaimen tiedot.
        </p>
        <div className="actions">
          <button className="btn" onClick={exportData}>Lataa varmuuskopio</button>
          <label className="btn soft">
            Tuo varmuuskopio
            <input type="file" accept="application/json,.json" className="file-input" onChange={importData} />
          </label>
          <button className="btn danger" onClick={resetAll}>Poista kaikki tiedot</button>
        </div>
        {message && <p className="legend" role="status">{message}</p>}
      </section>
    </>
  );
}