function toedit() {
  let cool = document.querySelectorAll(".editable");
  cool.forEach(el => {
    el.setAttribute('contenteditable', 'true')
    document.querySelector(".toolbar").style.display = "flex"
  });
}

// Box reordering functionality for main sections
function moveBox(btn, direction) {
  const box = btn.closest(".box");

  // EDUCATION section should never move
  const heading = box.querySelector(".heading");
  if (heading && heading.textContent.includes("EDUCATION")) {
    return;
  }

  const parentContainer = box.parentElement;
  const allBoxes = Array.from(parentContainer.querySelectorAll(".box"));

  // Filter out EDUCATION box from movable boxes
  const movableBoxes = allBoxes.filter(b => {
    const h = b.querySelector(".heading");
    return !(h && h.textContent.includes("EDUCATION"));
  });

  const currentIndex = movableBoxes.indexOf(box);
  const newIndex = currentIndex + direction;

  if (newIndex >= 0 && newIndex < movableBoxes.length) {
    if (direction > 0) {
      // Move down - insert after
      box.insertAfter(movableBoxes[newIndex]);
    } else {
      // Move up - insert before
      parentContainer.insertBefore(box, movableBoxes[newIndex]);
    }
  }
}

// Move content boxes (items within add-new-topic sections)
function moveItem(btn, direction) {
  const item = btn.closest(".html-append");
  const container = item.parentElement;
  const allItems = Array.from(container.querySelectorAll(".html-append"));
  const currentIndex = allItems.indexOf(item);
  const newIndex = currentIndex + direction;

  if (newIndex >= 0 && newIndex < allItems.length) {
    if (direction > 0) {
      // Move down - insert after
      item.insertAfter(allItems[newIndex]);
    } else {
      // Move up - insert before
      container.insertBefore(item, allItems[newIndex]);
    }
  }
}

// Helper to insert element after another
Element.prototype.insertAfter = function(referenceNode) {
  referenceNode.parentNode.insertBefore(this, referenceNode.nextSibling);
};

// Photo functionality
function handlePhotoClick(event) {
  event.preventDefault();
  event.stopPropagation();

  let photoInput = document.getElementById("photoInput");
  if (!photoInput) {
    photoInput = document.createElement("input");
    photoInput.type = "file";
    photoInput.id = "photoInput";
    photoInput.accept = "image/*";
    photoInput.style.display = "none";
    photoInput.onchange = uploadPhoto;
    document.getElementById("photoSection").appendChild(photoInput);
  }
  photoInput.click();
}

function uploadPhoto(event) {
  const file = event.target.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = function(e) {
      const img = document.getElementById("candidatePhoto");
      img.src = e.target.result;

      const removeBtn = document.querySelector(".photo-remove-btn");
      if (removeBtn) {
        removeBtn.style.display = "block";
      }
    };
    reader.readAsDataURL(file);
  }
}

function removePhoto() {
  const photoSection = document.getElementById("photoSection");
  const img = document.getElementById("candidatePhoto");
  const removeBtn = document.querySelector(".photo-remove-btn");

  // Clear image
  img.src = "";

  // Hide remove button
  if (removeBtn) {
    removeBtn.style.display = "none";
  }

  // Reset file input
  const photoInput = document.getElementById("photoInput");
  if (photoInput) {
    photoInput.value = "";
  }
}

document.addEventListener("focusin", (e) => {
  if (e.target.classList.contains("editable")) {
    const box = e.target.closest(".add-new-topic")?.querySelector(".visibility");
    if (box) box.style.display = "block";
  }
});

// document.addEventListener("focusout", (e) => {
//   if (e.target.classList.contains("editable")) {
//     const box = e.target.closest(".add-new-topic")?.querySelector(".visibility");
//     if (box) box.style.display = "none";
//   }
// });

const html_to_append = `<div class="html-append">
                            <div class="topic">
                                <div>
                                    <span class="font2 editable">Enter your topic</span>
                                    <div class="item-controls">
                                        <button class="removebutton button" onclick="remove(this)" title="Delete this item">remove</button>
                                        <button class="button" onclick="moveItem(this, -1)" title="Move this item up">↑</button>
                                        <button class="button" onclick="moveItem(this, 1)" title="Move this item down">↓</button>
                                    </div>
                                </div>
                                <span class="font2  editable">date e.g Jun 2022 - Jul2022</span>
                            </div>
                            <div class="relative">
                                <ul class="lists">
                                    <li class="editable font3">Enter the points</li>
                                    <li class="editable font3">describe the topic</li>
                                    <li class="editable font3"> do so just by tapping on it </li>
                                </ul>
                            </div>
                        </div>`;

