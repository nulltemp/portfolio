<template>
  <!-- 外部サイトを新しいタブで開くリンク。新しいタブで開くことを、アイコン（見た目）と読み上げ用のテキストで知らせる（#112、WCAG G201） -->
  <a :href="href" target="_blank" :rel="rel"
    ><slot /><v-icon
      v-if="icon"
      icon="$openInNew"
      size="0.875em"
      class="external-link-icon"
      aria-hidden="true"
    /><span class="d-sr-only">（新しいタブで開きます）</span></a
  >
</template>

<script>
export default {
  props: {
    href: { type: String, required: true },
    // noopener は常に付ける。Link 欄のように rel="me" などを足すときはここで渡す
    rel: { type: String, default: "noopener" },
    // アイコンが別にあるタイル（Link 欄）などでは false にして、読み上げ用のテキストだけにする
    icon: { type: Boolean, default: true }
  }
};
</script>

<style scoped>
.external-link-icon {
  margin-left: 0.2em;
  vertical-align: -0.1em;
}
</style>
