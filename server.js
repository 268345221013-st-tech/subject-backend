const express = require('express');
const cors = require('cors');
const fs = require('fs');       // โมดูลระบบไฟล์ (คงเดิม)
const path = require('path');   // โมดูลจัดการ path (คงเดิม)
const app = express();
const PORT = 5000;

// เปิดใช้งาน CORS ให้ฝั่งหน้าบ้านสามารถเรียกใช้ API ได้
app.use(cors());
app.use(express.json());

// ─── ฟังก์ชันเสริมสำหรับบันทึกข้อมูลถาวร (Helper Functions) ───
const readData = (fileName, initialData) => {
  const filePath = path.join(__dirname, fileName);
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify(initialData, null, 2), 'utf-8');
    return initialData;
  }
  return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
};

const writeData = (fileName, data) => {
  const filePath = path.join(__dirname, fileName);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
};


// ─── 1. DATA STORAGE (ดึงค่าจากไฟล์ JSON) ───
let subjects = readData('subjects.json', [
  { subj_ID: 'SWE-101', subj_nameTH: 'การพัฒนาซอฟต์แวร์พื้นฐาน', subj_nameENG: 'Introduction to Software Development', credit: '3', description: 'พื้นฐานการเขียนโปรแกรมและการออกแบบสถาปัตยกรรมซอฟต์แวร์', subj_typeid: '1' }
]);

let newsList = readData('news.json', [
  { news_id: '1', title: 'เปิดลงทะเบียนเรียนภาคเรียนที่ 1', content: 'ขอให้นักศึกษาทุกคนลงทะเบียนก่อนวันที่ 30 นี้', date_posted: '2026-05-01' },
  { news_id: '2', title: 'ประกาศงดการเรียนการสอนวันพืชมงคล', content: 'มหาวิทยาลัยปิดทำการงดการเรียนการสอนทุกระดับชั้น', date_posted: '2026-05-10' }
]);

let typesList = readData('types.json', [
  { type_id: '1', type_name: 'พื้นฐานวิชาชีพ', type_code: 'BS' },
  { type_id: '2', type_name: 'ชีพบังคับ', type_code: 'MD' },
  { type_id: '3', type_name: 'เลือกเสรี', type_code: 'EL' },
  { type_id: '4', type_name: 'ศึกษาทั่วไป', type_code: 'GE' }
]);

let usersList = readData('users.json', [
  { user_id: 'USR01', username: 'admin01', fullname: 'สมชาย รักเรียน (ผู้ดูแลระบบ)', role: 'Admin', email: 'somchai@academic.ac.th' },
  { user_id: 'USR02', username: 'teacher_bee', fullname: 'ดร.นภา ใจดี', role: 'Teacher', email: 'napa.j@academic.ac.th' }
]);


// ─── 2. API ENDPOINTS สำหรับ SUBJECT (รายวิชา) ───

// GET: ดึงข้อมูลวิชาทั้งหมด
app.get('/api/subjects', (req, res) => {
  res.json(subjects);
});

// POST: เพิ่มวิชาใหม่
app.post('/api/subjects', (req, res) => {
  const newSubject = req.body;
  subjects.push(newSubject);
  writeData('subjects.json', subjects); 
  res.status(201).json({ message: 'บันทึกวิชาสำเร็จ', data: newSubject });
});

// PUT: แก้ไขข้อมูลวิชา
app.put('/api/subjects/:id', (req, res) => {
  const { id } = req.params;
  const updatedSubject = req.body;
  // ปรับการเช็ก ID โดยแปลงเป็น String และตัดช่องว่างออก ป้องกันการจับคู่พลาด
  subjects = subjects.map(subj => String(subj.subj_ID).trim() === String(id).trim() ? updatedSubject : subj);
  writeData('subjects.json', subjects); 
  res.json({ message: 'แก้ไขวิชาสำเร็จ', data: updatedSubject });
});

// DELETE: ลบข้อมูลวิชา
app.delete('/api/subjects/:id', (req, res) => {
  const { id } = req.params;
  subjects = subjects.filter(subj => String(subj.subj_ID).trim() !== String(id).trim());
  writeData('subjects.json', subjects); 
  res.json({ message: 'ลบข้อมูลวิชาเรียบร้อยแล้ว' });
});


// ─── 3. API ENDPOINTS สำหรับ NEWS (ข่าวสาร) ───

// GET: ดึงข้อมูลข่าวสารทั้งหมด
app.get('/api/news', (req, res) => {
  res.json(newsList);
});

