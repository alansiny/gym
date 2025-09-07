const express = require("express");
const oracledb = require("oracledb");
const bodyParser = require("body-parser");

const app = express();
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

async function init() {
  try {
    oracledb.initOracleClient({ libDir: "C:\\oracle\\instantclient_21_13" }); // adjust path
  } catch (err) {
    console.error("Oracle Client Init Error:", err);
  }
}

init();

// Handle Sign Up
app.post("/signup", async (req, res) => {
  const { fullname, email, password, plan } = req.body;

  try {
    const conn = await oracledb.getConnection({
      user: "GYM_USER",
      password: "1234",
      connectString: "localhost:1521/XEPDB1"
    });

    await conn.execute(
      `BEGIN
         signup_user(:fullname, :email, :password, :plan);
       END;`,
      { fullname, email, password, plan }
    );

    await conn.close();
    res.send("Signup successful!");
  } catch (err) {
    console.error(err);
    res.status(500).send("Signup failed: " + err.message);
  }
});

app.listen(3000, () => {
  console.log("Server running at http://localhost:3000");
});
