import React, { useState, useMemo, useRef } from "react";
import {
  Sun, Moon, MessageCircle, ListChecks, FileText, Settings2, Search,
  RotateCw, CheckCircle2, XCircle, Clock3, KeyRound, Store, Link2,
  ShoppingCart, Package, Timer, ShieldCheck, Wallet, TrendingUp,
  AlertTriangle, Send, Check, CheckCheck, Eye, EyeOff, Radio
} from "lucide-react";

// ---------------------------------------------------------------------------
// Static demo data
// ---------------------------------------------------------------------------

const INITIAL_LOGS = [
  { id: "#1054", name: "Ayesha Khan", phone: "+92 300 1234567", event: "Order Confirmed", time: "09:41 AM", status: "Delivered" },
  { id: "#1053", name: "Bilal Ahmed", phone: "+92 321 9988776", event: "Shipped", time: "09:22 AM", status: "Delivered" },
  { id: "#1052", name: "Sana Malik", phone: "+92 333 4455667", event: "Abandoned Cart", time: "08:57 AM", status: "Failed" },
  { id: "#1051", name: "Usman Tariq", phone: "+92 345 1122334", event: "COD Verification", time: "08:40 AM", status: "Pending" },
  { id: "#1050", name: "Hira Sheikh", phone: "+92 302 6677889", event: "Order Confirmed", time: "08:12 AM", status: "Delivered" },
  { id: "#1049", name: "Fahad Raza", phone: "+92 311 5566778", event: "Shipped", time: "07:58 AM", status: "Delivered" },
  { id: "#1048", name: "Mahnoor Iqbal", phone: "+92 336 8899001", event: "Abandoned Cart", time: "07:30 AM", status: "Delivered" },
  { id: "#1047", name: "Zain Abbas", phone: "+92 320 2233445", event: "Order Confirmed", time: "07:05 AM", status: "Failed" },
  { id: "#1046", name: "Areeba Noor", phone: "+92 348 7788990", event: "COD Verification", time: "06:48 AM", status: "Delivered" },
  { id: "#1045", name: "Hamza Farooq", phone: "+92 315 3344556", event: "Shipped", time: "06:20 AM", status: "Delivered" },
];

const PLACEHOLDERS = ["{customer_name}", "{order_id}", "{tracking_number}", "{tracking_link}"];

const SAMPLE_VALUES = {
  "{customer_name}": "Ayesha",
  "{order_id}": "#1054",
  "{tracking_number}": "TCS-88213042",
  "{tracking_link}": "trck.co/8k2m1",
};

const DEFAULT_TEMPLATE =
  "Hi {customer_name}! 👋 Your order {order_id} has shipped and is on its way.\n\nTracking #: {tracking_number}\nTrack here: {tracking_link}\n\nThanks for shopping with us!";

// ---------------------------------------------------------------------------
// Small shared UI atoms
// ---------------------------------------------------------------------------

function ToggleSwitch({ enabled, onChange, dark }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      onClick={onChange}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 ${
        enabled ? "bg-emerald-500" : dark ? "bg-slate-700" : "bg-slate-300"
      } ${dark ? "focus-visible:ring-offset-slate-900" : "focus-visible:ring-offset-white"}`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform duration-200 ${
          enabled ? "translate-x-6" : "translate-x-1"
        }`}
      />
    </button>
  );
}

function StatusBadge({ status }) {
  const map = {
    Delivered: { icon: CheckCircle2, cls: "bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:ring-emerald-500/20" },
    Failed: { icon: XCircle, cls: "bg-rose-50 text-rose-700 ring-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:ring-rose-500/20" },
    Pending: { icon: Clock3, cls: "bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:ring-amber-500/20" },
  };
  const { icon: Icon, cls } = map[status] || map.Pending;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${cls}`}>
      <Icon className="h-3.5 w-3.5" />
      {status}
    </span>
  );
}

function StatCard({ icon: Icon, label, value, trend, t, accent }) {
  return (
    <div className={`rounded-xl border p-4 ${t.cardBg}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className={`text-xs font-medium uppercase tracking-wide ${t.subtext}`}>{label}</p>
          <p className={`mt-1.5 text-2xl font-semibold ${t.text}`}>{value}</p>
        </div>
        <div className={`rounded-lg p-2 ${accent || "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400"}`}>
          <Icon className="h-4.5 w-4.5" />
        </div>
      </div>
      {trend && <p className={`mt-2 text-xs ${t.subtext}`}>{trend}</p>}
    </div>
  );
}

