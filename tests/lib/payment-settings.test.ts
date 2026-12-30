/**
 * Payment settings load, defaults, validation, and admin save.
 */

const mockGetSessionSafe = jest.fn();
const mockFrom = jest.fn();

jest.mock("@/lib/supabase", () => ({
  supabase: {
    from: (...args: unknown[]) => mockFrom(...args),
  },
  getSessionSafe: (...args: unknown[]) => mockGetSessionSafe(...args),
}));

import {
  DEFAULT_PAYMENT_SETTINGS,
  loadPaymentSettings,
  savePaymentSettings,
  validateCashAppTag,
  validateZelle,
} from "../../lib/paymentSettings";

const ADMIN_EMAIL = "chipcookiem@gmail.com";
const ADMIN_ID = "admin-user-id";

function chainable(result: { data: unknown; error: unknown }) {
  const query: Record<string, unknown> = {};
  query.select = jest.fn(() => query);
  query.eq = jest.fn(() => query);
  query.upsert = jest.fn(() => query);
  query.maybeSingle = jest.fn().mockResolvedValue(result);
  return query;
}

describe("payment settings", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGetSessionSafe.mockResolvedValue({
      data: {
        session: {
          user: { id: ADMIN_ID, email: ADMIN_EMAIL },
        },
      },
    });
  });

  it("keeps 3135028554 and $chipcookiem when no saved row exists", async () => {
    mockFrom.mockReturnValue(chainable({ data: null, error: null }));

    await expect(loadPaymentSettings()).resolves.toEqual(
      DEFAULT_PAYMENT_SETTINGS,
    );
    expect(DEFAULT_PAYMENT_SETTINGS).toEqual({
      zelle: "3135028554",
      cashapp: "$chipcookiem",
    });
  });

  it("loads saved Zelle and Cash App values", async () => {
    mockFrom.mockReturnValue(
      chainable({
        data: { zelle: "3135550100", cashapp: "$chipcookiepay" },
        error: null,
      }),
    );

    await expect(loadPaymentSettings()).resolves.toEqual({
      zelle: "3135550100",
      cashapp: "$chipcookiepay",
    });
  });

  it("rejects an empty Cash App tag and a Zelle value that is not a phone or email", () => {
    expect(validateCashAppTag("   ")).toBe("Enter a Cash App tag.");
    expect(validateZelle("not-a-payment")).toBe(
      "Zelle must be a phone number or email address.",
    );
    expect(validateZelle("3135028554")).toBeNull();
    expect(validateZelle("pay@chipcookie.com")).toBeNull();
  });

  it("saves edited values through the backend when the caller is an admin", async () => {
    const adminsQuery = chainable({
      data: { user_id: ADMIN_ID },
      error: null,
    });
    const paymentQuery = chainable({
      data: { zelle: "3135550199", cashapp: "$newchip" },
      error: null,
    });
    mockFrom.mockImplementation((table: string) => {
      if (table === "admins") return adminsQuery;
      return paymentQuery;
    });

    const result = await savePaymentSettings({
      zelle: "3135550199",
      cashapp: "$newchip",
    });

    expect(result.error).toBeNull();
    expect(paymentQuery.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 1,
        zelle: "3135550199",
        cashapp: "$newchip",
      }),
      { onConflict: "id" },
    );
  });

  it("returns the backend error when save fails", async () => {
    const adminsQuery = chainable({
      data: { user_id: ADMIN_ID },
      error: null,
    });
    const paymentQuery = chainable({
      data: null,
      error: { message: "permission denied for table payment_settings" },
    });
    mockFrom.mockImplementation((table: string) => {
      if (table === "admins") return adminsQuery;
      return paymentQuery;
    });

    const result = await savePaymentSettings({
      zelle: "3135028554",
      cashapp: "$chipcookiem",
    });

    expect(result.data).toBeNull();
    expect(result.error?.message).toBe(
      "permission denied for table payment_settings",
    );
  });
});
