import { describe, expect, it } from "vitest";
import { parseContacts, toVcf, normalizeIdPhone } from "@/lib/vcf";

describe("TXT → VCF", () => {
  it("normalizes Indonesian numbers", () => {
    expect(normalizeIdPhone("0812-3456-7890")).toBe("+6281234567890");
    expect(normalizeIdPhone("+62 812 3456 7890")).toBe("+6281234567890");
    expect(normalizeIdPhone("81234567890")).toBe("+6281234567890");
    expect(normalizeIdPhone("12")).toBeNull();
  });

  it("parses several separators, drops duplicates and invalid lines", () => {
    const r = parseContacts("Budi, 081234567890\nSiti; +62 812-9876-5432\nAndi 0857 1111 2222\nBudi, 081234567890\n\nsampah");
    expect(r.contacts.map((c) => c.name)).toEqual(["Budi", "Siti", "Andi"]);
    expect(r.duplicates).toBe(1);
    expect(r.invalid).toEqual(["sampah"]);
  });

  it("produces vCard 3.0 with escaped names", () => {
    const v = toVcf([{ name: "Toko, Maju", phone: "+6281234567890" }]);
    expect(v).toContain("BEGIN:VCARD\r\nVERSION:3.0\r\nFN:Toko\\, Maju");
    expect(v).toContain("TEL;TYPE=CELL:+6281234567890");
  });
});
