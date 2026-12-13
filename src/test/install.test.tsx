import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { installedDisplayMode, observeInstallation, promptInstallation } from "@/lib/install";
import { InstallBanner, InstallInvitation, StartLessonButton } from "@/components/InstallApp";

const navigate = vi.hoisted(() => vi.fn());
vi.mock("@tanstack/react-router", () => ({ useNavigate: () => navigate }));
let stop: (() => void) | undefined;
afterEach(() => { cleanup(); stop?.(); stop = undefined; navigate.mockClear(); vi.restoreAllMocks(); });

function nativePrompt(outcome: "accepted" | "dismissed") {
  const prompt = vi.fn(async () => undefined);
  const event = Object.assign(new Event("beforeinstallprompt", { cancelable: true }), { prompt, userChoice: Promise.resolve({ outcome }) });
  act(() => { window.dispatchEvent(event); });
  return { event, prompt };
}

describe("installation decisions", () => {
  it("recognizes desktop standalone and iOS standalone without requiring both", () => {
    expect(installedDisplayMode(true, false)).toBe(true);
    expect(installedDisplayMode(false, true)).toBe(true);
    expect(installedDisplayMode(false, false)).toBe(false);
  });
  it("retains the native prompt and calls it only once from a user request", async () => {
    stop = observeInstallation();
    const { event, prompt } = nativePrompt("accepted");
    expect(event.defaultPrevented).toBe(true);
    expect(prompt).not.toHaveBeenCalled();
    expect(await promptInstallation()).toBe("accepted");
    expect(await promptInstallation()).toBe("unavailable");
    expect(prompt).toHaveBeenCalledTimes(1);
  });
  it("skipping installation continues without a native prompt", () => {
    stop = observeInstallation(); const next = vi.fn();
    render(<InstallInvitation onContinue={next} />);
    fireEvent.click(screen.getByRole("button", { name: "Pular para mais tarde" }));
    expect(next).toHaveBeenCalledTimes(1);
  });
  it("advances when installation completes, but keeps the browser invitation visible", async () => {
    stop = observeInstallation(); const next = vi.fn();
    render(<><InstallBanner /><InstallInvitation onContinue={next} /></>);
    const { prompt } = nativePrompt("accepted");
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Instalar aplicativo" })); });
    expect(prompt).toHaveBeenCalledTimes(1);
    expect(next).not.toHaveBeenCalled();
    act(() => { window.dispatchEvent(new Event("appinstalled")); });
    expect(next).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: /^Instalar$/ })).toBeInTheDocument();
  });
  it("declining the native prompt does not advance or block the skip action", async () => {
    stop = observeInstallation(); const next = vi.fn();
    render(<InstallInvitation onContinue={next} />); nativePrompt("dismissed");
    fireEvent.click(screen.getByRole("button", { name: "Instalar aplicativo" }));
    await act(async () => { await Promise.resolve(); });
    expect(next).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Pular para mais tarde" }));
    expect(next).toHaveBeenCalledTimes(1);
  });
  it("opens the lesson directly in standalone and never mounts the installation barrier", () => {
    vi.spyOn(window, "matchMedia").mockReturnValue({ ...window.matchMedia(""), matches: true });
    stop = observeInstallation();
    render(<><InstallBanner /><StartLessonButton id="1.1">Começar</StartLessonButton></>);
    fireEvent.click(screen.getByRole("button", { name: "Começar" }));
    expect(navigate).toHaveBeenCalledWith({ to: "/licao/$id", params: { id: "1.1" } });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Instalar" })).not.toBeInTheDocument();
  });
  it("allows starting from the browser without installing", () => {
    stop = observeInstallation(); render(<StartLessonButton id="1.1">Começar</StartLessonButton>);
    fireEvent.click(screen.getByRole("button", { name: "Começar" }));
    expect(navigate).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Continuar no navegador" }));
    expect(navigate).toHaveBeenCalledWith({ to: "/licao/$id", params: { id: "1.1" } });
  });
});