import { ViteSSG } from "vite-ssg";
import App from "./App.vue";
import routes from "./routes";
import vuetify from "./plugins/vuetify";

export const createApp = ViteSSG(
  App,
  {
    routes,
    scrollBehavior(to, from, savedPosition) {
      if (savedPosition) return savedPosition;
      if (to.hash) return { el: to.hash };
      return { top: 0 };
    }
  },
  ({ app }) => {
    app.use(vuetify);
  },
  // プリレンダリングした HTML を作り直さずにハイドレーションする。指定しないと vite-ssg は createApp で
  // 描画し直し、読み込み直後に DOM が丸ごと入れ替わる（その間に移したフォーカスが失われる。#137）
  { hydration: true }
);
