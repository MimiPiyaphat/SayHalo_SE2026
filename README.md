# SayHalo_SE2026
## ทดลอง S-05b และ S-13a

ใช้ Node.js 22.12+ แล้วรัน `npm ci` และ `npm run dev` ทดสอบด้วย `node --test` และ `npm run build`

- S-05b เริ่มด้วย 150 EXP กดห้องสัมภาษณ์บนแผนที่เพื่อปลดล็อก ยอด Available จะลดลง แต่ EXP รวมและเลเวลคงเดิม ระบบเก็บดาวและด่านที่ปลดล็อกใน localStorage คีย์ `sayhalo.practice.v1` และอ่านข้อมูลเก่าแบบ 3 ด่านได้
- S-13a เลือกโลกพรีเซนต์จริง → ลุยซ้อมพรีเซนต์ → ดูตัวอย่างโดยไม่เปิดไมค์ ตัวอย่างเริ่มที่ 01:42 ตาม Stitch ส่วนการอัดจริงเริ่มที่ 00:00 และต้องใช้ localhost หรือ HTTPS

### จุดเชื่อมกับงานทีม

- S-10/S-11 ส่ง prop `setup` ให้ `Presentation` โดยใช้ `{ topic, targetSeconds, cues }` และส่ง cues เป็นอาร์เรย์ของรายการข้อความ 3 ชุดเรียง Intro, Body, Conclusion ค่าเริ่มต้นเป็นข้อมูลจำลอง 3 นาที แบ่งเวลา 15/70/15%
- S-12/S-13b เรียก `await startSession(cameraStream)` จาก `src/presentation/recordingSession.js` เมื่อพร้อมเริ่มอัด ใช้ `elapsed()` อ่านวินาที และ `read()` อ่านระดับเสียง ตรวจ `ended` เพื่อรับมือไมค์หลุด เรียก `finish()` เมื่อจบหรือออกจากหน้าเพื่อหยุดทุก track กล้องใช้แสดงภาพเท่านั้น
- S-14 รับ `onComplete({ audio, durationSeconds })` โดย audio เป็น Blob ตรวจคลิปด้วย `recordingError(result)` ก่อนส่งต่อ ถ้ายังไม่ส่ง callback หน้า S-13a จะแสดงตัวอย่างสำหรับฟังเสียงในหน่วยความจำ ไม่มีการอัปโหลดหรือถอดเสียง
