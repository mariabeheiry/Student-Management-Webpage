const KEY = "students";

const form = document.getElementById("studentForm");
const idInput = document.getElementById("studentId");
const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const trackInput = document.getElementById("track");
const gradeInput = document.getElementById("grade");

const tbody = document.getElementById("studentTableBody");
const searchInput = document.getElementById("search");

const submitBtn = document.getElementById("submitBtn");
const cancelBtn = document.getElementById("cancelBtn");
const clearAllBtn = document.getElementById("clearAllBtn");
const errorEl = document.getElementById("formError");

let students = JSON.parse(localStorage.getItem(KEY)) || [];
let nextId = students.length
  ? Math.max(...students.map((s) => s.id)) + 1
  : 1;

function save() {
  localStorage.setItem(KEY, JSON.stringify(students));
}

function validate() {
  const name = nameInput.value.trim();
  const email = emailInput.value.trim();
  const track = trackInput.value;
  const grade = gradeInput.value;

  if (!name) return "Name is required";
  if (!email) return "Email is required";
  if (!email.includes("@")) return "Invalid email";
  if (!track) return "Track is required";
  if (!grade) return "Grade is required";

  return "";
}

function resetForm() {
  form.reset();
  idInput.value = "";
  submitBtn.textContent = "Add Student";
  cancelBtn.disabled = true;
  errorEl.textContent = "";
}

function render() {
  const term = searchInput.value.trim().toLowerCase();
  let rows = "";

  for (let i = 0; i < students.length; i++) {
    const s = students[i];

    if (term && !s.name.toLowerCase().includes(term)) continue;

    rows += `
      <tr>
        <td>${s.name}</td>
        <td>${s.email}</td>
        <td>${s.track}</td>
        <td>${s.grade}</td>
        <td class="text-end">
          <button class="btn btn-sm btn-outline-primary me-2" data-edit="${s.id}">Edit</button>
          <button class="btn btn-sm btn-outline-danger" data-del="${s.id}">Delete</button>
        </td>
      </tr>
    `;
  }

  tbody.innerHTML = rows;
}

form.addEventListener("submit", function (e) {
  e.preventDefault();
  errorEl.textContent = "";

  const msg = validate();
  if (msg) {
    errorEl.textContent = msg;
    return;
  }

  const data = {
    name: nameInput.value.trim(),
    email: emailInput.value.trim(),
    track: trackInput.value,
    grade: gradeInput.value,
  };

  if (idInput.value) {
    const id = Number(idInput.value);

    for (let i = 0; i < students.length; i++) {
      if (students[i].id === id) {
        students[i] = { id, ...data };
        break;
      }
    }
  } else {
    students.push({ id: nextId++, ...data });
  }

  save();
  resetForm();
  render();
});

tbody.addEventListener("click", function (e) {
  const btn = e.target.closest("button");
  if (!btn) return;

  const editId = btn.dataset.edit;
  const delId = btn.dataset.del;

  if (delId) {
    const id = Number(delId);

    for (let i = 0; i < students.length; i++) {
      if (students[i].id === id) {
        students.splice(i, 1);
        break;
      }
    }

    save();
    render();
    return;
  }

  if (editId) {
    const id = Number(editId);
    let student = null;

    for (let i = 0; i < students.length; i++) {
      if (students[i].id === id) {
        student = students[i];
        break;
      }
    }

    if (!student) return;

    idInput.value = student.id;
    nameInput.value = student.name;
    emailInput.value = student.email;
    trackInput.value = student.track;
    gradeInput.value = student.grade;

    submitBtn.textContent = "Update Student";
    cancelBtn.disabled = false;
  }
});

searchInput.addEventListener("input", render);

cancelBtn.addEventListener("click", resetForm);

clearAllBtn.addEventListener("click", function () {
  students = [];
  save();
  resetForm();
  render();
});

render();