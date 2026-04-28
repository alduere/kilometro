import { NavLink } from "react-router";

const TABS = [
  { to: "/inmobiliario/calculadora", label: "Calculadora de rendimiento" },
  { to: "/inmobiliario/comparador", label: "Comparador de zonas" },
  { to: "/inmobiliario/tracker", label: "Tracker de propiedades" },
  { to: "/inmobiliario/airbnb", label: "Airbnb vs alquiler" },
];

export function SectionNav() {
  return (
    <nav
      className="border-b px-6 flex gap-1 overflow-x-auto"
      style={{ borderColor: "var(--color-border)", background: "var(--color-surface)" }}
    >
      {TABS.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          className={({ isActive }) =>
            `px-4 py-3 text-sm whitespace-nowrap border-b-2 ${
              isActive
                ? "font-semibold"
                : "opacity-70 hover:opacity-100"
            }`
          }
          style={({ isActive }) =>
            isActive
              ? { borderColor: "var(--color-primary)", color: "var(--color-primary)" }
              : { borderColor: "transparent" }
          }
        >
          {tab.label}
        </NavLink>
      ))}
    </nav>
  );
}
