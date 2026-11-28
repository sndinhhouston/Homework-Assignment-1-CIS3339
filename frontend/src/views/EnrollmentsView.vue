<script setup>
import { onMounted, ref } from 'vue';
import { storeToRefs } from 'pinia';
import FeedbackMessages from '../components/FeedbackMessages.vue';
import { useManagementStore } from '../stores/management';

const store = useManagementStore();
const { students, courses, loading, error, success } = storeToRefs(store);
const studentId = ref('');
const courseId = ref('');
const rosterCourseId = ref('');
const roster = ref([]);

onMounted(() => store.loadAll());

async function enroll() {
  try { await store.enroll(studentId.value, courseId.value); } catch {}
}

async function loadRoster() {
  if (!rosterCourseId.value) return;
  try { roster.value = await store.getRoster(rosterCourseId.value); } catch { roster.value = []; }
}
</script>

<template>
  <div>
    <div class="page-heading"><div><p class="eyebrow">Registration</p><h1>Enrollments</h1></div></div>
    <FeedbackMessages :error="error" :success="success" :loading="loading" />

    <div class="grid-two">
      <section class="panel">
        <h2>Enroll a Student</h2>
        <form class="form" @submit.prevent="enroll">
          <label>Student
            <select v-model="studentId" required>
              <option value="" disabled>Select a student</option>
              <option v-for="student in students" :key="student.id" :value="student.id">
                {{ student.name }} ({{ student.studentId }})
              </option>
            </select>
          </label>
          <label>Course
            <select v-model="courseId" required>
              <option value="" disabled>Select a course</option>
              <option v-for="course in courses" :key="course.id" :value="course.id">
                {{ course.courseId }} - {{ course.name }}
              </option>
            </select>
          </label>
          <button class="primary" type="submit" :disabled="loading || !students.length || !courses.length">
            Create Enrollment
          </button>
        </form>
      </section>

      <section class="panel">
        <h2>Course Roster</h2>
        <form class="search-form" @submit.prevent="loadRoster">
          <label class="sr-only" for="rosterCourse">Course</label>
          <select id="rosterCourse" v-model="rosterCourseId" required>
            <option value="" disabled>Select a course</option>
            <option v-for="course in courses" :key="course.id" :value="course.id">
              {{ course.courseId }} - {{ course.name }}
            </option>
          </select>
          <button type="submit" :disabled="loading">View Roster</button>
        </form>
      </section>
    </div>

    <section class="panel table-panel">
      <h2>Enrolled Students</h2>
      <div v-if="roster.length" class="table-wrap">
        <table>
          <thead><tr><th>Name</th><th>Student ID</th><th>Phone</th><th>ZIP</th></tr></thead>
          <tbody>
            <tr v-for="student in roster" :key="student.id">
              <td>{{ student.name }}</td><td>{{ student.studentId }}</td><td>{{ student.phone }}</td><td>{{ student.zip }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p v-else class="empty">Select a course to view enrolled students.</p>
    </section>
  </div>
</template>
