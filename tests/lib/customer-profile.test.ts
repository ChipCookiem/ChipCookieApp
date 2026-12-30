import {
  customerNameFromMetadata,
  customerNameFromUser,
  metadataForCustomerName,
  orderCustomerName,
} from "../../lib/customerProfile";

describe("customer profile helpers", () => {
  it("reads a saved name from auth metadata", () => {
    expect(
      customerNameFromMetadata({ first_name: "Ada", last_name: "Lovelace" }),
    ).toBe("Ada Lovelace");
    expect(customerNameFromUser({ user_metadata: { name: "Sam Baker" } })).toBe(
      "Sam Baker",
    );
  });

  it("splits a saved display name back into signup metadata fields", () => {
    expect(metadataForCustomerName("  Sam  Baker ")).toEqual({
      name: "Sam Baker",
      full_name: "Sam Baker",
      first_name: "Sam",
      last_name: "Baker",
    });
  });

  it("prefers the name stored on the order", () => {
    expect(
      orderCustomerName({
        customer_name: "Order Name",
        users_view: {
          email: "sam@example.com",
          raw_user_meta_data: { first_name: "Other" },
        },
      }),
    ).toBe("Order Name");
  });
});
