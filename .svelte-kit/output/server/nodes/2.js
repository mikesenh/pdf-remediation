

export const index = 2;
let component_cache;
export const component = async () => component_cache ??= (await import('../entries/pages/_page.svelte.js')).default;
export const imports = ["_app/immutable/nodes/2.CLM8eww5.js","_app/immutable/chunks/C1FmrZbK.js","_app/immutable/chunks/Dnlvww0l.js","_app/immutable/chunks/hMEz8S_t.js"];
export const stylesheets = [];
export const fonts = [];
