"use client";

import React, { useState, useRef, useEffect } from "react";

// ─────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────
interface Category {
  name: string;
  score: number;
  reg: string;
  status: "success" | "warning" | "danger";
  gaps: string[];
}

interface Finding {
  sev: "critical" | "warning" | "info";
  text: string;
}

interface AnalysisResult {
  overall: number;
  overall_score?: number;
  categories: Category[];
  summary: string;
  critical: Finding[];
  criticalFindings?: Finding[];
}

// ─────────────────────────────────────────────
// DESIGN TOKENS
// ─────────────────────────────────────────────
const C = {
  bg: "#F8FAFC",
  card: "#FFFFFF",
  border: "#E2E8F0",
  borderHover: "#CBD5E1",
  text: "#0F172A",
  textSec: "#475569",
  textMuted: "#94A3B8",
  blue: "#1D4ED8",
  blueMid: "#3B82F6",
  blueLight: "#EFF6FF",
  blueBorder: "#BFDBFE",
  green: "#16A34A",
  greenLight: "#F0FDF4",
  greenBorder: "#BBF7D0",
  amber: "#D97706",
  amberLight: "#FFFBEB",
  amberBorder: "#FDE68A",
  red: "#DC2626",
  redLight: "#FEF2F2",
  redBorder: "#FECACA",
  slate: "#64748B",
  slateDark: "#334155",
  sidebarBg: "#0B1120",        // Navy sangat pekat
  sidebarCardBg: "#1F2937",    // Background Card di footer
  sidebarText: "#9CA3AF",      // Abu-abu terang untuk teks inaktif
  sidebarActiveBg: "#4F46E5",  // Biru keunguan cerah (seperti di referensi)
  sidebarActiveText: "#FFFFFF",// Putih untuk teks aktif
  sidebarHover: "rgba(255, 255, 255, 0.05)",
};

// ─────────────────────────────────────────────
// STATIC DATA
// ─────────────────────────────────────────────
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

const SAMPLE_SCORES: AnalysisResult = {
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
  ],
};

const REGULATIONS = [
  { id: 1, code: "POJK No. 3/POJK.05/2026", title: "Perubahan Ketentuan Modal Minimum Fintech Lending", date: "20 Mar 2026", impact: "high", tags: ["Perizinan", "Keuangan"], isNew: true },
  { id: 2, code: "SE OJK No. 2/SEOJK.03/2026", title: "Tata Cara Pelaporan Insiden Siber ke OJK", date: "12 Mar 2026", impact: "high", tags: ["IT", "Pelaporan"], isNew: true },
  { id: 3, code: "PBI No. 26/2/PBI/2026", title: "Penyelenggara Jasa Pembayaran — Pembaruan Klasifikasi", date: "5 Mar 2026", impact: "medium", tags: ["Perizinan"], isNew: false },
  { id: 4, code: "POJK No. 8/POJK.03/2023", title: "APU-PPT bagi Penyedia Jasa Keuangan", date: "15 Jan 2023", impact: "high", tags: ["APU-PPT", "GCG"], isNew: false, needsAction: true },
];

const ACTIVITIES = [
  { text: "Gap kritis pada dokumen APU-PPT — 3 ketentuan POJK 8/2023 tidak terpenuhi", time: "Baru saja", sev: "danger" },
  { text: "Regulasi baru terdeteksi: POJK 3/2026 tentang modal minimum", time: "2 jam lalu", sev: "warning" },
  { text: "Kebijakan Keamanan IT diperbarui — skor naik dari 71 ke 79", time: "1 hari lalu", sev: "success" },
  { text: "SE OJK 2/2026 mempengaruhi 2 dokumen internal Anda", time: "2 hari lalu", sev: "neutral" },
];

// ─────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────
function scoreColor(s: number) {
  if (s >= 75) return C.green;
  if (s >= 55) return C.amber;
  return C.red;
}
function scoreBg(s: number) {
  if (s >= 75) return C.greenLight;
  if (s >= 55) return C.amberLight;
  return C.redLight;
}
function scoreBorder(s: number) {
  if (s >= 75) return C.greenBorder;
  if (s >= 55) return C.amberBorder;
  return C.redBorder;
}
function scoreLabel(s: number) {
  if (s >= 75) return "Baik";
  if (s >= 55) return "Perlu Perbaikan";
  return "Kritis";
}

async function callClaude(messages: { role: string; content: string }[], systemPrompt: string) {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      system: systemPrompt,
      messages,
    }),
  });
  const data = await res.json();
  return data.content?.[0]?.text || "";
}

// ─────────────────────────────────────────────
// SHARED PRIMITIVES
// ─────────────────────────────────────────────

/** Colored status badge */
function Badge({ children, variant = "info" }: {
  readonly children: React.ReactNode;
  readonly variant?: "info" | "success" | "warning" | "danger";
}) {
  const map = {
    info:    { bg: C.blueLight,  color: C.blue,  border: C.blueBorder  },
    success: { bg: C.greenLight, color: C.green, border: C.greenBorder },
    warning: { bg: C.amberLight, color: C.amber, border: C.amberBorder },
    danger:  { bg: C.redLight,   color: C.red,   border: C.redBorder   },
  };
  const s = map[variant];
  return (
    <span style={{
      display: "inline-block", padding: "2px 8px", borderRadius: 6,
      fontSize: 11, fontWeight: 500,
      background: s.bg, color: s.color, border: `1px solid ${s.border}`,
    }}>
      {children}
    </span>
  );
}

/** Thin horizontal progress bar */
function Bar({ score }: { readonly score: number }) {
  const [w, setW] = useState(0);
  useEffect(() => { const t = setTimeout(() => setW(score), 200); return () => clearTimeout(t); }, [score]);
  return (
    <div style={{ height: 5, background: C.border, borderRadius: 99, overflow: "hidden", marginTop: 6 }}>
      <div style={{
        width: `${w}%`, height: "100%",
        background: scoreColor(score), borderRadius: 99,
        transition: "width 0.8s cubic-bezier(0.4,0,0.2,1)",
      }} />
    </div>
  );
}

