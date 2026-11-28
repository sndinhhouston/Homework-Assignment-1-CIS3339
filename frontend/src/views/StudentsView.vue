<script setup>
import { onMounted, reactive, ref } from 'vue';
import { storeToRefs } from 'pinia';
import FeedbackMessages from '../components/FeedbackMessages.vue';
import { useManagementStore } from '../stores/management';

const store = useManagementStore();
const { students, loading, error, success } = storeToRefs(store);
const searchName = ref('');
const results = ref([]);
const form = reactive({ name: '', studentId: '', phone: '', zip: '' });

onMounted(async () => {
  await store.loadAll();
  results.value = students.value;
});

async function search() {
  if (!searchName.value.trim()) return;
  try {
    results.value = await store.searchStudents(searchName.value);
  } catch {
    results.value = [];
  }
}

async function addStudent() {
  try {
    await store.addStudent({ ...form });
    Object.assign(form, { name: '', studentId: '', phone: '', zip: '' });
    results.value = students.value;
  } catch {
    // The store exposes validation feedback.
  }
}

async function removeStudent(student) {
  if (!window.confirm(`Delete ${student.name}?`)) return;
  try {
    await store.deleteStudent(student.id);
    results.value = results.value.filter((item) => item.id !== student.id);
  } catch {
    // The store exposes error feedback.
  }
}
</script>

<template>
  <div>
    <div class="page-heading">
      <div>
        <p class="eyebrow">Directory</p>
        <h1>Students</h1>
      </div>
    </div>

    <FeedbackMessages :error="error" :success="success" :loading="loading" />

    <div class="grid-two">
      <section class="panel">
        <h2>Add a Student</h2>
        <form class="form" @submit.prevent="addStudent">
          <label>Name<input v-model.trim="form.name" required /></label>
          <label>Student ID<input v-model.trim="form.studentId" required /></label>
          <label>Phone<input v-model.trim="form.phone" required /></label>
          <label>ZIP code<input v-model.trim="form.zip" required /></label>
          <button class="primary" type="submit" :disabled="loading">Add Student</button>
        </form>
      </section>

      <section class="panel">
        <h2>Search Students</h2>
        <form class="search-form" @submit.prevent="search">
          <label class="sr-only" for="studentSearch">Student name</label>
          <input id="studentSearch" v-model="searchName" placeholder="Search by name" required />
          <button type="submit" :disabled="loading">Search</button>
        </form>
      </section>
    </div>

    <section class="panel table-panel">
      <h2>Student Records</h2>
      <div v-if="results.length" class="table-wrap">
        <table>
          <thead><tr><th>Name</th><th>Student ID</th><th>Phone</th><th>ZIP</th><th>Action</th></tr></thead>
          <tbody>
            <tr v-for="student in results" :key="student.id">
              <td>{{ student.name }}</td><td>{{ student.studentId }}</td><td>{{ student.phone }}</td><td>{{ student.zip }}</td>
              <td><button class="danger" type="button" @click="removeStudent(student)">Delete</button></td>
            </tr>
          </tbody>
        </table>
      </div>
      <p v-else class="empty">No student records to display.</p>
    </section>
  </div>
</template>