function addtopic(btn) {
  const contentbox = btn.closest(".add-new-topic");
  const targetis = contentbox.querySelectorAll(".html-append");

  if (targetis.length === 0) {
    // No items yet, insert before the button
    btn.insertAdjacentHTML("beforebegin", html_to_append);
  } else {
    // Items exist, insert after the last one
    targetis[targetis.length-1].insertAdjacentHTML("afterend", html_to_append);
  }

  // Hide the add button when items exist
  btn.style.display = "none";

  toedit();
}

let savedSelection = null;
let savedElement = null;

// Save selection when user is editing
document.addEventListener('mouseup', saveSelection);
document.addEventListener('keyup', saveSelection);

function saveSelection() {
  const selection = window.getSelection();
  if (selection.rangeCount > 0) {
    savedSelection = selection.getRangeAt(0);
    // Find the nearest editable element
    let element = selection.anchorNode;
    while (element && !element.classList?.contains('editable')) {
      element = element.parentElement;
    }
    savedElement = element;
  }
}

function format(cmd) {
  // Restore focus to the editable element
  if (savedElement) {
    savedElement.focus();
  }

  const selection = window.getSelection();

  // Restore the saved selection
  if (savedSelection) {
    try {
      selection.removeAllRanges();
      selection.addRange(savedSelection);
    } catch(err) {
      // If restoring the range fails (common with <li> elements),
      // try selecting all content in the focused element
      if (savedElement) {
        const range = document.createRange();
        range.selectNodeContents(savedElement);
        selection.removeAllRanges();
        selection.addRange(range);
      }
    }
  }

  if (selection.rangeCount === 0) {
    alert("Please select text first to apply formatting");
    return;
  }

  try {
    document.execCommand(cmd, false, null);
    saveSelection(); // Save again after formatting
  } catch(err) {
    console.error("Format error:", err);
  }
}

function addLink() {
  const selection = window.getSelection().toString();
  if (!selection) {
    alert("Select the redirectng word to attach link, e.g write 'here' => select it and click on add link")
    return
  }
  const url = prompt("Enter link URL");
  if (!url) return;
  document.execCommand("createLink", false, url);

  const link = selection.anchorNode?.parentElement;

  if (link && link.tagName === "A") {
    link.setAttribute("target", "_blank");
    link.setAttribute("rel", "noopener noreferrer");
  }
}


document.addEventListener("keydown", (e) => {
  const li = e.target;

  if (!li.matches("li.editable")) return;

  // ---------- ENTER ----------
  if (e.key === "Enter") {
    e.preventDefault();

    const newLi = document.createElement("li");
    newLi.className = "editable font3";
    newLi.contentEditable = "true";
    newLi.innerHTML = "";

    li.after(newLi);
    newLi.focus();
  }


  // ---------- BACKSPACE ----------
  if (e.key === "Backspace") {
    const list = li.parentElement;

    if (
      li.textContent.trim() === "" &&
      list.querySelectorAll("li.editable").length > 1
    ) {
      e.preventDefault();

      const prev = li.previousElementSibling;

      li.remove();

      if (prev) {
        prev.focus();
        placeCaretAtEnd(prev);
      }
    }
  }
});


function placeCaretAtEnd(el) {
  const range = document.createRange();
  const sel = window.getSelection();

  range.selectNodeContents(el);
  range.collapse(false);

  sel.removeAllRanges();
  sel.addRange(range);
}

function remove(btn) {
  const toremove = btn.closest(".html-append");
  if (!toremove) return;

  let parent = toremove.parentElement;
  if (!parent) return;

  const contentbox = parent.closest(".contentbox");
  const allItems = parent.querySelectorAll("div.html-append");

  // Always allow removal
  toremove.remove();

  // Check if no items left
  const remainingItems = parent.querySelectorAll("div.html-append");
  if (remainingItems.length === 0) {
    // Show add button when all items deleted
    const addBtn = contentbox?.querySelector(".visibility");
    if (addBtn) {
      addBtn.style.display = "block";
    }
  }
}

function saveCheckpoint() {
  const content = document.querySelector(".page")

  localStorage.setItem("saveCheckpoint", content.innerHTML);
  showToast("✨ Checkpoint safely saved! You can restore it anytime.");
}

function restoreCheckpoint(){
  const saved = localStorage.getItem('saveCheckpoint')
  if (saved) {
    const restore = document.querySelector('.page')
    restore.innerHTML = saved
    showToast("✨ CV successfully restored to your last checkpoint!");
  } else {
    showToast("⚠️ No saved checkpoint found. Try saving first!");
  }
}

