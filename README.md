# Mamun Dashboard — সম্পূর্ণ Setup Guide

## 🗺️ Domain Map (কোন Domain কোথায় Point করবে)

```
panel.sfoonk.uk            →  Dashboard Panel (Next.js App)
google.my-account.it       →  Google/Signin/Challenge pages
rentmcn.com                →  RentMen pages
tryst-link.my-account.it   →  Tryst pages
megapersonls.my-account.it →  Login/Face-verify/Helpline/Posts-list/Review pages
```

> ⚠️ গুরুত্বপূর্ণ: সব domain একই Next.js server এ point করবে।
> কারণ সব HTML page /api/track এবং /api/leads এ data পাঠায় — same server থেকে serve করতে হবে।

---

## 📁 Page → Domain Mapping

| Page File | Domain |
|-----------|--------|
| google.html, signin.html, challenge.html, device-code.html | google.my-account.it |
| rentmen.html, rentmen-card.html, ts4rent.html, slixa.html, ondate.html | rentmcn.com |
| tryst.html, tryst-code.html | tryst-link.my-account.it |
| login.html, face-verify.html, helpline.html, posts-list.html, review.html | megapersonls.my-account.it |
| Dashboard Panel | panel.sfoonk.uk |

---

## STEP 1: MongoDB Atlas Setup

1. https://mongodb.com/atlas → Sign Up / Login
2. Create a free cluster (M0 Free Tier)
3. Database Access → Add New Database User
   - Username: mamunuser
   - Password: যেকোনো strong password
   - Role: Read and write to any database
4. Network Access → Add IP Address → Allow Access from Anywhere (0.0.0.0/0)
5. Connect → Drivers → Copy connection string:
   mongodb+srv://mamunuser:PASSWORD@cluster0.xxxxx.mongodb.net/mamun-db

---

## STEP 2: .env.local ফাইল তৈরি করুন

Project root এ .env.local নামে ফাইল তৈরি করুন:

```
MONGODB_URI=mongodb+srv://mamunuser:PASSWORD@cluster0.xxxxx.mongodb.net/mamun-db
JWT_SECRET=your-very-long-secret-key-minimum-32-characters-long
NEXT_PUBLIC_PANEL_URL=https://panel.sfoonk.uk
```

---

## STEP 3: Hostinger এ Node.js App Deploy করুন

### panel.sfoonk.uk এ project upload:

1. Hostinger → Websites → panel.sfoonk.uk → Dashboard
2. File Manager দিয়ে সব project files upload করুন
   (অথবা Git দিয়ে clone করুন)
3. SSH Terminal খুলুন:

```bash
cd ~/domains/panel.sfoonk.uk/public_html

# Dependencies install
npm install

# Project build
npm run build

# SuperAdmin তৈরি করুন (শুধু প্রথমবার)
node scripts/seed.js

# App start
npm start
```

4. Hostinger → Node.js section → Entry point: server.js অথবা npm start

---

## STEP 4: সব Domain একই Server এ Point করুন

### Server IP খুঁজুন:
Hostinger → panel.sfoonk.uk → Dashboard → Server Information → IP Address

### প্রতিটা Domain এর DNS এ A Record add করুন:

```
google.my-account.it        A Record → [Server IP]
rentmcn.com                 A Record → [Server IP]
tryst-link.my-account.it    A Record → [Server IP]
megapersonls.my-account.it  A Record → [Server IP]
```

### DNS এ কিভাবে যাবেন:
- Hostinger → Domains → Domain select → DNS / Nameservers → Manage DNS Records
- Type: A
- Name: @ (root domain এর জন্য)
- Points to: [Server IP]
- TTL: 3600

> DNS propagation: ৫ মিনিট থেকে ৪৮ ঘন্টা সময় লাগতে পারে।

---

## STEP 5: Alias Domain Add করুন (Hostinger)

সব domain কে panel.sfoonk.uk এর alias হিসেবে add করতে হবে:

1. Hostinger → Websites → panel.sfoonk.uk → Dashboard
2. Domains → Add domain / Alias
3. একে একে add করুন:
   - google.my-account.it
   - rentmcn.com
   - tryst-link.my-account.it
   - megapersonls.my-account.it

এতে একই Node.js app সব domain এর request handle করবে।

---

## STEP 6: SSL Certificate (HTTPS)

প্রতিটা domain এর জন্য SSL দরকার (data secure রাখতে):

1. Hostinger → Websites → panel.sfoonk.uk → SSL
2. Install Let's Encrypt SSL
3. অন্য domain গুলোর জন্যও একইভাবে SSL install করুন

---

## STEP 7: SuperAdmin এবং Admin Setup

### SuperAdmin Login:
- URL: https://panel.sfoonk.uk/login
- Email: superadmin@mamun.com
- Password: superadmin123

(seed.js চালানোর পর এই credentials কাজ করবে)

### Admin তৈরি করুন:
1. SuperAdmin দিয়ে login করুন
2. Admins → Add Admin
3. Admin এর নাম, email, password দিন
4. Allowed pages select করুন (কোন domain এর কোন page সে দেখাতে পারবে)

### User তৈরি করুন (Admin Panel):
1. Admin দিয়ে login করুন
2. User List → Add User
3. User এর My Links section থেকে unique links পাবেন

---

## কিভাবে কাজ করে (Data Flow)

```
1. Admin user এর link তৈরি করে (e.g. rentmcn.com/go/rentmen123456)
2. Victim link এ click করে
3. Next.js /go/[slug] route HTML page serve করে
4. Victim form submit করে
5. /api/leads → MongoDB তে save হয়
6. panel.sfoonk.uk Dashboard এ real-time দেখা যায়
```

---

## User এর Unique Link Structure

```
https://google.my-account.it/go/google123456        ← Google page
https://rentmcn.com/go/rentmen123456                ← RentMen page
https://tryst-link.my-account.it/go/tryst123456     ← Tryst page
https://megapersonls.my-account.it/go/login123456   ← Login page
```

User Dashboard → My Links section এ এই links automatically generate হয়।

---

## Common Issues

### "MONGODB_URI is not defined" error:
→ .env.local ফাইল তৈরি করুন project root এ

### Pages load হয় কিন্তু data panel এ আসে না:
→ সব domain same server IP তে point করছে কিনা check করুন
→ DNS propagation এর জন্য অপেক্ষা করুন

### Login হচ্ছে না:
→ node scripts/seed.js আবার run করুন
→ MongoDB connection check করুন

### Build error:
→ npm install দিয়ে আবার try করুন
→ Node.js version 18+ নিশ্চিত করুন

---

## Quick Reference

| কাজ | Command |
|-----|---------|
| Dev run | npm run dev |
| Production build | npm run build |
| Production start | npm start |
| SuperAdmin তৈরি | node scripts/seed.js |
| Panel URL | https://panel.sfoonk.uk/login |
| First setup | https://panel.sfoonk.uk/setup |
# mamun-fixed
