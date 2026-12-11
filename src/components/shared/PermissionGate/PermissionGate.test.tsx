import { render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { describe, expect, it } from "vitest";
import { makeStore, setAuthenticatedUser } from "@/store";
import { PermissionGate } from "./PermissionGate";

describe("PermissionGate", () => {
  it("renders children when role and permission match, else renders fallback", () => {
    const store = makeStore();
    store.dispatch(
      setAuthenticatedUser({
        id: "1",
        displayName: "Op",
        roles: ["operator"],
        permissions: ["settings:read"],
        authMode: "pin",
      }),
    );

    render(
      <Provider store={store}>
        <PermissionGate roles={["operator"]} permissions={["settings:read"]}>
          <span>Allowed Content</span>
        </PermissionGate>
        <PermissionGate permissions={["audit:read"]} fallback={<span>Denied Fallback</span>}>
          <span>Secret Content</span>
        </PermissionGate>
      </Provider>,
    );

    expect(screen.getByText("Allowed Content")).toBeInTheDocument();
    expect(screen.queryByText("Secret Content")).not.toBeInTheDocument();
    expect(screen.getByText("Denied Fallback")).toBeInTheDocument();
  });
});
