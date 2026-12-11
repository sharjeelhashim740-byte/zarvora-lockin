# Putting Zarvora Lockin online

What you get: the website and the app at **https://lockin.zarvora.app**. It has free HTTPS, restarts itself, installs security updates automatically, and backs up its database every night.

Cost: about $14 a year for the domain. The server runs on Oracle Cloud's Always Free tier.

Steps marked **(you)** need your accounts or your card. Claude can do the steps marked **(Claude)**, after you say OK.

---

## Completely free option (no domain to buy)

Use a free **DuckDNS** address instead of buying `zarvora.app`. The rest of this guide stays the same, with three differences:

1. **Instead of step 1:** sign in at https://www.duckdns.org with Google. Claim a name such as `zarvoralockin`, and set its **current ip** to your Oracle server's public IP once you have it (after step 3).
2. **Skip step 4.** DuckDNS is your DNS.
3. **In step 5,** run the setup with your DuckDNS name and `--single`:

   ```bash
   ssh -i ~/.ssh/zarvora_lockin ubuntu@SERVER_IP 'sudo bash deploy/setup-server.sh zarvoralockin.duckdns.org --single'
   ```

Lockin is then at **https://zarvoralockin.duckdns.org**. If you buy a real domain later, run the setup again with the new name. Both addresses can keep working while people move over.

---

## 1. Buy the domain (you)

1. Sign in at https://dash.cloudflare.com.
2. Go to **Domain Registration → Register Domains**, search for `zarvora.app`, and buy it.

## 2. Make an SSH key on your Mac (you, once)

An SSH key lets your Mac log in to the server safely, with no password. In Terminal, run:

```bash
ssh-keygen -t ed25519 -f ~/.ssh/zarvora_lockin -C zarvora-lockin
```

Press Enter at each question. Choosing a passphrase is a good idea. Two files appear:

- `~/.ssh/zarvora_lockin` is **private**. Never share it.
- `~/.ssh/zarvora_lockin.pub` is public. You give this one to Oracle.

## 3. Create the free server (you)

1. Sign up at https://www.oracle.com/cloud/free/. A card is needed for identity checks only. Pick a **home region** near Pakistan, such as Mumbai or Dubai.
2. Go to **Compute → Instances → Create instance**.
   - **Image:** Canonical **Ubuntu 24.04**
   - **Shape:** **Ampere → VM.Standard.A1.Flex**, with 1 OCPU and 6 GB memory. It should show the "Always Free eligible" label.
   - **SSH keys:** "Paste public key". Paste the contents of `~/.ssh/zarvora_lockin.pub`. You can show them with `cat ~/.ssh/zarvora_lockin.pub`.
3. Click **Create**. Copy the **Public IP address** shown for the new server.
4. Open the web ports in Oracle's network settings:
   - Go to the instance's **Subnet**, then **Security List**, then **Add Ingress Rules**.
   - Source CIDR: `0.0.0.0/0`
   - IP protocol: TCP
   - Destination port range: `80,443`

If Oracle says it is "out of capacity", try again later or choose another availability domain. This is common on the free tier.

## 4. Point the domain at the server (you)

In Cloudflare, go to **zarvora.app → DNS → Records** and add three **A** records. Each one uses the server's public IP and Proxy status **DNS only** (grey cloud):

| Name     | Content        |
| -------- | -------------- |
| `lockin` | your server IP |
| `@`      | your server IP |
| `www`    | your server IP |

## 5. Set up the server (Claude, or you)

From the project folder on your Mac:

```bash
scp -i ~/.ssh/zarvora_lockin -r deploy ubuntu@SERVER_IP:~/
```

```bash
ssh -i ~/.ssh/zarvora_lockin ubuntu@SERVER_IP 'sudo bash deploy/setup-server.sh zarvora.app'
```

This takes a few minutes. It installs Caddy for HTTPS, Node.js (checked against its official checksum), the Lockin service and nightly backups. It also opens the web ports in the server's own firewall.

## 6. Publish Lockin (Claude, after your OK)

```bash
deploy/deploy.sh ubuntu@SERVER_IP ~/.ssh/zarvora_lockin
```

The script asks you to type `yes`. Then it runs the checks, builds, uploads and switches to the new version. If the new version doesn't start, it goes back to the previous one by itself.

Open **https://lockin.zarvora.app**. The first visit can take up to a minute while the HTTPS certificate is created.

---

## Everyday care

- **Updating the site:** commit your changes, then run the same `deploy/deploy.sh` command.
- **Backups:** these are taken nightly into `/var/backups/lockin` on the server, and the last 14 days are kept. Copy them off the server now and then:

  ```bash
  scp -i ~/.ssh/zarvora_lockin "ubuntu@SERVER_IP:/var/backups/lockin/*" ~/lockin-backups/
  ```

- **Seeing logs:**

  ```bash
  ssh -i ~/.ssh/zarvora_lockin ubuntu@SERVER_IP 'sudo journalctl -u lockin -n 100 --no-pager'
  ```

- **Settings and payment keys** live in `/etc/lockin/lockin.env` on the server. Only the server's administrator (root) can read that file. Payments stay **off** until the PayFast connection is built and you approve going live.

## Restoring a backup

```bash
ssh -i ~/.ssh/zarvora_lockin ubuntu@SERVER_IP
```

Then, on the server:

```bash
sudo systemctl stop lockin
sudo -u lockin bash -c 'gunzip -c /var/backups/lockin/lockin-DATE.db.gz > /var/lib/lockin/lockin.db && rm -f /var/lib/lockin/lockin.db-wal /var/lib/lockin/lockin.db-shm'
sudo systemctl start lockin
```
