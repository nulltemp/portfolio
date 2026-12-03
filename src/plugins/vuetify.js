// 基本のスタイルだけを読み込み、使っているユーティリティ・色のクラスは ../styles/utilities.css に写してある（#54）
import "vuetify/styles/core";
import "../styles/utilities.css";
import { createVuetify } from "vuetify";
import { aliases, mdi } from "vuetify/iconsets/mdi-svg";
import { mdiHome, mdiLink, mdiOpenInNew } from "@mdi/js";

// アイコンは CDN のフォントではなく SVG を HTML に埋め込む（CDN が落ちてもアイコンが消えない）。
// テンプレートでは "$home" のようにエイリアスで指定する。
// $menu（ハンバーガーメニュー）などの Vuetify 標準のアイコンは aliases に含まれている。
const vuetify = createVuetify({
  ssr: true,
  icons: {
    defaultSet: "mdi",
    aliases: {
      ...aliases,
      home: mdiHome,
      link: mdiLink,
      openInNew: mdiOpenInNew
    },
    sets: { mdi }
  }
});

export default vuetify;