/** Animated score ring with count-up */
function ScoreRing({ score, size = 96 }: { readonly score: number; readonly size?: number }) {
  const [displayed, setDisplayed] = useState(0);
  const r = 38; const cx = 48; const cy = 48;
  const circ = 2 * Math.PI * r;
  const color = scoreColor(score);

  useEffect(() => {
    let n = 0;
    const t = setInterval(() => {
      if (n >= score) { clearInterval(t); return; }
      n += 1;
      setDisplayed(n);
    }, 14);
    return () => clearInterval(t);
  }, [score]);

  return (
    <svg width={size} height={size} viewBox="0 0 96 96">
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={C.border} strokeWidth="7" />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth="7"
        strokeLinecap="round"
        strokeDasharray={`${circ * (displayed / 100)} ${circ}`}
        transform="rotate(-90 48 48)"
        style={{ transition: "stroke-dasharray 0.05s linear" }}
      />
      <text x={cx} y={cy + 1} textAnchor="middle" dominantBaseline="middle"
        style={{ fontFamily: "'Space Mono',monospace", fontSize: 20, fontWeight: 700, fill: color }}>
        {displayed}
      </text>
      <text x={cx} y={cy + 15} textAnchor="middle" dominantBaseline="middle"
        style={{ fontFamily: "inherit", fontSize: 9, fill: C.textMuted }}>
        /100
      </text>
    </svg>
  );
}

/** Sidebar nav item */
// function NavItem({ icon, label, active, onClick, badge }: {
//   readonly icon: React.ReactNode;
//   readonly label: string;
//   readonly active: boolean;
//   readonly onClick: () => void;
//   readonly badge?: string;
// }) {
//   return (
//     <button
//       onClick={onClick}
//       style={{
//         display: "flex", alignItems: "center", gap: 10,
//         width: "100%", padding: "9px 16px",
//         fontSize: 13.5, fontWeight: active ? 600 : 400,
//         cursor: "pointer", textAlign: "left",
//         background: active ? C.blueLight : "transparent",
//         color: active ? C.blue : C.textSec,
//         border: "none",
//         borderLeft: active ? `3px solid ${C.blue}` : "3px solid transparent",
//         transition: "all 0.12s",
//       }}
//     >
//       <span style={{ width: 18, display: "flex", justifyContent: "center", flexShrink: 0 }}>{icon}</span>
//       <span style={{ flex: 1 }}>{label}</span>
//       {badge && (
//         <span style={{
//           fontSize: 10, fontWeight: 700,
//           background: C.red, color: "#fff",
//           borderRadius: 99, padding: "1px 6px", minWidth: 18, textAlign: "center",
//         }}>
//           {badge}
//         </span>
//       )}
//     </button>
//   );
// }

function NavItem({ icon, label, active, onClick, badge }: {
  readonly icon: React.ReactNode;
  readonly label: string;
  readonly active: boolean;
  readonly onClick: () => void;
  readonly badge?: string;
}) {
  return (
    <button
      onClick={onClick}
      style={{
        display: "flex", alignItems: "center", gap: 14,
        width: "calc(100% - 32px)", // Memberi jarak dari tepi (floating effect)
        margin: "6px 16px",         // Spacing antar item
        padding: "12px 18px",
        borderRadius: 10,           // Sudut membulat seperti referensi
        fontSize: 14, 
        fontWeight: active ? 600 : 500,
        cursor: "pointer", textAlign: "left",
        background: active ? C.sidebarActiveBg : "transparent",
        color: active ? C.sidebarActiveText : C.sidebarText,
        border: "none",
        transition: "all 0.15s ease",
      }}
      onMouseEnter={(e) => {
        if (!active) e.currentTarget.style.background = C.sidebarHover;
      }}
      onMouseLeave={(e) => {
        if (!active) e.currentTarget.style.background = "transparent";
      }}
    >
      <span style={{ 
        width: 20, display: "flex", justifyContent: "center", flexShrink: 0,
        color: active ? C.sidebarActiveText : C.sidebarText 
      }}>
        {icon}
      </span>
      <span style={{ flex: 1 }}>{label}</span>
      {badge && (
        <span style={{
          fontSize: 11, fontWeight: 700,
          background: "rgba(255,255,255,0.2)", color: "#fff",
          borderRadius: 99, padding: "2px 8px", textAlign: "center",
        }}>
          {badge}
        </span>
      )}
    </button>
  );
}

// ─────────────────────────────────────────────
// COMPLIANCE HEALTH SCORE COMPONENTS
// ─────────────────────────────────────────────

