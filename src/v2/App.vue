<script setup>
import { onMounted, ref } from 'vue';
import { getClient, getNotes, updateContact } from '../shared/api.js';
import ClientHeader from './components/ClientHeader.vue';
import ContactList from './components/ContactList.vue';
import NoteForm from './components/NoteForm.vue';
import NoteList from './components/NoteList.vue';

const CLIENT_ID = 1;

const client = ref(null);
const notes = ref([]);
const loading = ref(true);

async function load() {
    loading.value = true;
    const [clientData, notesData] = await Promise.all([getClient(CLIENT_ID), getNotes(CLIENT_ID)]);
    client.value = clientData;
    notes.value = notesData;
    loading.value = false;
}

async function toggleContact(contact) {
    const updated = await updateContact(contact.id, CLIENT_ID, { active: !contact.active });
    client.value.contacts = client.value.contacts.map((item) => (item.id === updated.id ? updated : item));
}

function addNote(note) {
    notes.value = [note, ...notes.value];
}

onMounted(load);
</script>

<template>
  <main class="client-page" :data-state="loading ? 'loading' : undefined">
    <p v-if="loading" class="client-page-loader">Ładowanie karty klienta…</p>

    <template v-else>
      <ClientHeader :client="client" />

      <div class="client-page-body">
        <section class="panel" elevation="low">
          <h2 class="panel-title">Kontakty</h2>
          <ContactList :contacts="client.contacts" @toggle="toggleContact" />
        </section>

        <section class="panel" elevation="low">
          <h2 class="panel-title">Notatki</h2>
          <NoteForm :client-id="CLIENT_ID" @created="addNote" />
          <NoteList :notes="notes" />
        </section>
      </div>
    </template>
  </main>
</template>

<style lang="scss">
@use 'sass:map';
@use './style/breakpoints' as bp;

.client-page {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--st-spacing-md);
  max-width: 1200px;
  margin: 0 auto;
  padding: var(--st-page-padding);
  container-type: inline-size;

  &-loader {
    color: var(--st-font-color-secondary);
  }

  &-body {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--st-spacing-md);

    @container (min-width: #{map.get(bp.$container-breakpoints, cq-lg)}) {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
}
</style>
