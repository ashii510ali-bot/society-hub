SocietyHub – Event Management System
📌 Overview

SocietyHub ek role-based Event Management Web Application hai jo Node.js, Express.js aur MySQL par based hai.

Is system mein:

👤 Admin members approve karta hai

👑 Society Leader events create karta hai

🙋 Members feedback dete hain

🛠 Technologies Used

Node.js

Express.js

MySQL

Express-session

Multer (File Upload)

HTML, CSS, JavaScript

🚀 Features
👤 Admin

Pending members approve kar sakta hai

Dashboard summary dekh sakta hai

Total Events

Total Members

Total Feedback

👑 Society Leader

New event create kar sakta hai

Event poster upload kar sakta hai

Event delete kar sakta hai

🙋 Member

Register karta hai (Admin approval required)

Events dekh sakta hai

Feedback submit kar sakta hai

📂 Project Structure
SocietyHub/
│
├── public/
│   ├── uploads/
│   ├── login.html
│   ├── register.html
│   ├── admin-dashboard.html
│   ├── leader-dashboard.html
│   ├── member-dashboard.html
│   ├── create_event.html
│
├── server.js
├── package.json
└── README.md
⚙️ Installation Steps

Project download karein

Terminal open karein project folder mein

Dependencies install karein:

npm install

MySQL database create karein (dtv naam se)

Server start karein:

node server.js

Browser mein open karein:

http://localhost:3000
🔐 System Roles

Admin

Society Leader

Member

📌 Future Improvements

Password hashing (bcrypt)

Event update feature

Better UI design

Improved validation

👩‍💻 Author

Ayesha Ali
