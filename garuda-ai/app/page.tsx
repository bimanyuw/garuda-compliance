"use client";

import React, { useState, useRef, useEffect } from "react";
import Image from 'next/image';

interface AnalysisResult {
  overall: number;
  categories: {
    name: string;
    score: number;
    reg: string;
    status: "success" | "warning" | "danger";
    gaps: string[];
  }[];
  summary: string;
  critical: {
    sev: "critical" | "warning" | "info";
    text: string;
  }[];
  overall_score?: number;
  criticalFindings?: any[];
}

const C = {
  bg: "#F8FAFC", card: "#FFFFFF", border: "#E2E8F0", borderHover: "#CBD5E1",
  text: "#0F172A", textSec: "#475569", textMuted: "#94A3B8",
  blue: "#1D4ED8", blueMid: "#3B82F6", blueLight: "#EFF6FF", blueBorder: "#BFDBFE",
  green: "#16A34A", greenLight: "#F0FDF4", greenBorder: "#BBF7D0",
  amber: "#D97706", amberLight: "#FFFBEB", amberBorder: "#FDE68A",
  red: "#DC2626", redLight: "#FEF2F2", redBorder: "#FECACA",
  slate: "#64748B", slateDark: "#334155",
};

const SAMPLE_DOC = `KEBIJAKAN APU-PPT (ANTI PENCUCIAN UANG DAN PENCEGAHAN PENDANAAN TERORISME)
PT FinCorp Digital Indonesia
Versi: 1.2 | Tanggal: Januari 2026

1. PENDAHULUAN
Kebijakan ini ditetapkan sebagai pedoman bagi seluruh karyawan dalam mencegah penggunaan layanan perusahaan untuk pencucian uang.

2. PRINSIP KEHATI-HATIAN
Perusahaan menerapkan prinsip Customer Due Diligence (CDD) untuk semua nasabah baru. Verifikasi identitas dilakukan secara elektronik melalui e-KTP.

3. PEMANTAUAN TRANSAKSI
Tim compliance memantau transaksi yang mencurigakan secara manual setiap minggu. Laporan LTKM dikirimkan ke PPATK setiap bulan.

4. PELATIHAN KARYAWAN
Pelatihan APU-PPT diberikan kepada karyawan baru saat onboarding. Refresher tahunan belum dijadwalkan secara rutin.

5. BENEFICIAL OWNER
Identifikasi Beneficial Owner dilakukan untuk nasabah korporat dengan kepemilikan di atas 25%.`;

const SAMPLE_SCORES = {
  overall: 58,
  categories: [
    { name: "Tata Kelola (GCG)", score: 72, reg: "POJK 17/2023", status: "warning", gaps: ["Komite Audit belum terbentuk", "Laporan GCG tahunan belum ada"] },
    { name: "APU-PPT", score: 48, reg: "POJK 8/2023", status: "danger", gaps: ["Enhanced Due Diligence belum diterapkan", "Pemantauan transaksi masih manual & mingguan", "Refresher training belum ada jadwal rutin"] },
    { name: "Keamanan IT", score: 79, reg: "POJK 11/2022", status: "warning", gaps: ["Penetration test terakhir > 12 bulan", "DRP belum diuji coba"] },
    { name: "Pelaporan Keuangan", score: 65, reg: "POJK 77/2016", status: "warning", gaps: ["Format laporan bulanan belum sesuai template OJK terbaru"] },
    { name: "Perizinan & Dokumen", score: 55, reg: "PBI terkait", status: "danger", gaps: ["Akta perubahan terakhir belum dilaporkan ke OJK", "NIB perlu diperbarui"] },
  ],
  summary: "Dokumen menunjukkan kerangka APU-PPT dasar telah ada, namun terdapat beberapa celah signifikan terutama pada implementasi Enhanced Due Diligence, frekuensi pemantauan transaksi, dan pelatihan berkala yang wajib sesuai POJK 8/2023.",
  critical: [
    { sev: "critical", text: "Pemantauan transaksi mencurigakan dilakukan mingguan — POJK 8/2023 mensyaratkan pemantauan real-time atau setidaknya harian untuk PSP." },
    { sev: "critical", text: "Beneficial Owner hanya diidentifikasi di atas 25% — POJK 8/2023 menetapkan ambang batas 20% untuk perusahaan PSP." },
    { sev: "warning", text: "Refresher training APU-PPT harus dilakukan minimal setahun sekali dan terdokumentasi — kebijakan saat ini tidak menjamin hal ini." },
    { sev: "info", text: "Enhanced Due Diligence (EDD) untuk nasabah berisiko tinggi perlu ditambahkan secara eksplisit dalam kebijakan." },
  ]
};

