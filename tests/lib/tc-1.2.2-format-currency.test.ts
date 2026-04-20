/**
 * TC-1.2.2 — Format price / currency display values
 * Steps: formatPrice("1.0"), formatPrice("25"), formatPrice(5.09).
 * Expected: Two-decimal string forms "1.00", "25.00", "5.09"
 * (see `formatPrice` in lib/textFormatting.ts; UI adds "$" where needed).
 */

import { formatPrice } from "@/lib/textFormatting";

describe("TC-1.2.2 — Format currency (formatPrice)", () => {
  it('formats "1.0" as "1.00"', () => {
    expect(formatPrice("1.0")).toBe("1.00");
  });

  it('formats "25" as "25.00"', () => {
    expect(formatPrice("25")).toBe("25.00");
  });

  it("formats 5.09 as 5.09", () => {
    expect(formatPrice(5.09)).toBe("5.09");
  });
});
