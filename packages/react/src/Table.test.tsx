import { createRef } from "react";
import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { axe } from "vitest-axe";
import { Table, TableCell, TableHeaderCell, TableRow } from "./Table";

describe("Table primitives", () => {
  it("renders native table structure with density and numeric attributes", () => {
    render(
      <Table density="compact">
        <thead>
          <TableRow>
            <TableHeaderCell scope="col">Run</TableHeaderCell>
            <TableHeaderCell scope="col" align="end" isNumeric>
              Tokens
            </TableHeaderCell>
          </TableRow>
        </thead>
        <tbody>
          <TableRow isInteractive>
            <TableCell>run_123</TableCell>
            <TableCell align="end" isNumeric>
              12,480
            </TableCell>
          </TableRow>
        </tbody>
      </Table>,
    );

    const table = screen.getByRole("table");
    expect(table).toHaveAttribute("data-density", "compact");
    expect(screen.getByRole("row", { name: "run_123 12,480" })).toHaveAttribute(
      "data-interactive",
      "true",
    );
    expect(screen.getByRole("cell", { name: "12,480" })).toHaveAttribute(
      "data-numeric",
      "true",
    );
  });

  it("forwards refs, className, style, and native cell props", () => {
    const ref = createRef<HTMLTableCellElement>();
    render(
      <table>
        <tbody>
          <tr>
            <TableCell
              ref={ref}
              className="consumer-class"
              style={{ minWidth: 120 }}
            >
              Cost
            </TableCell>
          </tr>
        </tbody>
      </table>,
    );

    const cell = screen.getByRole("cell", { name: "Cost" });
    expect(ref.current).toBe(cell);
    expect(cell).toHaveClass("consumer-class");
    expect(cell).toHaveStyle({ minWidth: "120px" });
  });

  describe("density", () => {
    const cells = (density?: "compact" | "comfortable") => (
      <tbody>
        <tr>
          <TableHeaderCell density={density}>Header</TableHeaderCell>
          <TableCell density={density}>Body</TableCell>
        </tr>
      </tbody>
    );
    /**
     * Cell padding as the cascade resolves it, because the class names alone
     * can look right. jsdom leaves `var()` in place, so follow one level of it.
     */
    const paddingOf = (element: HTMLElement) => {
      const style = getComputedStyle(element);
      const [, name = "", fallback] =
        /^var\((--[\w-]+)(?:,\s*(.+))?\)$/.exec(style.paddingBlock) ?? [];
      return style.getPropertyValue(name) || fallback || style.paddingBlock;
    };
    const padding = (role: "columnheader" | "cell") =>
      paddingOf(screen.getByRole(role));
    const compact = "var(--semantic-space-inset-sm)";
    const comfortable = "var(--semantic-space-inset-md)";

    it.each([
      ["compact table", "compact", undefined, compact],
      ["comfortable table", "comfortable", undefined, comfortable],
      ["table with no density", undefined, undefined, comfortable],
      [
        "compact cell in a comfortable table",
        "comfortable",
        "compact",
        compact,
      ],
      [
        "comfortable cell in a compact table",
        "compact",
        "comfortable",
        comfortable,
      ],
    ] as const)("%s", (_name, table, cell, expected) => {
      render(<Table density={table}>{cells(cell)}</Table>);

      expect(padding("columnheader")).toBe(expected);
      expect(padding("cell")).toBe(expected);
    });

    it("keeps comfortable spacing outside a Cedar table", () => {
      render(<table>{cells()}</table>);

      expect(padding("cell")).toBe(comfortable);
    });

    it("gives a nested table its own density", () => {
      render(
        <Table density="comfortable">
          <tbody>
            <tr>
              <td>
                <Table density="compact">{cells()}</Table>
              </td>
            </tr>
          </tbody>
        </Table>,
      );

      expect(paddingOf(screen.getByText("Body"))).toBe(compact);
    });
  });

  it("has no axe violations in a representative data table", async () => {
    const { container } = render(
      <Table aria-label="Runs">
        <thead>
          <TableRow>
            <TableHeaderCell scope="col">Run</TableHeaderCell>
            <TableHeaderCell scope="col">Status</TableHeaderCell>
            <TableHeaderCell scope="col" align="end" isNumeric>
              Latency
            </TableHeaderCell>
          </TableRow>
        </thead>
        <tbody>
          <TableRow>
            <TableCell>run_123</TableCell>
            <TableCell>Success</TableCell>
            <TableCell align="end" isNumeric>
              842ms
            </TableCell>
          </TableRow>
        </tbody>
      </Table>,
    );

    expect(
      within(screen.getByRole("table")).getByText("run_123"),
    ).toBeVisible();
    expect(await axe(container)).toHaveNoViolations();
  });
});
