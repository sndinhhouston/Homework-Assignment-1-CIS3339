# CIS 3339 Homework 1: Student Management System

A full-stack Vue 3 and MongoDB application for managing students, courses, and enrollments.

## Requirements

- Node.js 18 or newer
- npm
- MongoDB Community Edition running locally
- Windows, macOS, or Linux

## Environment

The submitted `.env` file contains the local database configuration:

```text
MONGODB_URI=mongodb://127.0.0.1:27017/cis3339_homework1
PORT=3000
```

No cloud account or database credentials are required. MongoDB must be running before the application starts. On a typical Windows installation, MongoDB can be started from the MongoDB service or by running `mongod` from a MongoDB Community Edition installation. The application creates the database, collections, and indexes automatically on first use.

## Install

From the repository root:

```bash
npm install
```

This installs both frontend and backend dependencies.

## Build and Run Production

From the repository root:

```bash
npm run build
npm start
```

Open http://localhost:3000 in a browser. Express serves both the Vue production build and the REST API from this address.

If port 3000 is already in use, change `PORT` in `.env`, rebuild is not required, and restart the server.

## Development

Start MongoDB and run the backend:

```bash
npm --prefix backend start
```

In another terminal, run the Vue development server:

```bash
npm --prefix frontend run dev
```

Development normally uses http://localhost:5173. API requests are proxied to the Express server on port 3000.

## Features

- Vue 3 Composition API, Vue Router, and Pinia
- Add, search, list, and delete students
- Add, list, and delete courses
- Enroll students in courses and view course rosters
- MongoDB persistence with unique student IDs, course IDs, and enrollment pairs
- Cascading enrollment deletion when a student or course is deleted
