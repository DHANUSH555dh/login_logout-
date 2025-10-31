// Toggle logic
const showSignupLink = document.getElementById("showSignup");
const showLoginLink = document.getElementById("showLogin");
const loginForm = document.getElementById("loginForm");
const signupForm = document.getElementById("signupForm");
const loginMsg = document.getElementById("loginMsg");
const signupMsg = document.getElementById("signupMsg");

showSignupLink.addEventListener("click", (e) => { e.preventDefault(); loginForm.classList.remove("active"); signupForm.classList.add("active"); });
showLoginLink.addEventListener("click", (e) => { e.preventDefault(); signupForm.classList.remove("active"); loginForm.classList.add("active"); });

// Signup submit
signupForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  signupMsg.innerText = "";
  const name = document.getElementById("signupName").value.trim();
  const email = document.getElementById("signupEmail").value.trim();
  const password = document.getElementById("signupPassword").value;

  if (!name || !email || !password) { signupMsg.innerText = "Please fill all fields"; return; }

  const res = await fetch("/signup", {
    method: "POST", headers: { "Content-Type":"application/json" }, body: JSON.stringify({ name, email, password })
  });
  const data = await res.json();
  if (data.success) {
    signupMsg.style.color = "#c8ffd7";
    signupMsg.innerText = "Signup successful! Redirecting to login...";
    setTimeout(()=>{ signupForm.reset(); signupForm.classList.remove("active"); loginForm.classList.add("active"); signupMsg.innerText=""; }, 900);
  } else {
    signupMsg.style.color = "#ffd7d7";
    signupMsg.innerText = data.message || "Signup failed";
  }
});

// Login submit
loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  loginMsg.innerText = "";
  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value;

  const res = await fetch("/login", {
    method: "POST", headers: { "Content-Type":"application/json" }, body: JSON.stringify({ email, password })
  });
  const data = await res.json();
  if (data.success) {
    // on success, redirect to dashboard
    window.location.href = "/dashboard.html";
  } else {
    loginMsg.style.color = "#ffd7d7";
    loginMsg.innerText = data.message || "Login failed";
  }
});
