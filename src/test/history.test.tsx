import type { ReactNode } from "react";
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Route } from "@/routes/history";

const rows = [
  { id: "text-human", title: "Text scan", verdict: "likely_human" },
  { id: "image-ai", title: "Synthetic image", verdict: "likely_ai_generated" },
  { id: "image-human", title: "Human image", verdict: "likely_human_created" },
  { id: "unknown", title: "Unknown scan", verdict: "future_verdict" },
].map((row) => ({
  ...row,
  ai_likelihood: 54,
  confidence: "medium",
  created_at: "2026-12-02T07:00:00.000Z",
}));

vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: unknown) => ({ options }),
  Link: ({ children, to }: { children: ReactNode; to: string }) => <a href={to}>{children}</a>,
}));

vi.mock("@tanstack/react-query", () => ({
  useQuery: () => ({
    data: { mode: "account", rows },
    isLoading: false,
    error: null,
  }),
}));

vi.mock("@tanstack/react-start", () => ({
  useServerFn: vi.fn(),
}));

vi.mock("@/lib/scans.functions", () => ({
  listScans: vi.fn(),
}));

describe("Scan history verdict labels", () => {
  afterEach(cleanup);

  it("shows verdict labels for text and current image scan rows", () => {
    const HistoryPage = Route.options.component!;
    render(<HistoryPage />);

    const text = screen.getByRole("link", { name: /Text scan/ });
    expect(within(text).getByText(/Likely human-written · medium confidence/)).toBeInTheDocument();

    const generated = screen.getByRole("link", { name: /Synthetic image/ });
    expect(
      within(generated).getByText(/Likely AI-generated · medium confidence/),
    ).toBeInTheDocument();

    const human = screen.getByRole("link", { name: /Human image/ });
    expect(within(human).getByText(/Likely human-created · medium confidence/)).toBeInTheDocument();
  });

  it("renders an explicit fallback for an unknown stored verdict", () => {
    const HistoryPage = Route.options.component!;
    render(<HistoryPage />);

    const unknown = screen.getByRole("link", { name: /Unknown scan/ });
    expect(within(unknown).getByText(/Unknown verdict · medium confidence/)).toBeInTheDocument();
  });
});
