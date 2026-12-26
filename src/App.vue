<template>
  <v-app>
    <!-- キーボードで操作するとき、ナビゲーションを飛ばして本文へ移れるようにする（フォーカスしたときだけ表示） -->
    <a href="#main-content" class="skip-link" @click.prevent="skipToMain"
      >本文へスキップ</a
    >
    <v-app-bar color="app-bar">
      <!-- 開閉の状態は aria-expanded で伝えるので、名前は開閉で変えない（#147） -->
      <v-app-bar-nav-icon
        ref="menuButton"
        class="d-flex d-md-none"
        aria-label="メニュー"
        :aria-expanded="drawer ? 'true' : 'false'"
        aria-controls="nav-drawer"
        @click="drawer = !drawer"
      />
      <v-toolbar-title>
        <!-- 詳細ページでは各ページの見出しが h1 になるので、サイト名はトップだけ h1 にする -->
        <component :is="isHome ? 'h1' : 'div'" class="site-title">
          <router-link to="/" class="text-uppercase"
            >nulltemp's Portfolio</router-link
          >
        </component>
      </v-toolbar-title>
      <!-- v-toolbar-title 自体が余白を埋めて伸びるので v-spacer は置かない（置くとスマホでタイトル幅が半分になる） -->
      <nav class="d-none d-md-flex" aria-label="メインナビゲーション">
        <!--
          欄へのリンクは to ではなく href にする。vue-router の isExactActive はハッシュを比べないので、
          to だとトップページで全項目に aria-current="page" が付く（#153）。移動はクリックで router に任せる
        -->
        <v-btn
          v-for="item in navItems"
          :key="item.hash"
          variant="text"
          :href="'/' + item.hash"
          class="text-uppercase"
          @click="goToSection($event, item.hash)"
          >{{ item.title }}</v-btn
        >
      </nav>
    </v-app-bar>

    <!--
      開いている間は画面の残りが scrim で覆われるので、Tab をドロワーの中に閉じ込め（retain-focus）、
      開いたら最初の項目にフォーカスを移し、Escape で閉じる（#150）
    -->
    <v-navigation-drawer
      id="nav-drawer"
      v-model="drawer"
      temporary
      retain-focus
      class="d-md-none"
      aria-label="メインナビゲーション"
      @keydown.esc="drawer = false"
    >
      <!--
        v-list はリスト全体が 1 つの Tab の止まり先になり（項目は矢印キーで移る）、項目がリンクだと
        role="list" の子に listitem が無い（axe の aria-required-children）ので、ul・li に v-list-item を
        1 つずつ置き、各リンクを Tab で移れるようにする（#150）
      -->
      <ul class="drawer-nav">
        <li v-for="item in navItems" :key="item.hash">
          <v-list-item
            nav
            :href="'/' + item.hash"
            :title="item.title"
            @click="goToSection($event, item.hash, true)"
          />
        </li>
      </ul>
    </v-navigation-drawer>

    <v-main id="main-content" tabindex="-1">
      <router-view />
    </v-main>

    <!-- 中身の少ないページで余った高さをフッターが埋めないよう、伸びるのは v-main だけにする -->
    <v-footer color="grey-darken-4" class="flex-grow-0">
      <v-spacer />
      <v-btn variant="text" to="/about/">このサイトについて</v-btn>
      <v-btn variant="text" href="/privacy/">Privacy Policy</v-btn>
    </v-footer>
  </v-app>
</template>

<script>
import { useHead } from "@unhead/vue";
import { isNavigationFailure, NavigationFailureType } from "vue-router";
import { useDisplay } from "vuetify";
import { focusSection } from "./sectionFocus";

