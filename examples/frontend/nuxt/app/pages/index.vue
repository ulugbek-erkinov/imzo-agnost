<template>
  <h1>ImzoKit · Nuxt</h1>
  <!-- E-IMZO exists only in the browser: render the demo on the client. -->
  <ClientOnly>
    <ImzoDemo />
    <template #fallback><p class="status">E-IMZO qidirilmoqda…</p></template>
  </ClientOnly>
</template>
