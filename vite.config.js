import {defineConfig} from "vite";

export default defineConfig({
  build: {license:true},
  plugins: [{
    name: "inline-game-styles",
    apply: "build",
    transformIndexHtml(html, {bundle}) {
      // Keep cached pages styled after a deployment removes old CSS files.
      return html.replace(/<link rel="stylesheet"[^>]*href="\.\/([^"]+)"[^>]*>/g, (_, path) => {
        const css = bundle[path].source.replaceAll("url(./", "url(./assets/");
        return `<style>${css}</style>`;
      });
    }
  }]
});
