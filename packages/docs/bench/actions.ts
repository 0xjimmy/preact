// Each group uses the live docs example. Missing assignments fail before the browser starts.
const groups = {
  "inspect chart":
    "chart-trends chart-comparison chart-targets chart-composition chart-distributions chart-relationships chart-time-grids chart-flows chart-geography chart-markets chart-interaction chart-spatial chart-sparklines",
  "toggle disclosure":
    "dropdown-menu preset-picker trace ai-reasoning ai-terminal ai-file-tree ai-sources navigation-menu ai-chain-of-thought ai-plan ai-task ai-queue ai-subagent ai-tool ai-stack-trace ai-test-results sidebar-11",
  "open dialog": "dialog command drawer sheet sidebar-13 portfolio-preview",
  "change step": "stepper",
  "search resources": "combobox",
  "open popup": "popover date-picker select menubar context-menu",
  "focus trigger": "hover-card tooltip ai-context ai-inline-citation",
  "toggle sidebar":
    "sidebar dashboard-01 sidebar-01 sidebar-02 sidebar-03 sidebar-04 sidebar-05 sidebar-06 sidebar-07 sidebar-08 sidebar-09 sidebar-10 sidebar-14 sidebar-15 sidebar-16",
  "validate email": "login-01 login-02 login-03 login-04 login-05 signup-01 signup-02 signup-03 signup-04 signup-05",
  "enter text": "input textarea input-group input-otp catalog data-table",
  "send message": "ai-chat ai-prompt-input message-scroller",
  "change option": "direction native-select ai-model-selector preset-control",
  "choose month": "calendar sidebar-12",
  "toggle choice": "label questionnaire",
  "copy code": "code-block docs-controls",
  "show notification": "toast sonner",
  "scroll content": "scroll-area scroll-fade",
  "keyboard resize": "resizable",
  "switch view": "block-preview",
  "switch theme": "theme",
  "cancel upload": "attachment",
  "send suggestion": "ai-suggestion",
  "mark helpful": "ai-message",
  "restore draft": "ai-checkpoint",
  "approve request": "ai-confirmation",
  "keyboard activation": "button empty item environment-variables",
  "keyboard navigation": "breadcrumb pagination navigation-bar",
  "select text": "badge kbd table typography marker bubble message icon-preview-grid",
  "change color scheme": "styles theme-swatches separator skeleton spinner shimmer",
  "resize preview": "aspect-ratio chart sparkline power-usage device-pairing",
};
type Action = keyof typeof groups;
export const scenarios = new Map<string, Action>();
for (const [action, names] of Object.entries(groups)) {
  for (const name of names.split(" ")) {
    if (scenarios.has(name)) throw Error("Duplicate scenario " + name);
    scenarios.set(name, action as Action);
  }
}

export function checkKind(name: string) {
  const action = scenarios.get(name);
  return action === "select text" || action === "change color scheme" || action === "resize preview" ? "presentation" : "interaction";
}
