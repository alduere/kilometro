import { Outlet } from "react-router";
import { SectionNav } from "../../app/layout/SectionNav";

export function InmobiliarioLayout() {
  return (
    <>
      <SectionNav />
      <Outlet />
    </>
  );
}
