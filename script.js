const loginScreen = document.getElementById("loginScreen");
const choiceScreen = document.getElementById("choiceScreen");
const app = document.getElementById("app");
const sirp = document.getElementById("sirp");
const waste = document.getElementById("waste");

window.onload = () => {
  const stage = localStorage.getItem("stage");
  if (stage === "choice") showChoice();
  else if (stage === "sirp") showSirp();
  else if (stage === "waste") showWaste();
};

// LOGIN
document.getElementById("loginForm").onsubmit = async e => {
  e.preventDefault();
  const res = await fetch("/api/login", {
    method: "POST",
    headers: {"Content-Type":"application/json"},
    body: JSON.stringify({
      username: e.target[0].value,
      password: e.target[1].value
    })
  });
  if (res.ok) {
    localStorage.setItem("stage","choice");
    showChoice();
  } else alert("Wrong Login");
};

document.getElementById("goSirp").onclick = () => {
  localStorage.setItem("stage","sirp");
  showSirp();
};

document.getElementById("goWaste").onclick = () => {
  localStorage.setItem("stage","waste");
  showWaste();
};

function showChoice(){
  loginScreen.classList.add("hidden");
  choiceScreen.classList.remove("hidden");
}

function showSirp(){
  choiceScreen.classList.add("hidden");
  app.classList.remove("hidden");
  sirp.classList.remove("hidden");
  waste.classList.add("hidden");
  loadReports();
}

function showWaste(){
  choiceScreen.classList.add("hidden");
  app.classList.remove("hidden");
  waste.classList.remove("hidden");
  sirp.classList.add("hidden");
  loadReports();
}

function logout(){
  localStorage.clear();
  location.reload();
}

// INCIDENT
document.getElementById("incidentForm").onsubmit = async e => {
  e.preventDefault();
  await fetch("/api/report", {
    method:"POST",
    headers:{"Content-Type":"application/json"},
    body:JSON.stringify({
      category:"incident",
      name:e.target[0].value,
      type:e.target[2].value,
      priority:e.target[4].value
    })
  });
  e.target.reset();
  loadReports();
};

// WASTE
document.getElementById("wasteForm").onsubmit = async e => {
  e.preventDefault();
  await fetch("/api/report", {
    method:"POST",
    headers:{"Content-Type":"application/json"},
    body:JSON.stringify({
      category:"waste",
      location:e.target[0].value,
      type:e.target[2].value
    })
  });
  e.target.reset();
  loadReports();
};

// LOAD DATA
async function loadReports(){
  const res = await fetch("/api/reports");
  const data = await res.json();
  const tbody = document.getElementById("history");
  tbody.innerHTML="";
  data.reverse().forEach((r,i)=>{
    tbody.innerHTML += `<tr><td>${i+1}</td><td>${r.time}</td><td>${r.category}</td></tr>`;
  });
}

document.getElementById("form").addEventListener("submit", e => {
  e.preventDefault();

  const form = e.target;

  const report = {
    category: "incident",
    type: form.querySelector("select").value,
    priority: form.querySelectorAll("select")[1].value,
    description: form.querySelector("textarea").value,
    time: new Date().toLocaleString()
  };

  // Get old reports
  const reports = JSON.parse(localStorage.getItem("reports")) || [];
  reports.push(report);
  localStorage.setItem("reports", JSON.stringify(reports));

  // 🔴 ALARM
  document.getElementById("alarm").classList.add("show");
  document.body.classList.add("alarm-active");
  document.getElementById("explosionSound").play();

  setTimeout(() => {
    document.getElementById("alarm").classList.remove("show");
    document.body.classList.remove("alarm-active");
  }, 2000);

  form.reset();
});

if (loginSuccess) {
  localStorage.setItem("admin", "true");
  window.location.href = "admin.html";
}
