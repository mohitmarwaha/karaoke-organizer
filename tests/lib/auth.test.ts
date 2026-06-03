import { describe, it, expect } from "vitest";
import { authOptions } from "@/lib/auth";

describe("authOptions", () => {
  it("has one credentials provider", () => {
    expect(authOptions.providers).toHaveLength(1);
    expect(authOptions.providers[0].id).toBe("credentials");
  });

  it("uses jwt session strategy", () => {
    expect(authOptions.session?.strategy).toBe("jwt");
  });

  it("redirects to /admin/login for sign in", () => {
    expect(authOptions.pages?.signIn).toBe("/admin/login");
  });
});
