require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Leave = require('./models/Leave');
const Attendance = require('./models/Attendance');
const Announcement = require('./models/Announcement');
const Training = require('./models/Training');

function daysOffset(offset) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d;
}

function formatDateYMD(date) {
  return date.toISOString().split('T')[0];
}

async function seed() {
  try {
    await connectDB();
    console.log('Connected to MongoDB. Clearing existing data...');

    await Promise.all([
      User.deleteMany({}),
      Leave.deleteMany({}),
      Attendance.deleteMany({}),
      Announcement.deleteMany({}),
      Training.deleteMany({}),
    ]);

    const usersData = [
      {
        name: 'Elena Vance',
        email: 'hr@staffsync.com',
        password: 'password123',
        role: 'hr',
        department: 'Human Resources',
        designation: 'HR Director',
        phone: '+1-555-0101',
        address: '100 Corporate Plaza, Suite 400, New York, NY',
        emergencyContact: 'Marcus Vance (+1-555-0199)',
        skills: ['Talent Acquisition', 'HR Policy', 'Employee Relations', 'Compliance'],
        joinDate: new Date('2021-03-15'),
      },
      {
        name: 'Marcus Sterling',
        email: 'manager@staffsync.com',
        password: 'password123',
        role: 'manager',
        department: 'Engineering',
        designation: 'Engineering Manager',
        phone: '+1-555-0102',
        address: '240 Tech Park Ave, Austin, TX',
        emergencyContact: 'Clara Sterling (+1-555-0188)',
        skills: ['System Architecture', 'Agile Leadership', 'Node.js', 'Mentoring'],
        joinDate: new Date('2021-08-01'),
      },
      {
        name: 'Aria Chen',
        email: 'employee@staffsync.com',
        password: 'password123',
        role: 'employee',
        department: 'Engineering',
        designation: 'Full Stack Developer',
        phone: '+1-555-0103',
        address: '45 Market Street, Apt 12B, San Francisco, CA',
        emergencyContact: 'David Chen (+1-555-0177)',
        skills: ['React', 'Node.js', 'MongoDB', 'Bootstrap'],
        joinDate: new Date('2023-01-10'),
      },
      {
        name: 'Liam O’Connor',
        email: 'liam.oconnor@staffsync.com',
        password: 'password123',
        role: 'employee',
        department: 'Design',
        designation: 'Senior UI/UX Designer',
        phone: '+1-555-0104',
        address: '78 Pine Street, Seattle, WA',
        emergencyContact: 'Nora O’Connor (+1-555-0166)',
        skills: ['Figma', 'Design Systems', 'Prototyping'],
        joinDate: new Date('2022-05-20'),
      },
      {
        name: 'Sophia Patel',
        email: 'sophia.patel@staffsync.com',
        password: 'password123',
        role: 'employee',
        department: 'Marketing',
        designation: 'Growth Marketing Lead',
        phone: '+1-555-0105',
        address: '310 Michigan Ave, Chicago, IL',
        emergencyContact: 'Rohan Patel (+1-555-0155)',
        skills: ['SEO', 'Content Strategy', 'Analytics'],
        joinDate: new Date('2022-11-03'),
      },
      {
        name: 'Noah Kim',
        email: 'noah.kim@staffsync.com',
        password: 'password123',
        role: 'employee',
        department: 'Engineering',
        designation: 'DevOps Engineer',
        phone: '+1-555-0106',
        address: '890 Broadway, Denver, CO',
        emergencyContact: 'Grace Kim (+1-555-0144)',
        skills: ['Docker', 'Kubernetes', 'AWS', 'CI/CD'],
        joinDate: new Date('2023-06-12'),
      },
      {
        name: 'Isabella Rossi',
        email: 'isabella.rossi@staffsync.com',
        password: 'password123',
        role: 'employee',
        department: 'Finance',
        designation: 'Financial Analyst',
        phone: '+1-555-0107',
        address: '150 Beacon St, Boston, MA',
        emergencyContact: 'Marco Rossi (+1-555-0133)',
        skills: ['Financial Modeling', 'Excel', 'Forecasting'],
        joinDate: new Date('2023-09-01'),
      },
      {
        name: 'Ethan Brooks',
        email: 'ethan.brooks@staffsync.com',
        password: 'password123',
        role: 'employee',
        department: 'Sales',
        designation: 'Account Executive',
        phone: '+1-555-0108',
        address: '520 Peachtree St, Atlanta, GA',
        emergencyContact: 'Hannah Brooks (+1-555-0122)',
        skills: ['Enterprise Sales', 'CRM', 'Negotiation'],
        joinDate: new Date('2024-01-15'),
      },
    ];

    const createdUsers = [];
    for (const u of usersData) {
      const user = await User.create(u);
      createdUsers.push(user);
    }

    const [hr, manager, employee, liam, sophia, noah, isabella, ethan] = createdUsers;

    // Seed Leave Requests
    await Leave.insertMany([
      {
        employee: employee._id,
        leaveType: 'Casual',
        startDate: daysOffset(5),
        endDate: daysOffset(7),
        reason: 'Family wedding out of town',
        status: 'Pending',
      },
      {
        employee: liam._id,
        leaveType: 'Sick',
        startDate: daysOffset(-3),
        endDate: daysOffset(-2),
        reason: 'Seasonal flu and recovery',
        status: 'Approved',
        remarks: 'Get well soon, Liam!',
        reviewedBy: manager._id,
        reviewedAt: daysOffset(-3),
      },
      {
        employee: sophia._id,
        leaveType: 'Earned',
        startDate: daysOffset(14),
        endDate: daysOffset(18),
        reason: 'Annual vacation trip',
        status: 'Pending',
      },
      {
        employee: noah._id,
        leaveType: 'Casual',
        startDate: daysOffset(-10),
        endDate: daysOffset(-9),
        reason: 'Personal errands',
        status: 'Rejected',
        remarks: 'Critical production deployment window; please reschedule.',
        reviewedBy: hr._id,
        reviewedAt: daysOffset(-11),
      },
    ]);

    // Seed Attendance Logs (today and yesterday)
    const todayStr = formatDateYMD(new Date());
    const yesterdayStr = formatDateYMD(daysOffset(-1));

    const makeTime = (dateObj, hour, minute) => {
      const d = new Date(dateObj);
      d.setHours(hour, minute, 0, 0);
      return d;
    };

    await Attendance.insertMany([
      {
        employee: hr._id,
        date: todayStr,
        checkIn: makeTime(new Date(), 8, 55),
        status: 'Present',
      },
      {
        employee: manager._id,
        date: todayStr,
        checkIn: makeTime(new Date(), 9, 5),
        status: 'Present',
      },
      {
        employee: liam._id,
        date: todayStr,
        checkIn: makeTime(new Date(), 9, 15),
        status: 'Present',
      },
      {
        employee: noah._id,
        date: todayStr,
        checkIn: makeTime(new Date(), 8, 45),
        status: 'Present',
      },
      {
        employee: employee._id,
        date: yesterdayStr,
        checkIn: makeTime(daysOffset(-1), 9, 0),
        checkOut: makeTime(daysOffset(-1), 17, 30),
        totalHours: 8.5,
        status: 'Present',
      },
      {
        employee: sophia._id,
        date: yesterdayStr,
        checkIn: makeTime(daysOffset(-1), 9, 20),
        checkOut: makeTime(daysOffset(-1), 18, 0),
        totalHours: 8.67,
        status: 'Present',
      },
      {
        employee: isabella._id,
        date: yesterdayStr,
        checkIn: makeTime(daysOffset(-1), 9, 10),
        checkOut: makeTime(daysOffset(-1), 13, 0),
        totalHours: 3.83,
        status: 'Half-Day',
      },
    ]);

    // Seed 3 Company Announcements
    await Announcement.insertMany([
      {
        title: 'Q1 Town Hall & Product Roadmap Review',
        content:
          'Join us this Friday at 3:00 PM EST in the Main Auditorium (or via Zoom) for our quarterly company town hall covering Q1 milestones, engineering roadmap, and team recognition awards.',
        category: 'Event',
        author: hr._id,
      },
      {
        title: 'Updated Hybrid Work & Wellness Stipend Policy',
        content:
          'Effective next month, all full-time employees are eligible for an expanded \$150/month wellness and home-office stipend. Please review the updated handbook in the HR portal.',
        category: 'Policy',
        author: hr._id,
      },
      {
        title: 'Annual Security & Compliance Training Deadline',
        content:
          'Reminder to complete your mandatory cybersecurity awareness module before the end of this month. Reach out to IT or HR if you need assistance.',
        category: 'Urgent',
        author: hr._id,
      },
    ]);

    // Seed 3 Training Programs
    await Training.insertMany([
      {
        title: 'Modern Cloud Architecture & Microservices',
        description:
          'Hands-on workshop covering containerization, event-driven patterns, and resilient API design.',
        instructor: 'Marcus Sterling',
        startDate: daysOffset(-2),
        endDate: daysOffset(5),
        status: 'Ongoing',
        enrolledEmployees: [employee._id, noah._id],
        createdBy: manager._id,
      },
      {
        title: 'Leadership & Effective Team Communication',
        description:
          'Interactive seminar focused on cross-functional collaboration, feedback frameworks, and stakeholder alignment.',
        instructor: 'Elena Vance',
        startDate: daysOffset(10),
        endDate: daysOffset(12),
        status: 'Upcoming',
        enrolledEmployees: [employee._id, liam._id, sophia._id],
        createdBy: manager._id,
      },
      {
        title: 'UI Accessibility & Design Systems Fundamentals',
        description:
          'WCAG 2.2 compliance, keyboard navigation patterns, and reusable component tokens.',
        instructor: 'Liam O’Connor',
        startDate: daysOffset(-20),
        endDate: daysOffset(-15),
        status: 'Completed',
        enrolledEmployees: [employee._id, ethan._id],
        createdBy: manager._id,
      },
    ]);

    console.log('Seed completed successfully!');
    console.log('Demo Accounts (password: password123):');
    console.log('  HR:       hr@staffsync.com');
    console.log('  Manager:  manager@staffsync.com');
    console.log('  Employee: employee@staffsync.com');
    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
}

seed();
