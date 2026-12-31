/**
 * Run once to create the first super admin.
 * Usage:
 *   node scripts/seed-admin.js
 *   node scripts/seed-admin.js --name="Edison" --email="you@example.com" --password="yourpassword"
 */

require("dotenv").config({ path: require("path").join(__dirname, "../.env") });

const bcrypt    = require("bcryptjs");
const mysqlConnect = require("../config/conn");

const args = Object.fromEntries(
  process.argv.slice(2)
    .filter(a => a.startsWith("--"))
    .map(a => { const [k, ...v] = a.slice(2).split("="); return [k, v.join("=")]; })
);

const name     = args.name     || "Super Admin";
const email    = args.email    || "admin@portek.com";
const password = args.password || "portek@.111";

async function seed() {
  console.log("\n🌱 Portek — Seed Super Admin\n");

  const conn = await mysqlConnect();

  // Check if admin already exists
  const [existing] = await conn.execute(
    "SELECT id, email FROM admin WHERE email = ?", [email]
  );

  if (existing.length > 0) {
    console.log(`✅ Admin already exists: ${existing[0].email} (id: ${existing[0].id})`);
    console.log("   Nothing to do. Use the dashboard to add more admins.\n");
    process.exit(0);
  }

  const hashed = await bcrypt.hash(password, 10);

  const [result] = await conn.execute(
    "INSERT INTO admin (name, email, password) VALUES (?, ?, ?)",
    [name, email, hashed]
  );

  console.log(`✅ Super admin created!`);
  console.log(`   ID:    ${result.insertId}`);
  console.log(`   Name:  ${name}`);
  console.log(`   Email: ${email}`);
  console.log(`   Pass:  ${password}`);
  console.log("\n   Login at /login\n");

  process.exit(0);
}

seed().catch(err => {
  console.error("❌ Seed failed:", err.message);
  process.exit(1);
});
