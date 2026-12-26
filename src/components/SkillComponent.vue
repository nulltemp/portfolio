<template>
  <base-layout wide>
    <v-card>
      <v-card-item>
        <v-card-title>
          <h2>Skill</h2>
        </v-card-title>
      </v-card-item>
      <v-card-text class="text-left">
        <section class="section-entry">
          <h3 class="section-entry-title">使用技術</h3>
          <ul class="content-list">
            <li v-for="(skill, index) in skills" :key="index">
              <v-list-item lines="one" :title="skill.title">
                <template v-slot:append>{{ skill.value }}</template>
              </v-list-item>
            </li>
          </ul>
          <h4 class="skill-subtitle">その他（バックエンド）</h4>
          <div v-for="backend in otherBackendSkills" :key="backend.title">
            <h5 class="skill-group">{{ backend.title }}</h5>
            <v-chip v-for="skill in backend.skills" :key="skill">{{
              skill
            }}</v-chip>
          </div>
          <h4 class="skill-subtitle">その他（フロントエンド）</h4>
          <v-chip v-for="skill in otherFrontendSkills" :key="skill">{{
            skill
          }}</v-chip>
        </section>
        <section class="section-entry">
          <h3 class="section-entry-title">IT資格</h3>
          <ul class="content-list wrap-list">
            <li
              v-for="qualification in qualifications"
              :key="qualification.name"
            >
              <v-list-item lines="one" :title="qualification.name">
                <template v-slot:append>{{ qualification.date }}</template>
              </v-list-item>
            </li>
          </ul>
          <h4 class="skill-subtitle">その他資格</h4>
          <v-chip
            v-for="qualification in otherQualifications"
            :key="qualification.name"
            >{{ qualification.name }} {{ qualification.date }}</v-chip
          >
        </section>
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
      skills: [
        { title: "Java", value: "5年以上" },
        { title: "JavaScript", value: "2年程度" },
        { title: "PHP", value: "1年程度" },
        { title: "Kotlin", value: "若干程度" }
      ],
      otherBackendSkills: [
        {
          title: "DB",
          skills: [
            "PostgreSQL",
            "MySQL",
            "DynamoDB",
            "SQL Server",
            "Oracle Database",
            "H2 Database"
          ]
        },
        {
          title: "Framework",
          skills: [
            "Spring Framework",
            "Jersey",
            "Serverless Framework",
            "Express.js",
            "Play Framework",
            "Laravel"
          ]
        },
        {
          title: "Test",
          skills: ["JUnit", "Spock", "Jest", "Playwright"]
        },
        {
          title: "OS",
          skills: ["Linux"]
        },
        {
          title: "ORM",
          skills: ["Sequelize", "MyBatis", "Doma", "Hibernate", "JPA", "Prisma"]
        },
        {
          title: "Others",
          skills: [
            "ShellScript",
            "PDF",
            "Pacemaker",
            "FFmpeg",
            "Apache HTTP Server",
            "Wowza Streaming Engine",
            "HTTP Live Streaming",
            "Heartbeat",
            "Tomcat",
            "AWS Lambda",
            "WebSocket",
            "Flyway",
            "AzureStorage",
            "Python",
            "Pipenv",
            "Apache Pulsar",
            "Screwdriver",
            "Node.js",
            "express-validator",
            "TypeScript",
            "Perl",
            "Docker",
            "Swagger"
          ]
        }
      ],
      otherFrontendSkills: [
        "Vue.js",
        "jQuery",
        "Bootstrap",
        "Vuex",
        "Vuetify",
        "Node.js",
        "Nuxt.js",
        "Google Maps API",
        "Thymeleaf",
        "React",
        "Next.js",
        "TypeScript",
        "JSP",
        "Velocity"
      ],
      qualifications: [
        {
          name: "AWS 認定ソリューションアーキテクト – アソシエイト",
          date: "2022年04月"
        },
        { name: "LPIC-2", date: "2020年10月" },
        { name: "OSS-DB Silver (INACTIVE)", date: "2016年03月" },
        { name: "JSTQB Foundation Level", date: "2014年10月" },
        { name: "基本情報技術者", date: "2008年05月" }
      ],
      otherQualifications: [
        { name: "危険物取扱者乙種1類", date: "2007年04月" },
        { name: "危険物取扱者乙種2類", date: "2006年08月" },
        { name: "危険物取扱者乙種3類", date: "2006年08月" },
        { name: "危険物取扱者乙種4類", date: "2005年02月" },
        { name: "危険物取扱者乙種5類", date: "2006年02月" },
        { name: "危険物取扱者乙種6類", date: "2005年08月" },
        { name: "第2種電気工事士", date: "2005年10月" },
        { name: "ボイラー技士2級", date: "2006年09月" }
      ]
    };
  }
};
</script>

<style scoped>
/* 「その他（バックエンド）」などの小見出し（h4）と、DB・Framework などのグループ名（h5）（#148） */
.skill-subtitle {
  font-size: 1rem;
  font-weight: 500;
  margin: 16px 0 4px;
}

.skill-group {
  font: inherit;
  margin: 8px 0 2px;
}

/* 一覧は見出し・チップと左端をそろえる */
.content-list .v-list-item {
  padding-inline: 0;
}
</style>
