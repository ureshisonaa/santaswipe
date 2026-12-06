import { describe, expect, it } from "vitest";
import { parseEmails } from "./importList";

describe("parseEmails", () => {
  it("достаёт адреса из CSV и текста, без дублей и в нижнем регистре", () => {
    const csv =
      'name,email\n"Айгерим","Aigerim@Company.kz"\nДанияр;daniyar@company.kz\naigerim@company.kz, not-an-email';
    expect(parseEmails(csv)).toEqual(["aigerim@company.kz", "daniyar@company.kz"]);
  });
});