export default {
  name: "App",
  setup() {
    // 指定しないと、ビルド時に unhead の既定値で index.html の lang が "en" に上書きされる
    useHead({ htmlAttrs: { lang: "ja" } });
    // 事前描画（幅が分からない）と値がずれるので、描画には使わず watch だけで使う
    const { mdAndUp } = useDisplay();
    return { mdAndUp };
  },
  data() {
    return {
      drawer: false,
      closedBySelection: false,
      navItems: [
        { hash: "#profile", title: "Profile" },
        { hash: "#link", title: "Link" },
        { hash: "#skill", title: "Skill" },
        { hash: "#work", title: "Works" },
        { hash: "#service", title: "Service" },
        { hash: "#contact", title: "Contact" }
      ]
    };
  },
  watch: {
    // メニューを開いたまま幅が md 以上になる（タブレットを横に回すなど）と、ドロワー本体は d-md-none で消えるが、
    // 暗い幕と retain-focus が残って Tab も Escape も効かなくなるので、閉じる（#161）
    mdAndUp(wide) {
      if (wide) this.drawer = false;
    },
    drawer(open) {
      if (open) {
        this.$nextTick(() => {
          // VNavigationDrawer の $el は要素ではない（scrim と並ぶ断片）ので id で探す
          document.querySelector("#nav-drawer a[href]")?.focus();
        });
      } else if (this.closedBySelection) {
        // 項目を選んで閉じたときは移動先へ進むので、ボタンには戻さない
        this.closedBySelection = false;
      } else if (this.mdAndUp) {
        // 広い幅ではメニューボタンが隠れているので、見えているサイト名のリンクに移す（#161）
        document.querySelector(".site-title a")?.focus();
      } else {
        // Escape や scrim で閉じたときは、開く前にいたメニューボタンにフォーカスを戻す
        this.$refs.menuButton?.$el?.focus();
      }
    }
  },
  methods: {
    // 欄へのリンク（href="/#…"）を押したら、ページを読み直さずに router で移る。
    // 移動先の欄へのフォーカスは main.js の router.afterEach が移す（#155）
    async goToSection(event, hash, fromDrawer = false) {
      // 新しいタブで開くなどの修飾キー付きのクリックはブラウザに任せる
      if (
        event.defaultPrevented ||
        event.button > 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }
      event.preventDefault();
      if (fromDrawer) {
        this.closedBySelection = true;
        this.drawer = false;
      }
      const failure = await this.$router.push("/" + hash);
      // すでに同じハッシュにいるときは router が何もしない（afterEach も scrollBehavior も通らない）ので、ここで移る
      if (isNavigationFailure(failure, NavigationFailureType.duplicated)) {
        await this.$nextTick();
        focusSection(hash)?.scrollIntoView();
      }
    },
    // ハッシュでの移動は vue-router の scrollBehavior を通るので、本文に直接フォーカスを移す
    skipToMain() {
      document.getElementById("main-content")?.focus();
    }
  },
  computed: {
    isHome() {
      return this.$route.path === "/";
    }
  }
};
</script>

<style scoped>
.site-title {
  font-size: inherit;
  font-weight: inherit;
  line-height: inherit;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

@media (max-width: 400px) {
  .site-title {
    font-size: 1.05rem;
  }
}

.drawer-nav {
  list-style: none;
  margin: 0;
  padding: 8px;
}

.drawer-nav li + li {
  margin-top: 4px;
}

.site-title a {
  color: inherit;
  text-decoration: none;
}
</style>

<style>
.skip-link {
  position: fixed;
  top: 8px;
  left: 8px;
  z-index: 10000;
  padding: 8px 16px;
  background: #fff;
  color: #000;
  border: 2px solid #1976d2;
  border-radius: 4px;
  transform: translateY(-200%);
}

.skip-link:focus {
  transform: none;
}

#main-content:focus,
.section-focus-target:focus {
  outline: none;
}

/*
 * トップページの各欄（h2）の中のカードの見出し（Service）。
 * 見出しのレベルを飛ばさないよう h3 にしているが、見た目は以前の h4 のままにする。
 */
.v-card-title > h3 {
  font-size: 1em;
  margin-block: 1.33em;
}

/*
 * 欄のカードの中の区切り（Skill の「使用技術」「IT資格」、Works の案件）。カードの中にカードを重ねると
 * 枠線と影が重なって見づらく DOM も増えるので、見出しと余白・罫線で区切る（#66）
 */
.section-entry + .section-entry {
  margin-top: 24px;
  padding-top: 24px;
  border-top: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}

.section-entry-title {
  font-size: 1.25rem;
  font-weight: 500;
  line-height: 1.4;
  margin: 0 0 8px;
}

/*
 * 本文の操作できない一覧（Profile・Skill・Works）。v-list はリスト全体が Tab の止まり先になり、
 * クリックしたあとは矢印キーでのスクロールも止めるので、ul・li に v-list-item を置く（#154）
 */
.content-list {
  list-style: none;
  margin: 0;
  padding: 8px 0;
}

/* 長い項目を折り返す一覧（Skill の資格・Works の担当内容） */
.content-list.wrap-list .v-list-item-title {
  white-space: normal;
}

.content-list.wrap-list .v-list-item {
  min-height: unset;
  padding-top: 8px;
  padding-bottom: 8px;
}

/* 詳細ページなど、文章が中心のページで共通に使うスタイル */
.page-title {
  font-size: 1.5rem;
  line-height: 1.4;
}

.prose {
  font-size: 1rem;
  line-height: 1.9;
}

.prose h2 {
  font-size: 1.25rem;
  margin: 2rem 0 0.75rem;
  padding-bottom: 0.25rem;
  border-bottom: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}

.prose h3 {
  font-size: 1.05rem;
  margin: 1.25rem 0 0.5rem;
}

.prose p,
.prose ul,
.prose ol,
.prose .v-table {
  margin-bottom: 1rem;
}

.prose ul,
.prose ol {
  padding-left: 1.5rem;
}
</style>
