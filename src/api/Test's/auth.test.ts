import { describe, it, expect, beforeAll } from "vitest";
import { makeJWT, validateJWT } from "../auth.js";

describe("Create & Validate JWTs", () => {
  const secret1 =
    "wsCCCJ8dHLvUpTJpvzXtIuNXAImcBj2n3xKRy19+jQHoTXwC4wd8tnLhiM+g1FQ2n/S+EyPmQ4jCC6ZCKaj4Qg==";
  const secret2 =
    "jQdNkluv8ads0mZLZEf9bKsG44Afkx5EPFp3q5SqSgt1R2748Ul6JfTtB8j8xjx2";

  let jwtToken1: string;
  let jwtToken2: string;

  beforeAll(async () => {
    jwtToken1 = makeJWT("Joe", 60, secret1);
    jwtToken2 = makeJWT("James", 120, secret2);
  });

  it("should return the set userid", async () => {
    const result = validateJWT(jwtToken1, secret1);
    expect(result).toBe("Joe");
  });

  it("should return the set userid", async () => {
    const result = validateJWT(jwtToken2, secret2);
    expect(result).toBe("James");
  });

  it("rejects expired tokens", () => {
    const token = makeJWT("Joe", -1, secret1);
    expect(() => validateJWT(token, secret1)).toThrow(
      "invalid or expired token",
    );
  });

  it("rejects tokens signed with the wrong secret", () => {
    expect(() => validateJWT(jwtToken1, secret2)).toThrow(
      "invalid or expired token",
    );
  });
});
