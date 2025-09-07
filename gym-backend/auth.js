import express from "express";
import { getConnection } from "../db.js";

const router = express.Router();

// POST /login
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    const conn = await getConnection();
    const result = await conn.execute(
      `SELECT member_id, email 
       FROM members 
       WHERE email = :email AND password = :password`,
      [email, password]
    );

    await conn.close();

    if (result.rows.length > 0) {
      res.json({ success: true, message: "Login successful", user: result.rows[0] });
    } else {
      res.status(401).json({ success: false, message: "Invalid email or password" });
    }

  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

export default router;