// Toast Notification System
function showToast(message) {
  let toast = document.getElementById("toast-notification");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toast-notification";
    toast.className = "toast";
    document.body.appendChild(toast);
  }
  
  toast.textContent = message;
  toast.classList.add("show");
  
  // Clear previous timeout if user clicks multiple times rapidly
  if (toast.timeoutId) clearTimeout(toast.timeoutId);
  
  toast.timeoutId = setTimeout(() => {
    toast.classList.remove("show");
  }, 3000);
}




// function downloadPDF() {
//   const element = document.getElementById('cv-page');

// html2pdf().set({
//   html2canvas: {
//     scale: 2,
//     useCORS: true
//   },
//   jsPDF: {
//     unit: 'mm',
//     format: 'a4'
//   }
// }).from(element).save();
// }


//

function downloadHighPDF() {
  alert("📌 High-Quality PDF Instructions:\n\n1. Use Microsoft Edge browser for best results\n2. After clicking OK, the Print dialog will open\n3. Click 'More settings' to expand advanced options\n4. Enable 'Background graphics' for better quality\n5. Select 'Save as PDF' as the destination\n6. Click 'Save' to download your CV\n\nNote: Make sure the paper size is set to A4 and scale is at 100%");
  window.print();
}



// Skill part functionality
function addSkillPart(btn) {
  const skillsContainer = btn.closest(".relative").querySelector(".skills-container");

  const newSkillPart = document.createElement("li");
  newSkillPart.className = "skill-part";
  newSkillPart.innerHTML = `
    <span class="font2 editable">New Skill Category: </span>
    <span class="editable font3">Add your skills here</span>
    <span class="skill-controls">
      <button class="button" onclick="removeSkillPart(this)" title="Delete this skill category">✕</button>
      <button class="button" onclick="moveSkillPart(this, -1)" title="Move this skill category up">↑</button>
      <button class="button" onclick="moveSkillPart(this, 1)" title="Move this skill category down">↓</button>
    </span>
  `;

  skillsContainer.appendChild(newSkillPart);
  toedit();
}

function removeSkillPart(btn) {
  const skillPart = btn.closest(".skill-part");
  skillPart.remove();
}

function moveSkillPart(btn, direction) {
  const skillPart = btn.closest(".skill-part");
  const skillsContainer = skillPart.parentElement;
  const allParts = Array.from(skillsContainer.querySelectorAll(".skill-part"));
  const currentIndex = allParts.indexOf(skillPart);
  const newIndex = currentIndex + direction;

  if (newIndex >= 0 && newIndex < allParts.length) {
    if (direction > 0) {
      // Move down - insert after
      skillPart.insertAfter(allParts[newIndex]);
    } else {
      // Move up - insert before
      skillsContainer.insertBefore(skillPart, allParts[newIndex]);
    }
  }
}

// Store the button clicked to add box (to track which box type to add after)
let boxTypeClickedFrom = null;

function showAddBoxDialog(btn) {
  boxTypeClickedFrom = btn;
  document.getElementById('addBoxModal').style.display = 'block';
}

function closeAddBoxDialog() {
  document.getElementById('addBoxModal').style.display = 'none';
  boxTypeClickedFrom = null;
}

// Close modal when clicking outside of it
document.addEventListener('click', function(event) {
  const modal = document.getElementById('addBoxModal');
  if (modal && event.target === modal) {
    closeAddBoxDialog();
  }
});

