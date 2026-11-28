import { defineStore } from 'pinia';
import { ref } from 'vue';

async function request(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || 'The request could not be completed');
  return data;
}

export const useManagementStore = defineStore('management', () => {
  const students = ref([]);
  const courses = ref([]);
  const loading = ref(false);
  const error = ref('');
  const success = ref('');

  async function run(action) {
    loading.value = true;
    error.value = '';
    success.value = '';
    try {
      return await action();
    } catch (caught) {
      error.value = caught.message;
      throw caught;
    } finally {
      loading.value = false;
    }
  }

  async function loadAll() {
    await run(async () => {
      const [studentRows, courseRows] = await Promise.all([
        request('/api/students'),
        request('/api/courses')
      ]);
      students.value = studentRows;
      courses.value = courseRows;
    });
  }

  async function addStudent(fields) {
    const student = await run(() => request('/api/students', {
      method: 'POST',
      body: JSON.stringify(fields)
    }));
    students.value = [...students.value, student].sort((a, b) => a.name.localeCompare(b.name));
    success.value = 'Student added successfully';
  }

  async function deleteStudent(id) {
    await run(() => request(`/api/students/${id}`, { method: 'DELETE' }));
    students.value = students.value.filter((student) => student.id !== id);
    success.value = 'Student deleted successfully';
  }

  async function searchStudents(name) {
    return run(() => request('/api/students/search', {
      method: 'POST',
      body: JSON.stringify({ name })
    }));
  }

  async function addCourse(fields) {
    const course = await run(() => request('/api/courses', {
      method: 'POST',
      body: JSON.stringify(fields)
    }));
    courses.value = [...courses.value, course].sort((a, b) => a.courseId.localeCompare(b.courseId));
    success.value = 'Course added successfully';
  }

  async function deleteCourse(id) {
    await run(() => request(`/api/courses/${id}`, { method: 'DELETE' }));
    courses.value = courses.value.filter((course) => course.id !== id);
    success.value = 'Course deleted successfully';
  }

  async function enroll(studentId, courseId) {
    await run(() => request('/api/enrollments', {
      method: 'POST',
      body: JSON.stringify({ studentId, courseId })
    }));
    success.value = 'Student enrolled successfully';
  }

  async function getRoster(courseId) {
    return run(() => request(`/api/courses/${courseId}/students`));
  }

  return {
    students, courses, loading, error, success,
    loadAll, addStudent, deleteStudent, searchStudents,
    addCourse, deleteCourse, enroll, getRoster
  };
});
