<script setup>
import { onMounted, reactive } from 'vue';
import { storeToRefs } from 'pinia';
import FeedbackMessages from '../components/FeedbackMessages.vue';
import { useManagementStore } from '../stores/management';

const store = useManagementStore();
const { courses, loading, error, success } = storeToRefs(store);
const form = reactive({ courseId: '', name: '' });

onMounted(() => store.loadAll());

async function addCourse() {
  try {
    await store.addCourse({ ...form });
    Object.assign(form, { courseId: '', name: '' });
  } catch {}
}

async function removeCourse(course) {
  if (!window.confirm(`Delete ${course.courseId}? This also removes its enrollments.`)) return;
  try { await store.deleteCourse(course.id); } catch {}
}
</script>

<template>
  <div>
    <div class="page-heading"><div><p class="eyebrow">Catalog</p><h1>Courses</h1></div></div>
    <FeedbackMessages :error="error" :success="success" :loading="loading" />
    <section class="panel">
      <h2>Add a Course</h2>
      <form class="course-form" @submit.prevent="addCourse">
        <label>Course ID<input v-model.trim="form.courseId" required /></label>
        <label>Course Name<input v-model.trim="form.name" required /></label>
        <button class="primary" type="submit" :disabled="loading">Add Course</button>
      </form>
    </section>
    <section class="panel table-panel">
      <h2>Course Catalog</h2>
      <div v-if="courses.length" class="table-wrap">
        <table>
          <thead><tr><th>Course ID</th><th>Course Name</th><th>Action</th></tr></thead>
          <tbody>
            <tr v-for="course in courses" :key="course.id">
              <td>{{ course.courseId }}</td><td>{{ course.name }}</td>
              <td><button class="danger" type="button" @click="removeCourse(course)">Delete</button></td>
            </tr>
          </tbody>
        </table>
      </div>
      <p v-else class="empty">No courses have been added.</p>
    </section>
  </div>
</template>
