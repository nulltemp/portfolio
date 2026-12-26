import { nextTick } from "vue";
import { START_LOCATION } from "vue-router";
import { ViteSSG } from "vite-ssg";
import App from "./App.vue";
import routes from "./routes";
import vuetify from "./plugins/vuetify";
import { focusPage, focusSection } from "./sectionFocus";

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
  ({ app, router, isClient }) => {
    app.use(vuetify);
    if (isClient) {
      // ナビなどでハッシュ付きの URL へ移ったら、移動先の欄にフォーカスを移す（#155）。
      // 別のページへ移ったら、そのページの見出しか本文に移す（フッターのリンクなどに残さない。#162）。
      // 最初の表示（直接 /#skill を開いたとき）は、ハイドレーション前なので触らない
      router.afterEach((to, from, failure) => {
        if (failure || from === START_LOCATION) return;
        if (to.hash) nextTick(() => focusSection(to.hash));
        else if (to.path !== from.path) nextTick(focusPage);
      });
    }
  },
  // プリレンダリングした HTML を作り直さずにハイドレーションする。指定しないと vite-ssg は createApp で
  // 描画し直し、読み込み直後に DOM が丸ごと入れ替わる（その間に移したフォーカスが失われる。#137）
  { hydration: true }
);
