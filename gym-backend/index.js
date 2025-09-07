const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const oracledb = require("oracledb");
const dbConfig = require("./dbconfig");

const app = express();
const PORT = 5000;

app.use(cors());
app.use(bodyParser.json());

// Set Oracle DB output format
oracledb.outFormat = oracledb.OUT_FORMAT_OBJECT;

// Signup endpoint
app.post("/api/signup", async (req, res) => {
  const { full_name, email, password, plan } = req.body;

  try {
    const conn = await oracledb.getConnection(dbConfig);

    await conn.execute(
      `BEGIN signup_user(:full_name, :email, :password, :plan); END;`,
      { full_name, email, password, plan }
    );

    await conn.commit();
    await conn.close();

    res.json({ message: "Signup successful!" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Signup failed." });
  }
});

// Login endpoint
app.post("/api/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    const conn = await oracledb.getConnection(dbConfig);

    // For demo purposes, we'll use a simple query
    // In production, you should hash passwords
    const result = await conn.execute(
      `SELECT member_id, email, full_name, plan, join_date
       FROM members
       WHERE email = :email AND password = :password`,
      { email, password }
    );

    await conn.close();

    if (result.rows.length > 0) {
      const user = result.rows[0];
      res.json({
        success: true,
        message: "Login successful",
        user: {
          MEMBER_ID: user.MEMBER_ID,
          EMAIL: user.EMAIL,
          FULL_NAME: user.FULL_NAME,
          PLAN: user.PLAN,
          JOIN_DATE: user.JOIN_DATE
        }
      });
    } else {
      res.status(401).json({ success: false, message: "Invalid email or password" });
    }

  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// Dashboard API endpoints

// Get user profile
app.get("/api/user/profile/:memberId", async (req, res) => {
  const { memberId } = req.params;

  try {
    const conn = await oracledb.getConnection(dbConfig);

    const result = await conn.execute(
      `SELECT member_id, email, full_name, plan, join_date, phone, address
       FROM members
       WHERE member_id = :memberId`,
      { memberId }
    );

    await conn.close();

    if (result.rows.length > 0) {
      const user = result.rows[0];
      res.json({
        member_id: user.MEMBER_ID,
        email: user.EMAIL,
        full_name: user.FULL_NAME,
        plan: user.PLAN,
        join_date: user.JOIN_DATE,
        phone: user.PHONE || '+91 9876543210',
        address: user.ADDRESS || '123 Fitness Ave, Your City'
      });
    } else {
      res.status(404).json({ message: "User not found" });
    }

  } catch (err) {
    console.error(err);
    // Return demo data if database fails
    res.json({
      member_id: memberId,
      email: 'demo@pulsefit.com',
      full_name: 'Demo User',
      plan: 'Quarterly',
      join_date: '2024-01-15',
      phone: '+91 9876543210',
      address: '123 Fitness Ave, Your City'
    });
  }
});

// Get user's coach information
app.get("/api/user/coach/:memberId", async (req, res) => {
  const { memberId } = req.params;

  try {
    const conn = await oracledb.getConnection(dbConfig);

    const result = await conn.execute(
      `SELECT c.coach_id, c.name, c.specialty, c.phone, c.email, c.photo_url
       FROM coaches c
       JOIN member_coach_assignments mca ON c.coach_id = mca.coach_id
       WHERE mca.member_id = :memberId`,
      { memberId }
    );

    await conn.close();

    if (result.rows.length > 0) {
      const coach = result.rows[0];
      res.json({
        coach_id: coach.COACH_ID,
        name: coach.NAME,
        specialty: coach.SPECIALTY,
        phone: coach.PHONE,
        email: coach.EMAIL,
        photo: coach.PHOTO_URL || 'https://via.placeholder.com/80x80?text=Coach'
      });
    } else {
      // Return demo coach data
      res.json({
        coach_id: 1,
        name: 'Sarah Johnson',
        specialty: 'Strength Training & Nutrition',
        phone: '+91 9876543210',
        email: 'sarah.johnson@pulsefit.com',
        photo: 'https://via.placeholder.com/80x80?text=SJ'
      });
    }

  } catch (err) {
    console.error(err);
    // Return demo coach data if database fails
    res.json({
      coach_id: 1,
      name: 'Sarah Johnson',
      specialty: 'Strength Training & Nutrition',
      phone: '+91 9876543210',
      email: 'sarah.johnson@pulsefit.com',
      photo: 'https://via.placeholder.com/80x80?text=SJ'
    });
  }
});

// Get user's workout plan
app.get("/api/user/workout-plan/:memberId", async (req, res) => {
  const { memberId } = req.params;

  try {
    const conn = await oracledb.getConnection(dbConfig);

    const result = await conn.execute(
      `SELECT wp.plan_id, wp.name, wp.description, wp.duration, wp.difficulty_level
       FROM workout_plans wp
       JOIN member_workout_plans mwp ON wp.plan_id = mwp.plan_id
       WHERE mwp.member_id = :memberId AND mwp.is_active = 1`,
      { memberId }
    );

    await conn.close();

    if (result.rows.length > 0) {
      const plan = result.rows[0];
      res.json({
        plan_id: plan.PLAN_ID,
        name: plan.NAME,
        description: plan.DESCRIPTION,
        duration: plan.DURATION,
        difficulty_level: plan.DIFFICULTY_LEVEL,
        schedule: [
          { day: 'Monday', workout: 'Upper Body Strength', duration: '60 min' },
          { day: 'Tuesday', workout: 'Cardio HIIT', duration: '45 min' },
          { day: 'Wednesday', workout: 'Lower Body Strength', duration: '60 min' },
          { day: 'Thursday', workout: 'Active Recovery', duration: '30 min' },
          { day: 'Friday', workout: 'Full Body Circuit', duration: '50 min' },
          { day: 'Saturday', workout: 'Cardio Endurance', duration: '40 min' },
          { day: 'Sunday', workout: 'Rest Day', duration: 'Rest' }
        ]
      });
    } else {
      // Return demo workout plan
      res.json({
        plan_id: 1,
        name: 'Strength & Cardio Combo',
        description: 'A comprehensive workout plan combining strength training and cardiovascular exercises to build muscle and improve endurance.',
        duration: '8 weeks',
        difficulty_level: 'Intermediate',
        schedule: [
          { day: 'Monday', workout: 'Upper Body Strength', duration: '60 min' },
          { day: 'Tuesday', workout: 'Cardio HIIT', duration: '45 min' },
          { day: 'Wednesday', workout: 'Lower Body Strength', duration: '60 min' },
          { day: 'Thursday', workout: 'Active Recovery', duration: '30 min' },
          { day: 'Friday', workout: 'Full Body Circuit', duration: '50 min' },
          { day: 'Saturday', workout: 'Cardio Endurance', duration: '40 min' },
          { day: 'Sunday', workout: 'Rest Day', duration: 'Rest' }
        ]
      });
    }

  } catch (err) {
    console.error(err);
    // Return demo workout plan if database fails
    res.json({
      plan_id: 1,
      name: 'Strength & Cardio Combo',
      description: 'A comprehensive workout plan combining strength training and cardiovascular exercises.',
      duration: '8 weeks',
      difficulty_level: 'Intermediate',
      schedule: [
        { day: 'Monday', workout: 'Upper Body Strength', duration: '60 min' },
        { day: 'Tuesday', workout: 'Cardio HIIT', duration: '45 min' },
        { day: 'Wednesday', workout: 'Lower Body Strength', duration: '60 min' },
        { day: 'Thursday', workout: 'Active Recovery', duration: '30 min' },
        { day: 'Friday', workout: 'Full Body Circuit', duration: '50 min' },
        { day: 'Saturday', workout: 'Cardio Endurance', duration: '40 min' },
        { day: 'Sunday', workout: 'Rest Day', duration: 'Rest' }
      ]
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`PulseFit Gym Backend running on http://localhost:${PORT}`);
  console.log('Available endpoints:');
  console.log('- POST /api/signup - User registration');
  console.log('- POST /api/login - User login');
  console.log('- GET /api/user/profile/:memberId - Get user profile');
  console.log('- GET /api/user/coach/:memberId - Get user coach info');
  console.log('- GET /api/user/workout-plan/:memberId - Get user workout plan');
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
