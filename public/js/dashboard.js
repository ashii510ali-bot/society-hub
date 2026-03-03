
// ================= SHOW SUCCESS MESSAGE IF PRESENT =================
document.addEventListener("DOMContentLoaded", () => {
  const params = new URLSearchParams(window.location.search);
  const message = params.get("success");
  if (message) {
    const msgDiv = document.getElementById("successMessage");
    if (msgDiv) {
      msgDiv.textContent = message;
      setTimeout(() => { msgDiv.textContent = ""; }, 3000);
    }
  }
});

// ================= SUMMARY (Admin Only) =================
fetch("/dashboard-summary")
  .then(res => res.json())
  .then(data => {
    if (document.getElementById("eventsCount")) {
      document.getElementById("eventsCount").innerText = data.total_events;
      document.getElementById("membersCount").innerText = data.total_members;
      document.getElementById("feedbackCount").innerText = data.total_feedback;
    }
  });

// ================= PENDING USERS (FIXED ROUTES ONLY) =================
fetch("/get-pending-members")
  .then(res => res.json())
  .then(data => {
    if (document.getElementById("pendingUsers")) {
      let output = "";
      data.forEach(user => {
        output += `
          <p>
            ${user.name} - ${user.email}
            <button onclick="approveUser(${user.user_id})">
              Approve
            </button>
          </p>
        `;
      });
      document.getElementById("pendingUsers").innerHTML = output;
    }
  });

function approveUser(id) {
  fetch("/approve-member", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ user_id: id })
  }).then(() => location.reload());
}

// ================= GET EVENTS =================
fetch("/get-events")
  .then(res => res.json())
  .then(data => {

    // Leader View
    if (document.getElementById("leaderEvents")) {
      let output = "";
      data.forEach(event => {
        output += `
          <div class="card">
            <h4>${event.title}</h4>
            <p>${event.venue}</p>
            <p>${event.date}</p>

            <a href="edit-event.html?event_id=${event.event_id}">Edit</a>

            <form action="/delete-event" method="post">
              <input type="hidden" name="event_id" value="${event.event_id}">
              <button type="submit">Delete</button>
            </form>
          </div>
        `;
      });
      document.getElementById("leaderEvents").innerHTML = output;
    }

    // Member View (Mark Attendance removed)
    if (document.getElementById("memberEvents")) {
      let output = "";
      data.forEach(event => {
        output += `
          <div class="card">
            <h4>${event.title}</h4>
            <p>${event.venue}</p>
            <p>${event.date}</p>

            <a href="feedback.html?event_id=${event.event_id}">Give Feedback</a>
          </div>
        `;
      });
      document.getElementById("memberEvents").innerHTML = output;
    }

  });

// ================= GET ANNOUNCEMENTS =================
fetch("/get-announcements")
  .then(res => res.json())
  .then(data => {
    if (document.getElementById("announcements")) {
      let output = "";
      data.forEach(a => {
        output += `
          <div class="card">
            <p>${a.message}</p>
            <small>${a.date_sent}</small>
          </div>
        `;
      });
      document.getElementById("announcements").innerHTML = output;
    }
  });

// ================= GET MEMBERS =================
fetch("/get-members")
  .then(res => res.json())
  .then(data => {
    if (document.getElementById("membersList")) {
      let output = "";
      data.forEach(m => {
        output += `
          <div class="card">
            <p>${m.name}</p>
            <small>${m.email}</small>
          </div>
        `;
      });
      document.getElementById("membersList").innerHTML = output;
    }
  });

// ================= LEADER FEEDBACK =================
if(document.getElementById("leaderFeedbackList")){
  fetch("/get-feedback-leader")
    .then(res => res.json())
    .then(data => {
      let html = "";
      data.forEach(f => {
        html += `
          <div class="card">
            <strong>${f.user_name}</strong> rated ${f.rating}/5 for <em>${f.event_title}</em>
            <p>${f.comment}</p>
            <small>${new Date(f.created_at).toLocaleString()}</small>
          </div>
        `;
      });
      document.getElementById("leaderFeedbackList").innerHTML = html;
    });
}

// ================= ADMIN FEEDBACK =================
if(document.getElementById("adminFeedbackList")){
  fetch("/get-feedback-admin")
    .then(res => res.json())
    .then(data => {
      let html = "";
      data.forEach(f => {
        html += `
          <div class="card">
            <strong>${f.user_name}</strong> rated ${f.rating}/5 for <em>${f.event_title}</em>
            <p>${f.comment}</p>
            <small>${new Date(f.created_at).toLocaleString()}</small>
          </div>
        `;
      });
      document.getElementById("adminFeedbackList").innerHTML = html;
    });
}