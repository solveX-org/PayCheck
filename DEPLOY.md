# Deploying PayCheck to DigitalOcean

This guide covers two deployment paths:

- **App Platform** (recommended) — managed PaaS, no server management, automatic deploys from Git
- **Droplet** — a Linux VM for more control over the environment

---

## Option A — DigitalOcean App Platform (Recommended)

App Platform handles Node.js builds, HTTPS, scaling, and environment variables automatically. It is the closest equivalent to Vercel for Next.js.

### Prerequisites

- A DigitalOcean account — [create one here](https://cloud.digitalocean.com/registrations/new)
- Your code pushed to a GitHub / GitLab / Bitbucket repository
- Your Adzuna and Reed API keys

---

### Step 1 — Push the repository

```bash
# If you have not already created a remote repo
git remote add origin https://github.com/<your-username>/paycheck.git
git push -u origin main
```

---

### Step 2 — Create a new App

1. Log in to [cloud.digitalocean.com](https://cloud.digitalocean.com)
2. Click **Create → Apps**
3. Select **GitHub** (or GitLab / Bitbucket) and authorise DigitalOcean
4. Choose your `paycheck` repository and the `main` branch
5. Enable **Autodeploy** so every push to `main` triggers a new build

---

### Step 3 — Configure the build

App Platform should auto-detect a Next.js project. Confirm the settings:

| Setting | Value |
|---|---|
| **Build command** | `npm run build` |
| **Run command** | `npm run start` |
| **HTTP port** | `3000` |
| **Node.js version** | `20` |

If Node.js is not set to 20, add an environment variable:

```
ENGINES_NODE=20
```

Or add a `.node-version` file to the repo root:

```
20
```

---

### Step 4 — Add environment variables

In the App Platform editor, go to **App-Level Environment Variables** and add:

| Key | Value |
|---|---|
| `ADZUNA_APP_ID` | Your Adzuna app ID |
| `ADZUNA_APP_KEY` | Your Adzuna app key |
| `REED_API_KEY` | Your Reed API key |

Mark each variable as **Secret** so it is encrypted at rest.

> These variables are injected at build time and runtime. The Next.js API route (`app/api/paycheck/route.ts`) reads them via `process.env`.

---

### Step 5 — Choose a plan and deploy

- **Basic plan** (from $5/month) is sufficient for low-to-medium traffic
- Click **Create Resources** to start the first build
- The build takes 2–4 minutes; monitor progress in the **Activity** tab

Once the build succeeds, App Platform provides a `*.ondigitalocean.app` URL.

---

### Step 6 — Add a custom domain (optional)

1. In your app, go to **Settings → Domains**
2. Click **Add Domain** and enter your domain (e.g. `paycheck.yourdomain.com`)
3. Add a **CNAME** record with your DNS provider pointing to the provided App Platform hostname
4. DigitalOcean issues a free Let's Encrypt certificate automatically

---

### Redeploys

Every push to `main` triggers an automatic rebuild and redeploy (zero downtime rolling deploy).

To manually trigger a deploy:
```
DigitalOcean dashboard → Your App → Actions → Force Rebuild & Deploy
```

---

## Option B — Droplet (Ubuntu 22.04)

Use this path if you need full server control, want to co-host other services, or prefer managing your own infrastructure.

### Prerequisites

- A DigitalOcean Droplet running **Ubuntu 22.04 LTS**
- A non-root user with `sudo` privileges
- SSH access to the server

Minimum recommended spec: **1 vCPU / 1 GB RAM / 25 GB SSD** (Basic Droplet, ~$6/month)

---

### Step 1 — Provision the Droplet

```bash
# Create via the CLI (optional — or use the web dashboard)
doctl compute droplet create paycheck \
  --region lon1 \
  --image ubuntu-22-04-x64 \
  --size s-1vcpu-1gb \
  --ssh-keys <your-ssh-key-id>
```

---

### Step 2 — Install Node.js 20

```bash
ssh root@<your-droplet-ip>

# Install Node.js 20 via NodeSource
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Verify
node -v   # should print v20.x.x
npm -v
```

---

### Step 3 — Clone and build the app

```bash
# Install git
sudo apt-get install -y git

# Clone your repo
git clone https://github.com/<your-username>/paycheck.git /var/www/PayCheck
cd /var/www/PayCheck

# Install dependencies
npm ci --omit=dev

# Create .env.local with your API keys
cat > .env.local << 'EOF'
ADZUNA_APP_ID=your_adzuna_app_id
ADZUNA_APP_KEY=your_adzuna_app_key
REED_API_KEY=your_reed_api_key
EOF

# Build
npm run build
```

---

### Step 4 — Run with systemd

systemd keeps the app alive and restarts it on crashes or reboots.

```bash
# Create a systemd service file
sudo tee /etc/systemd/system/paycheck.service > /dev/null << 'EOF'
[Unit]
Description=PayCheck Next.js Application
After=network.target

[Service]
Type=simple
User=www-data
WorkingDirectory=/var/www/PayCheck
Environment=NODE_ENV=production
EnvironmentFile=/var/www/PayCheck/.env.local
ExecStart=/usr/bin/npm start
Restart=on-failure
RestartSec=10
StandardOutput=journal
StandardError=journal
SyslogIdentifier=paycheck

[Install]
WantedBy=multi-user.target
EOF

# Set proper permissions
sudo chown -R www-data:www-data /var/www/PayCheck

# Enable and start the service
sudo systemctl daemon-reload
sudo systemctl enable paycheck
sudo systemctl start paycheck
```

Check status:
```bash
sudo systemctl status paycheck
sudo journalctl -u paycheck -f  # follow logs
```

---

### Step 5 — Set up Nginx as a reverse proxy

```bash
sudo apt-get install -y nginx

sudo tee /etc/nginx/sites-available/paycheck > /dev/null << 'EOF'
server {
    listen 80;
    server_name your-domain.com www.your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
EOF

sudo ln -s /etc/nginx/sites-available/paycheck /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

---

### Step 6 — HTTPS with Certbot

```bash
sudo apt-get install -y certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com -d www.your-domain.com
# Follow the prompts — Certbot auto-renews the certificate
```

---

### Step 7 — Deploying updates

```bash
cd /var/www/PayCheck
git pull origin main
npm ci --omit=dev
npm run build
sudo systemctl restart paycheck
```

Or create a simple deploy script:

```bash
# /var/www/PayCheck/deploy.sh
#!/bin/bash
set -e
cd /var/www/PayCheck
git pull origin main
npm ci --omit=dev
npm run build
sudo systemctl restart paycheck
echo "Deploy complete"
```

```bash
chmod +x deploy.sh
sudo ./deploy.sh
```

---

## Environment Variables Reference

| Variable | Description |
|---|---|
| `ADZUNA_APP_ID` | Adzuna application ID from developer.adzuna.com |
| `ADZUNA_APP_KEY` | Adzuna application key |
| `REED_API_KEY` | Reed API key from reed.co.uk/developers |

---

## Firewall (Droplet only)

```bash
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw enable
sudo ufw status
```

---

## Monitoring

- **App Platform**: built-in metrics in the DigitalOcean dashboard (CPU, memory, requests)
- **Droplet**: install `htop` for real-time resource usage; use `journalctl` for app logs and `systemctl` for service status

```bash
sudo apt-get install -y htop
htop

# View app logs
sudo journalctl -u paycheck -f

# Check service status
sudo systemctl status paycheck
```
