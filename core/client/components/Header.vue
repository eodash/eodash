<template>
  <v-app-bar color="primary">
    <v-app-bar-title class="header">{{ title }}</v-app-bar-title>
    <ThemeToggle class="mx-2" />
    <v-img class="mx-12 logo" :src="eodash?.brand?.logo" />
  </v-app-bar>
</template>
<script setup>
import ThemeToggle from "@/components/ThemeToggle.vue";
import { eodashKey } from "@/utils/keys";
import { inject } from "vue";

const eodash = inject(eodashKey);

const title = eodash?.brand?.name;
</script>
<style scoped>
.logo {
  max-width: 140px;
}
</style>
