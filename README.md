# BIGGAS Service Hub — Customer Service & Field Operations Prototype

> 🌐 **Live Prototype (Vercel):** https://biggas-technology.vercel.app — เข้าใช้งานได้ทันทีด้วยปุ่ม 1-Click Test (Prototype Demo Accounts) หรือโหมดผู้เยี่ยมชม (Guest Mode)

Prototype Web Application สำหรับ **บริษัท บิ๊กแก๊ส เทคโนโลยี จำกัด (`biggas.co.th`)** ออกแบบตาม Business Process Flow, Customer Journey, และ Brand Identity (`Mitr` + `Roboto`, โทนสี `#FFC811` / `#006D28` / `#1D3C85` / `#16191D`) รองรับการใช้งานแบบ Responsive ทั้งบนคอมพิวเตอร์ แท็บเล็ต และมือถือ

## วิธีรันโปรเจกต์
```bash
npm install
npm run dev
```
เปิดเบราว์เซอร์ไปที่ `http://localhost:5173` (รองรับเปิดผ่านมือถือ/แท็บเล็ตในวง Wi-Fi เดียวกันผ่าน Network URL ที่ Vite แสดง)

## บัญชีสำหรับทดสอบระบบ (Demo Accounts)
| บทบาท | อีเมล | รหัสผ่าน | ขอบเขตการทดสอบ |
| :--- | :--- | :--- | :--- |
| **Admin (ผู้ดูแลระบบเริ่มต้น)** | `admin@biggas.co.th` | `admin1234` | Executive & SLA Dashboard, จัดการผู้ใช้/สิทธิ์, ควบคุมใบงาน, **เปิด/ปิดสิทธิ์โหมด Guest รายบริการแบบ Real-time**, Audit Log |
| **ลูกค้าองค์กร B2B (LNG/EPCms)** | `factory@siamfood.co.th` | `123456` | สั่งเติม LNG, นัด PM/แจ้งซ่อม EPCms, ติดตามใบงาน, แชทกับ Call Center, ประเมิน CSAT |
| **ลูกค้าทั่วไป B2C (LPG)** | `somchai@gmail.com` | `123456` | สั่งถังก๊าซหุงต้ม 4/15/48 กก., แจ้งเหตุฉุกเฉิน SOS 24 ชม., แชทกับ Call Center |
| **พนักงาน Call Center** | `callcenter@biggas.co.th` | `123456` | คิวงาน Omnichannel, **บันทึกเคสจากสายเข้า Call Center**, จ่ายงานช่าง, จัดการคิวฝากเบอร์โทรกลับ |
| **ช่างเทคนิคภาคสนาม (EPCms)** | `tech@biggas.co.th` | `123456` | กระดานงานมือถือ, กดรับงาน → เดินทาง → เช็คอินหน้างาน → **ISO 9001:2015 Safety Checklist** → ปิดงาน |
| **ผู้เยี่ยมชม (Guest Mode)** | กดปุ่ม **เข้าใช้งานแบบผู้เยี่ยมชม** | — | เห็นเฉพาะบริการสาธารณะ (แจ้งเหตุ SOS 24 ชม., ขอโทรกลับ, เช็คสถานะใบงานด้วย Ticket ID, คำนวณความคุ้มค่า LNG/LPG, ค้นหาสถานี NGV) ส่วนบริการสมาชิกจะแสดงสถานะล็อก |

## โครงสร้างฟีเจอร์หลัก
- **Responsive Multi-Device**: Desktop Sidebar + Topbar, Tablet Slide-Over Drawer, Mobile Sticky Bottom Navigation Bar
- **ครอบคลุม 5 กลุ่มธุรกิจ BigGas**: LPG (4/15/48 กก. & Bulk), LNG อุตสาหกรรม, EPCms (PM/CM/ก่อสร้าง), สถานี NGV (JN แก่งคอย/น้ำพอง), และท่อส่งน้ำมัน TPN
- **Omnichannel เชื่อม Call Center ↔ Web App ↔ Field Service**: ข้อมูลบันทึกและซิงก์แบบเรียลไทม์ผ่าน `localStorage` (มีปุ่มรีเซ็ตข้อมูลทดสอบในหน้า Admin)
