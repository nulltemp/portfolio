<template>
  <base-layout wide>
    <v-card>
      <v-card-item>
        <v-card-title>
          <h2>Profile</h2>
        </v-card-title></v-card-item
      >
      <v-card-text>
        プログラマのnulltempです
        <div class="content-list-group">
          <div id="profile-experience" class="content-list-label">経験</div>
          <ul class="content-list" aria-labelledby="profile-experience">
            <li v-for="(work, index) in works" :key="index">
              <v-list-item lines="one" :title="work.title">
                <template v-slot:append>{{ work.value }}</template>
              </v-list-item>
            </li>
          </ul>
        </div>
      </v-card-text>
    </v-card>
  </base-layout>
</template>

<script>
import BaseLayout from "@/components/BaseLayout.vue";

export default {
  components: {
    BaseLayout
  },
  data() {
    return {
      works: [
        { title: "バックエンド", value: "5年以上" },
        { title: "フロントエンド", value: "2年程度" },
        { title: "その他インフラ等", value: "必要に応じて" }
      ]
    };
  }
};
</script>

<style scoped>
/* v-list と v-list-subheader で作っていたときの見た目のまま（#154） */
.content-list-group {
  padding: 8px 0;
}

.content-list-group .content-list {
  padding: 0;
}

.content-list-label {
  display: flex;
  align-items: center;
  min-height: 40px;
  padding-inline: 16px;
  font-size: 0.875rem;
  line-height: 1.375rem;
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
}
</style>
