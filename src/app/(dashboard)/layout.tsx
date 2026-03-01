import Link from "next/link";
import { headers } from "next/headers";

const navItems = [
  { href: "/today", label: "Today", icon: "☀️" },
  { href: "/week", label: "This Week", icon: "📅" },
  { href: "/habits", label: "Habits", icon: "🔁" },
  { href: "/goals", label: "Goals", icon: "🎯" },
];

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const headersList = await headers();
  const pathname = headersList.get("x-pathname") ?? "";

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      {/* Sidebar */}
      <aside
        style={{
          width: "220px",
          minWidth: "220px",
          background: "var(--sidebar-bg)",
          color: "var(--sidebar-text)",
          display: "flex",
          flexDirection: "column",
          padding: "24px 0",
          position: "fixed",
          top: 0,
          left: 0,
          bottom: 0,
          zIndex: 10,
        }}
      >
        {/* Logo */}
        <div style={{ padding: "0 24px 32px" }}>
          <span style={{ fontSize: "20px", fontWeight: 700, color: "#fff" }}>
            ✦ PlannerApp
          </span>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1 }}>
          {navItems.map((item) => {
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  padding: "10px 24px",
                  color: active ? "#fff" : "#94a3b8",
                  background: active ? "rgba(99,102,241,0.2)" : "transparent",
                  borderLeft: active ? "3px solid #6366f1" : "3px solid transparent",
                  textDecoration: "none",
                  fontSize: "14px",
                  fontWeight: active ? 600 : 400,
                  transition: "all 0.15s",
                }}
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div style={{ padding: "16px 24px", borderTop: "1px solid #334155" }}>
          <p style={{ fontSize: "12px", color: "#475569", margin: 0 }}>
            {new Date().toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
            })}
          </p>
        </div>
      </aside>

      {/* Main content */}
      <main style={{ marginLeft: "220px", flex: 1, padding: "32px", minHeight: "100vh" }}>
        {children}
      </main>
    </div>
  );
}
