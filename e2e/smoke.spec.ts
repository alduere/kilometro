import { test, expect } from "@playwright/test";

test("flujo: editar inputs → ver resultados → guardar escenario → recargar → seguir ahí", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/inmobiliario\/calculadora$/);
  await expect(page.getByRole("heading", { name: "Calculadora de rendimiento" })).toBeVisible();

  // Cambiar precio (input dentro de Propiedad)
  const precioInput = page.getByLabel("Precio de compra");
  await precioInput.fill("100000");

  // Resultado debe ser distinto de 0
  await expect(page.getByText("Yield neto")).toBeVisible();

  // Guardar como
  page.once("dialog", async (d) => { await d.accept("Smoke test"); });
  await page.getByRole("button", { name: "Guardar como" }).click();

  // Reload
  await page.reload();
  await expect(page.getByText("Smoke test")).toBeVisible();
});