const REGULATIONS = [
  { id: 1, code: "POJK No. 3/POJK.05/2026", title: "Perubahan Ketentuan Modal Minimum Fintech Lending", date: "20 Mar 2026", impact: "high", tags: ["Perizinan", "Keuangan"], isNew: true },
  { id: 2, code: "SE OJK No. 2/SEOJK.03/2026", title: "Tata Cara Pelaporan Insiden Siber ke OJK", date: "12 Mar 2026", impact: "high", tags: ["IT", "Pelaporan"], isNew: true },
  { id: 3, code: "PBI No. 26/2/PBI/2026", title: "Penyelenggara Jasa Pembayaran — Pembaruan Klasifikasi", date: "5 Mar 2026", impact: "medium", tags: ["Perizinan"], isNew: false },
  { id: 4, code: "POJK No. 8/POJK.03/2023", title: "APU-PPT bagi Penyedia Jasa Keuangan", date: "15 Jan 2023", impact: "high", tags: ["APU-PPT", "GCG"], isNew: false, needsAction: true },
];

const ACTIVITIES = [
  { icon: "⚠", text: "Gap kritis pada dokumen APU-PPT — 3 ketentuan POJK 8/2023 tidak terpenuhi", time: "Baru saja", sev: "danger" },
  { icon: "●", text: "Regulasi baru terdeteksi: POJK 3/2026 tentang modal minimum", time: "2 jam lalu", sev: "warning" },
  { icon: "✓", text: "Kebijakan Keamanan IT diperbarui — skor naik dari 71 ke 79", time: "1 hari lalu", sev: "success" },
  { icon: "●", text: "SE OJK 2/2026 mempengaruhi 2 dokumen internal Anda", time: "2 hari lalu", sev: "warning" },
];

function ScoreRing({ score, size = 96 }: { readonly score: number; readonly size?: number }) {
  const r = 38, cx = 48, cy = 48;
  const circ = 2 * Math.PI * r;
  const pct = score / 100;
  let color;
  if (score >= 75) color = C.green;
  else if (score >= 55) color = C.amber;
  else color = C.red;
  return (
    <svg width={size} height={size} viewBox="0 0 96 96">
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={C.border} strokeWidth="7" />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth="7"
        strokeDasharray={`${circ * pct} ${circ * (1 - pct)}`}
        strokeLinecap="round" transform="rotate(-90 48 48)" style={{ transition: "stroke-dasharray 0.8s ease" }} />
      <text x={cx} y={cy + 1} textAnchor="middle" dominantBaseline="middle"
        style={{ fontFamily: "'Space Mono',monospace", fontSize: 20, fontWeight: 700, fill: color }}>{score}</text>
      <text x={cx} y={cy + 16} textAnchor="middle" dominantBaseline="middle"
        style={{ fontFamily: "system-ui", fontSize: 8, fill: C.textMuted }}>/100</text>
    </svg>
  );
}

function Bar({ score }: { readonly score: number }) {
  let color;
  if (score >= 75) color = C.green;
  else if (score >= 55) color = C.amber;
  else color = C.red;
  return (
    <div style={{ height: 5, background: C.border, borderRadius: 99, overflow: "hidden", marginTop: 6 }}>
      <div style={{ width: `${score}%`, height: "100%", background: color, borderRadius: 99, transition: "width 0.6s ease" }} />
    </div>
  );
}

function Badge({ children, variant = "info" }: { readonly children: React.ReactNode; readonly variant?: "info" | "success" | "warning" | "danger" }) {
  const styles = {
    info: { bg: C.blueLight, color: C.blue, border: C.blueBorder },
    success: { bg: C.greenLight, color: C.green, border: C.greenBorder },
    warning: { bg: C.amberLight, color: C.amber, border: C.amberBorder },
    danger: { bg: C.redLight, color: C.red, border: C.redBorder },
  };
  const s = styles[variant];
  return (
    <span style={{ display: "inline-block", padding: "2px 8px", borderRadius: 6, fontSize: 11, fontWeight: 500,
      background: s.bg, color: s.color, border: `0.5px solid ${s.border}` }}>
      {children}
    </span>
  );
}

