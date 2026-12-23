import { computeDueAt } from "@/services/ticket-rules";

describe("computeDueAt (RM2)", () => {
  const createdAt = new Date("2026-12-22T10:00:00Z");

  it("ajoute 4 h pour une priorité HIGH", () => {
    expect(computeDueAt(createdAt, "HIGH")).toEqual(
      new Date("2026-12-22T14:00:00Z"),
    );
  });

  it("ajoute 24 h pour une priorité MEDIUM", () => {
    expect(computeDueAt(createdAt, "MEDIUM")).toEqual(
      new Date("2026-12-23T10:00:00Z"),
    );
  });

  it("ajoute 72 h pour une priorité LOW", () => {
    expect(computeDueAt(createdAt, "LOW")).toEqual(
      new Date("2026-12-25T10:00:00Z"),
    );
  });

  it("passe au mois et à l'année suivants quand le délai les dépasse", () => {
    expect(computeDueAt(new Date("2026-12-30T10:00:00Z"), "LOW")).toEqual(
      new Date("2027-01-02T10:00:00Z"),
    );
  });

  it("ne modifie pas la date de création", () => {
    computeDueAt(createdAt, "HIGH");
    expect(createdAt).toEqual(new Date("2026-12-22T10:00:00Z"));
  });
});
