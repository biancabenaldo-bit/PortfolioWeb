const menuToggle = document.getElementById("menuToggle");
const sidebar = document.getElementById("sidebar");
const sidebarScrim = document.getElementById("sidebarScrim");
const mainNav = document.getElementById("mainNav");
const navLinks = [...mainNav.querySelectorAll("a")];
const panels = [...document.querySelectorAll(".page-panel")];

function closeSidebar() {
  sidebar.classList.remove("open"); sidebarScrim.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false"); menuToggle.textContent = "☰";
}
function showPanel(id, updateHash = true) {
  const target = document.getElementById(id);
  if (!target || !target.classList.contains("page-panel")) return;
  panels.forEach(panel => { panel.hidden = panel !== target; panel.classList.toggle("active-panel", panel === target); });
  navLinks.forEach(link => link.classList.toggle("active", link.getAttribute("href") === `#${id}`));
  if (updateHash) history.replaceState(null, "", `#${id}`);
  closeSidebar(); window.scrollTo({top: 0, behavior: "instant"});
}
menuToggle.addEventListener("click", () => {
  const opened = sidebar.classList.toggle("open"); sidebarScrim.classList.toggle("open", opened);
  menuToggle.setAttribute("aria-expanded", String(opened)); menuToggle.textContent = opened ? "×" : "☰";
});
sidebarScrim.addEventListener("click", closeSidebar);
navLinks.forEach(link => link.addEventListener("click", event => { event.preventDefault(); showPanel(link.getAttribute("href").slice(1)); }));
document.querySelectorAll("[data-go]").forEach(link => link.addEventListener("click", event => { event.preventDefault(); showPanel(link.dataset.go); }));
const initial = location.hash.slice(1);
showPanel(["home", "about", "skills", "projects", "contact"].includes(initial) ? initial : "home", false);
document.getElementById("sidebarYear").textContent = new Date().getFullYear();
document.addEventListener("keydown", event => { if (event.key === "Escape") { closeSidebar(); closeProjectForm(); closeProjectView(); } });

const starterProjects = [
 {id:"campusvoice",name:"CampusVoice",category:"FIGMA PROTOTYPE",description:"A student feedback management system concept for sharing opinions about campus services at DOrSU.",link:""},
 {id:"first-care-pharmacy",name:"First Care Pharmacy",category:"FUNDAMENTALS OF BUSINESS ANALYTICS",description:"A pharmacy project focused on organizing product and transaction information.",link:""},
 {id:"waste-management",name:"Waste Management System",category:"ENVIRONMENTAL TECHNOLOGY",description:"A system concept that supports waste reporting and proper waste management.",link:""},
 {id:"food-ordering",name:"Food Ordering System",category:"WEB DEVELOPMENT",description:"A simple food ordering system concept for browsing food items and managing orders.",link:""}
];
const storageKey = "biancaPortfolioProjectsV3";
let projects = (() => { try { return JSON.parse(localStorage.getItem(storageKey)) || starterProjects; } catch { return starterProjects; } })();
let editingId = null;
const grid = document.getElementById("projectsGrid"), form = document.getElementById("projectForm");
const formModal = document.getElementById("projectModal"), viewModal = document.getElementById("viewProjectModal");
function persist() { try { localStorage.setItem(storageKey, JSON.stringify(projects)); } catch { alert("Could not save changes in this browser."); } }
function escapeHTML(value) { return String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
function renderProjects() {
 grid.innerHTML = "";
 if (!projects.length) { grid.innerHTML = '<div class="empty-projects"><h3>No projects yet</h3><p>Choose Add Project to add one.</p></div>'; return; }
 projects.forEach((p,i) => {
  const card=document.createElement("article"); card.className="project-card";
  card.innerHTML=`<div class="project-card-top"><p class="project-type">${escapeHTML(p.category)}</p><span class="project-index">${String(i+1).padStart(2,"0")}</span></div><div class="project-info"><h3>${escapeHTML(p.name)}</h3><p>${escapeHTML(p.description)}</p></div><div class="project-card-actions"><button class="project-action" data-action="view" data-id="${escapeHTML(p.id)}">View</button><button class="project-action" data-action="edit" data-id="${escapeHTML(p.id)}">Update</button><button class="project-action delete" data-action="delete" data-id="${escapeHTML(p.id)}">Delete</button></div>`;
  grid.appendChild(card);
 });
}
function openProjectForm(p=null) {
 editingId=p?.id || null; form.reset();
 document.getElementById("projectModalTitle").textContent=p?"Update project":"Add a project";
 document.getElementById("projectModalEyebrow").textContent=p?"EDIT PROJECT DETAILS":"ADD TO YOUR PORTFOLIO";
 document.getElementById("saveProjectBtn").textContent=p?"Save Changes":"Add Project";
 document.getElementById("projectFormMessage").textContent="";
 if(p){document.getElementById("projectName").value=p.name;document.getElementById("projectCategory").value=p.category;document.getElementById("projectDescription").value=p.description;document.getElementById("projectLink").value=p.link||"";}
 formModal.hidden=false; document.getElementById("projectName").focus();
}
function closeProjectForm(){formModal.hidden=true;editingId=null;}
function closeProjectView(){viewModal.hidden=true;}
document.getElementById("addProjectBtn").addEventListener("click",()=>openProjectForm());
grid.addEventListener("click",event=>{
 const btn=event.target.closest("button[data-action]"); if(!btn)return;
 const p=projects.find(item=>item.id===btn.dataset.id); if(!p)return;
 if(btn.dataset.action==="view"){
  document.getElementById("viewProjectTitle").textContent=p.name;document.getElementById("viewProjectCategory").textContent=p.category;document.getElementById("viewProjectDescription").textContent=p.description;
  const a=document.getElementById("viewProjectLink"); if(p.link){a.href=p.link;a.hidden=false;}else{a.hidden=true;a.removeAttribute("href");} viewModal.hidden=false;
 } else if(btn.dataset.action==="edit") openProjectForm(p);
 else if(btn.dataset.action==="delete" && confirm(`Delete “${p.name}”?`)){projects=projects.filter(item=>item.id!==p.id);persist();renderProjects();}
});
form.addEventListener("submit",event=>{
 event.preventDefault(); const name=document.getElementById("projectName").value.trim(),category=document.getElementById("projectCategory").value.trim(),description=document.getElementById("projectDescription").value.trim(),link=document.getElementById("projectLink").value.trim();
 if(!name||!category||!description){document.getElementById("projectFormMessage").textContent="Please complete the required fields.";return;}
 if(link){try{const u=new URL(link);if(!["http:","https:"].includes(u.protocol))throw Error();}catch{document.getElementById("projectFormMessage").textContent="Enter a valid web link beginning with https://";return;}}
 if(editingId) projects=projects.map(p=>p.id===editingId?{...p,name,category,description,link}:p);
 else projects.push({id:`project-${Date.now()}`,name,category,description,link});
 persist();renderProjects();closeProjectForm();
});
document.querySelectorAll("[data-close-modal]").forEach(b=>b.addEventListener("click",closeProjectForm));
document.querySelectorAll("[data-close-view]").forEach(b=>b.addEventListener("click",closeProjectView));
[formModal,viewModal].forEach(modal=>modal.addEventListener("click",e=>{if(e.target===modal){modal===formModal?closeProjectForm():closeProjectView();}}));
renderProjects();
