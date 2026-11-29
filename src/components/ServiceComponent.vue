<template>
  <base-layout wide>
    <v-card>
      <v-card-item>
        <v-card-title>
          <h2>Service</h2>
        </v-card-title>
      </v-card-item>
      <v-card-text
        class="text-left"
        v-for="service in services"
        :key="service.title"
      >
        <v-card>
          <v-card-title
            ><h3>{{ service.title }}</h3></v-card-title
          >
          <v-card-text>{{ service.description }}</v-card-text>
          <v-card-actions class="flex-wrap">
            <external-link :href="service.url" class="service-link">{{
              service.url
            }}</external-link>
          </v-card-actions>
        </v-card>
      </v-card-text>
    </v-card>
  </base-layout>
</template>

<script>
import BaseLayout from "@/components/BaseLayout.vue";
import ExternalLink from "@/components/ExternalLink.vue";
import services from "@/data/services";

export default {
  components: {
    BaseLayout,
    ExternalLink
  },
  data() {
    return {
      services
    };
  }
};
</script>

<style scoped>
/* ブラウザ標準の青＋下線ではなく、テーマの primary 色にそろえる（下線はポインターを乗せたときだけ） */
.service-link {
  color: rgb(var(--v-theme-primary));
  text-decoration: none;
  overflow-wrap: anywhere;
}

.service-link:hover,
.service-link:focus-visible {
  text-decoration: underline;
}
</style>
