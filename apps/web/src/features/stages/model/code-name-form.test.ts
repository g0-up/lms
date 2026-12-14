import { describe, expect, it } from "vitest";
import { codeNameSchema, normalizeCode, suggestCode } from "./code-name-form";

const schema = codeNameSchema("Nhập mã và tên chặng.");

describe("code and name form", () => {
  it("trims both fields and uppercases the code", () => {
    expect(schema.parse({ code: "  docker ", name: " Docker cơ bản " })).toEqual({ code: "DOCKER", name: "Docker cơ bản" });
  });

  it("requires both fields with the given message", () => {
    const messages = schema.safeParse({ code: " ", name: "" }).error?.issues.map((i) => i.message);
    expect(messages).toEqual(["Nhập mã và tên chặng.", "Nhập mã và tên chặng."]);
  });

  it("normalizes a code the way the server stores it", () => {
    expect(normalizeCode(" db ")).toBe("DB");
  });
});

describe("suggested code", () => {
  const cases: [name: string, code: string][] = [
    ["Lập trình nâng cao", "LAP-TRINH-NANG-CAO"],
    ["Docker cơ bản", "DOCKER-CO-BAN"],
    ["Đại số tuyến tính", "DAI-SO-TUYEN-TINH"],
    ["  C++ & Go (2026)  ", "C-GO-2026"],
    ["Cấu trúc dữ liệu và giải thuật", "CAU-TRUC-DU-LIEU-VA"],
    ["go_lang cơ bản", "GO-LANG-CO-BAN"],
    ["A".repeat(25), "A".repeat(20)],
    ["La\u0302\u0323p", "LAP"],
    ["!!!", ""],
    ["", ""],
  ];

  it.each(cases)("turns %j into %j", (name, code) => {
    expect(suggestCode(name)).toBe(code);
  });

  it("only suggests codes the server accepts once they have two characters", () => {
    for (const [name] of cases) {
      const code = suggestCode(name);
      if (code.length >= 2) expect(code).toMatch(/^[A-Z0-9][A-Z0-9_-]{1,19}$/);
    }
  });
});
