/**
 * EMS Local Development Server
 * Serves static frontend + provides mock API endpoints
 * Run: node server.js
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const PORT = 8080;
const FRONTEND_DIR = path.join(__dirname, 'frontend');

// MIME types for static files
const MIME_TYPES = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
};

// Mock data store
let mockData = {
  users: [
    { id: 1, email: 'admin@ems.com', name: 'Admin User', role: 'ADMIN', enabled: true, password: 'Admin@123' },
    { id: 2, email: 'hr@ems.com', name: 'HR Manager', role: 'HR_MANAGER', enabled: true, password: 'Hr@123' },
  ],
  employees: [
    { id: 1, employeeId: 'EMS-001', firstName: 'Priya', lastName: 'Sharma', email: 'priya.sharma@ems.com', phone: '+91 98765 43210', dob: '1992-05-15', gender: 'FEMALE', designation: 'Senior Software Engineer', employmentType: 'FULL_TIME', joinDate: '2023-01-15', status: 'ACTIVE', salary: 900000, departmentId: 1, departmentName: 'Engineering', managerId: 4, managerName: 'Vikram Nair', emergencyContactName: 'Father', emergencyContactPhone: '+91 99999 88888', createdAt: '2023-01-15T00:00:00' },
    { id: 2, employeeId: 'EMS-002', firstName: 'Rahul', lastName: 'Mehta', email: 'rahul.mehta@ems.com', phone: '+91 91234 56789', dob: '1988-08-22', gender: 'MALE', designation: 'Marketing Manager', employmentType: 'FULL_TIME', joinDate: '2023-03-20', status: 'ACTIVE', salary: 850000, departmentId: 2, departmentName: 'Marketing', managerId: null, managerName: null, emergencyContactName: null, emergencyContactPhone: null, createdAt: '2023-03-20T00:00:00' },
    { id: 3, employeeId: 'EMS-003', firstName: 'Ananya', lastName: 'Reddy', email: 'ananya.reddy@ems.com', phone: '+91 87654 32109', dob: '1994-11-30', gender: 'FEMALE', designation: 'Financial Analyst', employmentType: 'FULL_TIME', joinDate: '2023-05-01', status: 'ACTIVE', salary: 780000, departmentId: 3, departmentName: 'Finance', managerId: null, managerName: null, createdAt: '2023-05-01T00:00:00' },
    { id: 4, employeeId: 'EMS-004', firstName: 'Vikram', lastName: 'Nair', email: 'vikram.nair@ems.com', phone: '+91 99887 65432', dob: '1985-03-10', gender: 'MALE', designation: 'Tech Lead', employmentType: 'FULL_TIME', joinDate: '2022-11-10', status: 'ACTIVE', salary: 1200000, departmentId: 1, departmentName: 'Engineering', managerId: null, managerName: null, createdAt: '2022-11-10T00:00:00' },
    { id: 5, employeeId: 'EMS-005', firstName: 'Sneha', lastName: 'Kapoor', email: 'sneha.kapoor@ems.com', phone: '+91 76543 21098', dob: '1990-07-18', gender: 'FEMALE', designation: 'HR Specialist', employmentType: 'FULL_TIME', joinDate: '2024-01-08', status: 'ACTIVE', salary: 720000, departmentId: 4, departmentName: 'HR', managerId: null, managerName: null, createdAt: '2024-01-08T00:00:00' },
    { id: 6, employeeId: 'EMS-006', firstName: 'Arjun', lastName: 'Kumar', email: 'arjun.kumar@ems.com', phone: '+91 65432 10987', dob: '1991-12-05', gender: 'MALE', designation: 'Sales Executive', employmentType: 'FULL_TIME', joinDate: '2023-08-14', status: 'INACTIVE', salary: 650000, departmentId: 5, departmentName: 'Sales', managerId: null, managerName: null, createdAt: '2023-08-14T00:00:00' },
    { id: 7, employeeId: 'EMS-007', firstName: 'Divya', lastName: 'Singh', email: 'divya.singh@ems.com', phone: '+91 54321 09876', dob: '1995-02-28', gender: 'FEMALE', designation: 'Frontend Developer', employmentType: 'FULL_TIME', joinDate: '2024-02-20', status: 'ACTIVE', salary: 850000, departmentId: 1, departmentName: 'Engineering', managerId: 4, managerName: 'Vikram Nair', createdAt: '2024-02-20T00:00:00' },
    { id: 8, employeeId: 'EMS-008', firstName: 'Kiran', lastName: 'Patel', email: 'kiran.patel@ems.com', phone: '+91 43210 98765', dob: '1987-09-14', gender: 'MALE', designation: 'Operations Manager', employmentType: 'FULL_TIME', joinDate: '2022-07-05', status: 'ACTIVE', salary: 950000, departmentId: 6, departmentName: 'Operations', managerId: null, managerName: null, createdAt: '2022-07-05T00:00:00' },
    { id: 9, employeeId: 'EMS-009', firstName: 'Meera', lastName: 'Iyer', email: 'meera.iyer@ems.com', phone: '+91 32109 87654', dob: '1993-04-22', gender: 'FEMALE', designation: 'Senior Accountant', employmentType: 'FULL_TIME', joinDate: '2023-10-30', status: 'ACTIVE', salary: 800000, departmentId: 3, departmentName: 'Finance', managerId: null, managerName: null, createdAt: '2023-10-30T00:00:00' },
    { id: 10, employeeId: 'EMS-010', firstName: 'Suresh', lastName: 'Krishnan', email: 'suresh.krishnan@ems.com', phone: '+91 21098 76543', dob: '1989-06-08', gender: 'MALE', designation: 'Content Strategist', employmentType: 'FULL_TIME', joinDate: '2024-04-12', status: 'ACTIVE', salary: 700000, departmentId: 2, departmentName: 'Marketing', managerId: null, managerName: null, createdAt: '2024-04-12T00:00:00' },
    { id: 11, employeeId: 'EMS-011', firstName: 'Pooja', lastName: 'Gupta', email: 'pooja.gupta@ems.com', phone: '+91 11234 56789', dob: '1996-01-17', gender: 'FEMALE', designation: 'Junior Developer', employmentType: 'FULL_TIME', joinDate: '2025-01-06', status: 'ACTIVE', salary: 600000, departmentId: 1, departmentName: 'Engineering', managerId: 4, managerName: 'Vikram Nair', createdAt: '2025-01-06T00:00:00' },
    { id: 12, employeeId: 'EMS-012', firstName: 'Ravi', lastName: 'Verma', email: 'ravi.verma@ems.com', phone: '+91 99123 45678', dob: '1986-10-25', gender: 'MALE', designation: 'Research Engineer', employmentType: 'FULL_TIME', joinDate: '2022-04-18', status: 'ACTIVE', salary: 1100000, departmentId: 11, departmentName: 'Research & Dev', managerId: null, managerName: null, createdAt: '2022-04-18T00:00:00' },
  ],
  departments: [
    { id: 1, name: 'Engineering', head: 'Vikram Nair', location: 'Hyderabad', description: 'Core product development, backend, frontend and DevOps infrastructure.', status: 'ACTIVE', employeeCount: 3, createdAt: '2023-01-01T00:00:00' },
    { id: 2, name: 'Marketing', head: 'Rahul Mehta', location: 'Mumbai', description: 'Brand management, digital marketing, content strategy and campaigns.', status: 'ACTIVE', employeeCount: 2, createdAt: '2023-01-01T00:00:00' },
    { id: 3, name: 'Finance', head: 'Meera Iyer', location: 'Bangalore', description: 'Accounting, budgeting, financial reporting and compliance.', status: 'ACTIVE', employeeCount: 2, createdAt: '2023-01-01T00:00:00' },
    { id: 4, name: 'HR', head: 'Sneha Kapoor', location: 'Hyderabad', description: 'Talent acquisition, onboarding, employee relations and benefits.', status: 'ACTIVE', employeeCount: 1, createdAt: '2023-01-01T00:00:00' },
    { id: 5, name: 'Sales', head: 'Arjun Kumar', location: 'Delhi', description: 'B2B enterprise sales, key account management and revenue growth.', status: 'ACTIVE', employeeCount: 1, createdAt: '2023-01-01T00:00:00' },
    { id: 6, name: 'Operations', head: 'Kiran Patel', location: 'Pune', description: 'Supply chain, logistics, vendor management and facilities.', status: 'ACTIVE', employeeCount: 1, createdAt: '2023-01-01T00:00:00' },
    { id: 7, name: 'IT', head: 'Suresh Krishnan', location: 'Hyderabad', description: 'IT infrastructure, security, internal tools and support.', status: 'ACTIVE', employeeCount: 0, createdAt: '2023-01-01T00:00:00' },
    { id: 8, name: 'Legal', head: 'Ananya Reddy', location: 'Mumbai', description: 'Corporate legal, contracts, compliance and regulatory affairs.', status: 'ACTIVE', employeeCount: 0, createdAt: '2023-01-01T00:00:00' },
    { id: 9, name: 'Product', head: 'Divya Singh', location: 'Bangalore', description: 'Product management, roadmap planning and UX strategy.', status: 'ACTIVE', employeeCount: 0, createdAt: '2023-01-01T00:00:00' },
    { id: 10, name: 'Customer Success', head: 'Priya Sharma', location: 'Hyderabad', description: 'Client onboarding, support, retention and success management.', status: 'ACTIVE', employeeCount: 0, createdAt: '2023-01-01T00:00:00' },
    { id: 11, name: 'Research & Dev', head: 'Ravi Verma', location: 'Bangalore', description: 'Applied research, innovation and proof-of-concept development.', status: 'ACTIVE', employeeCount: 1, createdAt: '2023-01-01T00:00:00' },
    { id: 12, name: 'Administration', head: 'Pooja Gupta', location: 'Hyderabad', description: 'Office management, executive support and administrative operations.', status: 'ACTIVE', employeeCount: 0, createdAt: '2023-01-01T00:00:00' },
  ],
  leaves: [
    { id: 1, employeeId: 2, employeeFirstName: 'Rahul', employeeLastName: 'Mehta', employeeDesignation: 'Marketing Manager', departmentName: 'Marketing', leaveType: 'CASUAL', startDate: '2025-07-01', endDate: '2025-07-03', reason: 'Family function attendance.', status: 'PENDING', rejectionReason: null, approverNote: null, approvedAt: null, appliedOn: '2025-06-25T00:00:00' },
    { id: 2, employeeId: 5, employeeFirstName: 'Sneha', employeeLastName: 'Kapoor', employeeDesignation: 'HR Specialist', departmentName: 'HR', leaveType: 'SICK', startDate: '2025-06-28', endDate: '2025-06-30', reason: 'Fever and cold, doctor advised rest.', status: 'PENDING', rejectionReason: null, approverNote: null, approvedAt: null, appliedOn: '2025-06-27T00:00:00' },
    { id: 3, employeeId: 6, employeeFirstName: 'Arjun', employeeLastName: 'Kumar', employeeDesignation: 'Sales Executive', departmentName: 'Sales', leaveType: 'ANNUAL', startDate: '2025-07-10', endDate: '2025-07-18', reason: 'Annual family vacation.', status: 'PENDING', rejectionReason: null, approverNote: null, approvedAt: null, appliedOn: '2025-06-20T00:00:00' },
    { id: 4, employeeId: 1, employeeFirstName: 'Priya', employeeLastName: 'Sharma', employeeDesignation: 'Senior Software Engineer', departmentName: 'Engineering', leaveType: 'CASUAL', startDate: '2025-06-20', endDate: '2025-06-21', reason: 'Personal work.', status: 'APPROVED', rejectionReason: null, approverNote: 'Approved. Enjoy!', approvedAt: '2025-06-20T00:00:00', appliedOn: '2025-06-18T00:00:00' },
    { id: 5, employeeId: 7, employeeFirstName: 'Divya', employeeLastName: 'Singh', employeeDesignation: 'Frontend Developer', departmentName: 'Engineering', leaveType: 'SICK', startDate: '2025-06-15', endDate: '2025-06-16', reason: 'Not feeling well.', status: 'APPROVED', rejectionReason: null, approverNote: 'Take care.', approvedAt: '2025-06-15T00:00:00', appliedOn: '2025-06-14T00:00:00' },
    { id: 6, employeeId: 9, employeeFirstName: 'Meera', employeeLastName: 'Iyer', employeeDesignation: 'Senior Accountant', departmentName: 'Finance', leaveType: 'CASUAL', startDate: '2025-05-22', endDate: '2025-05-23', reason: 'Festival holiday.', status: 'APPROVED', rejectionReason: null, approverNote: null, approvedAt: '2025-05-22T00:00:00', appliedOn: '2025-05-20T00:00:00' },
    { id: 7, employeeId: 8, employeeFirstName: 'Kiran', employeeLastName: 'Patel', employeeDesignation: 'Operations Manager', departmentName: 'Operations', leaveType: 'UNPAID', startDate: '2025-06-10', endDate: '2025-06-12', reason: 'Personal reasons.', status: 'REJECTED', rejectionReason: 'Insufficient leave balance and critical project deadline.', approverNote: null, approvedAt: '2025-06-10T00:00:00', appliedOn: '2025-06-08T00:00:00' },
  ],
  nextId: { employees: 13, departments: 13, leaves: 8 },
};

let activeTokens = new Set();
let currentUser = null;

function json(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  });
  res.end(JSON.stringify(data));
}

function sendFile(res, filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Not found');
      return;
    }
    res.writeHead(200, {
      'Content-Type': contentType,
      'Access-Control-Allow-Origin': '*',
    });
    res.end(data);
  });
}

function getBody(req) {
  return new Promise((resolve) => {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      try { resolve(JSON.parse(body)); } catch { resolve({}); }
    });
  });
}

function checkAuth(req) {
  const auth = req.headers['authorization'] || '';
  return auth.startsWith('Bearer ') && activeTokens.has(auth.slice(7));
}

function getUserFromToken(req) {
  const auth = req.headers['authorization'] || '';
  if (!auth.startsWith('Bearer ')) return null;
  return currentUser;
}

function simpleToken() {
  return 'mock-' + Math.random().toString(36).substring(2) + Date.now().toString(36);
}

const server = http.createServer(async (req, res) => {
  const parsed = url.parse(req.url, true);
  const pathname = parsed.pathname;
  const method = req.method;

  // CORS preflight
  if (method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    });
    res.end();
    return;
  }

  // API routes (includes /api/* and /actuator/*)
  if (pathname.startsWith('/api/') || pathname.startsWith('/actuator/')) {
    // Auth
    if (pathname === '/api/auth/login' && method === 'POST') {
      const body = await getBody(req);
      const user = mockData.users.find(u => u.email === body.email && u.password === body.password);
      if (user) {
        const token = simpleToken();
        activeTokens.add(token);
        currentUser = { ...user };
        delete currentUser.password;
        json(res, 200, {
          token,
          type: 'Bearer',
          userId: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        });
        return;
      }
      json(res, 401, { status: 401, error: 'Unauthorized', message: 'Invalid email or password', timestamp: new Date().toISOString() });
      return;
    }

    if (pathname === '/api/auth/me') {
      if (!checkAuth(req)) { json(res, 401, { status: 401, error: 'Unauthorized', message: 'Invalid token' }); return; }
      const u = currentUser || mockData.users[0];
      json(res, 200, { id: u.id, name: u.name, email: u.email, role: u.role });
      return;
    }

    if (pathname === '/api/auth/change-password' && method === 'POST') {
      if (!checkAuth(req)) { json(res, 401, { status: 401, error: 'Unauthorized' }); return; }
      json(res, 200, { message: 'Password updated successfully.' });
      return;
    }

    // Employees
    if (pathname === '/api/employees' && method === 'GET') {
      if (!checkAuth(req)) { json(res, 401, { status: 401, error: 'Unauthorized' }); return; }
      let result = [...mockData.employees];
      const q = parsed.query.q;
      const status = parsed.query.status;
      const deptId = parsed.query.departmentId;
      if (q) {
        const qLower = q.toLowerCase();
        result = result.filter(e =>
          (e.firstName + ' ' + e.lastName).toLowerCase().includes(qLower) ||
          e.email.toLowerCase().includes(qLower) ||
          e.employeeId.toLowerCase().includes(qLower)
        );
      }
      if (status) result = result.filter(e => e.status === status);
      if (deptId) result = result.filter(e => String(e.departmentId) === deptId);
      if (parsed.query.sortBy) {
        const sortBy = parsed.query.sortBy;
        result.sort((a, b) => {
          if (sortBy === 'firstName') return a.firstName.localeCompare(b.firstName);
          if (sortBy === 'joinDate') return new Date(b.joinDate) - new Date(a.joinDate);
          return 0;
        });
      }
      json(res, 200, result);
      return;
    }

    if (pathname === '/api/employees' && method === 'POST') {
      if (!checkAuth(req)) { json(res, 401, { status: 401, error: 'Unauthorized' }); return; }
      const body = await getBody(req);
      const id = mockData.nextId.employees++;
      const dept = mockData.departments.find(d => d.id === body.departmentId);
      const newEmp = {
        id,
        employeeId: body.employeeId || `EMS-${String(id).padStart(3, '0')}`,
        firstName: body.firstName,
        lastName: body.lastName,
        email: body.email,
        phone: body.phone,
        dob: body.dob,
        gender: body.gender,
        address: body.address,
        designation: body.designation,
        employmentType: body.employmentType || 'FULL_TIME',
        joinDate: body.joinDate,
        status: body.status || 'ACTIVE',
        salary: body.salary,
        departmentId: body.departmentId,
        departmentName: dept?.name || null,
        managerId: body.managerId,
        managerName: body.managerId ? mockData.employees.find(e => e.id === body.managerId)?.firstName + ' ' + mockData.employees.find(e => e.id === body.managerId)?.lastName : null,
        emergencyContactName: body.emergencyContactName,
        emergencyContactPhone: body.emergencyContactPhone,
        notes: body.notes,
        createdAt: new Date().toISOString(),
      };
      mockData.employees.push(newEmp);
      if (dept) dept.employeeCount++;
      json(res, 201, newEmp);
      return;
    }

    if (pathname === '/api/employees/stats' && method === 'GET') {
      if (!checkAuth(req)) { json(res, 401, { status: 401, error: 'Unauthorized' }); return; }
      const total = mockData.employees.length;
      const active = mockData.employees.filter(e => e.status === 'ACTIVE').length;
      json(res, 200, { total, active, inactive: total - active, newThisMonth: 1 });
      return;
    }

    if (pathname === '/api/employees/recent' && method === 'GET') {
      if (!checkAuth(req)) { json(res, 401, { status: 401, error: 'Unauthorized' }); return; }
      const recent = [...mockData.employees]
        .sort((a, b) => new Date(b.joinDate) - new Date(a.joinDate))
        .slice(0, 8);
      json(res, 200, recent);
      return;
    }

    if (pathname === '/api/employees/search' && method === 'GET') {
      if (!checkAuth(req)) { json(res, 401, { status: 401, error: 'Unauthorized' }); return; }
      const q = (parsed.query.q || '').toLowerCase();
      const result = mockData.employees.filter(e =>
        (e.firstName + ' ' + e.lastName).toLowerCase().includes(q) ||
        e.email.toLowerCase().includes(q) ||
        e.employeeId.toLowerCase().includes(q)
      );
      json(res, 200, result);
      return;
    }

    const empMatch = pathname.match(/^\/api\/employees\/(\d+)$/);
    if (empMatch && method === 'GET') {
      if (!checkAuth(req)) { json(res, 401, { status: 401, error: 'Unauthorized' }); return; }
      const emp = mockData.employees.find(e => e.id === parseInt(empMatch[1]));
      if (!emp) { json(res, 404, { status: 404, error: 'Not Found', message: 'Employee not found' }); return; }
      json(res, 200, emp);
      return;
    }
    if (empMatch && method === 'PUT') {
      if (!checkAuth(req)) { json(res, 401, { status: 401, error: 'Unauthorized' }); return; }
      const body = await getBody(req);
      const idx = mockData.employees.findIndex(e => e.id === parseInt(empMatch[1]));
      if (idx === -1) { json(res, 404, { status: 404, error: 'Not Found' }); return; }
      const oldDeptId = mockData.employees[idx].departmentId;
      const newDept = mockData.departments.find(d => d.id === body.departmentId);
      mockData.employees[idx] = { ...mockData.employees[idx], ...body, departmentName: newDept?.name || mockData.employees[idx].departmentName };
      if (oldDeptId !== body.departmentId) {
        const oldDept = mockData.departments.find(d => d.id === oldDeptId);
        if (oldDept) oldDept.employeeCount = Math.max(0, oldDept.employeeCount - 1);
        if (newDept) newDept.employeeCount++;
      }
      json(res, 200, mockData.employees[idx]);
      return;
    }
    if (empMatch && method === 'DELETE') {
      if (!checkAuth(req)) { json(res, 401, { status: 401, error: 'Unauthorized' }); return; }
      const idx = mockData.employees.findIndex(e => e.id === parseInt(empMatch[1]));
      if (idx !== -1) {
        const dept = mockData.departments.find(d => d.id === mockData.employees[idx].departmentId);
        if (dept) dept.employeeCount = Math.max(0, dept.employeeCount - 1);
        mockData.employees.splice(idx, 1);
      }
      json(res, 204, null);
      return;
    }

    // Departments
    if (pathname === '/api/departments' && method === 'GET') {
      if (!checkAuth(req)) { json(res, 401, { status: 401, error: 'Unauthorized' }); return; }
      json(res, 200, mockData.departments);
      return;
    }
    if (pathname === '/api/departments' && method === 'POST') {
      if (!checkAuth(req)) { json(res, 401, { status: 401, error: 'Unauthorized' }); return; }
      const body = await getBody(req);
      const id = mockData.nextId.departments++;
      const newDept = {
        id,
        name: body.name,
        head: body.head,
        location: body.location,
        description: body.description,
        status: body.status || 'ACTIVE',
        employeeCount: 0,
        createdAt: new Date().toISOString(),
      };
      mockData.departments.push(newDept);
      json(res, 201, newDept);
      return;
    }

    if (pathname === '/api/departments/stats' && method === 'GET') {
      if (!checkAuth(req)) { json(res, 401, { status: 401, error: 'Unauthorized' }); return; }
      const total = mockData.departments.length;
      const totalEmps = mockData.departments.reduce((s, d) => s + d.employeeCount, 0);
      const largest = [...mockData.departments].sort((a, b) => b.employeeCount - a.employeeCount)[0];
      json(res, 200, {
        total,
        totalEmployees: totalEmps,
        largestDept: largest?.name || '',
        departments: mockData.departments.map(d => ({
          id: d.id,
          name: d.name,
          employeeCount: d.employeeCount,
        })),
      });
      return;
    }

    const deptMatch = pathname.match(/^\/api\/departments\/(\d+)$/);
    if (deptMatch && method === 'GET') {
      if (!checkAuth(req)) { json(res, 401, { status: 401, error: 'Unauthorized' }); return; }
      const dept = mockData.departments.find(d => d.id === parseInt(deptMatch[1]));
      if (!dept) { json(res, 404, { status: 404, error: 'Not Found' }); return; }
      json(res, 200, dept);
      return;
    }
    if (deptMatch && method === 'PUT') {
      if (!checkAuth(req)) { json(res, 401, { status: 401, error: 'Unauthorized' }); return; }
      const body = await getBody(req);
      const idx = mockData.departments.findIndex(d => d.id === parseInt(deptMatch[1]));
      if (idx === -1) { json(res, 404, { status: 404, error: 'Not Found' }); return; }
      mockData.departments[idx] = { ...mockData.departments[idx], ...body };
      json(res, 200, mockData.departments[idx]);
      return;
    }
    if (deptMatch && method === 'DELETE') {
      if (!checkAuth(req)) { json(res, 401, { status: 401, error: 'Unauthorized' }); return; }
      const idx = mockData.departments.findIndex(d => d.id === parseInt(deptMatch[1]));
      if (idx !== -1) {
        const dept = mockData.departments[idx];
        if (dept.employeeCount > 0) {
          json(res, 409, { status: 409, error: 'Conflict', message: `Cannot delete department with ${dept.employeeCount} employees. Reassign them first.` });
          return;
        }
        mockData.departments.splice(idx, 1);
      }
      json(res, 204, null);
      return;
    }

    // Leaves
    if (pathname === '/api/leaves' && method === 'GET') {
      if (!checkAuth(req)) { json(res, 401, { status: 401, error: 'Unauthorized' }); return; }
      json(res, 200, mockData.leaves);
      return;
    }
    if (pathname === '/api/leaves' && method === 'POST') {
      if (!checkAuth(req)) { json(res, 401, { status: 401, error: 'Unauthorized' }); return; }
      const body = await getBody(req);
      const emp = mockData.employees.find(e => e.id === body.employeeId);
      const id = mockData.nextId.leaves++;
      const newLeave = {
        id,
        employeeId: body.employeeId,
        employeeFirstName: emp?.firstName || '',
        employeeLastName: emp?.lastName || '',
        employeeDesignation: emp?.designation || '',
        departmentName: emp?.departmentName || '',
        leaveType: body.leaveType,
        startDate: body.startDate,
        endDate: body.endDate,
        reason: body.reason,
        status: 'PENDING',
        rejectionReason: null,
        approverNote: null,
        approvedAt: null,
        appliedOn: new Date().toISOString(),
      };
      mockData.leaves.push(newLeave);
      json(res, 201, newLeave);
      return;
    }

    if (pathname === '/api/leaves/stats' && method === 'GET') {
      if (!checkAuth(req)) { json(res, 401, { status: 401, error: 'Unauthorized' }); return; }
      const pending = mockData.leaves.filter(l => l.status === 'PENDING').length;
      const approved = mockData.leaves.filter(l => l.status === 'APPROVED').length;
      const rejected = mockData.leaves.filter(l => l.status === 'REJECTED').length;
      json(res, 200, { pending, approved, rejected, onLeaveToday: 0, approvedMonth: approved });
      return;
    }

    if (pathname === '/api/leaves/my' && method === 'GET') {
      if (!checkAuth(req)) { json(res, 401, { status: 401, error: 'Unauthorized' }); return; }
      // For demo, return all leaves for employee id 1 (Priya Sharma)
      const empLeaves = mockData.leaves.filter(l => l.employeeId === 1 || l.employeeId === 4);
      json(res, 200, empLeaves);
      return;
    }

    const leaveBalanceMatch = pathname.match(/^\/api\/leaves\/balance\/(\d+)$/);
    if (leaveBalanceMatch && method === 'GET') {
      if (!checkAuth(req)) { json(res, 401, { status: 401, error: 'Unauthorized' }); return; }
      const empId = parseInt(leaveBalanceMatch[1]);
      const casualUsed = mockData.leaves.filter(l => l.employeeId === empId && l.leaveType === 'CASUAL' && l.status === 'APPROVED').length;
      const sickUsed = mockData.leaves.filter(l => l.employeeId === empId && l.leaveType === 'SICK' && l.status === 'APPROVED').length;
      const annualUsed = mockData.leaves.filter(l => l.employeeId === empId && l.leaveType === 'ANNUAL' && l.status === 'APPROVED').length;
      json(res, 200, {
        CASUAL: { used: casualUsed, total: 10, remaining: 10 - casualUsed },
        SICK: { used: sickUsed, total: 10, remaining: 10 - sickUsed },
        ANNUAL: { used: annualUsed, total: 20, remaining: 20 - annualUsed },
      });
      return;
    }

    const leaveMatch = pathname.match(/^\/api\/leaves\/(\d+)$/);
    if (leaveMatch && method === 'GET') {
      if (!checkAuth(req)) { json(res, 401, { status: 401, error: 'Unauthorized' }); return; }
      const leave = mockData.leaves.find(l => l.id === parseInt(leaveMatch[1]));
      if (!leave) { json(res, 404, { status: 404, error: 'Not Found' }); return; }
      json(res, 200, leave);
      return;
    }

    const leaveApproveMatch = pathname.match(/^\/api\/leaves\/(\d+)\/approve$/);
    if (leaveApproveMatch && method === 'PATCH') {
      if (!checkAuth(req)) { json(res, 401, { status: 401, error: 'Unauthorized' }); return; }
      const body = await getBody(req);
      const idx = mockData.leaves.findIndex(l => l.id === parseInt(leaveApproveMatch[1]));
      if (idx === -1) { json(res, 404, { status: 404, error: 'Not Found' }); return; }
      mockData.leaves[idx].status = 'APPROVED';
      mockData.leaves[idx].approverNote = body?.note || '';
      mockData.leaves[idx].approvedAt = new Date().toISOString();
      json(res, 200, mockData.leaves[idx]);
      return;
    }

    const leaveRejectMatch = pathname.match(/^\/api\/leaves\/(\d+)\/reject$/);
    if (leaveRejectMatch && method === 'PATCH') {
      if (!checkAuth(req)) { json(res, 401, { status: 401, error: 'Unauthorized' }); return; }
      const body = await getBody(req);
      const idx = mockData.leaves.findIndex(l => l.id === parseInt(leaveRejectMatch[1]));
      if (idx === -1) { json(res, 404, { status: 404, error: 'Not Found' }); return; }
      mockData.leaves[idx].status = 'REJECTED';
      mockData.leaves[idx].rejectionReason = body?.reason || '';
      mockData.leaves[idx].approvedAt = new Date().toISOString();
      json(res, 200, mockData.leaves[idx]);
      return;
    }

    const leaveCancelMatch = pathname.match(/^\/api\/leaves\/(\d+)\/cancel$/);
    if (leaveCancelMatch && method === 'PATCH') {
      if (!checkAuth(req)) { json(res, 401, { status: 401, error: 'Unauthorized' }); return; }
      const idx = mockData.leaves.findIndex(l => l.id === parseInt(leaveCancelMatch[1]));
      if (idx === -1) { json(res, 404, { status: 404, error: 'Not Found' }); return; }
      mockData.leaves[idx].status = 'CANCELLED';
      json(res, 200, mockData.leaves[idx]);
      return;
    }

    // Dashboard
    if (pathname === '/api/dashboard/summary' && method === 'GET') {
      if (!checkAuth(req)) { json(res, 401, { status: 401, error: 'Unauthorized' }); return; }
      const total = mockData.employees.length;
      const active = mockData.employees.filter(e => e.status === 'ACTIVE').length;
      const pending = mockData.leaves.filter(l => l.status === 'PENDING').length;
      json(res, 200, {
        totalEmployees: total,
        activeEmployees: active,
        inactiveEmployees: total - active,
        totalDepartments: mockData.departments.length,
        pendingLeaves: pending,
        onLeaveToday: 0,
      });
      return;
    }

    if (pathname === '/api/dashboard/headcount' && method === 'GET') {
      if (!checkAuth(req)) { json(res, 401, { status: 401, error: 'Unauthorized' }); return; }
      const period = parsed.query.period || 'month';
      if (period === 'year') {
        json(res, 200, {
          labels: ['2020', '2021', '2022', '2023', '2024', '2025'],
          data: [120, 145, 180, 210, 235, mockData.employees.length],
        });
      } else {
        json(res, 200, {
          labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
          data: [210, 214, 218, 222, 226, 230, 234, 238, 240, 242, 244, mockData.employees.length],
        });
      }
      return;
    }

    if (pathname === '/api/dashboard/activity' && method === 'GET') {
      if (!checkAuth(req)) { json(res, 401, { status: 401, error: 'Unauthorized' }); return; }
      json(res, 200, [
        { type: 'ADD_EMPLOYEE', message: 'New employee added', time: '2 minutes ago' },
        { type: 'LEAVE_REQUEST', message: 'Leave request submitted', time: '18 minutes ago' },
        { type: 'LEAVE_APPROVED', message: 'Leave request approved', time: '1 hour ago' },
        { type: 'DEPT_UPDATE', message: 'Department updated', time: '3 hours ago' },
        { type: 'PROMOTION', message: 'Employee promoted', time: 'Yesterday' },
      ]);
      return;
    }

    // Profile
    if (pathname === '/api/profile' && method === 'GET') {
      if (!checkAuth(req)) { json(res, 401, { status: 401, error: 'Unauthorized' }); return; }
      const u = currentUser || mockData.users[0];
      const emp = mockData.employees.find(e => e.email === u.email) || mockData.employees[0];
      json(res, 200, emp);
      return;
    }
    if (pathname === '/api/profile' && method === 'PUT') {
      if (!checkAuth(req)) { json(res, 401, { status: 401, error: 'Unauthorized' }); return; }
      const body = await getBody(req);
      const u = currentUser || mockData.users[0];
      const idx = mockData.employees.findIndex(e => e.email === u.email);
      if (idx !== -1) {
        mockData.employees[idx] = { ...mockData.employees[idx], ...body };
        json(res, 200, mockData.employees[idx]);
        return;
      }
      json(res, 200, body);
      return;
    }
    if (pathname === '/api/profile/change-password' && method === 'POST') {
      if (!checkAuth(req)) { json(res, 401, { status: 401, error: 'Unauthorized' }); return; }
      json(res, 200, { message: 'Password updated successfully.' });
      return;
    }

    // Health check
    if (pathname === '/actuator/health' && method === 'GET') {
      json(res, 200, { status: 'UP' });
      return;
    }

    json(res, 404, { status: 404, error: 'Not Found', message: 'Endpoint not found' });
    return;
  }

  // Static files - serve frontend
  let filePath = pathname === '/' ? '/index.html' : pathname;
  filePath = path.join(FRONTEND_DIR, filePath);

  // Security: prevent directory traversal
  if (!filePath.startsWith(FRONTEND_DIR)) {
    res.writeHead(403, { 'Content-Type': 'text/plain' });
    res.end('Forbidden');
    return;
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      // Try index.html for SPA fallback
      filePath = path.join(FRONTEND_DIR, 'index.html');
      fs.stat(filePath, (err2, stats2) => {
        if (err2 || !stats2.isFile()) {
          res.writeHead(404, { 'Content-Type': 'text/plain' });
          res.end('Not found');
          return;
        }
        sendFile(res, filePath);
      });
      return;
    }
    sendFile(res, filePath);
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`\n╔══════════════════════════════════════════════════════════════╗`);
  console.log(`║  EMS - Employee Management System - Local Server             ║`);
  console.log(`╠══════════════════════════════════════════════════════════════╣`);
  console.log(`║  Server running at:  http://localhost:${PORT}                   ║`);
  console.log(`║  Frontend:           http://localhost:${PORT}/index.html       ║`);
  console.log(`╠══════════════════════════════════════════════════════════════╣`);
  console.log(`║  Demo Credentials:                                             ║`);
  console.log(`║    Admin:    admin@ems.com / Admin@123                       ║`);
  console.log(`║    HR:       hr@ems.com    / Hr@123                          ║`);
  console.log(`╚══════════════════════════════════════════════════════════════╝\n`);
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is already in use. Trying port ${PORT + 1}...`);
    server.listen(PORT + 1, '0.0.0.0');
  } else {
    console.error('Server error:', err);
  }
});