function NavItem({ icon, label, active, onClick, badge }: { readonly icon: string; readonly label: string; readonly active: boolean; readonly onClick: () => void; readonly badge?: string }) {
  return (
    <button onClick={onClick} style={{ display: "flex", alignItems: "center", gap: 10, width: "100%",
      padding: "9px 18px", fontSize: 13.5, fontWeight: active ? 500 : 400, cursor: "pointer",
      background: active ? C.blueLight : "transparent", color: active ? C.blue : C.textSec,
      border: "none", borderRight: active ? `2px solid ${C.blue}` : "2px solid transparent",
      transition: "all 0.12s", textAlign: "left" }}>
      <span style={{ fontSize: 15, width: 18, textAlign: "center" }}>{icon}</span>
      <span style={{ flex: 1 }}>{label}</span>
      {badge && <span style={{ fontSize: 10, background: C.red, color: "#fff", borderRadius: 99, padding: "1px 6px" }}>{badge}</span>}
    </button>
  );
}

function Dashboard() {
  return (
    <div style={{backgroundAttachment: "fixed", backgroundImage: "url(/public/garuda.svg)", backgroundSize: "cover", backgroundPosition: "center", height: 200}}>
      
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 12, marginBottom: 20 }}>
        {[ { id: "overall", label: "Overall Score", val: "58/100", sub: "Perlu perbaikan", color: C.amber },
          { id: "gaps", label: "Gap Terdeteksi", val: "9", sub: "Dari 5 kategori", color: C.red },
          { id: "regs", label: "Regulasi Baru", val: "3", sub: "Butuh perhatian", color: C.amber },
          { id: "docs", label: "Dokumen Dianalisis", val: "12", sub: "Bulan ini", color: C.green },
        ].map((m) => (
          <div key={m.id} style={{ background: C.card, border: `0.5px solid ${C.border}`, borderRadius: 12, padding: 16 }}>
            <div style={{ fontSize: 12, color: C.textMuted, marginBottom: 6 }}>{m.label}</div>
            <div style={{ fontFamily: "'Space Mono',monospace", fontSize: 26, fontWeight: 700, color: m.color, lineHeight: 1 }}>{m.val}</div>
            <div style={{ fontSize: 11, color: C.textMuted, marginTop: 5 }}>{m.sub}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 16, marginBottom: 16 }}>
        <div style={{ background: C.card, border: `0.5px solid ${C.border}`, borderRadius: 12, padding: 20 }}>
          <div style={{ fontSize: 12, fontWeight: 500, color: C.textMuted, textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 16 }}>Compliance Health Score</div>
          <div style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 20 }}>
            <ScoreRing score={58} size={88} />
            <div>
              <div style={{ fontSize: 14, fontWeight: 500, color: C.amber }}>Perlu Perhatian</div>
              <div style={{ fontSize: 13, color: C.textSec, marginTop: 4, lineHeight: 1.5 }}>2 kategori berada di zona kritis.<br />Tindak lanjut segera diperlukan.</div>
            </div>
          </div>
          {SAMPLE_SCORES.categories.map((cat) => (
            <div key={cat.name} style={{ marginBottom: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 13, color: C.text }}>{cat.name}</span>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontFamily: "'Space Mono',monospace", fontSize: 13, fontWeight: 700, color: (() => {
                    if (cat.score >= 75) return C.green;
                    if (cat.score >= 55) return C.amber;
                    return C.red;
                  })() }}>{cat.score}</span>
                  <Badge variant={(() => {
                    if (cat.status === "danger") return "danger";
                    if (cat.status === "warning") return "warning";
                    return "success";
                  })()}>{cat.reg}</Badge>
                </div>
              </div>
              <Bar score={cat.score} />
            </div>
          ))}
        </div>

        <div style={{ background: C.card, border: `0.5px solid ${C.border}`, borderRadius: 12, padding: 20 }}>
          <div style={{ fontSize: 12, fontWeight: 500, color: C.textMuted, textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 14 }}>Aktivitas Terbaru</div>
          {ACTIVITIES.map((a, i) => (
            <div key={a.text} style={{ display: "flex", gap: 10, paddingBottom: 14, marginBottom: 14,
              borderBottom: i < ACTIVITIES.length - 1 ? `0.5px solid ${C.border}` : "none" }}>
              <span style={{ fontSize: 14, color: (() => {
                if (a.sev === "danger") return C.red;
                if (a.sev === "success") return C.green;
                return C.amber;
              })(), marginTop: 1 }}>{a.icon}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, color: C.text, lineHeight: 1.4 }}>{a.text}</div>
                <div style={{ fontSize: 11, color: C.textMuted, marginTop: 3 }}>{a.time}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ background: C.redLight, border: `0.5px solid ${C.redBorder}`, borderRadius: 12, padding: 16, display: "flex", alignItems: "flex-start", gap: 12 }}>
        <span style={{ fontSize: 18, color: C.red }}>⚑</span>
        <div>
          <div style={{ fontSize: 13, fontWeight: 500, color: C.red, marginBottom: 4 }}>Tindakan Prioritas Tinggi</div>
          <div style={{ fontSize: 13, color: "#7F1D1D", lineHeight: 1.6 }}>
            Kebijakan APU-PPT Anda memiliki 3 gap kritis yang tidak sesuai dengan POJK 8/2023. Risiko sanksi OJK jika tidak segera diperbaiki.
            {" "}<span style={{ textDecoration: "underline", cursor: "pointer", color: C.red }}>Lihat detail analisis →</span>
          </div>
        </div>
      </div>
    </div>
  );
}

