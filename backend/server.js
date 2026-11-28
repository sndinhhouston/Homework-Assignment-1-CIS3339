require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

const express = require('express');
const cors = require('cors');
const path = require('path');
const mongoose = require('mongoose');

const app = express();
app.use(cors());
app.use(express.json());

const studentSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  studentId: { type: String, required: true, unique: true, trim: true },
  phone: { type: String, required: true, trim: true },
  zip: { type: String, required: true, trim: true }
}, { timestamps: true });

const courseSchema = new mongoose.Schema({
  courseId: { type: String, required: true, unique: true, trim: true },
  name: { type: String, required: true, trim: true }
}, { timestamps: true });

const enrollmentSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true }
}, { timestamps: true });

enrollmentSchema.index({ student: 1, course: 1 }, { unique: true });

const Student = mongoose.model('Student', studentSchema);
const Course = mongoose.model('Course', courseSchema);
const Enrollment = mongoose.model('Enrollment', enrollmentSchema);

function sendError(res, status, message) {
  return res.status(status).json({ error: message });
}

function normalizeStudent(student) {
  return {
    id: String(student._id),
    name: student.name,
    studentId: student.studentId,
    phone: student.phone,
    zip: student.zip
  };
}

function normalizeCourse(course) {
  return { id: String(course._id), courseId: course.courseId, name: course.name };
}

app.get('/api/students', async (req, res, next) => {
  try {
    const students = await Student.find().sort({ name: 1 });
    res.json(students.map(normalizeStudent));
  } catch (error) { next(error); }
});

app.post('/api/students', async (req, res, next) => {
  try {
    const { name, studentId, id, phone, zip } = req.body;
    const normalizedId = studentId ?? id;
    if (!name || !normalizedId || !phone || !zip) {
      return sendError(res, 400, 'Name, student ID, phone, and ZIP code are required');
    }
    const student = await Student.create({ name, studentId: normalizedId, phone, zip });
    res.status(201).json(normalizeStudent(student));
  } catch (error) { next(error); }
});

app.post(['/api/students/search', '/find-student'], async (req, res, next) => {
  try {
    const name = req.body.name?.trim();
    if (!name) return sendError(res, 400, 'Student name is required');
    const students = await Student.find({
      name: { $regex: name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' }
    }).sort({ name: 1 });
    if (!students.length) return sendError(res, 404, 'Student not found');
    res.json(req.path === '/find-student' ? normalizeStudent(students[0]) : students.map(normalizeStudent));
  } catch (error) { next(error); }
});

// Legacy endpoint retained for compatibility with the starter frontend.
app.post('/add-student', async (req, res, next) => {
  try {
    const { name, id, phone, zip } = req.body;
    if (!name || !id || !phone || !zip) {
      return sendError(res, 400, 'All fields (name, id, phone, zip) are required');
    }
    const student = await Student.create({ name, studentId: id, phone, zip });
    res.status(201).json({ message: 'Student added successfully', student: normalizeStudent(student) });
  } catch (error) { next(error); }
});

app.delete('/api/students/:id', async (req, res, next) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student) return sendError(res, 404, 'Student not found');
    await Enrollment.deleteMany({ student: student._id });
    res.json({ message: 'Student deleted successfully' });
  } catch (error) { next(error); }
});

app.post('/delete-student', async (req, res, next) => {
  try {
    const student = await Student.findOne({
      name: req.body.name ? { $regex: `^${req.body.name}$`, $options: 'i' } : null
    });
    if (!student) return sendError(res, 404, 'Student not found');
    await Enrollment.deleteMany({ student: student._id });
    await student.deleteOne();
    res.json({ message: 'Student deleted successfully' });
  } catch (error) { next(error); }
});

app.get('/api/courses', async (req, res, next) => {
  try {
    const courses = await Course.find().sort({ courseId: 1 });
    res.json(courses.map(normalizeCourse));
  } catch (error) { next(error); }
});

app.post('/api/courses', async (req, res, next) => {
  try {
    const { courseId, name } = req.body;
    if (!courseId || !name) return sendError(res, 400, 'Course ID and course name are required');
    const course = await Course.create({ courseId, name });
    res.status(201).json(normalizeCourse(course));
  } catch (error) { next(error); }
});

app.delete('/api/courses/:id', async (req, res, next) => {
  try {
    const course = await Course.findByIdAndDelete(req.params.id);
    if (!course) return sendError(res, 404, 'Course not found');
    await Enrollment.deleteMany({ course: course._id });
    res.json({ message: 'Course deleted successfully' });
  } catch (error) { next(error); }
});

app.post('/api/enrollments', async (req, res, next) => {
  try {
    const { studentId, courseId } = req.body;
    if (!studentId || !courseId) return sendError(res, 400, 'Student and course are required');
    const [student, course] = await Promise.all([
      Student.findById(studentId),
      Course.findById(courseId)
    ]);
    if (!student) return sendError(res, 404, 'Student not found');
    if (!course) return sendError(res, 404, 'Course not found');
    await Enrollment.create({ student: student._id, course: course._id });
    res.status(201).json({ message: 'Student enrolled successfully' });
  } catch (error) { next(error); }
});

app.get('/api/courses/:id/students', async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return sendError(res, 404, 'Course not found');
    const enrollments = await Enrollment.find({ course: course._id }).populate('student');
    res.json(enrollments
      .filter((enrollment) => enrollment.student)
      .map((enrollment) => normalizeStudent(enrollment.student)));
  } catch (error) { next(error); }
});

app.use((error, req, res, next) => {
  if (error?.code === 11000) {
    return sendError(res, 409, 'A record with this ID already exists');
  }
  if (error?.name === 'ValidationError') {
    return sendError(res, 400, Object.values(error.errors).map((item) => item.message).join(', '));
  }
  if (error?.name === 'CastError') {
    return sendError(res, 400, 'Invalid record ID');
  }
  console.error(error);
  sendError(res, 500, 'Internal server error');
});

const frontendDist = path.join(__dirname, '..', 'frontend', 'dist');
app.use(express.static(frontendDist));
app.use((req, res, next) => {
  if (req.path.startsWith('/api/') || ['/find-student', '/delete-student', '/add-student'].includes(req.path)) return next();
  res.sendFile(path.join(frontendDist, 'index.html'), (error) => {
    if (error) next(error);
  });
});

const PORT = Number(process.env.PORT || 3000);
const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/cis3339_homework1';

async function start() {
  try {
    await mongoose.connect(mongoUri);
    await Promise.all([Student.createIndexes(), Course.createIndexes(), Enrollment.createIndexes()]);
    app.listen(PORT, () => {
      console.log(`Application running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start application:', error.message);
    process.exit(1);
  }
}

start();
