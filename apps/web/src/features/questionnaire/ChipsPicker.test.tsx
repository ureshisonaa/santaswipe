import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ChipsPicker } from "./ChipsPicker";

const options = [
  { id: "a", name: "Настолки" },
  { id: "b", name: "Походы" },
  { id: "c", name: "Кино" },
];

describe("ChipsPicker", () => {
  it("добавляет и убирает значение по клику", () => {
    const onChange = vi.fn();
    const { rerender } = render(<ChipsPicker legend="Интересы" options={options} value={[]} onChange={onChange} />);
    fireEvent.click(screen.getByLabelText("Походы"));
    expect(onChange).toHaveBeenLastCalledWith(["b"]);

    rerender(<ChipsPicker legend="Интересы" options={options} value={["b"]} onChange={onChange} />);
    fireEvent.click(screen.getByLabelText("Походы"));
    expect(onChange).toHaveBeenLastCalledWith([]);
  });

  it("на лимите блокирует невыбранные варианты", () => {
    render(<ChipsPicker legend="Интересы" options={options} value={["a", "b"]} max={2} onChange={() => {}} />);
    expect(screen.getByLabelText("Кино")).toBeDisabled();
    expect(screen.getByLabelText("Настолки")).not.toBeDisabled();
  });
});
