import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NumberInput } from "./NumberInput";

describe("NumberInput", () => {
  it("llama onChange con número parseado", async () => {
    const onChange = vi.fn();
    render(<NumberInput label="Precio" value={0} onChange={onChange} />);
    const input = screen.getByLabelText("Precio");
    await userEvent.type(input, "1500");
    // Last call should be with 1500
    expect(onChange).toHaveBeenLastCalledWith(1500);
  });

  it("acepta decimales", async () => {
    const onChange = vi.fn();
    render(<NumberInput label="X" value={0} onChange={onChange} />);
    await userEvent.type(screen.getByLabelText("X"), "12.5");
    expect(onChange).toHaveBeenLastCalledWith(12.5);
  });
});
