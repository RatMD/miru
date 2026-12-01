<template><TableCountValue :value="value" /></template>
<script lang="ts" setup>
import TableCountValue from '../table/values/TableCountValue.vue';
defineOptions({ inheritAttrs: false });
defineProps<{ value: unknown }>();
</script>
