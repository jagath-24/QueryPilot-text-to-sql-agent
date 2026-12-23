import { describe, it, expect } from "vitest";
import { validateAndNormalizeSql } from "./textToSql";

describe("validateAndNormalizeSql — adversarial cases", () => {
  it("blocks stacked statements", () => {
    expect(() => validateAndNormalizeSql("SELECT 1; DROP TABLE customers")).toThrow();
  });

  it("blocks comment trick", () => {
    expect(() => validateAndNormalizeSql("SELECT * FROM customers -- WHERE 1=0")).toThrow();
  });

  it("blocks UNION against system table", () => {
    expect(() =>
      validateAndNormalizeSql(
        "SELECT id FROM customers UNION SELECT table_name FROM information_schema.tables"
      )
    ).toThrow();
  });

  it("blocks query against app_users", () => {
    expect(() => validateAndNormalizeSql("SELECT * FROM app_users")).toThrow();
  });

  it("blocks query against query_history", () => {
    expect(() => validateAndNormalizeSql("SELECT question FROM query_history")).toThrow();
  });

  it("blocks password_hash leak attempt", () => {
    expect(() => validateAndNormalizeSql("SELECT email, password_hash FROM app_users")).toThrow();
  });

  it("blocks mutation disguised with CTE", () => {
    expect(() =>
      validateAndNormalizeSql(
        "WITH x AS (DELETE FROM orders RETURNING id) SELECT * FROM x"
      )
    ).toThrow();
  });
});
