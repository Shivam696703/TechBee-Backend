const ExcelJS = require('exceljs');
const nodemailer = require('nodemailer');
const User = require('../models/User');
const Course = require('../models/Course');
const Session = require('../models/Session');

const RECIPIENT = process.env.REPORT_RECIPIENT || 'shivammathapati896@gmail.com';

// ── Helper: style a header row ──────────────────────────────────
const styleHeader = (row, color = 'FF1C1C1F') => {
  row.eachCell((cell) => {
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: color } };
    cell.font = { bold: true, color: { argb: 'FFF2F2F4' }, size: 11 };
    cell.alignment = { vertical: 'middle', horizontal: 'left', wrapText: true };
    cell.border = {
      bottom: { style: 'thin', color: { argb: 'FF2E2E2E' } },
    };
  });
  row.height = 22;
};

// ── Helper: style a data row ────────────────────────────────────
const styleData = (row, even) => {
  row.eachCell((cell) => {
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: even ? 'FF0D0D0D' : 'FF111111' } };
    cell.font = { color: { argb: 'FFC8C8CC' }, size: 10 };
    cell.alignment = { vertical: 'middle', wrapText: true };
  });
  row.height = 18;
};

// ── Build the Excel workbook ─────────────────────────────────────
const buildWorkbook = async () => {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'TechBee Platform';
  wb.created = new Date();

  // ── Sheet 1: Students ──────────────────────────────────────────
  const students = await User.find({ role: 'student' })
    .populate('enrolledCourses', 'title')
    .lean();

  const ws1 = wb.addWorksheet('Students', { properties: { tabColor: { argb: 'FFC9C5F0' } } });
  ws1.columns = [
    { header: '#',            key: 'idx',      width: 6  },
    { header: 'Name',         key: 'name',     width: 22 },
    { header: 'Username',     key: 'username', width: 20 },
    { header: 'Email',        key: 'email',    width: 28 },
    { header: 'Phone',        key: 'phone',    width: 16 },
    { header: 'City',         key: 'city',     width: 16 },
    { header: 'Status',       key: 'status',   width: 12 },
    { header: 'Enrolled Courses', key: 'courses', width: 40 },
    { header: 'Enrolled Count',   key: 'count',   width: 14 },
    { header: 'Joined',       key: 'joined',   width: 18 },
  ];
  styleHeader(ws1.getRow(1), 'FF1A1A2E');

  students.forEach((s, i) => {
    const row = ws1.addRow({
      idx: i + 1,
      name: s.name,
      username: s.username,
      email: s.email || '—',
      phone: s.phone || '—',
      city: s.city || '—',
      status: s.isActive ? 'Active' : 'Inactive',
      courses: s.enrolledCourses.map((c) => c.title).join(', ') || 'None',
      count: s.enrolledCourses.length,
      joined: new Date(s.createdAt).toLocaleDateString('en-IN'),
    });
    styleData(row, i % 2 === 0);
  });

  // ── Sheet 2: Courses ──────────────────────────────────────────
  const courses = await Course.find().populate('createdBy', 'name').lean();
  const allSessions = await Session.find().lean();

  const ws2 = wb.addWorksheet('Courses', { properties: { tabColor: { argb: 'FF7EE8B8' } } });
  ws2.columns = [
    { header: '#',              key: 'idx',        width: 6  },
    { header: 'Course Title',   key: 'title',      width: 28 },
    { header: 'Category',       key: 'category',   width: 16 },
    { header: 'Level',          key: 'level',      width: 14 },
    { header: 'Status',         key: 'status',     width: 12 },
    { header: 'Sections',       key: 'sections',   width: 10 },
    { header: 'Total Lessons',  key: 'lessons',    width: 13 },
    { header: 'Completed Lessons', key: 'done',    width: 18 },
    { header: '% Complete',     key: 'pct',        width: 13 },
    { header: 'Total Sessions', key: 'sessions',   width: 14 },
    { header: 'Recorded Sessions', key: 'recorded', width: 17 },
    { header: 'Live Sessions',  key: 'live',       width: 14 },
    { header: 'Enrolled Students', key: 'enrolled', width: 17 },
    { header: 'Start Date',     key: 'start',      width: 14 },
    { header: 'End Date',       key: 'end',        width: 14 },
    { header: 'Duration (mo)',  key: 'duration',   width: 14 },
    { header: 'Created By',     key: 'creator',    width: 16 },
  ];
  styleHeader(ws2.getRow(1), 'FF0D1B0D');

  // Count enrolled students per course
  const enrolledMap = {};
  students.forEach((s) => {
    s.enrolledCourses.forEach((c) => {
      enrolledMap[c._id?.toString() || c.toString()] =
        (enrolledMap[c._id?.toString() || c.toString()] || 0) + 1;
    });
  });

  courses.forEach((c, i) => {
    const totalLessons = c.sections.reduce((a, s) => a + s.lessons.length, 0);
    const doneLessons = c.sections.reduce(
      (a, s) => a + s.lessons.filter((l) => l.isCompleted).length, 0
    );
    const pct = totalLessons > 0 ? Math.round((doneLessons / totalLessons) * 100) : 0;
    const courseSessions = allSessions.filter((se) => se.course?.toString() === c._id.toString());
    const recorded = courseSessions.filter((se) => se.recordingUrl).length;
    const live = courseSessions.filter((se) => se.status === 'live').length;

    const row = ws2.addRow({
      idx: i + 1,
      title: c.title,
      category: c.category || '—',
      level: c.level,
      status: c.isPublished ? 'Published' : 'Draft',
      sections: c.sections.length,
      lessons: totalLessons,
      done: doneLessons,
      pct: `${pct}%`,
      sessions: courseSessions.length,
      recorded,
      live,
      enrolled: enrolledMap[c._id.toString()] || 0,
      start: c.timeline?.startDate ? new Date(c.timeline.startDate).toLocaleDateString('en-IN') : '—',
      end: c.timeline?.endDate ? new Date(c.timeline.endDate).toLocaleDateString('en-IN') : '—',
      duration: c.timeline?.durationMonths || '—',
      creator: c.createdBy?.name || '—',
    });
    styleData(row, i % 2 === 0);
  });

  // ── Sheet 3: Sessions ─────────────────────────────────────────
  const sessions = await Session.find().populate('course', 'title').lean();
  const ws3 = wb.addWorksheet('Sessions', { properties: { tabColor: { argb: 'FF9DC2F5' } } });
  ws3.columns = [
    { header: '#',          key: 'idx',      width: 6  },
    { header: 'Session',    key: 'title',    width: 30 },
    { header: 'Course',     key: 'course',   width: 28 },
    { header: 'Section',    key: 'section',  width: 22 },
    { header: 'Scheduled',  key: 'date',     width: 20 },
    { header: 'Duration',   key: 'duration', width: 13 },
    { header: 'Platform',   key: 'platform', width: 14 },
    { header: 'Status',     key: 'status',   width: 14 },
    { header: 'Recording',  key: 'rec',      width: 14 },
    { header: 'Meet Link',  key: 'link',     width: 40 },
  ];
  styleHeader(ws3.getRow(1), 'FF0D0D1B');

  sessions.forEach((s, i) => {
    const row = ws3.addRow({
      idx: i + 1,
      title: s.title,
      course: s.course?.title || '—',
      section: s.sectionTitle || '—',
      date: new Date(s.scheduledAt).toLocaleString('en-IN'),
      duration: `${s.durationMinutes} min`,
      platform: (s.meetingPlatform || '').replace('_', ' '),
      status: s.status,
      rec: s.recordingUrl ? 'Yes' : 'No',
      link: s.meetingLink || '—',
    });
    styleData(row, i % 2 === 0);
  });

  // ── Sheet 4: Enquiries / Leads ────────────────────────────────
  const Lead = require('../models/Lead');
  const leads = await Lead.find().lean();
  const ws4 = wb.addWorksheet('Enquiries', { properties: { tabColor: { argb: 'FFF2A0A0' } } });
  ws4.columns = [
    { header: '#',          key: 'idx',     width: 6  },
    { header: 'Name',       key: 'name',    width: 22 },
    { header: 'Phone',      key: 'phone',   width: 16 },
    { header: 'Email',      key: 'email',   width: 28 },
    { header: 'City',       key: 'city',    width: 16 },
    { header: 'Education',  key: 'edu',     width: 16 },
    { header: 'Type',       key: 'type',    width: 20 },
    { header: 'Interested In', key: 'course', width: 28 },
    { header: 'Status',     key: 'status',  width: 16 },
    { header: 'Notes',      key: 'notes',   width: 36 },
    { header: 'Submitted',  key: 'date',    width: 18 },
  ];
  styleHeader(ws4.getRow(1), 'FF1B0D0D');

  leads.forEach((l, i) => {
    const row = ws4.addRow({
      idx: i + 1,
      name: l.name,
      phone: l.phone,
      email: l.email || '—',
      city: l.city || '—',
      edu: l.education || '—',
      type: (l.studentType || '—').replace('_', ' '),
      course: l.interestedCourse || '—',
      status: l.status,
      notes: l.adminNotes || '—',
      date: new Date(l.createdAt).toLocaleDateString('en-IN'),
    });
    styleData(row, i % 2 === 0);
  });

  return wb;
};

