<!--
  Form cari civic untuk halaman cari dan 404: GET biasa (jalan tanpa
  JavaScript) dengan label yang selalu terlihat.
-->
<script setup lang="ts">
import { useId } from 'vue'

withDefaults(defineProps<{
  action: string
  label: string
  value?: string
  placeholder?: string | null
}>(), { value: '', placeholder: null })

const id = useId()
</script>

<template>
  <form
    class="cv-find"
    role="search"
    method="get"
    :action="action"
  >
    <label
      class="cv-find__label"
      :for="id"
    >{{ label }}</label>
    <div class="cv-ask__form">
      <input
        :id="id"
        type="search"
        name="q"
        maxlength="200"
        enterkeyhint="search"
        :value="value"
        :placeholder="placeholder ?? undefined"
      >
      <button type="submit">
        Cari
      </button>
    </div>
  </form>
</template>
