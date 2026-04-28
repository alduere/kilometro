import { Outlet } from "react-router";
import { Header } from "./Header";
import { useThemeEffect } from "./useThemeEffect";

export function AppShell() {
  useThemeEffect();
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
    </div>
  );
}
