# รีวิวและจัดโครงสร้าง SayHalo

งานนี้แยกจาก `main` ที่คอมมิต `d9eb6aa` บน branch `refactor/organize-sayhalo` เพื่อให้ทีมแก้หน้าจอแต่ละส่วนได้โดยไม่ต้องแก้ไฟล์เดียวกัน รักษาข้อความ รูปแบบหน้าจอ ข้อมูลจำลอง การคำนวณ EXP และคีย์จัดเก็บ `sayhalo.practice.v1` ตามเดิม

## แก้ไขหลังจัดโครงสร้าง — ยอด Available EXP

[Summary.jsx](src/practice/Summary.jsx) ใช้ `p.available` แสดงแต้มคงเหลือให้ตรงกับ [MapView.jsx](src/map/MapView.jsx) ส่วนเลเวลและแถบความคืบหน้ายังใช้ `p.total` ตามเดิม ไม่มีการเปลี่ยนยอดที่บันทึกไว้

เพิ่ม [การทดสอบหน้าสรุป](tests/summary.test.js) โดยเริ่มที่ 150 EXP ปลดล็อกห้องสัมภาษณ์ด้วย 150 EXP แล้วรับรางวัล 75 EXP ก่อนแก้หน้าสรุปแสดง Available 225 EXP หลังแก้แสดง 75 EXP และความคืบหน้าเลเวลยังเป็น 225 / 300 EXP ชุดทดสอบรวมผ่าน 16 จาก 16 ข้อ

## ผลรีวิว

- **แผนที่และการเลือกโลก** เดิม `src.jsx` 504 บรรทัดรวมจุดเริ่มแอป การบันทึกคะแนน ตำแหน่งอาคาร และหน้าต่างหลายแบบ ตอนนี้ [main.jsx](src/main.jsx) เริ่ม React และโหลด CSS ส่วน [App.jsx](src/App.jsx) ดูแลการเลือกหน้าและบันทึกความคืบหน้า
- **โหมดฝึก** เดิม `Practice.jsx` 583 บรรทัดรวม 3 ขั้นตอนกับการจัดการอุปกรณ์ แยกหน้าจอตามขั้นตอนแล้ว โดยให้ [Practice.jsx](src/practice/Practice.jsx) ดูแลอายุของไมค์ กล้อง และไฟล์เสียงตลอดรอบเหมือนเดิม
- **ตัวแปรและการนำเข้า** ตรวจด้วย Oxlint ทั้งก่อนและหลังจัดไฟล์ ไม่พบตัวแปรประกาศซ้ำในขอบเขตเดียวกัน ตัวแปรบังชื่อ ตัวแปรที่ไม่ได้ใช้ หรือชื่อที่ไม่ได้ประกาศในผลตรวจสุดท้าย ชื่ออย่าง `finish` ในแต่ละโหมดมีหน้าที่ต่างกัน จึงคงแยกไว้ โหมดฝึกคำนวณดาวและ EXP ส่วนโหมดพรีเซนต์ตรวจความยาวเสียงและส่งต่อไฟล์
- **สไตล์** เดิม `style.css` 1,377 บรรทัดรวมทุกหน้าจอ แยกเป็น 10 ไฟล์ตามหมวด โดย [index.css](src/styles/index.css) ควบคุมลำดับเดิม กฎที่ใช้ selector ซ้ำ เช่น `.practice` มีผลต่อการแสดงผลตามลำดับที่โหลด จึงเก็บไว้

## จุดแก้ไขสำหรับทีม

| งาน | ตำแหน่งใหม่ |
| --- | --- |
| แผนที่และอาคาร | [MapView.jsx](src/map/MapView.jsx) และ [CampusBuildings.jsx](src/map/CampusBuildings.jsx) |
| เลือกโลกและข้อมูลการ์ด | [WorldSheet.jsx](src/map/WorldSheet.jsx) และ [worlds.js](src/map/worlds.js) |
| รายละเอียดด่าน ดาว และ S-05b | [StageBrief.jsx](src/map/StageBrief.jsx), [Stars.jsx](src/map/Stars.jsx), [UnlockSheet.jsx](src/map/UnlockSheet.jsx) |
| ข้อมูลด่านและกติกา | [stages.js](src/practice/stages.js) เก็บข้อมูล 6 ด่าน ส่วน [progress.js](src/practice/progress.js) ดูแลแต้ม ดาว เลเวล การปลดล็อก และอ่านข้อมูลเดิม |
| ฝึกพูด | [Intro.jsx](src/practice/Intro.jsx), [Speaking.jsx](src/practice/Speaking.jsx), [Summary.jsx](src/practice/Summary.jsx) และ [PracticeParts.jsx](src/practice/PracticeParts.jsx) สำหรับส่วนที่ใช้หลายขั้นตอน |
| พรีเซนต์และข้อมูลจำลอง | [Presentation.jsx](src/presentation/Presentation.jsx), [demo.js](src/presentation/demo.js) และ [Checkpoint.jsx](src/presentation/Checkpoint.jsx) |
| ระบบอัดร่วม S-13a และ S-13b | [recordingSession.js](src/presentation/recordingSession.js) ย้ายจากรากโปรเจกต์ เปลี่ยนเส้นทาง import ในงานที่กำลังพัฒนาได้ตามนี้ |
| ไมค์และการแสดงเวลาที่ทั้งสองโหมดใช้ร่วมกัน | [audio.js](src/shared/audio.js) และ [clock.js](src/shared/clock.js) |
| ชุดทดสอบ | [รางวัล](tests/rewards.test.js), [การปลดล็อก](tests/unlock.test.js) และ [การอัดเสียง](tests/recordingSession.test.js) |

ปรับ `index.html` ให้โหลด `/src/main.jsx` และแก้ตำแหน่งไฟล์ใน README แล้ว ไม่มีการเพิ่ม dependency หรือย้ายไฟล์ใน `public`

## ผลตรวจช่วงจัดโครงสร้างก่อนแก้ยอด Available EXP

| วิธีตรวจ | ผล |
| --- | --- |
| `node --test` | ผ่าน 15 จาก 15 ทั้งก่อนและหลัง ใช้กรณีทดสอบเดิม |
| `npm run build` | ผ่านทั้งสองรอบ มีคำเตือนเดิมจาก `lucide-react` เรื่อง `use client` |
| เปรียบเทียบ CSS ที่ build แล้ว | ไฟล์ตรงกันทุกไบต์ ตรวจด้วย SHA-256 |
| เปรียบเทียบ HTML จาก React | สคริปต์ชั่วคราวเทียบ `renderToStaticMarkup` ด้วยข้อมูลชุดเดียวกัน 291 ครั้ง ผลตรงกันทั้งหมด ครอบคลุมแผนที่ หน้าต่างด่าน การฝึก และหน้าพรีเซนต์ |
| ทดลองผ่านเบราว์เซอร์ | ปุ่มปลดล็อก Pitch ใช้ไม่ได้เมื่อแต้มไม่พอ เปิดภารกิจร้านกาแฟได้ เข้าและจบตัวอย่างพรีเซนต์แล้วกลับแผนที่ได้ |

การเทียบ HTML ตรวจเฉพาะผลเรนเดอร์แบบคงที่ การทดสอบอุปกรณ์ใช้ข้อมูลจำลอง รอบนี้ไม่ได้บันทึกผ่านไมค์หรือกล้องจริง
