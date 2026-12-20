const path = require("path");
const crypto = require("crypto");
const express = require("express");
const pool = require("./db");

const app = express();
const port = Number(process.env.PORT || 3000);
const categories = new Set(["standard", "pro", "vip"]);
const packs = new Set([
  "Час — 600 ₸",
  "3 часа — 1 500 ₸",
  "Ночь (22:00–08:00) — 2 500 ₸",
  "День (12 часов) — 3 500 ₸"
]);
const availableSeats = new Set([
  "A1", "A3", "A4", "A6", "B1", "B2", "B5", "B6",
  "C2", "C3", "C4", "C5", "D1", "D3", "D4", "D5", "D6"
]);

function requireAdmin(req, res, next) {
  const username = process.env.ADMIN_USERNAME;
  const password = process.env.ADMIN_PASSWORD;
  const credentials = req.get("authorization")?.match(/^Basic\s+([A-Za-z0-9+/]+={0,2})$/i);

  if (!username || !password) {
    return res.status(503).json({ error: "Admin access is not configured." });
  }

  if (credentials) {
    const provided = Buffer.from(credentials[1], "base64");
    const expected = Buffer.from(username + ":" + password);
    if (provided.length === expected.length && crypto.timingSafeEqual(provided, expected)) {
      return next();
    }
  }

  res.set("WWW-Authenticate", 'Basic realm="NEXUS.CLUB admin", charset="UTF-8"');
  return res.status(401).json({ error: "Admin login required." });
}

app.use(express.json({ limit: "10kb" }));
app.use("/css", express.static(path.join(__dirname, "css"), { dotfiles: "deny" }));
app.use("/js", express.static(path.join(__dirname, "js"), { dotfiles: "deny" }));

app.get("/api/items", async (req, res, next) => {
  try {
    const result = await pool.query(
      "SELECT id, name, category, price, cpu, gpu, monitor FROM items ORDER BY id"
    );
    res.json(result.rows);
  } catch (error) {
    next(error);
  }
});

app.post("/api/items", requireAdmin, async (req, res, next) => {
  const body = req.body && typeof req.body === "object" ? req.body : {};
  const { name, category, price, cpu, gpu, monitor } = body;
  const cleanName = typeof name === "string" ? name.trim() : "";
  const cleanCpu = typeof cpu === "string" ? cpu.trim() : "";
  const cleanGpu = typeof gpu === "string" ? gpu.trim() : "";
  const cleanMonitor = typeof monitor === "string" ? monitor.trim() : "";
  const numericPrice = Number(price);

  if (
    cleanName.length < 2 ||
    cleanName.length > 60 ||
    !categories.has(category) ||
    typeof price !== "number" ||
    !Number.isInteger(numericPrice) ||
    numericPrice < 1 ||
    numericPrice > 100000 ||
    !cleanCpu ||
    cleanCpu.length > 80 ||
    !cleanGpu ||
    cleanGpu.length > 80 ||
    !cleanMonitor ||
    cleanMonitor.length > 80
  ) {
    return res.status(400).json({ error: "Проверьте название, зону, цену и характеристики." });
  }

  try {
    const result = await pool.query(
      `INSERT INTO items (name, category, price, cpu, gpu, monitor)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, name, category, price, cpu, gpu, monitor`,
      [cleanName, category, numericPrice, cleanCpu, cleanGpu, cleanMonitor]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({ error: "Компьютер с таким названием уже есть." });
    }
    next(error);
  }
});

app.delete("/api/items/:id", requireAdmin, async (req, res, next) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ error: "Укажите корректный номер компьютера." });
  }

  try {
    const result = await pool.query("DELETE FROM items WHERE id = $1 RETURNING id", [id]);
    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Компьютер не найден." });
    }
    res.json({ message: "Компьютер удалён." });
  } catch (error) {
    next(error);
  }
});

app.post("/api/requests", async (req, res, next) => {
  const body = req.body && typeof req.body === "object" ? req.body : {};
  const { name, phone, date, time, seat, pack, student } = body;
  const cleanName = typeof name === "string" ? name.trim() : "";
  const cleanPhone = typeof phone === "string" ? phone.trim() : "";
  const validDate = typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date);
  const dateParts = validDate ? date.split("-").map(Number) : [];
  const parsedDate = validDate ? new Date(Date.UTC(dateParts[0], dateParts[1] - 1, dateParts[2])) : null;
  const isRealDate = parsedDate &&
    parsedDate.getUTCFullYear() === dateParts[0] &&
    parsedDate.getUTCMonth() === dateParts[1] - 1 &&
    parsedDate.getUTCDate() === dateParts[2];
  const today = new Date();
  const todayString = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0")
  ].join("-");
  const validTime = typeof time === "string" && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time);

  if (
    cleanName.length < 2 ||
    cleanName.length > 80 ||
    !/^\+7\s?\d{3}\s?\d{3}\s?\d{2}\s?\d{2}$/.test(cleanPhone) ||
    !isRealDate ||
    date < todayString ||
    !validTime ||
    !availableSeats.has(seat) ||
    !packs.has(pack) ||
    typeof student !== "boolean"
  ) {
    return res.status(400).json({ error: "Проверьте имя, телефон, место и данные бронирования." });
  }

  try {
    const result = await pool.query(
      `INSERT INTO requests (name, phone, request_date, start_time, seat, pack, student)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, name, phone, request_date, start_time, seat, pack, student, created_at`,
      [cleanName, cleanPhone, date, time, seat, pack, student]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({ error: "Это место уже забронировано на выбранное время." });
    }
    next(error);
  }
});

app.get("/api/requests", requireAdmin, async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT id, name, phone, request_date, start_time, seat, pack, student, created_at
       FROM requests
       ORDER BY created_at DESC`
    );
    res.json(result.rows);
  } catch (error) {
    next(error);
  }
});

app.get(
  ["/", "/index.html", "/computers.html", "/prices.html", "/booking.html", "/location.html"],
  (req, res) => {
    const page = req.path === "/" ? "index.html" : req.path.slice(1);
    res.sendFile(path.join(__dirname, page));
  }
);

app.get("/admin.html", requireAdmin, (req, res) => {
  res.sendFile(path.join(__dirname, "admin.html"));
});

app.use("/api", (req, res) => {
  res.status(404).json({ error: "API-маршрут не найден." });
});

app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }
  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Проверьте формат JSON-запроса." });
  }
  console.error("Request failed:", error);
  res.status(500).json({ error: "Не удалось выполнить запрос. Проверьте подключение к базе данных." });
});

app.listen(port, () => {
  console.log(`NEXUS.CLUB is running at http://localhost:${port}`);
});