// POST: เพิ่มประกาศข่าวใหม่
app.post('/api/news', (req, res) => {
  const newNews = req.body;
  newsList.push(newNews);
  writeData('news.json', newsList); 
  res.status(201).json({ message: 'เพิ่มข่าวสารประชาสัมพันธ์เรียบร้อย!', data: newNews });
});

// PUT: แก้ไขข้อมูลข่าวสาร
app.put('/api/news/:id', (req, res) => {
  const { id } = req.params;
  const updatedNews = req.body;
  // ปรับการเทียบเคียงค่า ID ของข่าวสารให้แม่นยำขึ้น
  newsList = newsList.map(news => String(news.news_id).trim() === String(id).trim() ? updatedNews : news);
  writeData('news.json', newsList); 
  res.json({ message: 'แก้ไขข้อมูลข่าวสารเรียบร้อย!', data: updatedNews });
});

// DELETE: ลบข่าวสาร
app.delete('/api/news/:id', (req, res) => {
  const { id } = req.params;
  newsList = newsList.filter(news => String(news.news_id).trim() !== String(id).trim());
  writeData('news.json', newsList); 
  res.json({ message: 'ลบข่าวสารเรียบร้อย' });
});


// ─── 4. API ENDPOINTS สำหรับ SUBJECT TYPE (ประเภทวิชา) ───

// GET: ดึงข้อมูลประเภทวิชาทั้งหมด
app.get('/api/types', (req, res) => {
  res.json(typesList);
});

// POST: เพิ่มประเภทวิชาใหม่
app.post('/api/types', (req, res) => {
  const newType = req.body;
  if (!newType.type_id) {
    newType.type_id = String(typesList.length + 1);
  }
  typesList.push(newType);
  writeData('types.json', typesList); 
  res.status(201).json({ message: 'เพิ่มประเภทรายวิชาสำเร็จ!', data: newType });
});

// PUT: แก้ไขประเภทวิชา
app.put('/api/types/:id', (req, res) => {
  const { id } = req.params;
  const updatedType = req.body;
  // ปรับปรุงการเปรียบเทียบไอดีหมวดหมู่รายวิชา
  typesList = typesList.map(type => String(type.type_id).trim() === String(id).trim() ? updatedType : type);
  writeData('types.json', typesList); 
  res.json({ message: 'แก้ไขประเภทรายวิชาสำเร็จ!', data: updatedType });
});

// DELETE: ลบประเภทวิชา
app.delete('/api/types/:id', (req, res) => {
  const { id } = req.params;
  typesList = typesList.filter(type => String(type.type_id).trim() !== String(id).trim());
  writeData('types.json', typesList); 
  res.json({ message: 'ลบประเภทวิชาเรียบร้อย' });
});


// ─── 5. API ENDPOINTS สำหรับ USER (ผู้ใช้งาน) ───

// GET: ดึงข้อมูลผู้ใช้งานทั้งหมด
app.get('/api/users', (req, res) => {
  res.json(usersList);
});

// POST: ลงทะเบียนเพิ่มผู้ใช้
app.post('/api/users', (req, res) => {
  const newUser = req.body;
  if (!newUser.user_id) {
    newUser.user_id = 'USR' + String(usersList.length + 1).padStart(2, '0');
  }
  usersList.push(newUser);
  writeData('users.json', usersList); 
  res.status(201).json({ message: 'ลงทะเบียนเพิ่มผู้ใช้งานระบบสำเร็จ!', data: newUser });
});

// PUT: แก้ไขข้อมูลผู้ใช้
app.put('/api/users/:id', (req, res) => {
  const { id } = req.params;
  const updatedUser = req.body;
  // ปรับปรุงการเปรียบเทียบไอดีผู้ใช้งานระบบ
  usersList = usersList.map(user => String(user.user_id).trim() === String(id).trim() ? updatedUser : user);
  writeData('users.json', usersList); 
  res.json({ message: 'ปรับปรุงสิทธิ์และข้อมูลผู้ใช้งานสำเร็จ!', data: updatedUser });
});

// DELETE: ลบผู้ใช้งาน
app.delete('/api/users/:id', (req, res) => {
  const { id } = req.params;
  usersList = usersList.filter(user => String(user.user_id).trim() !== String(id).trim());
  writeData('users.json', usersList); 
  res.json({ message: 'ลบผู้ใช้งานเรียบร้อย' });
});


// ─── เริ่มต้นการทำงานของเซิร์ฟเวอร์ ───
app.listen(PORT, () => {
  console.log(`🚀 Server หลังบ้านพร้อมใช้งานแล้วที่ http://localhost:${PORT}`);
});