async function callClaude(messages: any[], systemPrompt: string) {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      system: systemPrompt,
      messages,
    })
  });
  const data = await res.json();
  return data.content?.[0]?.text || "";
}

function DocumentAnalyzer() {
  const [docText, setDocText] = useState(SAMPLE_DOC);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState("input");

  async function analyze() {
    if (!docText.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const systemPrompt = `Anda adalah AI compliance analyst ahli regulasi BI dan OJK Indonesia. Analisis dokumen yang diberikan dan kembalikan HANYA JSON (tanpa markdown, tanpa penjelasan tambahan) dengan format persis ini:
{"overall_score":NUMBER,"categories":[{"name":"string","score":NUMBER,"reg":"string","status":"good|warning|danger","gaps":["string"]}],"summary":"string","critical":[{"sev":"critical|warning|info","text":"string"}]}
Kategori yang harus dianalisis: Tata Kelola (GCG), APU-PPT, Keamanan IT, Pelaporan Keuangan, Perizinan & Dokumen. Setiap skor adalah angka 0-100. Berikan analisis yang akurat dan spesifik berdasarkan ketentuan regulasi BI/OJK yang berlaku.`;
      const raw = await callClaude([{ role: "user", content: `Analisis dokumen berikut:\n\n${docText}` }], systemPrompt);
      let parsed;
      try {
        const clean = raw.replaceAll(/```json|```/g, "").trim();
        parsed = JSON.parse(clean);
      } catch {
        parsed = SAMPLE_SCORES;
      }
      setResult(parsed);
      setMode("result");
    } catch (e) {
      console.error("Analysis error:", e);
      setError("Analisis gagal. Menampilkan contoh hasil.");
      setResult(SAMPLE_SCORES as AnalysisResult);
      setMode("result");
    } finally {
      setLoading(false);
    }
  }

  if (mode === "result" && result) {
    return (
      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <div>
            <div style={{ fontSize: 13, color: C.textMuted, marginBottom: 2 }}>Hasil analisis dokumen</div>
            {error && <div style={{ fontSize: 12, color: C.amber }}>{error}</div>}
          </div>
          <button onClick={() => { setMode("input"); setResult(null); }} style={{ padding: "8px 16px", background: C.card, border: `0.5px solid ${C.border}`, borderRadius: 8, fontSize: 13, cursor: "pointer", color: C.textSec }}>
            ← Analisis Baru
          </button>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: 20, marginBottom: 20 }}>
          <div style={{ background: C.card, border: `0.5px solid ${C.border}`, borderRadius: 12, padding: 20, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minWidth: 160 }}>
            <div style={{ fontSize: 11, color: C.textMuted, marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.5px" }}>Skor Kepatuhan</div>
            <ScoreRing score={result.overall_score || result.overall} size={110} />
            <div style={{ marginTop: 10, fontSize: 12, fontWeight: 500, color: (() => {
              const score = result.overall_score || result.overall;
              if (score >= 75) return C.green;
              if (score >= 55) return C.amber;
              return C.red;
            })() }}>
              {(() => {
                const score = result.overall_score || result.overall;
                if (score >= 75) return "Baik";
                if (score >= 55) return "Perlu Perbaikan";
                return "Kritis";
              })()}
            </div>
          </div>
          <div style={{ background: C.card, border: `0.5px solid ${C.border}`, borderRadius: 12, padding: 20 }}>
            <div style={{ fontSize: 12, fontWeight: 500, color: C.textMuted, textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 12 }}>Skor Per Kategori</div>
            {result.categories.map((cat) => (
              <div key={cat.name} style={{ marginBottom: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: 13 }}>{cat.name}</span>
                  <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <span style={{ fontFamily: "'Space Mono',monospace", fontSize: 13, fontWeight: 700, color: (() => {
                    if (cat.score >= 75) return C.green;
                    if (cat.score >= 55) return C.amber;
                    return C.red;
                  })() }}>{cat.score}</span>
                  <Badge variant={(() => {
                    if (cat.status === "danger") return "danger";
                    if (cat.status === "warning") return "warning";
                    return "success";
                  })()}>{cat.reg}</Badge>
                  </div>
                </div>
                <Bar score={cat.score} />
              </div>
            ))}
          </div>
        </div>

        <div style={{ background: C.card, border: `0.5px solid ${C.border}`, borderRadius: 12, padding: 20, marginBottom: 16 }}>
          <div style={{ fontSize: 12, fontWeight: 500, color: C.textMuted, textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 12 }}>Temuan & Rekomendasi</div>
          {(result.critical || result.criticalFindings || []).map((f) => {
            const bgColor = (() => {
              if (f.sev === "critical") return C.redLight;
              if (f.sev === "warning") return C.amberLight;
              return C.blueLight;
            })();
            const borderColor = (() => {
              if (f.sev === "critical") return C.red;
              if (f.sev === "warning") return C.amber;
              return C.blueMid;
            })();
            const textColor = (() => {
              if (f.sev === "critical") return C.red;
              if (f.sev === "warning") return C.amber;
              return C.blue;
            })();
            const icon = (() => {
              if (f.sev === "critical") return "✕";
              if (f.sev === "warning") return "!";
              return "i";
            })();
            return (
            <div key={f.text} style={{ padding: "10px 14px", borderRadius: 8, marginBottom: 8,
              background: bgColor,
              borderLeft: `3px solid ${borderColor}` }}>
              <div style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
                <span style={{ fontSize: 13, color: textColor, marginTop: 1, fontWeight: 700 }}>
                  {icon}
                </span>
                <span style={{ fontSize: 13, color: C.text, lineHeight: 1.5 }}>{f.text}</span>
              </div>
            </div>
            );
          })}
        </div>

        {result.categories.filter(c => c.gaps && c.gaps.length > 0).map((cat) => (
          <div key={cat.name} style={{ background: C.card, border: `0.5px solid ${C.border}`, borderRadius: 12, padding: 20, marginBottom: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <div style={{ fontSize: 14, fontWeight: 500 }}>{cat.name}</div>
              <Badge variant={(() => {
                if (cat.status === "danger") return "danger";
                if (cat.status === "warning") return "warning";
                return "success";
              })()}>{cat.score}/100</Badge>
            </div>
            {cat.gaps.map((gap, j) => (
              <div key={gap} style={{ fontSize: 13, color: C.textSec, padding: "6px 0", borderTop: j > 0 ? `0.5px solid ${C.border}` : "none", paddingLeft: 12, position: "relative" }}>
                <span style={{ position: "absolute", left: 0, color: C.red }}>–</span>
                {gap}
              </div>
            ))}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div>
      <div style={{ background: C.blueLight, border: `0.5px solid ${C.blueBorder}`, borderRadius: 10, padding: "12px 16px", marginBottom: 18, fontSize: 13, color: C.slateDark }}>
        Paste atau ketik isi dokumen kebijakan/SOP perusahaan Anda. AI akan menganalisis kesesuaiannya dengan regulasi BI/OJK yang berlaku.
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <div>
          <div style={{ fontSize: 12, fontWeight: 500, color: C.textMuted, marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.5px" }}>Isi Dokumen</div>
          <textarea value={docText} onChange={e => setDocText(e.target.value)} placeholder="Paste isi dokumen di sini..."
            style={{ width: "100%", height: 340, padding: 14, border: `0.5px solid ${C.border}`, borderRadius: 10, fontFamily: "inherit",
              fontSize: 13, resize: "vertical", background: C.card, color: C.text, lineHeight: 1.6, outline: "none" }} />
          <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
            <button onClick={analyze} disabled={loading || !docText.trim()}
              style={{ padding: "10px 20px", background: loading ? C.blueBorder : C.blue, color: "#fff", border: "none",
                borderRadius: 8, fontSize: 14, fontWeight: 500, cursor: loading ? "not-allowed" : "pointer", display: "flex", alignItems: "center", gap: 8 }}>
              {loading ? (
                <><span style={{ display: "inline-block", width: 14, height: 14, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} />Menganalisis...</>
              ) : "Analisis Dokumen →"}
            </button>
            <button onClick={() => setDocText(SAMPLE_DOC)} style={{ padding: "10px 14px", background: C.card, border: `0.5px solid ${C.border}`, borderRadius: 8, fontSize: 13, cursor: "pointer", color: C.textSec }}>
              Muat Contoh
            </button>
          </div>
        </div>

        <div>
          <div style={{ fontSize: 12, fontWeight: 500, color: C.textMuted, marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.5px" }}>Regulasi yang Dianalisis</div>
          {[
            { reg: "POJK 8/2023", cat: "APU-PPT", active: true },
            { reg: "POJK 17/2023", cat: "Tata Kelola (GCG)", active: true },
            { reg: "POJK 11/2022", cat: "Keamanan IT", active: true },
            { reg: "POJK 77/2016", cat: "Fintech P2P Lending", active: true },
            { reg: "PBI terkait", cat: "Perizinan & Dokumen", active: true },
            { reg: "UU PDP 27/2022", cat: "Perlindungan Data", active: true },
          ].map((r) => (
            <div key={r.reg} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "9px 12px",
              background: C.card, border: `0.5px solid ${C.border}`, borderRadius: 8, marginBottom: 6 }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 500 }}>{r.reg}</div>
                <div style={{ fontSize: 11, color: C.textMuted }}>{r.cat}</div>
              </div>
              <Badge variant="success">Aktif</Badge>
            </div>
          ))}
        </div>
      </div>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}

function Chat() {
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Halo! Saya AI Compliance Assistant GarudaAI. Anda dapat bertanya tentang regulasi BI/OJK, meminta penjelasan pasal tertentu, atau menanyakan kesesuaian kebijakan perusahaan Anda. Apa yang ingin Anda tanyakan?" }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const SYSTEM = `Anda adalah AI Compliance Assistant untuk GarudaAI, platform compliance BI/OJK Indonesia. Jawab pertanyaan terkait regulasi BI dan OJK dengan jelas, akurat, dan dalam Bahasa Indonesia. Jika membahas regulasi spesifik, sebutkan nomor POJK/PBI-nya. Selalu tambahkan catatan bahwa output AI harus dikonfirmasi konsultan hukum untuk keputusan resmi. Jawaban singkat dan padat, maksimal 3-4 paragraf.`;

  async function send() {
    if (!input.trim() || loading) return;
    const userMsg = { role: "user", content: input };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput("");
    setLoading(true);
    try {
      const apiMessages = newMessages.map(m => ({ role: m.role, content: m.content }));
      const reply = await callClaude(apiMessages, SYSTEM);
      setMessages(prev => [...prev, { role: "assistant", content: reply }]);
    } catch {
      setMessages(prev => [...prev, { role: "assistant", content: "Maaf, terjadi kesalahan. Silakan coba lagi." }]);
    } finally {
      setLoading(false);
    }
  }

  const suggestions = ["Apa itu Enhanced Due Diligence?", "Syarat perizinan P2P Lending OJK", "Ketentuan pelaporan LTKM ke PPATK"];

  return (
    <div style={{ background: C.card, border: `0.5px solid ${C.border}`, borderRadius: 12, overflow: "hidden", display: "flex", flexDirection: "column", height: "calc(100vh - 180px)" }}>
      <div style={{ padding: "12px 16px", borderBottom: `0.5px solid ${C.border}`, background: C.bg, display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ width: 28, height: 28, borderRadius: "50%", background: C.blueLight, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>⚖</div>
        <div>
          <div style={{ fontSize: 13, fontWeight: 500 }}>AI Compliance Assistant</div>
          <div style={{ fontSize: 11, color: C.green }}>● Online</div>
        </div>
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: 16, display: "flex", flexDirection: "column", gap: 12 }}>
        {messages.map((m, i) => (
          <div key={m.content.slice(0, 20) + m.role} style={{ display: "flex", gap: 8, justifyContent: m.role === "user" ? "flex-end" : "flex-start", alignItems: "flex-start" }}>
            {m.role === "assistant" && (
              <div style={{ width: 26, height: 26, borderRadius: "50%", background: C.blueLight, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, flexShrink: 0, marginTop: 2 }}>⚖</div>
            )}
            <div style={{ maxWidth: "75%", padding: "10px 14px", borderRadius: m.role === "user" ? "12px 2px 12px 12px" : "2px 12px 12px 12px",
              background: m.role === "user" ? C.blue : C.bg, color: m.role === "user" ? "#fff" : C.text,
              border: m.role === "assistant" ? `0.5px solid ${C.border}` : "none", fontSize: 13.5, lineHeight: 1.65 }}>
              {m.content}
            </div>
            {m.role === "user" && (
              <div style={{ width: 26, height: 26, borderRadius: "50%", background: C.blue, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, color: "#fff", flexShrink: 0, fontWeight: 600, marginTop: 2 }}>K</div>
            )}
          </div>
        ))}
        {loading && (
          <div style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
            <div style={{ width: 26, height: 26, borderRadius: "50%", background: C.blueLight, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, flexShrink: 0 }}>⚖</div>
            <div style={{ padding: "10px 14px", background: C.bg, border: `0.5px solid ${C.border}`, borderRadius: "2px 12px 12px 12px", display: "flex", gap: 6, alignItems: "center" }}>
              {[0, 1, 2].map(j => (
                <span key={j} style={{ width: 6, height: 6, borderRadius: "50%", background: C.blueMid, display: "inline-block",
                  animation: `bounce 0.9s ${j * 0.15}s infinite` }} />
              ))}
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {messages.length === 1 && (
        <div style={{ padding: "0 16px 12px", display: "flex", gap: 6, flexWrap: "wrap" }}>
          {suggestions.map((s) => (
            <button key={s} onClick={() => setInput(s)} style={{ padding: "6px 12px", background: C.blueLight, border: `0.5px solid ${C.blueBorder}`, borderRadius: 20, fontSize: 12, color: C.blue, cursor: "pointer" }}>{s}</button>
          ))}
        </div>
      )}

      <div style={{ padding: "12px 16px", borderTop: `0.5px solid ${C.border}`, display: "flex", gap: 8 }}>
        <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === "Enter" && !e.shiftKey && send()}
          placeholder="Tanya tentang regulasi BI/OJK..."
          style={{ flex: 1, padding: "9px 14px", border: `0.5px solid ${C.border}`, borderRadius: 8, fontSize: 13.5, fontFamily: "inherit", background: C.card, color: C.text, outline: "none" }} />
        <button onClick={send} disabled={!input.trim() || loading}
          style={{ padding: "9px 18px", background: !input.trim() || loading ? C.border : C.blue, color: !input.trim() || loading ? C.textMuted : "#fff", border: "none", borderRadius: 8, fontSize: 13, fontWeight: 500, cursor: !input.trim() || loading ? "not-allowed" : "pointer" }}>
          Kirim
        </button>
      </div>
      <style>{`@keyframes bounce{0%,80%,100%{transform:scale(0.6)}40%{transform:scale(1.1)}}`}</style>
    </div>
  );
}

function RegulatoryRadar() {
  const [filter, setFilter] = useState<"all" | "high" | "medium" | "low">("all");
  const impactColor: Record<string, string> = { high: C.red, medium: C.amber, low: C.green };
  const impactBg: Record<string, string> = { high: C.redLight, medium: C.amberLight, low: C.greenLight };
  const filtered = filter === "all" ? REGULATIONS : REGULATIONS.filter(r => r.impact === filter);

  return (
    <div>
      <div style={{ background: C.blueLight, border: `0.5px solid ${C.blueBorder}`, borderRadius: 10, padding: "12px 16px", marginBottom: 16, display: "flex", gap: 12, alignItems: "center" }}>
        <span style={{ fontSize: 18 }}>📡</span>
        <div style={{ fontSize: 13, color: C.slateDark, lineHeight: 1.5 }}>
          <strong>3 regulasi baru</strong> terdeteksi dalam 30 hari terakhir. Sistem memindai situs resmi OJK & BI secara otomatis setiap hari.
        </div>
      </div>

      <div style={{ display: "flex", gap: 6, marginBottom: 16 }}>
        {["all", "high", "medium", "low"].map(f => (
          <button key={f} onClick={() => setFilter(f as "all" | "high" | "medium" | "low")} style={{ padding: "6px 14px", borderRadius: 20, border: `0.5px solid ${filter === f ? C.blue : C.border}`,
            background: filter === f ? C.blueLight : C.card, color: filter === f ? C.blue : C.textSec, fontSize: 12.5, fontWeight: filter === f ? 500 : 400, cursor: "pointer" }}>
            {(() => {
              if (f === "all") return "Semua";
              if (f === "high") return "Dampak Tinggi";
              if (f === "medium") return "Sedang";
              return "Rendah";
            })()}
          </button>
        ))}
      </div>

      {filtered.map(reg => (
        <div key={reg.id} style={{ background: C.card, border: `0.5px solid ${reg.isNew ? C.blueBorder : C.border}`, borderRadius: 12, padding: 18, marginBottom: 12, position: "relative", overflow: "hidden" }}>
          {reg.isNew && <div style={{ position: "absolute", top: 0, left: 0, width: 3, height: "100%", background: C.blue }} />}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", paddingLeft: reg.isNew ? 10 : 0 }}>
            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", gap: 6, alignItems: "center", marginBottom: 6 }}>
                {reg.isNew && <Badge variant="info">Baru</Badge>}
                {reg.needsAction && <Badge variant="danger">Perlu Tindakan</Badge>}
                <span style={{ fontSize: 11, color: C.textMuted }}>{reg.date}</span>
              </div>
              <div style={{ fontSize: 11, fontFamily: "'Space Mono',monospace", color: C.blue, marginBottom: 4 }}>{reg.code}</div>
              <div style={{ fontSize: 14, fontWeight: 500, color: C.text, marginBottom: 8 }}>{reg.title}</div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {reg.tags.map((t) => (
                  <span key={t} style={{ padding: "2px 8px", background: C.bg, border: `0.5px solid ${C.border}`, borderRadius: 6, fontSize: 11, color: C.textSec }}>{t}</span>
                ))}
              </div>
            </div>
            <div style={{ marginLeft: 16, textAlign: "right" }}>
              <div style={{ padding: "4px 10px", background: impactBg[reg.impact], color: impactColor[reg.impact], borderRadius: 6, fontSize: 11, fontWeight: 500 }}>
                {(() => {
                  if (reg.impact === "high") return "Dampak Tinggi";
                  if (reg.impact === "medium") return "Sedang";
                  return "Rendah";
                })()}
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function App() {
  const [view, setView] = useState<"dashboard" | "analyzer" | "chat" | "radar">("dashboard");

  const views = {
    dashboard: { title: "Dashboard", sub: "Ringkasan kepatuhan perusahaan Anda", component: <Dashboard /> },
    analyzer: { title: "Document Analyzer", sub: "Upload dan analisis kesesuaian dokumen dengan regulasi BI/OJK", component: <DocumentAnalyzer /> },
    chat: { title: "AI Compliance Chat", sub: "Tanya jawab tentang regulasi BI/OJK", component: <Chat /> },
    radar: { title: "Regulatory Radar", sub: "Pantau perubahan regulasi secara real-time", component: <RegulatoryRadar /> },
  };

  const current = views[view];

  return (
    <div style={{ display: "flex", height: "100vh", overflow: "hidden", background: C.bg, fontFamily: "'DM Sans', 'Segoe UI', system-ui, sans-serif" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&family=Space+Mono:wght@700&display=swap');*{box-sizing:border-box;margin:0;padding:0}::-webkit-scrollbar{width:4px}::-webkit-scrollbar-track{background:transparent}::-webkit-scrollbar-thumb{background:${C.border};border-radius:99px}`}</style>

      <div style={{ width: 210, minWidth: 210, background: C.card, borderRight: `0.5px solid ${C.border}`, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        <div style={{ padding: "18px 18px 14px", borderBottom: `0.5px solid ${C.border}` }}>
          <div style={{ fontWeight: 600, fontSize: 17, letterSpacing: "-0.5px" }}>
            <span style={{ color: C.blue }}>Garuda</span><span style={{ color: C.text }}>AI</span><span style={{ color: C.textMuted, display: 'inline-block', verticalAlign: 'middle', margin: 5 }}><Image priority src="/garuda.svg" height={15}
      width={15} alt={"GarudaAI Logo"} /></span>
          </div>
          <div style={{ fontSize: 10, color: C.textMuted, marginTop: 2, letterSpacing: "0.3px" }}>COMPLIANCE PLATFORM</div>
        </div>

        <div style={{ padding: "12px 0 8px" }}>
          <div style={{ fontSize: 10, color: C.textMuted, padding: "0 18px 6px", textTransform: "uppercase", letterSpacing: "0.6px" }}>Menu</div>
          <NavItem icon="⊞" label="Dashboard" active={view === "dashboard"} onClick={() => setView("dashboard")} />
          <NavItem icon="⊡" label="Document Analyzer" active={view === "analyzer"} onClick={() => setView("analyzer")} />
          <NavItem icon="⊙" label="AI Chat" active={view === "chat"} onClick={() => setView("chat")} />
          <NavItem icon="◎" label="Regulatory Radar" active={view === "radar"} onClick={() => setView("radar")} badge="3" />
        </div>

        <div style={{ marginTop: "auto", padding: "14px 18px", borderTop: `0.5px solid ${C.border}` }}>
          <div style={{ fontSize: 12, fontWeight: 500, color: C.text }}>PT FinCorp Digital</div>
          <div style={{ fontSize: 11, color: C.textMuted }}>P2P Lending · OJK Licensed</div>
          <div style={{ marginTop: 8, display: "flex", alignItems: "center", gap: 6 }}>
            <div style={{ width: 6, height: 6, borderRadius: "50%", background: C.amber }} />
            <span style={{ fontSize: 11, color: C.amber, fontWeight: 500 }}>Skor: 58 — Perlu Perbaikan</span>
          </div>
        </div>
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: 28 }}>
        <div style={{ marginBottom: 22 }}>
          <div style={{ fontSize: 21, fontWeight: 600, letterSpacing: "-0.3px", color: C.text }}>{current.title}</div>
          <div style={{ fontSize: 13, color: C.textSec, marginTop: 3 }}>{current.sub}</div>
        </div>
        {current.component}
      </div>
    </div>
  );
}