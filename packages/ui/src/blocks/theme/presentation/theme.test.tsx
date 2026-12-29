import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { beforeEach, expect, test, vi } from "vitest";
import { ThemeProvider } from "./theme-provider";
import ThemeToggle from "./theme-toggle";

beforeEach(() => {
  localStorage.clear();
  // jsdom has no matchMedia. This is a system set to light.
  vi.stubGlobal("matchMedia", () => ({
    matches: false,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
});

test("the toggle applies the preference and saves it", async () => {
  await act(async () => {
    render(
      <ThemeProvider>
        <ThemeToggle />
      </ThemeProvider>,
    );
  });

  const b = screen.getByRole("button", { name: "Theme: system" });

  fireEvent.click(b);

  const b2 = screen.getByRole("button", { name: "Theme: dark" });

  expect(document.documentElement.classList.contains("dark")).toBe(true);

  await waitFor(() =>
    expect(JSON.parse(localStorage.getItem("theme")!)).toMatchObject({
      pref: "dark",
    }),
  );
});
