import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { OlapStudio } from "@/components/dw/olap-studio";

function resultRows() {
  return within(screen.getByRole("table", { name: /Executed PostgreSQL/ })).getAllByRole("row").slice(1);
}

describe("DW OLAP result explorer", () => {
  it("filters the executed peak slice and resets to the full roll-up", async () => {
    const user = userEvent.setup();
    render(<OlapStudio />);
    expect(resultRows()).toHaveLength(15);

    await user.click(screen.getByRole("tab", { name: /Slice/ }));
    await user.selectOptions(screen.getByLabelText("Site / city"), "Cairo");
    expect(resultRows()).toHaveLength(3);
    expect(screen.getByText("CNC Milling Line 1")).toBeInTheDocument();
    expect(screen.queryByText("Cold Storage Freezer A")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Reset" }));
    expect(screen.getByRole("tab", { name: /Roll-up/ })).toHaveAttribute("aria-selected", "true");
    expect(resultRows()).toHaveLength(15);
  });

  it("narrows the executed multi-dimensional dice without inventing rows", async () => {
    const user = userEvent.setup();
    render(<OlapStudio />);
    await user.click(screen.getByRole("tab", { name: /Dice/ }));
    expect(resultRows()).toHaveLength(6);
    await user.selectOptions(screen.getByLabelText("Site / city"), "Alexandria");
    expect(resultRows()).toHaveLength(2);
    expect(screen.getAllByText("Alexandria", { selector: "td" })).toHaveLength(2);
    expect(screen.queryByText("Cairo", { selector: "td" })).not.toBeInTheDocument();
  });
});
