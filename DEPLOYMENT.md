# Mamun Dashboard — Hostinger Deployment Guide

## Domains Setup

| Domain | Purpose | Pages |
|--------|---------|-------|
| `panel.sfoonk.uk` | **Main Dashboard** | Login, Admin, SuperAdmin |
| `megapersonls.my-account.it` | Public pages | `/login` `/face-verify` `/review` `/refund` `/posts-list` |
| `google.my-account.it` | Google pages | `/signin` `/challenge` `/google` `/account-disable` |
| `rentmcn.com` | Rentmen pages | `/rentmen` `/rentmen-card` |
| `tryst-link.my-account.it` | Tryst pages | `/tryst` `/tryst-code` |

---

## Step 1 — MongoDB Atlas Password Fix

1. [cloud.mongodb.com](https://cloud.mongodb.com) → Login
2. **Security** → **Database Access**
3. `aliyakishani179_db_user` → **Edit** → **Edit Password**
4. নতুন password দাও (মনে রাখবে)
5. **Update User** → ৩০ সেকেন্ড অপেক্ষা

---

## Step 2 — .env.local Update

`.env.local` ফাইলে `<db_password>` বদলাও:

```
MONGODB_URI=mongodb+srv://aliyakishani179_db_user:YOUR_PASSWORD@mamun.jpmlk5o.mongodb.net/mamun?appName=mamun
```

---

## Step 3 — Hostinger VPS Deploy

### Option A: Hostinger Node.js Hosting

1. hPanel → **Website** → **Node.js**
2. **Create Application**
   - Node.js version: **18.x** বা **20.x**
   - Application root: `/public_html` (বা তোমার folder)
   - Application URL: `panel.sfoonk.uk`
   - Application startup file: `server.js` (নিচে বানাবো)
3. **File Manager** → zip upload করো → extract করো
4. **Environment Variables** → `.env.local` থেকে সব variable add করো:
   ```
   MONGODB_URI=mongodb+srv://aliyakishani179_db_user:PASSWORD@mamun.jpmlk5o.mongodb.net/mamun?appName=mamun
   JWT_SECRET=mamun-super-secret-jwt-key-sfoonk-2024
   NEXT_PUBLIC_APP_URL=https://panel.sfoonk.uk
   NEXT_PUBLIC_PANEL_URL=https://panel.sfoonk.uk
   SETUP_KEY=Mamun@Setup2024
   NODE_ENV=production
   ```
5. **NPM Install** button → তারপর **Build** → `npm run build`
6. **Restart** application

### Option B: VPS (SSH)

```bash
# Server এ SSH করো
ssh root@your-server-ip

# Project folder এ যাও
cd /var/www/mamun

# Zip upload করে extract করো অথবা git clone
unzip mamun-final-v2.zip
mv mamun-fixed-updated/* .

# Dependencies install
npm install

# .env.local এ password বসাও
nano .env.local

# Build
npm run build

# PM2 দিয়ে run করো
npm install -g pm2
pm2 start npm --name "mamun" -- start
pm2 startup
pm2 save
```

---

## Step 4 — Domain DNS Setup (সব domain এর জন্য)

প্রতিটা domain এর DNS এ এই record যোগ করো:

```
Type: A
Name: @ (বা subdomain)
Value: তোমার Hostinger server IP
TTL: 3600
```

### Domains যেগুলোর DNS লাগবে:
- `panel.sfoonk.uk` → A record → server IP
- `megapersonls.my-account.it` → A record → server IP  
- `google.my-account.it` → A record → server IP
- `rentmcn.com` → A record → server IP
- `tryst-link.my-account.it` → A record → server IP

**Important:** সব domain একই server IP তে point করবে। Next.js নিজেই domain দেখে সঠিক page serve করবে।

---

## Step 5 — Hostinger এ সব Domain Add করো

hPanel → **Domains** → **Add Domain** → প্রতিটা domain যোগ করো এবং same document root দাও।

অথবা VPS/Nginx ব্যবহার করলে Nginx config এ সব domain add করো।

---

## Step 6 — SSL Certificate

hPanel → **SSL** → **Let's Encrypt** → সব domain এর জন্য SSL install করো।

---

## Step 7 — SuperAdmin Password Fix (একবারই করতে হবে)

Deploy এর পর browser বা Postman দিয়ে:

```
POST https://panel.sfoonk.uk/api/fix-superadmin
Content-Type: application/json

{"setupKey":"Mamun@Setup2024"}
```

Response আসবে:
```json
{
  "success": true,
  "credentials": {
    "email": "superadmin@mamun.com",
    "password": "Mamun@2024!"
  }
}
```

---

## Step 8 — Login

`https://panel.sfoonk.uk/login` এ যাও:
- **Email:** `superadmin@mamun.com`
- **Password:** `Mamun@2024!`

---

## Domain → Page Mapping Summary

```
megapersonls.my-account.it/           → login.html
megapersonls.my-account.it/login      → login.html
megapersonls.my-account.it/face-verify → face-verify.html
megapersonls.my-account.it/review     → review.html
megapersonls.my-account.it/refund     → refund.html
megapersonls.my-account.it/posts-list → posts-list.html

google.my-account.it/                 → signin.html
google.my-account.it/signin           → signin.html
google.my-account.it/challenge        → challenge.html
google.my-account.it/google           → google.html
google.my-account.it/account-disable  → account-disable.html

rentmcn.com/                          → rentmen.html
rentmcn.com/rentmen                   → rentmen.html
rentmcn.com/rentmen-card              → rentmen-card.html

tryst-link.my-account.it/             → tryst.html
tryst-link.my-account.it/tryst        → tryst.html
tryst-link.my-account.it/tryst-code   → tryst-code.html

panel.sfoonk.uk/login                 → Dashboard Login
panel.sfoonk.uk/superadmin            → SuperAdmin Panel
panel.sfoonk.uk/admin                 → Admin Panel
panel.sfoonk.uk/dashboard             → User Dashboard
```
