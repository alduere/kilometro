import { createBrowserRouter, Navigate } from "react-router";
import { AppShell } from "./layout/AppShell";
import { InmobiliarioLayout } from "../features/inmobiliario/InmobiliarioLayout";
import CalculadoraPage from "../features/inmobiliario/calculadora/CalculadoraPage";
import ComparadorEscenarios from "../features/inmobiliario/calculadora/ComparadorEscenarios";
import Comparador from "../features/inmobiliario/comparador";
import Tracker from "../features/inmobiliario/tracker";
import Airbnb from "../features/inmobiliario/airbnb";

// BASE_URL is provided by Vite based on the `base` config. Trim trailing
// slash so React Router gets "/kilometro" rather than "/kilometro/".
const basename = import.meta.env.BASE_URL.replace(/\/$/, "");

export const router = createBrowserRouter(
  [
    {
      element: <AppShell />,
      children: [
        { path: "/", element: <Navigate to="/inmobiliario/calculadora" replace /> },
        {
          path: "/inmobiliario",
          element: <InmobiliarioLayout />,
          children: [
            { index: true, element: <Navigate to="/inmobiliario/calculadora" replace /> },
            { path: "calculadora", element: <CalculadoraPage /> },
            { path: "calculadora/comparar", element: <ComparadorEscenarios /> },
            { path: "comparador", element: <Comparador /> },
            { path: "tracker", element: <Tracker /> },
            { path: "airbnb", element: <Airbnb /> },
          ],
        },
      ],
    },
  ],
  { basename: basename || "/" },
);
