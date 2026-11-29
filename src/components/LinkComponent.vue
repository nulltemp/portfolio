<template>
  <base-layout wide>
    <v-card>
      <v-card-title>
        <h2>Link</h2>
      </v-card-title>
      <v-card-text>
        <!-- アイコンは同じ大きさの丸に収め、名前を下に添えて見た目をそろえる。アイコンのないサービスは共通のリンクアイコンを使う -->
        <ul class="link-list">
          <li v-for="link in links" :key="link.url">
            <external-link
              :href="link.url"
              rel="me noopener noreferrer"
              :icon="false"
              class="link-item"
            >
              <v-avatar size="56" color="grey-lighten-4" class="link-icon">
                <img v-if="link.image" :src="link.image" alt="" />
                <v-icon v-else icon="$link" size="32" color="grey-darken-2" />
              </v-avatar>
              <span class="link-label">{{ link.title }}</span>
            </external-link>
          </li>
        </ul>
      </v-card-text>
    </v-card>
  </base-layout>
</template>

<script>
import BaseLayout from "@/components/BaseLayout.vue";
import ExternalLink from "@/components/ExternalLink.vue";
import GitHubImage from "@/assets/GitHub-Mark-120px-plus.png";
import QiitaImage from "@/assets/qiita-favicon.png";
import TwitterImage from "@/assets/Twitter_Social_Icon_Circle_Color.svg";
import HatenaImage from "@/assets/hatenablog-logo.svg";
import links from "@/data/links";

// アイコン画像のあるリンク（無いものは共通のリンクアイコン）
const images = {
  github: GitHubImage,
  qiita: QiitaImage,
  twitter: TwitterImage,
  blog: HatenaImage
};

export default {
  components: {
    BaseLayout,
    ExternalLink
  },
  data() {
    return {
      links: links.map(link => ({ ...link, image: images[link.id] }))
    };
  }
};
</script>

<style scoped>
.link-list {
  list-style: none;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 16px 8px;
}

.link-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  width: 80px;
  padding: 4px 0;
  border-radius: 8px;
  color: rgb(var(--v-theme-on-surface));
  text-decoration: none;
}

.link-item:hover .link-label,
.link-item:focus-visible .link-label {
  color: rgb(var(--v-theme-primary));
  text-decoration: underline;
}

.link-icon img {
  width: 36px;
  height: 36px;
  object-fit: contain;
}

.link-label {
  font-size: 0.875rem;
}
</style>
