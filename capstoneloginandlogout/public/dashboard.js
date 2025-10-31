// Elements
const feedbackBtn = document.getElementById("feedbackBtn");
const logoutBtn = document.getElementById("logoutBtn");
const feedbackModal = document.getElementById("feedbackModal");
const closeModal = document.getElementById("closeModal");
const cancelFeedback = document.getElementById("cancelFeedback");
const stars = Array.from(document.querySelectorAll(".star"));
const submitFeedback = document.getElementById("submitFeedback");
const feedbackMsg = document.getElementById("feedbackMsg");
const feedbackComment = document.getElementById("feedbackComment");
const welcomeLine = document.getElementById("welcomeLine");

let selectedRating = 0;

// Get current user and update welcome
async function loadMe(){
  const res = await fetch("/me");
  const data = await res.json();
  if (data.loggedIn && data.user) {
    welcomeLine.innerText = `Welcome, ${data.user.name}!`;
  } else {
    // not logged in -> go to login
    window.location.href = "/";
  }
}
loadMe();

// Open modal
feedbackBtn.addEventListener("click", () => {
  feedbackModal.setAttribute("aria-hidden", "false");
  feedbackMsg.innerText = "";
});

// Close modal
closeModal.addEventListener("click", () => feedbackModal.setAttribute("aria-hidden", "true"));
cancelFeedback.addEventListener("click", () => feedbackModal.setAttribute("aria-hidden", "true"));

// star selection
stars.forEach(s => {
  s.addEventListener("click", () => {
    selectedRating = Number(s.dataset.value);
    stars.forEach(st => {
      st.classList.toggle("selected", Number(st.dataset.value) <= selectedRating);
    });
  });
});

// submit feedback
submitFeedback.addEventListener("click", async () => {
  if (!selectedRating) { feedbackMsg.style.color = "#ffd7d7"; feedbackMsg.innerText = "Please choose a star rating"; return; }
  const comment = feedbackComment.value.trim();
  const res = await fetch("/feedback", {
    method: "POST", headers: {"Content-Type":"application/json"},
    body: JSON.stringify({ rating: selectedRating, comment })
  });
  const data = await res.json();
  if (data.success) {
    feedbackMsg.style.color = "#c8ffd7";
    feedbackMsg.innerText = data.message || "Thanks!";
    setTimeout(() => {
      feedbackModal.setAttribute("aria-hidden", "true");
      selectedRating = 0;
      stars.forEach(st => st.classList.remove("selected"));
      feedbackComment.value = "";
    }, 900);
  } else {
    feedbackMsg.style.color = "#ffd7d7";
    feedbackMsg.innerText = data.message || "Error";
  }
});

// logout
logoutBtn.addEventListener("click", async () => {
  await fetch("/logout");
  window.location.href = "/";
});