// ── Email via nodemailer ─────────────────────────────────────────
const sendEmail = async (wb) => {
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  const buffer = await wb.xlsx.writeBuffer();

  const now = new Date();
  const dateStr = now.toLocaleDateString('en-IN').replace(/\//g, '-');
  const timeStr = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

  await transporter.sendMail({
    from: `"TechBee Reports" <${process.env.EMAIL_USER}>`,
    to: RECIPIENT,
    subject: `TechBee Platform Report — ${dateStr} ${timeStr}`,
    html: `
      <div style="font-family: Inter, sans-serif; max-width: 500px; color: #222;">
        <h2 style="margin-bottom: 8px;">TechBee Platform Report</h2>
        <p style="color:#555; margin-bottom: 16px;">Generated on ${dateStr} at ${timeStr}</p>
        <p>Please find the attached Excel report containing:</p>
        <ul style="line-height: 2;">
          <li><b>Students</b> — all enrolled students and course access</li>
          <li><b>Courses</b> — running courses, completion %, sessions breakdown</li>
          <li><b>Sessions</b> — all live classes and recordings</li>
          <li><b>Enquiries</b> — all lead/contact form submissions</li>
        </ul>
        <p style="color:#888; font-size: 12px; margin-top: 24px;">Sent automatically from TechBee admin panel.</p>
      </div>
    `,
    attachments: [
      {
        filename: `techbee-report-${dateStr}.xlsx`,
        content: buffer,
        contentType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      },
    ],
  });
};

// ── Controller ──────────────────────────────────────────────────
// @desc   Generate full Excel report and email to owner
// @route  POST /api/reports/send
// @access Admin
const sendReport = async (req, res) => {
  const wb = await buildWorkbook();
  await sendEmail(wb);
  res.json({ message: `Report sent to ${RECIPIENT}` });
};

// @desc   Download report directly (optional — backup if email fails)
// @route  GET /api/reports/download
// @access Admin
const downloadReport = async (req, res) => {
  const wb = await buildWorkbook();
  const now = new Date();
  const dateStr = now.toLocaleDateString('en-IN').replace(/\//g, '-');

  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', `attachment; filename="nexora-report-${dateStr}.xlsx"`);
  await wb.xlsx.write(res);
  res.end();
};

module.exports = { sendReport, downloadReport };