function SectionCard({ title, subtitle, children, t, className = "" }) {
  return (
    <div className={`rounded-xl border ${t.cardBg} ${className}`}>
      {(title || subtitle) && (
        <div className={`border-b px-5 py-4 ${t.border}`}>
          {title && <h3 className={`text-sm font-semibold ${t.text}`}>{title}</h3>}
          {subtitle && <p className={`mt-0.5 text-xs ${t.subtext}`}>{subtitle}</p>}
        </div>
      )}
      <div className="p-5">{children}</div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Tab 1 — Live Message Logs
// ---------------------------------------------------------------------------

function LiveLogsTab({ t, dark }) {
  const [logs, setLogs] = useState(INITIAL_LOGS);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [resendingId, setResendingId] = useState(null);

  const filtered = useMemo(() => {
    return logs.filter((l) => {
      const matchesQuery =
        query.trim() === "" ||
        l.name.toLowerCase().includes(query.toLowerCase()) ||
        l.id.toLowerCase().includes(query.toLowerCase()) ||
        l.phone.includes(query);
      const matchesStatus = statusFilter === "All" || l.status === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [logs, query, statusFilter]);

  const handleResend = (id) => {
    setResendingId(id);
    setLogs((prev) => prev.map((l) => (l.id === id ? { ...l, status: "Pending" } : l)));
    setTimeout(() => {
      setLogs((prev) => prev.map((l) => (l.id === id ? { ...l, status: "Delivered" } : l)));
      setResendingId(null);
    }, 1400);
  };

  return (
    <SectionCard t={t} title="Live Message Logs" subtitle="Real-time WhatsApp notification activity across your store">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className={`pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 ${t.subtext}`} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search order, name or phone..."
            className={`w-full rounded-lg border py-2 pl-9 pr-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 ${t.input}`}
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className={`w-full rounded-lg border px-3 py-2 text-sm outline-none transition focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 sm:w-44 ${t.input}`}
        >
          <option>All</option>
          <option>Delivered</option>
          <option>Failed</option>
          <option>Pending</option>
        </select>
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead>
            <tr className={`border-b text-xs uppercase tracking-wide ${t.border} ${t.subtext}`}>
              <th className="py-3 pr-4 font-medium">Order ID</th>
              <th className="py-3 pr-4 font-medium">Customer</th>
              <th className="py-3 pr-4 font-medium">Phone</th>
              <th className="py-3 pr-4 font-medium">Event</th>
              <th className="py-3 pr-4 font-medium">Sent</th>
              <th className="py-3 pr-4 font-medium">Status</th>
              <th className="py-3 pl-4 text-right font-medium">Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((log) => (
              <tr key={log.id} className={`border-b last:border-0 ${t.border} ${t.hover} transition-colors`}>
                <td className={`py-3 pr-4 font-medium ${t.text}`}>{log.id}</td>
                <td className={`py-3 pr-4 ${t.text}`}>{log.name}</td>
                <td className={`py-3 pr-4 ${t.subtext}`}>{log.phone}</td>
                <td className={`py-3 pr-4 ${t.subtext}`}>{log.event}</td>
                <td className={`py-3 pr-4 ${t.subtext}`}>{log.time}</td>
                <td className="py-3 pr-4">
                  <StatusBadge status={log.status} />
                </td>
                <td className="py-3 pl-4 text-right">
                  <button
                    onClick={() => handleResend(log.id)}
                    disabled={resendingId === log.id}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-60 ${
                      dark
                        ? "border-slate-700 text-slate-300 hover:border-emerald-500 hover:text-emerald-400"
                        : "border-slate-200 text-slate-600 hover:border-emerald-400 hover:text-emerald-600"
                    }`}
                  >
                    <RotateCw className={`h-3.5 w-3.5 ${resendingId === log.id ? "animate-spin" : ""}`} />
                    Resend
                  </button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} className={`py-10 text-center text-sm ${t.subtext}`}>
                  No messages match your search.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </SectionCard>
  );
}

// ---------------------------------------------------------------------------
// Tab 2 — Template Manager & Live Preview
// ---------------------------------------------------------------------------

function renderPreview(template) {
  let out = template;
  PLACEHOLDERS.forEach((p) => {
    out = out.split(p).join(SAMPLE_VALUES[p]);
  });
  return out;
}

function TemplateManagerTab({ t, dark }) {
  const [template, setTemplate] = useState(DEFAULT_TEMPLATE);
  const textareaRef = useRef(null);

  const insertPlaceholder = (chip) => {
    const el = textareaRef.current;
    if (!el) {
      setTemplate((prev) => `${prev}${chip}`);
      return;
    }
    const start = el.selectionStart ?? template.length;
    const end = el.selectionEnd ?? template.length;
    const next = template.slice(0, start) + chip + template.slice(end);
    setTemplate(next);
    requestAnimationFrame(() => {
      el.focus();
      const pos = start + chip.length;
      el.setSelectionRange(pos, pos);
    });
  };

  const preview = renderPreview(template);

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      <SectionCard t={t} title="Edit Template" subtitle="Shipping notification — click a chip to insert it at your cursor">
        <div className="flex flex-wrap gap-2">
          {PLACEHOLDERS.map((chip) => (
            <button
              key={chip}
              onClick={() => insertPlaceholder(chip)}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                dark
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20"
                  : "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
              }`}
            >
              {chip}
            </button>
          ))}
        </div>

        <textarea
          ref={textareaRef}
          value={template}
          onChange={(e) => setTemplate(e.target.value)}
          rows={9}
          className={`mt-3 w-full resize-none rounded-lg border p-3 text-sm leading-relaxed outline-none transition focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 ${t.input}`}
        />

        <div className="mt-4 flex items-center justify-between">
          <p className={`text-xs ${t.subtext}`}>{template.length} characters</p>
          <button className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-emerald-500">
            Save Template
          </button>
        </div>
      </SectionCard>

      <SectionCard t={t} title="Live Preview" subtitle="Exactly how this message renders on WhatsApp">
        <div className="flex justify-center">
          <div className="w-full max-w-[320px] overflow-hidden rounded-[2rem] border-8 border-slate-900 bg-slate-900 shadow-xl">
            <div className="flex items-center gap-2 bg-emerald-700 px-4 py-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500 text-sm font-semibold text-white">
                S
              </div>
              <div>
                <p className="text-sm font-medium text-white">Your Store</p>
                <p className="text-[11px] text-emerald-100">Business Account</p>
              </div>
            </div>
            <div
              className="min-h-[280px] space-y-3 px-3 py-4"
              style={{
                backgroundColor: "#e5ddd0",
                backgroundImage:
                  "radial-gradient(circle at 20% 20%, rgba(0,0,0,0.03) 1px, transparent 1px), radial-gradient(circle at 60% 70%, rgba(0,0,0,0.03) 1px, transparent 1px)",
                backgroundSize: "22px 22px",
              }}
            >
              <div className="ml-auto max-w-[85%] rounded-lg rounded-tr-sm bg-[#dcf8c6] px-3 py-2 shadow-sm">
                <p className="whitespace-pre-wrap text-[13px] leading-snug text-slate-800">{preview}</p>
                <div className="mt-1 flex items-center justify-end gap-1">
                  <span className="text-[10px] text-slate-500">9:41 AM</span>
                  <CheckCheck className="h-3.5 w-3.5 text-sky-500" />
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 bg-slate-100 px-3 py-2">
              <div className="flex-1 rounded-full bg-white px-3 py-1.5 text-xs text-slate-400">Message</div>
              <div className="rounded-full bg-emerald-600 p-1.5">
                <Send className="h-3.5 w-3.5 text-white" />
              </div>
            </div>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Tab 3 — API & Settings
// ---------------------------------------------------------------------------

function CredentialField({ label, icon: Icon, value, t, dark }) {
  const [visible, setVisible] = useState(false);
  const [val, setVal] = useState(value);

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <label className={`flex items-center gap-1.5 text-xs font-medium ${t.subtext}`}>
          <Icon className="h-3.5 w-3.5" />
          {label}
        </label>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 ring-1 ring-inset ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:ring-emerald-500/20">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          Connected
        </span>
      </div>
      <div className="relative">
        <input
          type={visible ? "text" : "password"}
          value={val}
          onChange={(e) => setVal(e.target.value)}
          className={`w-full rounded-lg border py-2 pl-3 pr-10 text-sm outline-none transition focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 ${t.input}`}
        />
        <button
          onClick={() => setVisible((v) => !v)}
          className={`absolute right-2 top-1/2 -translate-y-1/2 ${t.subtext} hover:text-emerald-500`}
          type="button"
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );
}

function ApiSettingsTab({ t, dark }) {
  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
      <SectionCard t={t} title="Meta WhatsApp Business" subtitle="Cloud API credentials" className="lg:col-span-2">
        <div className="space-y-5">
          <CredentialField label="Meta Access Token" icon={KeyRound} value="EAAGm7ZBx9k2f••••••••••••3F8s" t={t} dark={dark} />
          <CredentialField label="Phone Number ID" icon={Radio} value="118273940281773" t={t} dark={dark} />
          <CredentialField label="WhatsApp Business Account ID" icon={ShieldCheck} value="9928374651029384" t={t} dark={dark} />
        </div>
      </SectionCard>

      <SectionCard t={t} title="Shopify Store" subtitle="Store connection">
        <div className="space-y-5">
          <CredentialField label="Shopify Access Token" icon={Store} value="shpat_9f21••••••••••ac47" t={t} dark={dark} />
          <div>
            <label className={`mb-1.5 flex items-center gap-1.5 text-xs font-medium ${t.subtext}`}>
              <Link2 className="h-3.5 w-3.5" />
              Store Domain
            </label>
            <input
              defaultValue="my-storefront.myshopify.com"
              className={`w-full rounded-lg border py-2 px-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 ${t.input}`}
            />
          </div>
        </div>
      </SectionCard>

      <SectionCard t={t} title="Webhook Endpoint" subtitle="Shopify events forward here" className="lg:col-span-3">
        <div className={`flex items-center justify-between gap-3 rounded-lg border px-3 py-2.5 ${t.border}`}>
          <code className={`truncate text-xs ${t.subtext}`}>https://api.yourstore.com/webhooks/shopify/orders</code>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 ring-1 ring-inset ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:ring-emerald-500/20">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Active
          </span>
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <button className={`rounded-lg border px-4 py-2 text-sm font-medium transition ${dark ? "border-slate-700 text-slate-300 hover:bg-slate-800" : "border-slate-200 text-slate-600 hover:bg-slate-100"}`}>
            Test Connection
          </button>
          <button className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-emerald-500">
            Save Settings
          </button>
        </div>
      </SectionCard>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Automation toggles panel
// ---------------------------------------------------------------------------

function AutomationTogglesCard({ t, dark }) {
  const [switches, setSwitches] = useState({
    orderConfirmation: true,
    shipping: true,
    abandonedCart: false,
    codVerification: true,
  });

  const items = [
    { key: "orderConfirmation", label: "New Order Confirmation", desc: "Sent instantly after checkout", icon: ShoppingCart },
    { key: "shipping", label: "Order Fulfillment / Tracking", desc: "Sent when order is marked shipped", icon: Package },
    { key: "abandonedCart", label: "Abandoned Cart Recovery", desc: "Follow-up 1 hour after cart abandonment", icon: Timer },
    { key: "codVerification", label: "COD Verification Request", desc: "Confirms cash-on-delivery orders", icon: ShieldCheck },
  ];

  const toggle = (key) => setSwitches((prev) => ({ ...prev, [key]: !prev[key] }));

  return (
    <SectionCard t={t} title="Automation Switches" subtitle="Control which WhatsApp flows are live right now">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {items.map(({ key, label, desc, icon: Icon }) => (
          <div
            key={key}
            className={`flex items-start justify-between gap-3 rounded-lg border p-3.5 ${t.border} ${
              switches[key] ? (dark ? "bg-emerald-500/5" : "bg-emerald-50/50") : ""
            }`}
          >
            <div className="flex items-start gap-3">
              <div className={`mt-0.5 rounded-md p-1.5 ${switches[key] ? "bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400" : dark ? "bg-slate-800 text-slate-500" : "bg-slate-100 text-slate-400"}`}>
                <Icon className="h-4 w-4" />
              </div>
              <div>
                <p className={`text-sm font-medium ${t.text}`}>{label}</p>
                <p className={`mt-0.5 text-xs ${t.subtext}`}>{desc}</p>
              </div>
            </div>
            <ToggleSwitch enabled={switches[key]} onChange={() => toggle(key)} dark={dark} />
          </div>
        ))}
      </div>
    </SectionCard>
  );
}

// ---------------------------------------------------------------------------
// Root App
// ---------------------------------------------------------------------------

export default function App() {
  const [dark, setDark] = useState(false);
  const [activeTab, setActiveTab] = useState("logs");

  const t = {
    bg: dark ? "bg-slate-950" : "bg-slate-50",
    sidebarBg: dark ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200",
    cardBg: dark ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200",
    headerBg: dark ? "bg-slate-950/90 border-slate-800" : "bg-slate-50/90 border-slate-200",
    text: dark ? "text-slate-100" : "text-slate-900",
    subtext: dark ? "text-slate-400" : "text-slate-500",
    border: dark ? "border-slate-800" : "border-slate-200",
    hover: dark ? "hover:bg-slate-800/60" : "hover:bg-slate-50",
    input: dark
      ? "bg-slate-800 border-slate-700 text-slate-100 placeholder-slate-500"
      : "bg-white border-slate-300 text-slate-900 placeholder-slate-400",
  };

  const navItems = [
    { key: "logs", label: "Live Message Logs", icon: ListChecks },
    { key: "templates", label: "Template Manager", icon: FileText },
    { key: "settings", label: "API & Settings", icon: Settings2 },
  ];

  return (
    <div className={`min-h-screen w-full ${dark ? "dark" : ""} ${t.bg}`}>
      <div className="flex min-h-screen">
        {/* Sidebar */}
        <aside className={`hidden w-64 shrink-0 flex-col border-r md:flex ${t.sidebarBg}`}>
          <div className={`flex items-center gap-2.5 border-b px-5 py-5 ${t.border}`}>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-600">
              <MessageCircle className="h-5 w-5 text-white" />
            </div>
            <div>
              <p className={`text-sm font-semibold leading-tight ${t.text}`}>ChatCommerce</p>
              <p className={`text-[11px] leading-tight ${t.subtext}`}>Shopify × WhatsApp</p>
            </div>
          </div>

          <nav className="flex-1 space-y-1 px-3 py-4">
            {navItems.map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                  activeTab === key
                    ? "bg-emerald-600 text-white shadow-sm"
                    : `${t.subtext} ${t.hover}`
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            ))}
          </nav>

          <div className={`border-t px-5 py-4 ${t.border}`}>
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              <p className={`text-xs font-medium ${t.text}`}>All systems operational</p>
            </div>
          </div>
        </aside>

        {/* Main column */}
        <div className="flex min-h-screen flex-1 flex-col">
          {/* Header */}
          <header className={`sticky top-0 z-10 flex items-center justify-between gap-3 border-b px-4 py-4 backdrop-blur sm:px-6 ${t.headerBg}`}>
            <div className="flex items-center gap-2.5 md:hidden">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600">
                <MessageCircle className="h-4 w-4 text-white" />
              </div>
              <p className={`text-sm font-semibold ${t.text}`}>ChatCommerce</p>
            </div>

            <div className="hidden items-center gap-2 md:flex">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              <p className={`text-sm font-medium ${t.text}`}>System Status: Operational</p>
            </div>

            <button
              onClick={() => setDark((d) => !d)}
              className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                dark ? "border-slate-700 bg-slate-800 text-amber-300" : "border-slate-200 bg-white text-slate-600"
              }`}
            >
              {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              <span className="hidden sm:inline">{dark ? "Light Mode" : "Dark Mode"}</span>
            </button>
          </header>

          {/* Mobile nav */}
          <div className={`flex gap-1 overflow-x-auto border-b px-4 py-2 md:hidden ${t.border}`}>
            {navItems.map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className={`flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  activeTab === key ? "bg-emerald-600 text-white" : `${t.subtext} ${t.hover}`
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            ))}
          </div>

          <main className="flex-1 space-y-6 px-4 py-6 sm:px-6">
            {/* Stats */}
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <StatCard t={t} icon={Send} label="Messages Sent" value="1,420" trend="+8.2% vs last week" />
              <StatCard t={t} icon={TrendingUp} label="Delivery Success" value="98.4%" trend="1,398 delivered" />
              <StatCard
                t={t}
                icon={AlertTriangle}
                label="Failed Messages"
                value="12"
                trend="Needs attention"
                accent="bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400"
              />
              <StatCard t={t} icon={Wallet} label="Est. Meta API Billing" value="PKR 5,680" trend="This billing cycle" />
            </div>

            {/* Automation toggles */}
            <AutomationTogglesCard t={t} dark={dark} />

            {/* Tab content */}
            {activeTab === "logs" && <LiveLogsTab t={t} dark={dark} />}
            {activeTab === "templates" && <TemplateManagerTab t={t} dark={dark} />}
            {activeTab === "settings" && <ApiSettingsTab t={t} dark={dark} />}
          </main>
        </div>
      </div>
    </div>
  );
}
