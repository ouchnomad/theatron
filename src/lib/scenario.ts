import { animationSchema } from "./animation";
import { useEffect, useState, type SetStateAction } from "react";
import { z } from "zod";
import LZ from "lz-string";

const technology = z.enum(["host", "multistep", "sdui", "multistep-sdui"]);
const theme = z.enum(["light", "dark"]);
const version = z.enum(["as-is", "to-be"]);

const gap = z.string().regex(/^\d*$/);
const footer = z.object({
  subtitleText: z.string().optional(),
  primaryLabel: z.string().optional(), secondaryLabel: z.string().optional(),
  content: z.array(z.enum(["primary", "secondary", "subtitle", "actions"])).max(4).readonly(),
  background: z.enum(["solid", "glass"]), legacyBackground: z.enum(["screen", "transparent"]),
});
export type FooterSettings = z.infer<typeof footer>;

// Only serializable scenario settings cross the device boundary.
export const scenarioSchema = z.object({
  tabbarTabCount: z.enum(["0","2","3","4"]), tabbarTrailingButton: z.boolean(),
  animations: z.record(z.string(), animationSchema),
  scrollMode: z.enum(["none","shrink","minimize","hide","staged"]),
  separateTrail: z.boolean(), unifiedFooter: z.boolean(),
  verticalButtons: z.boolean(), keepBoth: z.boolean(), minimizeKeepBoth: z.boolean(),
  chromePositions: z.record(z.enum(["ios","android"]), z.enum(["top","bottom"])),
  screenId: z.string(), theme, headerColor: z.string(), bodyColor: z.string().optional(),
  transitionColors: z.object({
    gradient: z.boolean().optional(),
    firstDarkHeader: z.string().optional(),
    darkHeader: z.string().optional(),
    first: z.object({ header: z.string(), body: z.string() }),
    second: z.object({ header: z.string(), body: z.string() }),
  }),
  sheetModes: z.record(version, z.enum(["auto","fullsize","minimized"])),
  headers: z.record(z.string(), z.enum(["home","inner"])),
  buildVersion: version, technology, useBottomSafeArea: z.boolean(), addSafeAreaInsets: z.boolean(),
  tabbarVisible: z.boolean(), tabbarGradient: z.boolean(),
  homeIndicatorVisible: z.boolean(), androidHomeHeightInput: gap, footerVisible: z.boolean(),
  footerSettings: z.record(technology, footer),
  legacyFooterTopInput: gap, nativeBottomInput: gap, webBottomInput: gap, standardGap: gap, iosPwaGap: gap,
  platformSystem: z.enum(["ios","android"]), addressLayout: z.enum(["compact","top","bottom"]),
  browserTheme: theme, iosBrowser: z.enum(["safari","chrome"]), platformMode: z.enum(["native","pwa","web"]),
  contentGaps: z.record(z.string(), gap), contractInput: gap.optional(),
});
export type Scenario = z.infer<typeof scenarioSchema>;
export const preview = new URLSearchParams(location.search).get("view") === "preview";

function readScenario(defaults: Scenario) {
  if (!location.hash.startsWith("#v1=")) return defaults;
  try {
    const data = JSON.parse(LZ.decompressFromEncodedURIComponent(location.hash.slice(4)));
    // Older device links used three independent experiment switches.
    const state = scenarioSchema.parse({ ...defaults, ...data });
    if (!data.scrollMode) {
      state.scrollMode = data.tabbarReplaceOnScroll ? "hide" : data.tabbarDockOnScroll ? "minimize" :
        data.tabbarShrinkOnScroll ? "shrink" : "none";
      if (state.scrollMode === "hide") {
        const settings = { ...state.footerSettings[state.technology] };
        settings.primaryLabel ??= typeof data.replaceScrollPrimaryLabel === "string" ? data.replaceScrollPrimaryLabel : "Оплатить 12 990 ₽ за год";
        settings.secondaryLabel ??= typeof data.replaceScrollSecondaryLabel === "string" ? data.replaceScrollSecondaryLabel : "Изменить способ оплаты";
        state.footerSettings = { ...state.footerSettings, [state.technology]: settings };
      }
    }
    return state;
  } catch { return defaults; }
}

export function useScenario(defaults: Scenario) {
  const [state, replace] = useState(() => readScenario(defaults));
  function field<K extends keyof Scenario>(key: K) {
    return [state[key], (next: SetStateAction<Scenario[K]>) => {
      replace(prev => {
        const value = typeof next === "function" ? next(prev[key]) : next;
        return prev[key] === value ? prev : { ...prev, [key]: value };
      });
    }] as const;
  }
  const changes = Object.fromEntries(Object.entries(state).filter(([key, value]) =>
    JSON.stringify(value) !== JSON.stringify(defaults[key as keyof Scenario])));
  const url = new URL(location.pathname, location.origin);
  url.searchParams.set("view", "preview");
  url.hash = "v1=" + LZ.compressToEncodedURIComponent(JSON.stringify(changes));
  const link = url.href;
  useEffect(() => {
    if (preview && location.href !== link) history.replaceState(null, "", link);
  }, [link]);
  return { field, link, replace, state };
}
