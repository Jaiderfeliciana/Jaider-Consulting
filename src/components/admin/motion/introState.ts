// Shared between the opening animation (AdminIntro) and the page entrance (PanelEnter).
export const INTRO_KEY = "jf-admin-intro-seen";
export const INTRO_REVEAL_EVENT = "jf-admin-intro-reveal";

type IntroWindow = Window & { __jfAdminIntro?: "running" | "done" };

// True while the opening animation is covering the dashboard and has not revealed it yet.
export function introPending() {
  return typeof window !== "undefined" && (window as IntroWindow).__jfAdminIntro === "running";
}

export function setIntro(state: "running" | "done") {
  (window as IntroWindow).__jfAdminIntro = state;
}
