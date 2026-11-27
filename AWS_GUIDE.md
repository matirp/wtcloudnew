# AWS Deployment Guide — Mess Management System

## Your AWS Resources

| Resource | Details |
|---|---|
| EC2 Instance | mess-mgmt-server — ip-172-31-4-18 — ap-south-1 Mumbai |
| EC2 Public IP | 15.252.170.204 (PERMANENT — Elastic IP assigned) |
| DocumentDB | mess-db.cluster-c16wum0skdek.ap-south-1.docdb.amazonaws.com |
| S3 Models Bucket | mess-face-models-pritam |
| S3 Frontend Bucket | mess-frontend-pritam |
| CloudFront URL | https://your-distribution.cloudfront.net (check CloudFront console) |
| GitHub | https://github.com/matirp/wtcloudnew (branch: cloud-deployment) |

---

## Running the Website Locally

Open two PowerShell windows:

**Terminal 1 — Server**
```powershell
net start MongoDB
cd C:\Users\prita\Desktop\Pritam\Cavprojects\wtcloudnew\server
npm run dev
```

**Terminal 2 — Client**
```powershell
cd C:\Users\prita\Desktop\Pritam\Cavprojects\wtcloudnew\client
npm run dev
```

Open browser: http://localhost:5173

---

## Running the Website on AWS (Cloud)

### Step 1 — Start DocumentDB
1. AWS Console → DocumentDB → Clusters
2. Select `mess-db` → Actions → **Start**
3. Wait 5 minutes until status shows Available

### Step 2 — Start EC2
1. AWS Console → EC2 → Instances
2. Select `mess-mgmt-server` → Instance state → **Start instance**
3. Wait 1 minute
4. Copy the new **Public IPv4 address**

### Step 3 — SSH into EC2 and start server
```powershell
ssh -i C:\Users\prita\Downloads\mess-key.pem ec2-user@NEW_IP
```
Inside EC2:
```bash
cd wtcloudnew/server
pm2 list
```
If no processes showing:
```bash
pm2 start server.js --name mess-server
pm2 save
```
Test it:
```bash
curl http://localhost:5000/api/health
```
Should return `{"status":"ok"}`. Type `exit` to leave EC2.

### Step 4 — Update IP if it changed
If the EC2 IP changed from `13.201.74.167`, update `client/.env.production`:
```
VITE_MODEL_URL=https://mess-face-models-pritam.s3.ap-south-1.amazonaws.com
VITE_API_URL=http://NEW_IP:5000/api
```

### Step 5 — Rebuild React app (only if IP changed)
```powershell
cd C:\Users\prita\Desktop\Pritam\Cavprojects\wtcloudnew\client
npm run build
```

### Step 6 — Upload to S3 (only if IP changed)
1. AWS Console → S3 → `mess-frontend-pritam`
2. Select all files → Delete → confirm
3. Upload → drag all files from `client\dist\` to the upload box
4. Click Upload

### Step 7 — Open the website
```
https://your-distribution.cloudfront.net
```

---

## Stopping Everything (to save cost)

### Stop EC2
1. EC2 → Instances → select instance → Instance state → **Stop instance**

### Stop DocumentDB
1. DocumentDB → Clusters → select `mess-db` → Actions → **Stop**

---

## Cost Breakdown

| Service | Cost per hour | Action to avoid cost |
|---|---|---|
| EC2 t3.micro | ~₹1/hour | Stop when not using |
| DocumentDB db.t3.medium | ~₹10/hour | Stop when not using |
| S3 | ~₹0 | Always on, no cost |
| CloudFront | ~₹0 | Always on, no cost |

**Stop both EC2 and DocumentDB after every use.**

---

## Fix IP Change Issue Permanently — Elastic IP (One Time Setup)

Do this once so the EC2 IP never changes:

1. AWS Console → EC2 → **Elastic IPs** (left sidebar under Network & Security)
2. Click **Allocate Elastic IP address** → Allocate
3. Select the new Elastic IP → **Actions** → **Associate Elastic IP address**
4. Instance: select `mess-mgmt-server` → Associate
5. Update `client/.env.production` with the new Elastic IP
6. Rebuild and re-upload to S3 one final time

After this — the IP never changes even after stop/start.

---

## Reseed Database

If data is missing or you want to reset:
```powershell
ssh -i C:\Users\prita\Downloads\mess-key.pem ec2-user@13.201.74.167
```
Inside EC2:
```bash
cd wtcloudnew/server
npm run seed:data
```

---

## Push Code Changes to GitHub

```powershell
cd C:\Users\prita\Desktop\Pritam\Cavprojects\wtcloudnew
git add .
git commit -m "your message"
git push origin cloud-deployment
```

Then SSH into EC2 and pull the latest:
```bash
cd wtcloudnew
git pull origin cloud-deployment
cd server
npm install
pm2 restart mess-server
```

---

## Quick Checklist Before Demo

- [ ] DocumentDB status: Available
- [ ] EC2 status: Running
- [ ] Server responding: http://EC2_IP:5000/api/health returns {"status":"ok"}
- [ ] CloudFront URL opens the website
- [ ] Data loads on Customers, Dashboard, Attendance pages
- [ ] Scanner webcam works (HTTPS via CloudFront)
- [ ] Manual ID Lookup works: type MESS-0001 → Look Up

---

## URLs

| What | URL |
|---|---|
| Cloud website | https://your-distribution.cloudfront.net |
| API health check | http://13.201.74.167:5000/api/health |
| S3 website (HTTP, no webcam) | http://mess-frontend-pritam.s3-website.ap-south-1.amazonaws.com |
| Local website | http://localhost:5173 |
| Local API | http://localhost:5000/api/health |
| GitHub repo | https://github.com/matirp/wtcloudnew |
