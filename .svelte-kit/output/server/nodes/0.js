

export const index = 0;
let component_cache;
export const component = async () => component_cache ??= (await import('../entries/fallbacks/layout.svelte.js')).default;
export const universal = {
  "ssr": false,
  "prerender": false
};
export const universal_id = "src/routes/+layout.js";
export const imports = ["_app/immutable/nodes/0.FjOGRlHt.js","_app/immutable/chunks/Dnlvww0l.js","_app/immutable/chunks/hMEz8S_t.js"];
export const stylesheets = [];
export const fonts = [];
