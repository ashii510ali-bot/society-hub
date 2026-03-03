const express = require("express");
const mysql = require("mysql2");
const path = require("path");
const session = require("express-session");
const multer = require("multer");
const fs = require("fs");

const app = express();

// ================= MIDDLEWARE =================
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.use(session({
  secret: "societyhub_secret",
  resave: false,
  saveUninitialized: false
}));

// ================= DATABASE =================
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "12345",
  database: "dtv"
});

db.connect(err => { 
  if(err) throw err; 
  console.log("Database Connected"); 
});

// ================= FILE UPLOAD =================
const uploadDir = path.join(__dirname, "public/uploads");
if(!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive:true });

const storage = multer.diskStorage({
  destination: (req,file,cb) => cb(null, uploadDir),
  filename: (req,file,cb) => cb(null, Date.now() + "-" + file.originalname)
});

const upload = multer({ storage });

// ================= ROUTES =================

// Home
app.get("/", (req,res) => 
  res.sendFile(path.join(__dirname,"public/login.html"))
);

// ================= REGISTER =================
app.post("/register", (req,res) => {
  const {name,email,password,role} = req.body;

  const sql = `
    INSERT INTO users (name,email,password,role,status) 
    VALUES (?,?,?,?, 'pending')
  `;

  db.query(sql,[name,email,password,role], err => {
    if(err) return res.send("User already exists");
    res.send("Registered Successfully. Wait for Admin Approval.");
  });
});

// ================= LOGIN =================
app.post("/login", (req,res) => {
  const {email,password,role} = req.body;

  const sql = `
    SELECT * FROM users 
    WHERE email=? AND password=? AND role=? AND status='approved'
  `;

  db.query(sql,[email,password,role], (err,result)=>{
    if(err) throw err;

    if(result.length>0){
      req.session.user = result[0];

      if(role==="Admin") return res.redirect("/admin-dashboard.html");
      if(role==="Society Leader") return res.redirect("/leader-dashboard.html");
      if(role==="Member") return res.redirect("/member-dashboard.html");

    } else {
      res.send("Invalid Credentials OR Not Approved By Admin");
    }
  });
});

// ================= CREATE EVENT (FIXED) =================
app.post("/create_event", upload.single("poster"), (req,res)=>{

  if(!req.session.user || req.session.user.role!=="Society Leader"){
    return res.send("Only Leader Can Create Event");
  }

  const { title, venue, date, time, description } = req.body;

  let posterName = "";
  if(req.file){
    posterName = req.file.filename;
  }

  const sql = `
    INSERT INTO events 
    (title, venue, date, description, time, poster, leader_id) 
    VALUES (?,?,?,?,?,?,?)
  `;

  db.query(sql,
    [
      title,
      venue,
      date,
      description,
      time,
      posterName,
      req.session.user.user_id   // ✅ leader_id correctly inserted
    ],
    (err)=>{
      if(err){
        console.log("Event Insert Error:",err);
        return res.send("Error creating event");
      }

      // ✅ Correct file name with underscore
      res.redirect("/create_event.html?success=Event Created Successfully");
    }
  );
});

// ================= GET EVENTS =================
app.get("/get-events",(req,res)=>{
  db.query("SELECT * FROM events ORDER BY event_id DESC",(err,result)=>{
    if(err) return res.status(500).json({error:err.message});
    res.json(result);
  });
});

// ================= GET MEMBER FEEDBACK FOR LEADER =================

// ================= DASHBOARD SUMMARY (Admin Only) =================
app.get("/dashboard-summary",(req,res)=>{
  if(!req.session.user || req.session.user.role!=="Admin")
    return res.status(401).json({error:"Unauthorized"});

  db.query("SELECT COUNT(*) AS total_events FROM events",(err,events)=>{
    if(err) return res.status(500).json({error:err.message});

    db.query("SELECT COUNT(*) AS total_members FROM users WHERE role='Member' AND status='approved'",(err2,members)=>{
      if(err2) return res.status(500).json({error:err2.message});

      db.query("SELECT COUNT(*) AS total_feedback FROM feedback",(err3,feedback)=>{
        if(err3) return res.status(500).json({error:err3.message});

        res.json({
          total_events: events[0].total_events,
          total_members: members[0].total_members,
          total_feedback: feedback[0].total_feedback
        });
      });
    });
  });
});

// ================= GET PENDING MEMBERS =================
app.get("/get-pending-members",(req,res)=>{
  if(!req.session.user || req.session.user.role!=="Admin")
    return res.status(401).json({error:"Unauthorized"});

  db.query(
    "SELECT * FROM users WHERE status='pending'",
    (err,result)=>{
      if(err) return res.status(500).json({error:err.message});
      res.json(result);
    }
  );
});

// ================= APPROVE MEMBER =================
app.post("/approve-member",(req,res)=>{
  const { user_id } = req.body;

  if(!req.session.user || req.session.user.role!=="Admin")
    return res.status(401).json({error:"Unauthorized"});

  db.query(
    "UPDATE users SET status='approved' WHERE user_id=?",
    [user_id],
    (err)=>{
      if(err) return res.status(500).json({error:err.message});
      res.json({success:true,message:"User Approved Successfully"});
    }
  );
});

// ================= DELETE EVENT =================
app.post("/delete-event",(req,res)=>{
  const { event_id } = req.body;
  if(!req.session.user || req.session.user.role!=="Society Leader")
    return res.status(401).json({error:"Unauthorized"});

  db.query("DELETE FROM events WHERE event_id=?", [event_id], (err)=>{
    if(err) return res.status(500).json({error:err.message});
    res.json({success:true,message:"Event Deleted Successfully"});
  });
});
// ================= SUBMIT FEEDBACK =================
app.post("/feedback", (req,res)=>{
  if(!req.session.user || req.session.user.role!=="Member"){
    return res.send("Only Members Can Give Feedback");
  }

  const { event_id, rating, comment } = req.body;
  const user_id = req.session.user.user_id;

  const sql = `
    INSERT INTO feedback (event_id, user_id, rating, comment, created_at)
    VALUES (?,?,?,?, NOW())
  `;

  db.query(sql, [event_id, user_id, rating, comment], (err)=>{
    if(err){
      console.log("Feedback Insert Error:", err);
      return res.send("Error submitting feedback");
    }

    // redirect to same page with success message
    res.redirect(`/feedback.html?event_id=${event_id}&success=Feedback Submitted Successfully`);
  });
});
// ================= LOGOUT =================
app.get("/logout",(req,res)=> 
  req.session.destroy(()=>res.redirect("/"))
);

app.listen(3000,()=>console.log("Server running on http://localhost:3000"));