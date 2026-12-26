<template>
  <article class="section-entry">
    <h3 class="section-entry-title">{{ work.title }}</h3>
    <h4 class="work-subtitle">主な担当内容</h4>
    <ul class="content-list wrap-list">
      <li v-for="(content, index) in work.contents" :key="index">
        <v-list-item lines="one" :title="content" />
      </li>
    </ul>
    <h4 class="work-subtitle">期間</h4>
    <p class="work-period">{{ work.period }}</p>
    <h4 class="work-subtitle">主な使用技術</h4>
    <div>
      <v-chip v-for="tech in work.technologies" :key="tech">{{ tech }}</v-chip>
    </div>
  </article>
</template>

<script>
// Works 欄の案件 1 件。カードを重ねず、見出しと余白で区切る（#66）
export default {
  props: {
    work: { type: Object, required: true }
  }
};
</script>

<style scoped>
/* 案件名（h3）の下の小見出し（h4、#148）。案件名より小さくする */
.work-subtitle {
  font-size: 1rem;
  font-weight: 500;
  margin: 12px 0 4px;
}

.work-period {
  margin: 0;
}

/* 担当内容の一覧は、小見出し・期間と左端をそろえる */
.content-list {
  padding: 0;
}

.content-list .v-list-item {
  padding-inline: 0;
  padding-block: 2px;
}
</style>
