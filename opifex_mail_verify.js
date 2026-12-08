#!/usr/bin/env node
const dns = require("dns").promises;

const DISPOSABLE = new Set([
  "mailinator.com", "guerrillamail.com", "10minutemail.com", "tempmail.com",
  "temp-mail.org", "yopmail.com", "sharklasers.com", "throwawaymail.com",
]);

async function main() {
  console.log("\x1b[95m  OPİFEX MAIL VERIFY — E-posta, MX & SPF/DMARC Doğrulayıcı\x1b[0m\n");
  const email = (process.argv[2] || "").trim().toLowerCase();
  if (!email || email === "--help") {
    console.log("  Kullanım: node opifex_mail_verify.js kullanici@domain.com");
    return;
  }
  const validFmt = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  if (!validFmt) {
    console.log("\x1b[91m  [✗] Geçersiz e-posta formatı.\x1b[0m");
    process.exit(1);
  }
  const domain = email.split("@")[1];
  const isDisp = DISPOSABLE.has(domain);
  console.log(`  [*] Domain: ${domain}`);
  console.log(isDisp ? "\x1b[91m  [!] Geçici (Disposable) e-posta servisi!\x1b[0m" : "\x1b[92m  [✓] Geçici servis listesinde değil.\x1b[0m");

  if (!process.argv.includes("--offline")) {
    const mx = await dns.resolveMx(domain).catch(() => []);
    const txt = (await dns.resolveTxt(domain).catch(() => [])).map((a) => a.join(""));
    const dmarc = (await dns.resolveTxt("_dmarc." + domain).catch(() => [])).map((a) => a.join(""));
    const hasSpf = txt.some((t) => t.toLowerCase().startsWith("v=spf1"));
    const hasDmarc = dmarc.some((t) => t.toLowerCase().startsWith("v=dmarc1"));
    console.log(mx.length ? `\x1b[92m  [✓] MX (${mx.length}): ${mx[0].exchange}\x1b[0m` : "\x1b[91m  [✗] MX kaydı yok\x1b[0m");
    console.log(hasSpf ? "\x1b[92m  [✓] SPF kaydı mevcut\x1b[0m" : "\x1b[93m  [!] SPF kaydı eksik\x1b[0m");
    console.log(hasDmarc ? "\x1b[92m  [✓] DMARC kaydı mevcut\x1b[0m" : "\x1b[93m  [!] DMARC kaydı eksik\x1b[0m");
  }
}
main().catch((e) => { console.error(e.message); process.exit(1); });
