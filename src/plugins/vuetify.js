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
  // テーマは Vuetify 4 の既定の system（OS の設定に従う）。ビルド時の事前描画（Node）は matchMedia が無いので
  // ライトで描画されるが、index.html の <body> の末尾のスクリプトがハイドレーションの前に v-theme--light を
  // v-theme--dark に置き換えるので、ブラウザで Vuetify が選ぶテーマと揃う（#146）。
  // テーマの外の固定の色はダークモードで浮くので、アプリバーの色もテーマの色（app-bar）にしている
  theme: {
    themes: {
      light: { colors: { "app-bar": "#F5F5F5" } },
      dark: {
        colors: {
          "app-bar": "#272727",
          // ダークの既定の primary（#2196F3）に白い文字は約 3.1:1 で足りないので黒にする（約 6.7:1）
          "on-primary": "#000000"
        }
      }
    }
  },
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