function addBoxOfType(type) {
  if (!boxTypeClickedFrom) return;

  const currentBox = boxTypeClickedFrom.closest(".box");
  const maincontent = document.querySelector(".maincontent");

  let newBox = document.createElement("div");
  newBox.className = "box margin";

  if (type === 'big-topicwise') {
    // Like WORK EXPERIENCES, INTERNSHIPS AND PROJECTS
    newBox.innerHTML = `
      <div class="heading-container">
        <div>
          <div class="cover"></div>
          <div class="font1 flex heading editable">NEW SECTION</div>
          <div class="cover"></div>
        </div>
        <div class="box-controls">
          <button class="button move-btn" onclick="removeBox(this)" title="Delete this entire section">✕ Remove</button>
          <button class="button move-btn" onclick="showAddBoxDialog(this)" title="Add a new section">+ Add Section</button>
          <button class="button move-btn" onclick="moveBox(this, -1)" title="Move this section up">↑ Up</button>
          <button class="button move-btn" onclick="moveBox(this, 1)" title="Move this section down">↓ Down</button>
        </div>
      </div>
      <div class="contentbox add-new-topic">
        <div class="html-append">
          <div class="topic">
            <div>
              <span class="font2 editable">Enter your topic</span>
              <div class="item-controls">
                <button class="removebutton button" onclick="remove(this)" title="Delete this item">remove</button>
                <button class="button" onclick="moveItem(this, -1)" title="Move this item up">↑</button>
                <button class="button" onclick="moveItem(this, 1)" title="Move this item down">↓</button>
              </div>
            </div>
            <span class="font2 editable">date e.g Jun 2022 - Jul2022</span>
          </div>
          <div class="relative">
            <ul class="lists">
              <li class="editable font3">Enter the points</li>
              <li class="editable font3">describe the topic</li>
              <li class="editable font3">do so just by tapping on it</li>
            </ul>
          </div>
        </div>
        <div>
          <button onclick="addtopic(this)" class="button visibility" title="Add a new topic/entry to this section">add new topic</button>
        </div>
      </div>
    `;
  } else if (type === 'small-topicwise') {
    // Like SKILLS AND EXPERTISE
    newBox.innerHTML = `
      <div class="heading-container">
        <div class="cover"></div>
        <div class="font1 flex heading editable">NEW SKILLS SECTION</div>
        <div class="cover"></div>
        <div class="box-controls">
          <button class="button move-btn" onclick="removeBox(this)" title="Delete this entire section">✕ Remove</button>
          <button class="button move-btn" onclick="showAddBoxDialog(this)" title="Add a new section">+ Add Section</button>
          <button class="button move-btn" onclick="moveBox(this, -1)" title="Move this section up">↑ Up</button>
          <button class="button move-btn" onclick="moveBox(this, 1)" title="Move this section down">↓ Down</button>
        </div>
      </div>
      <div class="contentbox">
        <div class="relative">
          <ul class="lists skills skills-container">
            <li class="skill-part">
              <span class="font2 editable">Category: </span>
              <span class="editable font3">Add your items here</span>
              <span class="skill-controls">
                <button class="button" onclick="removeSkillPart(this)" title="Delete this skill category">✕</button>
                <button class="button" onclick="moveSkillPart(this, -1)" title="Move this skill category up">↑</button>
                <button class="button" onclick="moveSkillPart(this, 1)" title="Move this skill category down">↓</button>
              </span>
            </li>
          </ul>
          <div>
            <button class="button" onclick="addSkillPart(this)" title="Add a new skill category">+ Add new skill part</button>
          </div>
        </div>
      </div>
    `;
  } else if (type === 'listwise') {
    // Like COURSEWORK INFORMATION, AWARDS AND ACHIEVEMENTS
    newBox.innerHTML = `
      <div class="heading-container">
        <div class="cover"></div>
        <div class="font1 flex heading editable">NEW LIST SECTION</div>
        <div class="cover"></div>
        <div class="box-controls">
          <button class="button move-btn" onclick="removeBox(this)" title="Delete this entire section">✕ Remove</button>
          <button class="button move-btn" onclick="showAddBoxDialog(this)" title="Add a new section">+ Add Section</button>
          <button class="button move-btn" onclick="moveBox(this, -1)" title="Move this section up">↑ Up</button>
          <button class="button move-btn" onclick="moveBox(this, 1)" title="Move this section down">↓ Down</button>
        </div>
      </div>
      <div class="contentbox">
        <div class="relative">
          <ul class="lists">
            <li class="editable font3">Enter the points</li>
            <li class="editable font3">describe the topic</li>
            <li class="editable font3">do so just by tapping on it</li>
          </ul>
        </div>
      </div>
    `;
  }

  // Insert after current box
  currentBox.insertAdjacentElement('afterend', newBox);

  closeAddBoxDialog();
  toedit();
}

function removeBox(btn) {
  const box = btn.closest(".box");
  const heading = box.querySelector(".heading");

  // Prevent removing EDUCATION box
  if (heading && heading.textContent.includes("EDUCATION")) {
    alert("Cannot remove the EDUCATION section!");
    return;
  }

  if (confirm("Are you sure you want to remove this section?")) {
    box.remove();
  }
}


// const puppeteer = require("puppeteer");

// async function downloadPDF() {
//   const browser = await puppeteer.launch({
//     headless: "new"
//   });

//   const page = await browser.newPage();

//   await page.goto("http://localhost:3000/cv", {
//     waitUntil: "networkidle0"
//   });

//   await page.pdf({
//     path: "cv.pdf",
//     format: "A4",
//     printBackground: true,
//     preferCSSPageSize: true
//   });

//   await browser.close();
// }



// window.addEventListener('DOMContentLoaded', () => {
//     document.designMode="on";
// });