/** Expandable category row */
function CategoryCard({ cat, delay = 0 }: {
  readonly cat: Category;
  readonly delay?: number;
}) {
  const [open, setOpen] = useState(false);
  const color = scoreColor(cat.score);
  const bg = scoreBg(cat.score);
  const border = scoreBorder(cat.score);
  const gapCount = cat.gaps.length;
  const statusText = cat.score >= 75 ? "Sesuai" : `${gapCount} gap`;

  return (
    <div style={{
      background: C.card, border: `1px solid ${open ? C.borderHover : C.border}`,
      borderRadius: 12, overflow: "hidden",
      boxShadow: open ? "0 2px 12px rgba(0,0,0,0.06)" : "none",
      transition: "border-color 0.15s, box-shadow 0.15s",
      animation: `fadeUp 0.35s ${delay}ms ease both`,
    }}>
      {/* Main clickable row */}
      <div
        onClick={() => setOpen(!open)}
        style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 18px", cursor: "pointer" }}
      >
        {/* Score circle */}
        <div style={{
          width: 44, height: 44, borderRadius: "50%", flexShrink: 0,
          display: "flex", alignItems: "center", justifyContent: "center",
          background: bg, border: `1.5px solid ${border}`,
          fontFamily: "'Space Mono', monospace", fontSize: 13, fontWeight: 700, color,
        }}>
          {cat.score}
        </div>

        {/* Content */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 7, flexWrap: "wrap" }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: C.text }}>{cat.name}</span>
            <span style={{
              fontSize: 10, padding: "2px 7px", borderRadius: 5,
              background: C.blueLight, color: C.blue, border: `1px solid ${C.blueBorder}`,
              fontFamily: "'Space Mono', monospace",
            }}>
              {cat.reg}
            </span>
            <span style={{
              marginLeft: "auto", fontSize: 10, fontWeight: 600,
              padding: "2px 8px", borderRadius: 5,
              background: bg, color, border: `1px solid ${border}`,
            }}>
              {statusText}
            </span>
          </div>

          {/* Bar */}
          <Bar score={cat.score} />

          {/* First gap preview */}
          <div style={{ display: "flex", alignItems: "center", gap: 5, marginTop: 6 }}>
            <div style={{ width: 5, height: 5, borderRadius: "50%", flexShrink: 0, background: cat.score >= 75 ? C.green : cat.score >= 55 ? C.amber : C.red }} />
            <span style={{ fontSize: 11, color: C.textMuted, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {cat.gaps.length > 0 ? cat.gaps[0] : "Semua ketentuan terpenuhi"}
            </span>
          </div>
        </div>

        {/* Chevron */}
        <div style={{
          width: 28, height: 28, borderRadius: 7,
          border: `1px solid ${C.border}`, background: C.bg,
          display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
        }}>
          <svg width="13" height="13" viewBox="0 0 13 13" fill="none" stroke={C.textMuted} strokeWidth="2" strokeLinecap="round"
            style={{ transform: open ? "rotate(180deg)" : "none", transition: "transform 0.2s" }}>
            <path d="M2.5 4.5l4 4 4-4" />
          </svg>
        </div>
      </div>

      {/* Expanded gap list */}
      {open && cat.gaps.length > 0 && (
        <div style={{ background: C.bg, borderTop: `1px solid ${C.border}`, padding: "12px 18px" }}>
          <div style={{ fontSize: 10, fontWeight: 600, color: C.textMuted, textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 8 }}>
            Detail gap yang ditemukan
          </div>
          {cat.gaps.map((gap, i) => (
            <div key={gap} style={{
              display: "flex", alignItems: "flex-start", gap: 8,
              padding: "7px 0", borderTop: i > 0 ? `1px solid ${C.border}` : "none",
              fontSize: 12.5, color: C.textSec, lineHeight: 1.6,
            }}>
              <div style={{
                width: 6, height: 6, borderRadius: "50%", flexShrink: 0, marginTop: 5,
                background: cat.score < 55 ? C.red : C.amber,
              }} />
              {gap}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/** Full compliance health score section */
function ComplianceHealthScore({ data }: { readonly data: AnalysisResult }) {
  const score = data.overall_score ?? data.overall;
  const cats = data.categories;
  const totalGaps = cats.reduce((s, c) => s + c.gaps.length, 0);
  const critical = cats.filter((c) => c.score < 55).length;
  const needsReview = cats.filter((c) => c.score >= 55 && c.score < 75).length;
  const passing = cats.filter((c) => c.score >= 75).length;

  const stats = [
    { label: "Gap Total",    value: totalGaps,   color: C.red   },
    { label: "Zona Kritis",  value: critical,    color: C.red   },
    { label: "Perlu Review", value: needsReview, color: C.amber },
    { label: "Sesuai",       value: passing,     color: C.green },
  ];

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
        <span style={{ fontSize: 13, fontWeight: 600, color: C.textMuted, textTransform: "uppercase", letterSpacing: "0.5px" }}>
          Compliance Health Score
        </span>
        <button style={{ fontSize: 13, color: C.blue, fontWeight: 500, background: "none", border: "none", cursor: "pointer", padding: 0 }}>
          Lihat Laporan →
        </button>
      </div>

      {/* Overall card */}
      <div style={{
        background: C.card, border: `1px solid ${C.border}`, borderRadius: 14,
        padding: "20px 24px", display: "flex", alignItems: "center", gap: 24, marginBottom: 12,
        animation: "fadeUp 0.35s ease both",
      }}>
        <ScoreRing score={score} size={100} />

        <div style={{ flex: 1 }}>
          {/* Status chip */}
          <div style={{ marginBottom: 10 }}>
            <span style={{
              display: "inline-flex", alignItems: "center", gap: 6,
              padding: "5px 12px", borderRadius: 8, fontSize: 12, fontWeight: 600,
              background: scoreBg(score), color: scoreColor(score), border: `1px solid ${scoreBorder(score)}`,
            }}>
              <span style={{
                width: 7, height: 7, borderRadius: "50%", background: scoreColor(score),
                animation: score < 75 ? "pulse 2s infinite" : "none",
              }} />
              {scoreLabel(score)}
            </span>
          </div>

          <div style={{ fontSize: 13, color: C.textSec, lineHeight: 1.65, marginBottom: 14 }}>
            <strong style={{ color: C.text }}>{critical} kategori</strong> di zona kritis dan{" "}
            <strong style={{ color: C.text }}>{totalGaps} gap</strong> terdeteksi.
            {critical > 0 && " Tindak lanjut segera diperlukan."}
          </div>

          {/* Stat row */}
          <div style={{ display: "flex", borderTop: `1px solid ${C.border}`, paddingTop: 14 }}>
            {stats.map((s, i) => (
              <div key={s.label} style={{
                flex: 1, textAlign: "center",
                borderRight: i < stats.length - 1 ? `1px solid ${C.border}` : "none",
              }}>
                <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 20, fontWeight: 700, color: s.color, lineHeight: 1 }}>
                  {s.value}
                </div>
                <div style={{ fontSize: 10, color: C.textMuted, marginTop: 4, textTransform: "uppercase", letterSpacing: "0.4px" }}>
                  {s.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Category list */}
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {cats.map((cat, i) => (
          <CategoryCard key={cat.name} cat={cat} delay={i * 55} />
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// DASHBOARD
// ─────────────────────────────────────────────
function Dashboard() {
  const metricCards = [
    { id: "overall", label: "Overall Score",      value: "58/100", sub: "Perlu perbaikan",  color: C.amber, dot: C.amber },
    { id: "gaps",    label: "Gap Terdeteksi",     value: "9",      sub: "Dari 5 kategori",  color: C.red,   dot: C.red   },
    { id: "regs",    label: "Regulasi Baru",      value: "3",      sub: "Butuh perhatian",  color: C.amber, dot: C.amber },
    { id: "docs",    label: "Dokumen Dianalisis", value: "12",     sub: "Bulan ini",        color: C.green, dot: C.green },
  ];

  return (
    <div>
      {/* Metric cards */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 12, marginBottom: 20 }}>
        {metricCards.map((m, i) => (
          <div key={m.id} style={{
            background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: 16,
            position: "relative", overflow: "hidden",
            animation: `fadeUp 0.35s ${i * 55}ms ease both`,
          }}>
            <div style={{
              position: "absolute", top: 0, left: 0, right: 0, height: 3, borderRadius: "12px 12px 0 0",
              background: `linear-gradient(90deg, ${m.dot}, transparent)`,
            }} />
            <div style={{ fontSize: 11, fontWeight: 600, color: C.textMuted, textTransform: "uppercase", letterSpacing: "0.4px", marginBottom: 10 }}>
              {m.label}
            </div>
            <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 26, fontWeight: 700, color: m.color, lineHeight: 1 }}>
              {m.value}
            </div>
            <div style={{ fontSize: 12, color: C.textMuted, marginTop: 6 }}>{m.sub}</div>
          </div>
        ))}
      </div>

      {/* Two-column content */}
      <div style={{ display: "grid", gridTemplateColumns: "1.25fr 1fr", gap: 16, marginBottom: 16 }}>
        {/* Compliance Health Score */}
        <ComplianceHealthScore data={SAMPLE_SCORES} />

        {/* Aktivitas Terbaru */}
        <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: 20, animation: "fadeUp 0.35s 0.25s ease both" }}>
          <div style={{ fontSize: 11, fontWeight: 600, color: C.textMuted, textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 16 }}>
            Aktivitas Terbaru
          </div>
          {ACTIVITIES.map((a, i) => {
            const sevMap: Record<string, { bg: string; color: string; icon: string }> = {
              danger:  { bg: C.redLight,   color: C.red,   icon: "!" },
              warning: { bg: C.amberLight, color: C.amber, icon: "●" },
              success: { bg: C.greenLight, color: C.green, icon: "✓" },
              neutral: { bg: C.bg,         color: C.textMuted, icon: "–" },
            };
            const s = sevMap[a.sev] ?? sevMap.neutral;
            return (
              <div key={a.text} style={{
                display: "flex", gap: 12, paddingBottom: 14, marginBottom: 14,
                borderBottom: i < ACTIVITIES.length - 1 ? `1px solid ${C.border}` : "none",
              }}>
                <div style={{
                  width: 30, height: 30, borderRadius: 8, flexShrink: 0,
                  background: s.bg, color: s.color,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 13, fontWeight: 700,
                }}>
                  {s.icon}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, color: C.text, lineHeight: 1.5 }}>{a.text}</div>
                  <div style={{ fontSize: 11, color: C.textMuted, marginTop: 3 }}>{a.time}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Priority banner */}
      <div style={{
        background: C.card, border: `1px solid ${C.redBorder}`, borderLeft: `4px solid ${C.red}`,
        borderRadius: "0 12px 12px 0", padding: 16,
        display: "flex", alignItems: "flex-start", gap: 12,
        animation: "fadeUp 0.35s 0.3s ease both",
      }}>
        <div style={{
          width: 22, height: 22, borderRadius: 6, background: C.red, flexShrink: 0,
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <svg width="12" height="12" viewBox="0 0 12 12" fill="white"><path d="M2 2h8L8 6l2 4H2V2z" /></svg>
        </div>
        <div>
          <div style={{ fontSize: 13, fontWeight: 600, color: "#991B1B", marginBottom: 5 }}>Tindakan Prioritas Tinggi</div>
          <div style={{ fontSize: 13, color: C.textSec, lineHeight: 1.65 }}>
            Kebijakan APU-PPT Anda memiliki <strong style={{ color: C.red }}>3 gap kritis</strong> yang tidak sesuai dengan POJK 8/2023.
            Risiko sanksi OJK jika tidak segera diperbaiki.{" "}
            <span style={{ color: C.red, textDecoration: "underline", cursor: "pointer" }}>Lihat detail analisis →</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// DOCUMENT ANALYZER
// ─────────────────────────────────────────────
function DocumentAnalyzer() {
  const [docText, setDocText] = useState(SAMPLE_DOC);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<"input" | "result">("input");

  async function analyze() {
    if (!docText.trim()) return;
    setLoading(true); setError(null);
    try {
      const systemPrompt = `Anda adalah AI compliance analyst ahli regulasi BI dan OJK Indonesia. Analisis dokumen yang diberikan dan kembalikan HANYA JSON (tanpa markdown, tanpa penjelasan tambahan) dengan format persis ini:
{"overall_score":NUMBER,"categories":[{"name":"string","score":NUMBER,"reg":"string","status":"good|warning|danger","gaps":["string"]}],"summary":"string","critical":[{"sev":"critical|warning|info","text":"string"}]}
Kategori yang harus dianalisis: Tata Kelola (GCG), APU-PPT, Keamanan IT, Pelaporan Keuangan, Perizinan & Dokumen. Setiap skor adalah angka 0-100. Berikan analisis yang akurat dan spesifik berdasarkan ketentuan regulasi BI/OJK yang berlaku.`;
      const raw = await callClaude([{ role: "user", content: `Analisis dokumen berikut:\n\n${docText}` }], systemPrompt);
      try {
        const clean = raw.replace(/```json|```/g, "").trim();
        setResult(JSON.parse(clean));
      } catch {
        setResult(SAMPLE_SCORES);
      }
      setMode("result");
    } catch {
      setError("Analisis gagal. Menampilkan contoh hasil.");
      setResult(SAMPLE_SCORES);
      setMode("result");
    } finally {
      setLoading(false);
    }
  }

  if (mode === "result" && result) {
    const score = result.overall_score ?? result.overall;
    return (
      <div>
        {/* Header row */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <div>
            <div style={{ fontSize: 13, color: C.textMuted }}>Hasil analisis dokumen</div>
            {error && <div style={{ fontSize: 12, color: C.amber, marginTop: 2 }}>{error}</div>}
          </div>
          <button
            onClick={() => { setMode("input"); setResult(null); }}
            style={{
              padding: "8px 16px", background: C.card, border: `1px solid ${C.border}`,
              borderRadius: 8, fontSize: 13, cursor: "pointer", color: C.textSec,
            }}
          >
            ← Analisis Baru
          </button>
        </div>

        {/* Compliance Health Score reused */}
        <div style={{ marginBottom: 20 }}>
          <ComplianceHealthScore data={result} />
        </div>

        {/* Summary */}
        {result.summary && (
          <div style={{
            background: C.blueLight, border: `1px solid ${C.blueBorder}`,
            borderRadius: 12, padding: 16, marginBottom: 16,
          }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: C.blue, textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 6 }}>
              Ringkasan Analisis
            </div>
            <div style={{ fontSize: 13, color: C.slateDark, lineHeight: 1.7 }}>{result.summary}</div>
          </div>
        )}

        {/* Critical findings */}
        {(result.critical ?? result.criticalFindings ?? []).length > 0 && (
          <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: 20, marginBottom: 16 }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: C.textMuted, textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 14 }}>
              Temuan & Rekomendasi
            </div>
            {(result.critical ?? result.criticalFindings ?? []).map((f) => {
              const map: Record<string, { bg: string; border: string; color: string; label: string }> = {
                critical: { bg: C.redLight,   border: C.red,    color: C.red,    label: "Kritis"    },
                warning:  { bg: C.amberLight, border: C.amber,  color: C.amber,  label: "Peringatan"},
                info:     { bg: C.blueLight,  border: C.blueMid,color: C.blueMid,label: "Info"      },
              };
              const s = map[f.sev] ?? map.info;
              return (
                <div key={f.text} style={{
                  padding: "10px 14px", borderRadius: 8, marginBottom: 8,
                  background: s.bg, borderLeft: `3px solid ${s.border}`,
                  display: "flex", gap: 10, alignItems: "flex-start",
                }}>
                  <span style={{
                    fontSize: 10, fontWeight: 700, padding: "1px 6px", borderRadius: 4,
                    background: s.border, color: "#fff", flexShrink: 0, marginTop: 1,
                  }}>
                    {s.label}
                  </span>
                  <span style={{ fontSize: 13, color: C.text, lineHeight: 1.6 }}>{f.text}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  return (
    <div>
      {/* Info banner */}
      <div style={{
        background: C.blueLight, border: `1px solid ${C.blueBorder}`,
        borderRadius: 10, padding: "12px 16px", marginBottom: 18,
        fontSize: 13, color: C.slateDark, lineHeight: 1.6,
      }}>
        Paste atau ketik isi dokumen kebijakan/SOP perusahaan Anda. AI akan menganalisis kesesuaiannya dengan regulasi BI/OJK yang berlaku.
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        {/* Input */}
        <div>
          <div style={{ fontSize: 11, fontWeight: 600, color: C.textMuted, textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 8 }}>
            Isi Dokumen
          </div>
          <textarea
            value={docText}
            onChange={(e) => setDocText(e.target.value)}
            placeholder="Paste isi dokumen di sini..."
            style={{
              width: "100%", height: 340, padding: 14,
              border: `1px solid ${C.border}`, borderRadius: 10,
              fontFamily: "inherit", fontSize: 13, resize: "vertical",
              background: C.card, color: C.text, lineHeight: 1.6, outline: "none",
            }}
          />
          <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
            <button
              onClick={analyze}
              disabled={loading || !docText.trim()}
              style={{
                padding: "10px 20px",
                background: loading || !docText.trim() ? C.blueBorder : C.blue,
                color: "#fff", border: "none", borderRadius: 8,
                fontSize: 13, fontWeight: 500,
                cursor: loading || !docText.trim() ? "not-allowed" : "pointer",
                display: "flex", alignItems: "center", gap: 8,
              }}
            >
              {loading ? (
                <>
                  <span style={{
                    display: "inline-block", width: 14, height: 14,
                    border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff",
                    borderRadius: "50%", animation: "spin 0.7s linear infinite",
                  }} />
                  Menganalisis...
                </>
              ) : "Analisis Dokumen →"}
            </button>
            <button
              onClick={() => setDocText(SAMPLE_DOC)}
              style={{
                padding: "10px 14px", background: C.card, border: `1px solid ${C.border}`,
                borderRadius: 8, fontSize: 13, cursor: "pointer", color: C.textSec,
              }}
            >
              Muat Contoh
            </button>
          </div>
        </div>

        {/* Regulation list */}
        <div>
          <div style={{ fontSize: 11, fontWeight: 600, color: C.textMuted, textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 8 }}>
            Regulasi yang Dianalisis
          </div>
          {[
            { reg: "POJK 8/2023",    cat: "APU-PPT"            },
            { reg: "POJK 17/2023",   cat: "Tata Kelola (GCG)"  },
            { reg: "POJK 11/2022",   cat: "Keamanan IT"         },
            { reg: "POJK 77/2016",   cat: "Fintech P2P Lending" },
            { reg: "PBI terkait",    cat: "Perizinan & Dokumen" },
            { reg: "UU PDP 27/2022", cat: "Perlindungan Data"   },
          ].map((r) => (
            <div key={r.reg} style={{
              display: "flex", justifyContent: "space-between", alignItems: "center",
              padding: "10px 14px", background: C.card, border: `1px solid ${C.border}`,
              borderRadius: 8, marginBottom: 6,
            }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 500, color: C.text }}>{r.reg}</div>
                <div style={{ fontSize: 11, color: C.textMuted, marginTop: 1 }}>{r.cat}</div>
              </div>
              <Badge variant="success">Aktif</Badge>
            </div>
          ))}
        </div>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

// ─────────────────────────────────────────────
// CHAT
// ─────────────────────────────────────────────
function Chat() {
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Halo! Saya AI Compliance Assistant. Anda dapat bertanya tentang regulasi BI/OJK, meminta penjelasan pasal tertentu, atau menanyakan kesesuaian kebijakan perusahaan Anda. Apa yang ingin Anda tanyakan?" },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const SYSTEM = `Anda adalah AI Compliance Assistant untuk GarudaAI, platform compliance BI/OJK Indonesia. Jawab pertanyaan terkait regulasi BI dan OJK dengan jelas, akurat, dan dalam Bahasa Indonesia. Jika membahas regulasi spesifik, sebutkan nomor POJK/PBI-nya. Selalu tambahkan catatan bahwa output AI harus dikonfirmasi konsultan hukum untuk keputusan resmi. Jawaban singkat dan padat, maksimal 3-4 paragraf.`;

  async function send() {
    if (!input.trim() || loading) return;
    const userMsg = { role: "user", content: input };
    const next = [...messages, userMsg];
    setMessages(next); setInput(""); setLoading(true);
    try {
      const reply = await callClaude(next, SYSTEM);
      setMessages((prev) => [...prev, { role: "assistant", content: reply }]);
    } catch {
      setMessages((prev) => [...prev, { role: "assistant", content: "Maaf, terjadi kesalahan. Silakan coba lagi." }]);
    } finally {
      setLoading(false);
    }
  }

  const suggestions = ["Apa itu Enhanced Due Diligence?", "Syarat perizinan P2P Lending OJK", "Ketentuan pelaporan LTKM ke PPATK"];

  return (
    <div style={{
      background: C.card, border: `1px solid ${C.border}`, borderRadius: 12,
      overflow: "hidden", display: "flex", flexDirection: "column",
      height: "calc(100vh - 180px)",
    }}>
      {/* Chat header */}
      <div style={{
        padding: "12px 16px", borderBottom: `1px solid ${C.border}`, background: C.bg,
        display: "flex", alignItems: "center", gap: 10,
      }}>
        <div style={{
          width: 32, height: 32, borderRadius: "50%", background: C.blueLight,
          display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15,
        }}>
          ⚖
        </div>
        <div>
          <div style={{ fontSize: 13, fontWeight: 600, color: C.text }}>AI Compliance Assistant</div>
          <div style={{ fontSize: 11, color: C.green, display: "flex", alignItems: "center", gap: 4 }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: C.green, display: "inline-block" }} />
            Online
          </div>
        </div>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: "auto", padding: 16, display: "flex", flexDirection: "column", gap: 12 }}>
        {messages.map((m, i) => (
          <div key={i} style={{
            display: "flex", gap: 8,
            justifyContent: m.role === "user" ? "flex-end" : "flex-start",
            alignItems: "flex-end",
          }}>
            {m.role === "assistant" && (
              <div style={{
                width: 28, height: 28, borderRadius: "50%", background: C.blueLight,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 13, flexShrink: 0,
              }}>⚖</div>
            )}
            <div style={{
              maxWidth: "72%", padding: "10px 14px", lineHeight: 1.65, fontSize: 13.5,
              borderRadius: m.role === "user" ? "12px 2px 12px 12px" : "2px 12px 12px 12px",
              background: m.role === "user" ? C.blue : C.bg,
              color: m.role === "user" ? "#fff" : C.text,
              border: m.role === "assistant" ? `1px solid ${C.border}` : "none",
            }}>
              {m.content}
            </div>
            {m.role === "user" && (
              <div style={{
                width: 28, height: 28, borderRadius: "50%", background: C.blue,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 11, color: "#fff", fontWeight: 600, flexShrink: 0,
              }}>K</div>
            )}
          </div>
        ))}

        {loading && (
          <div style={{ display: "flex", gap: 8, alignItems: "flex-end" }}>
            <div style={{
              width: 28, height: 28, borderRadius: "50%", background: C.blueLight,
              display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, flexShrink: 0,
            }}>⚖</div>
            <div style={{
              padding: "10px 14px", background: C.bg, border: `1px solid ${C.border}`,
              borderRadius: "2px 12px 12px 12px", display: "flex", gap: 5, alignItems: "center",
            }}>
              {[0, 1, 2].map((j) => (
                <span key={j} style={{
                  width: 6, height: 6, borderRadius: "50%", background: C.blueMid, display: "inline-block",
                  animation: `bounce 0.9s ${j * 0.15}s infinite`,
                }} />
              ))}
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Suggestion chips */}
      {messages.length === 1 && (
        <div style={{ padding: "0 16px 12px", display: "flex", gap: 6, flexWrap: "wrap" }}>
          {suggestions.map((s) => (
            <button key={s} onClick={() => setInput(s)} style={{
              padding: "6px 12px", background: C.blueLight,
              border: `1px solid ${C.blueBorder}`, borderRadius: 20,
              fontSize: 12, color: C.blue, cursor: "pointer",
            }}>
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Input bar */}
      <div style={{ padding: "12px 16px", borderTop: `1px solid ${C.border}`, display: "flex", gap: 8 }}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && send()}
          placeholder="Tanya tentang regulasi BI/OJK..."
          style={{
            flex: 1, padding: "9px 14px", border: `1px solid ${C.border}`,
            borderRadius: 8, fontSize: 13.5, fontFamily: "inherit",
            background: C.card, color: C.text, outline: "none",
          }}
        />
        <button
          onClick={send}
          disabled={!input.trim() || loading}
          style={{
            padding: "9px 18px", border: "none", borderRadius: 8,
            fontSize: 13, fontWeight: 500,
            background: !input.trim() || loading ? C.border : C.blue,
            color: !input.trim() || loading ? C.textMuted : "#fff",
            cursor: !input.trim() || loading ? "not-allowed" : "pointer",
          }}
        >
          Kirim
        </button>
      </div>
      <style>{`@keyframes bounce { 0%,80%,100%{transform:scale(0.6)} 40%{transform:scale(1.1)} }`}</style>
    </div>
  );
}

// ─────────────────────────────────────────────
// REGULATORY RADAR
// ─────────────────────────────────────────────
function RegulatoryRadar() {
  const [filter, setFilter] = useState<"all" | "high" | "medium" | "low">("all");

  const impactMap: Record<string, { color: string; bg: string; border: string; label: string }> = {
    high:   { color: C.red,   bg: C.redLight,   border: C.redBorder,   label: "Dampak Tinggi" },
    medium: { color: C.amber, bg: C.amberLight, border: C.amberBorder, label: "Dampak Sedang" },
    low:    { color: C.green, bg: C.greenLight, border: C.greenBorder, label: "Dampak Rendah" },
  };

  const filterLabels: Record<string, string> = { all: "Semua", high: "Dampak Tinggi", medium: "Dampak Sedang", low: "Dampak Rendah" };
  const filtered = filter === "all" ? REGULATIONS : REGULATIONS.filter((r) => r.impact === filter);

  return (
    <div>
      {/* Banner */}
      <div style={{
        background: C.blueLight, border: `1px solid ${C.blueBorder}`,
        borderRadius: 12, padding: "12px 16px", marginBottom: 16,
        display: "flex", gap: 12, alignItems: "flex-start",
      }}>
        <div style={{
          width: 32, height: 32, borderRadius: 8, background: C.blue,
          display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
        }}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round">
            <circle cx="8" cy="8" r="3" /><circle cx="8" cy="8" r="6" opacity=".5" /><circle cx="8" cy="8" r="9" opacity=".25" />
          </svg>
        </div>
        <div style={{ fontSize: 13, color: C.slateDark, lineHeight: 1.6 }}>
          <strong>3 regulasi baru</strong> terdeteksi dalam 30 hari terakhir. Sistem memindai situs resmi OJK & BI secara otomatis setiap hari.
        </div>
      </div>

      {/* Filter pills */}
      <div style={{ display: "flex", gap: 6, marginBottom: 16 }}>
        {(["all", "high", "medium", "low"] as const).map((f) => (
          <button key={f} onClick={() => setFilter(f)} style={{
            padding: "6px 14px", borderRadius: 20, fontSize: 12.5, cursor: "pointer",
            fontWeight: filter === f ? 600 : 400,
            border: `1px solid ${filter === f ? C.blue : C.border}`,
            background: filter === f ? C.blueLight : C.card,
            color: filter === f ? C.blue : C.textSec,
          }}>
            {filterLabels[f]}
          </button>
        ))}
      </div>

      {/* Regulation cards */}
      {filtered.map((reg, i) => {
        const imp = impactMap[reg.impact];
        return (
          <div key={reg.id} style={{
            background: C.card,
            border: `1px solid ${reg.isNew ? C.blueBorder : C.border}`,
            borderRadius: 12, padding: 18, marginBottom: 10,
            position: "relative", overflow: "hidden",
            animation: `fadeUp 0.3s ${i * 55}ms ease both`,
          }}>
            {reg.isNew && (
              <div style={{ position: "absolute", top: 0, left: 0, width: 3, height: "100%", background: C.blue }} />
            )}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", paddingLeft: reg.isNew ? 10 : 0 }}>
              <div style={{ flex: 1 }}>
                {/* Badges + date */}
                <div style={{ display: "flex", gap: 6, alignItems: "center", marginBottom: 8, flexWrap: "wrap" }}>
                  {reg.isNew && <Badge variant="info">Baru</Badge>}
                  {"needsAction" in reg && reg.needsAction && <Badge variant="danger">Perlu Tindakan</Badge>}
                  <span style={{ fontSize: 11, color: C.textMuted }}>{reg.date}</span>
                </div>
                {/* Code */}
                <div style={{ fontSize: 11, fontFamily: "'Space Mono', monospace", color: C.blue, marginBottom: 5 }}>
                  {reg.code}
                </div>
                {/* Title */}
                <div style={{ fontSize: 14, fontWeight: 600, color: C.text, marginBottom: 10 }}>
                  {reg.title}
                </div>
                {/* Tags */}
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {reg.tags.map((t) => (
                    <span key={t} style={{
                      padding: "2px 8px", background: C.bg, border: `1px solid ${C.border}`,
                      borderRadius: 6, fontSize: 11, color: C.textSec,
                    }}>
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              {/* Impact badge */}
              <div style={{ marginLeft: 16, flexShrink: 0 }}>
                <span style={{
                  display: "inline-block", padding: "5px 10px", borderRadius: 7,
                  fontSize: 11, fontWeight: 600,
                  background: imp.bg, color: imp.color, border: `1px solid ${imp.border}`,
                }}>
                  {imp.label}
                </span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ─────────────────────────────────────────────
// ROOT APP
// ─────────────────────────────────────────────
type ViewKey = "dashboard" | "analyzer" | "chat" | "radar";

const NAV_ITEMS: { key: ViewKey; label: string; icon: React.ReactNode; badge?: string }[] = [
  {
    key: "dashboard", label: "Dashboard",
    icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8">
        <rect x="1.5" y="1.5" width="5" height="5" rx="1" />
        <rect x="9.5" y="1.5" width="5" height="5" rx="1" />
        <rect x="1.5" y="9.5" width="5" height="5" rx="1" />
        <rect x="9.5" y="9.5" width="5" height="5" rx="1" />
      </svg>
    ),
  },
  {
    key: "analyzer", label: "Document Analyzer",
    icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M3 2h10a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1z" />
        <path d="M5 6h6M5 9h4" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    key: "chat", label: "AI Chat",
    icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M14 10.67C14 11.4 13.4 12 12.67 12H4.67L2 14.67V4.67C2 3.93 2.6 3.33 3.33 3.33h9.34C13.4 3.33 14 3.93 14 4.67v6z" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    key: "radar", label: "Regulatory Radar",
    badge: "3",
    icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8">
        <circle cx="8" cy="8" r="2.5" />
        <circle cx="8" cy="8" r="5.5" strokeDasharray="2 1.5" />
        <circle cx="8" cy="8" r="7" strokeOpacity=".4" />
      </svg>
    ),
  },
];

const VIEW_META: Record<ViewKey, { title: string; sub: string }> = {
  dashboard: { title: "",            sub: ""                     },
  analyzer:  { title: "Document Analyzer",    sub: "Upload dan analisis kesesuaian dokumen dengan regulasi BI/OJK" },
  chat:      { title: "AI Compliance Chat",   sub: "Tanya jawab tentang regulasi BI/OJK"                     },
  radar:     { title: "Regulatory Radar",     sub: "Pantau perubahan regulasi secara real-time"               },
};

export default function App() {
  const [view, setView] = useState<ViewKey>("dashboard");
  const meta = VIEW_META[view];

  const components: Record<ViewKey, React.ReactNode> = {
    dashboard: <Dashboard />,
    analyzer:  <DocumentAnalyzer />,
    chat:      <Chat />,
    radar:     <RegulatoryRadar />,
  };

  return (
    <div style={{
      display: "flex", height: "100vh", overflow: "hidden",
      background: C.bg, fontFamily: "'DM Sans', 'Segoe UI', system-ui, sans-serif",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&family=Space+Mono:wght@700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: ${C.border}; border-radius: 99px; }
        input:focus, textarea:focus { border-color: ${C.blueMid} !important; box-shadow: 0 0 0 3px ${C.blueLight}; }
        @keyframes fadeUp { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes pulse  { 0%,100% { opacity: 1; } 50% { opacity: 0.35; } }
      `}</style>

      {/* ── Sidebar ── */}
      <div style={{
        width: 220, minWidth: 220, background: C.sidebarBg,
        borderRight: `1px solid ${C.border}`,
        display: "flex", flexDirection: "column", overflow: "hidden",
      }}>
        <div style={{ padding: "28px 24px 20px", display: "flex", alignItems: "center", gap: 14 }}>
  
  {/* GANTI KOTAK IKON LAMA DENGAN KODE INI */}
  {/* Container untuk Logo Gambar */}
  <div style={{
    width: 100,        
    height: 100,       
    display: "flex", 
    alignItems: "center", 
    justifyContent: "center",
    overflow: "hidden" 
  }}>
    <img 
      src="/logo.png"  
      alt="Garuda AI Logo"
      style={{
        maxWidth: "100%", 
        maxHeight: "100%", 
        objectFit: "contain" 
      }}
    />
  </div>

  <div>
    {/* Teks Konten Original tetap dipertahankan */}
    <div style={{ fontWeight: 700, fontSize: 18, color: "#FFFFFF", letterSpacing: "-0.2px" }}>
      Garuda
    </div>
    <div style={{ fontSize: 10, color: C.sidebarText, marginTop: 2, letterSpacing: "0.5px", textTransform: "uppercase" }}>
      Compliance Platform
    </div>
  </div>
</div>

        {/* Nav */}
        <div style={{ padding: "12px 0 8px" }}>
          <div style={{ fontSize: 10, fontWeight: 600, color: C.textMuted, padding: "0 18px 6px", textTransform: "uppercase", letterSpacing: "0.6px" }}>
            Menu
          </div>
          {NAV_ITEMS.map((item) => (
            <NavItem
              key={item.key}
              icon={item.icon}
              label={item.label}
              active={view === item.key}
              onClick={() => setView(item.key)}
              badge={item.badge}
            />
          ))}
        </div>

        {/* Company footer */}
        <div style={{ marginTop: "auto", padding: "14px 18px", borderTop: `1px solid ${C.border}` }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: C.sidebarText }}>PT FinCorp Digital</div>
          <div style={{ fontSize: 11, color: C.textMuted, marginTop: 1 }}>P2P Lending · OJK Licensed</div>
          <div style={{ marginTop: 8, display: "flex", alignItems: "center", gap: 6 }}>
            <div style={{ width: 6, height: 6, borderRadius: "50%", background: C.amber }} />
            <span style={{ fontSize: 11, color: C.amber, fontWeight: 500 }}>Skor: 58 — Perlu Perbaikan</span>
          </div>
        </div>
      </div>

      {/* ── Main content ── */}
      <div style={{ flex: 1, overflowY: "auto", padding: 28 }}>
        <div style={{ marginBottom: 22 }}>
          <div style={{ fontSize: 21, fontWeight: 700, letterSpacing: "-0.4px", color: C.sidebarText }}>
            {meta.title}
          </div>
          <div style={{ fontSize: 13, color: C.sidebarText, marginTop: 3 }}>{meta.sub}</div>
        </div>
        {components[view]}
      </div>
    </div>
  );
}
