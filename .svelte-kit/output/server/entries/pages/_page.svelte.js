import { c as create_ssr_component } from "../../chunks/ssr.js";
const Page = create_ssr_component(($$result, $$props, $$bindings, slots) => {
  let elements = [];
  elements.map((el) => ({ cx: el.x + el.w / 2, cy: el.y + el.h / 2 }));
  return `<h1 data-svelte-h="svelte-1wbli9r">PDF Remediation - Bare Bones</h1> <div><input type="file" accept="application/pdf"></div> ${`<p data-svelte-h="svelte-1mvry06">Upload a PDF to begin.</p>`}`;
});
export {
  Page as default
};
