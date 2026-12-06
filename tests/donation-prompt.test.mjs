import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";
import ts from "typescript";

function compile(path) {
  return ts.transpileModule(readFileSync(new URL(path, import.meta.url), "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
  }).outputText;
}
const settings = { exports: {} };
vm.runInNewContext(compile("../src/lib/donation-prompt.ts"), settings);
const compiled = compile("../src/components/DonationPrompt.tsx");
const campaignSettings = { exports: {}, require() { throw new Error("Unexpected runtime dependency"); } };
vm.runInNewContext(compile("../src/content/aseel.ts"), campaignSettings);
const campaignConfig = campaignSettings.exports.aseelCampaignCardConfig;
function CampaignCard() {}

// Exercise component callbacks with controlled hooks and timers. Each mount
// represents a fresh page load, without adding a browser-test dependency.
function mount() {
  const slots = [];
  const timers = new Map();
  let cursor = 0, time = 0, nextTimer = 0;
  let effects = [];
  const react = {
    useState(initial) {
      const index = cursor++;
      if (!(index in slots)) slots[index] = initial;
      return [slots[index], value => { slots[index] = value; }];
    },
    useId() { return `id-${cursor++}`; },
    useRef(initial) { const index = cursor++; return slots[index] ??= { current: initial }; },
    useEffect(callback, dependencies) {
      const index = cursor++;
      const previous = slots[index];
      if (!previous || dependencies.some((value, i) => value !== previous.dependencies[i])) {
        effects.push(() => {
          previous?.cleanup?.();
          slots[index] = { dependencies, cleanup: callback() };
        });
      }
    },
  };
  const jsx = (type, props) => ({ type, props });
  const context = {
    exports: {},
    window: {
      setTimeout(callback, delay) {
        const id = ++nextTimer;
        timers.set(id, { callback, due: time + delay });
        return id;
      },
      clearTimeout(id) { timers.delete(id); },
      get localStorage() { throw new Error("The prompt must not access storage"); },
    },
    require(name) {
      if (name === "react") return react;
      if (name === "react/jsx-runtime") return { jsx, jsxs: jsx };
      if (name === "@/lib/donation-prompt") return settings.exports;
      if (name === "@/components/AseelCampaignCard") return { default: CampaignCard };
      if (name === "@/content/aseel") return { aseelCampaignCardConfig: campaignConfig };
      throw new Error(`Unexpected dependency ${name}`);
    },
  };
  vm.runInNewContext(compiled, context);
  return {
    render(donationStarted = false, runEffects = true) {
      cursor = 0;
      effects = [];
      const result = context.exports.default({
        content: {}, donationStarted, onDismiss() {},
      });
      if (runEffects) effects.forEach(effect => effect());
      return result;
    },
    advance(ms) {
      time += ms;
      for (const [id, timer] of timers) {
        if (timer.due <= time) { timers.delete(id); timer.callback(); }
      }
    },
    unmount() { slots.forEach(slot => slot?.cleanup?.()); },
    get pendingTimers() { return timers.size; },
  };
}

test("starts hidden and appears after exactly five seconds without storage", () => {
  assert.equal(settings.exports.donationPromptDelayMs, 5_000);
  const page = mount();
  assert.equal(page.render(), null);
  page.advance(4_999);
  assert.equal(page.render(), null);
  page.advance(1);
  assert.equal(page.render().type, "aside");
});

for (const action of ["close", "donate", "ignore"]) {
  test(`refresh shows the invitation again after ${action}`, () => {
    const page = mount();
    page.render();
    page.advance(5_000);
    const buttons = page.render().props.children.filter(child => child.type === "button");
    if (action !== "ignore") {
      if (action === "close") buttons[0].props.onClick();
      // Native AidOS opening is reflected by Navbar's existing donation state.
      assert.equal(page.render(action === "donate"), null);
      page.advance(60_000);
      assert.equal(page.render(action === "donate"), null);
    }
    page.unmount();
    const refreshed = mount();
    assert.equal(refreshed.render(), null);
    refreshed.advance(5_000);
    assert.equal(refreshed.render().type, "aside");
  });
}

test("the prompt contains the real embed configuration and only one dismiss button", () => {
  const page = mount();
  page.render();
  page.advance(5_000);
  const children = page.render().props.children;
  assert.equal(children.filter(child => child.type === "button").length, 1);
  const cards = children.filter(child => child.type === CampaignCard);
  assert.equal(cards.length, 1);
  assert.equal(cards[0].props.config, campaignConfig);
  assert.equal(campaignConfig.widgetId, "widget_01M95J7278VZAAKSF060RH72WK");
  assert.equal(campaignConfig.campaignId, "camp_01M72XMPKF7SHCEEB73HMJZ371");
});

test("starting a donation cancels the timer and hides a visible invitation", () => {
  const page = mount();
  page.render();
  assert.equal(page.render(true), null);
  assert.equal(page.pendingTimers, 0);
  page.advance(5_000);
  assert.equal(page.render(true), null);
  const visible = mount();
  visible.render();
  visible.advance(5_000);
  assert.equal(visible.render().type, "aside");
  assert.equal(visible.render(true), null);
});

test("unmount clears the timer and the initial server render is hidden", () => {
  const page = mount();
  assert.equal(page.render(false, false), null);
  assert.equal(page.pendingTimers, 0);
  const client = mount();
  client.render();
  assert.equal(client.pendingTimers, 1);
  client.unmount();
  assert.equal(client.pendingTimers, 0);
});
