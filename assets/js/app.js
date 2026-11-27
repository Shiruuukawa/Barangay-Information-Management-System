

const loggedInUser =
    localStorage.getItem("barangayUser") ||
    sessionStorage.getItem("barangayUser");

if (!loggedInUser) {
    window.location.replace("login.html");
}

document.getElementById("currentUser").textContent =
    loggedInUser || "Guest";

const navItems = document.querySelectorAll(".nav-item[data-page]");
const pages = document.querySelectorAll(".page");
const pageTitle = document.getElementById("pageTitle");
const sidebar = document.getElementById("sidebar");
const residentNav = document.getElementById("residentNav");
const addHouseholdBtn = document.getElementById("addHouseholdBtn");
function setResidentNav(open) {
    residentNav.classList.toggle("open", open);
    residentNav.inert = !open;
    addHouseholdBtn.setAttribute("aria-expanded", String(open));
}
const profileImage = document.getElementById("profileImage");
const profileInitial = document.getElementById("profileInitial");
profileInitial.textContent = (loggedInUser || "Guest").charAt(0).toUpperCase();
function showProfileFallback() {
    profileImage.hidden = true;
    profileInitial.hidden = false;
}
profileImage.addEventListener("error", showProfileFallback);
if (profileImage.complete && !profileImage.naturalWidth) showProfileFallback();
const themeToggle = document.getElementById("themeToggle");
let themeLocked = false;
function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    themeToggle.setAttribute("aria-pressed", String(theme === "dark"));
    themeToggle.setAttribute("aria-label", theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
    try { localStorage.setItem("barangayTheme", theme); } catch (e) {}
}
applyTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
themeToggle.addEventListener("click", () => {
    if (themeLocked) return;
    themeLocked = true;
    themeToggle.setAttribute("aria-disabled", "true");
    themeToggle.classList.add("spinning");
    setTimeout(() => {
        themeToggle.classList.remove("spinning");
        applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
    }, 650);
    setTimeout(() => {
        themeLocked = false;
        themeToggle.removeAttribute("aria-disabled");
    }, 3000);
});

const titles = {
    home: "Dashboard", info: "Barangay Officials", households: "Household Residencies",
    resident: "Resident Registration", health: "Health and Maternal",
    housing: "Housing and Sanitation", about: "About us"
};

navItems.forEach(button => {

    button.addEventListener("click", () => {

        const target = button.dataset.page;
        setResidentNav(target === "resident");

        navItems.forEach(item => item.classList.remove("active"));
        pages.forEach(page => page.classList.remove("active"));

        button.classList.add("active");

        document.getElementById(target)?.classList.add("active");

        pageTitle.textContent = titles[target];

        setMobileMenu(false);

    });

});

const menuToggle = document.getElementById("menuToggle");
const sidebarBackdrop = document.getElementById("sidebarBackdrop");
const mobileViewport = window.matchMedia("(max-width: 768px)");
function setMobileMenu(open) {
    open = open && mobileViewport.matches;
    sidebar.classList.toggle("open", open);
    sidebarBackdrop.hidden = !open;
    menuToggle.setAttribute("aria-expanded", String(open));
    sidebar.inert = mobileViewport.matches && !open;
    document.body.classList.toggle("menu-open", open);
}
menuToggle.addEventListener("click", () => setMobileMenu(!sidebar.classList.contains("open")));
sidebarBackdrop.addEventListener("click", () => setMobileMenu(false));
document.addEventListener("keydown", event => {
    if (event.key === "Escape" && sidebar.classList.contains("open")) {
        setMobileMenu(false);
        menuToggle.focus();
    }
});
mobileViewport.addEventListener("change", () => setMobileMenu(false));
setMobileMenu(false);

function confirmAction(title, message, action = "Confirm") {
    const dialog = document.getElementById("confirmDialog");
    document.getElementById("confirmTitle").textContent = title;
    document.getElementById("confirmMessage").textContent = message;
    document.getElementById("confirmAction").textContent = action;
    dialog.returnValue = "cancel";
    return new Promise(resolve => {
        dialog.addEventListener("close", () => resolve(dialog.returnValue === "confirm"), { once: true });
        dialog.showModal();
    });
}

document.getElementById("logoutBtn").addEventListener("click", async () => {

    if (await confirmAction("Logout", "Are you sure you want to logout?", "Logout")) {

        localStorage.removeItem("barangayUser");
        sessionStorage.removeItem("barangayUser");

        window.location.href = "login.html";

    }

});

let households = JSON.parse(
    localStorage.getItem("barangayHouseholds") || "[]"
);

function saveHouseholds() {
    localStorage.setItem(
        "barangayHouseholds",
        JSON.stringify(households)
    );
}

const householdForm = document.getElementById("householdForm");
const formFields = document.getElementById("householdFormFields");

function showPage(target) {
    if (target === "resident") setResidentNav(true);
    document.querySelector(`.nav-item[data-page="${target}"]`)?.click();
    window.scrollTo({ top: 0, behavior: "smooth" });
}

document.getElementById("addHouseholdBtn").addEventListener("click", () => showPage("resident"));
document.querySelectorAll("[data-go]").forEach(button => {
    button.addEventListener("click", () => showPage(button.dataset.go));
});

function resetRegistration() {
    householdForm.reset();
    formFields.innerHTML = generateHouseholdForm();
    addFamilyMember("Husband");
    addFamilyMember("Wife");
    document.getElementById("formMessage").textContent = "";
}

document.getElementById("resetHouseholdForm").addEventListener("click", async () => {
    if (await confirmAction("Clear form?", "All unsaved entries will be removed.", "Clear form")) resetRegistration();
});

function generateHouseholdForm() {

    return `

    
    <div class="form-section">

        <h3>1. Household Information</h3>

        <div class="form-grid">

            <div class="form-group">
                <label>Household Number <span class="required-mark">*</span></label>
                <input type="text" name="householdNo"
                    placeholder="Example: HH-001" required>
            </div>

            <div class="form-group">
                <label>No. of Families in 1 Household <span class="required-mark">*</span></label>
                <input type="number" name="familyCount"
                    min="1" value="1" required>
            </div>

        </div>

    </div>

    
    <div class="form-section">

        <h3>2. Family Members</h3>

        <div id="familyMembersContainer"></div>

        <button type="button" class="add-member-btn"
            id="addMemberBtn">
            + Add Child / Family Member
        </button>

    </div>

    
    <div class="form-section">

        <h3>3. Family Health Information</h3>

        <div class="form-grid">

            <div class="form-group">
                <label>Family Hospitalized in Past Year?</label>
                <select name="hospitalized">
                    <option value="No">No</option>
                    <option value="Yes">Yes</option>
                </select>
            </div>

            <div class="form-group">
                <label>Reason for Hospitalization</label>
                <textarea name="hospitalReason"
                    placeholder="Enter reason"></textarea>
            </div>

            <div class="form-group">
                <label>Family Member Died in Past Year?</label>
                <select name="familyDeath">
                    <option value="No">No</option>
                    <option value="Yes">Yes</option>
                </select>
            </div>

        </div>

    </div>

    
    <div class="form-section">

        <h3>4. House Information</h3>

        <div class="form-grid">

            <div class="form-group">
                <label>House Ownership</label>
                <select name="ownership">
                    <option value="Owned">Owned</option>
                    <option value="Rented">Rented</option>
                    <option value="Mortgaged">Mortgaged</option>
                </select>
            </div>

            <div class="form-group">
                <label>Drainage</label>
                <select name="drainage">
                    <option value="Open">Open</option>
                    <option value="Blind">Blind</option>
                </select>
            </div>

            <div class="form-group">
                <label>Fence</label>
                <select name="fence">
                    <option value="Present & Adequate">
                        Present & Adequate
                    </option>
                    <option value="None">None</option>
                </select>
            </div>

            <div class="form-group">
                <label>Type of Dwelling Unit</label>
                <select name="dwelling">
                    <option value="Concrete">Concrete</option>
                    <option value="Semi-concrete">Semi-concrete</option>
                </select>
            </div>

            <div class="form-group">
                <label>Electrical Supply from MERALCO?</label>
                <select name="meralco">
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                </select>
            </div>

            <div class="form-group">
                <label>Telephone Installation?</label>
                <select name="telephone">
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                </select>
            </div>

        </div>

    </div>

    
    <div class="form-section">

        <h3>5. Water Supply <span class="required-mark">*</span></h3>

        <div class="form-group">

            <select name="waterSupply" required>
                <option value="">Select Water Supply</option>
                <option value="Piped Water System (NAWASA)">
                    Piped Water System (NAWASA)
                </option>
                <option value="Dug Well (Balon)">
                    Dug Well (Balon)
                </option>
                <option value="Spring">Spring</option>
                <option value="Deep Well">Deep Well</option>
            </select>

        </div>

    </div>

    
    <div class="form-section">

        <h3>6. Type of Toilet <span class="required-mark">*</span></h3>

        <div class="form-group">

            <select name="toilet" required>
                <option value="">Select Toilet Type</option>
                <option value="Water Sealed Toilet (Di Buhos)">
                    Water Sealed Toilet (Di Buhos)
                </option>
                <option value="Open Pit (Hukay)">
                    Open Pit (Hukay)
                </option>
                <option value="Flush">Flush</option>
                <option value="No Toilets">No Toilets</option>
                <option value="Shared">Shared</option>
            </select>

        </div>

    </div>

    
    <div class="form-section">

        <h3>7. Food Production</h3>

        <div class="checkbox-group">

            <label>
                <input type="checkbox" name="foodProduction"
                    value="Backyard Home Garden">
                Backyard Home Garden
            </label>

            <label>
                <input type="checkbox" name="foodProduction"
                    value="Livestock">
                Livestock
            </label>

            <label>
                <input type="checkbox" name="foodProduction"
                    value="Poultry">
                Poultry
            </label>

            <label>
                <input type="checkbox" name="foodProduction"
                    value="Swine">
                Swine
            </label>

            <label>
                <input type="checkbox" name="foodProduction"
                    value="Cattle/Goat">
                Cattle/Goat
            </label>

        </div>

    </div>

    
    <div class="form-section">

        <h3>8. Maternal and Infant Information</h3>

        <div class="form-grid">

            <div class="form-group">
                <label>Pregnant?</label>
                <select name="pregnant">
                    <option value="No">No</option>
                    <option value="Yes">Yes</option>
                </select>
            </div>

            <div class="form-group">
                <label>Immunization</label>
                <input type="text" name="maternalImmunization"
                    placeholder="Enter immunization details">
            </div>

            <div class="form-group">
                <label>LMP (Last Menstrual Period)</label>
                <input type="date" name="lmp">
            </div>

            <div class="form-group">
                <label>EDD (Expected Delivery Date)</label>
                <input type="date" name="edd">
            </div>

            <div class="form-group">
                <label>Feeding Method</label>
                <select name="feeding">
                    <option value="">Select Feeding Method</option>
                    <option value="Breastfed">Breastfed</option>
                    <option value="Artificial">Artificial</option>
                    <option value="Mixed">Mixed</option>
                </select>
            </div>

        </div>

    </div>

    
    <div class="form-section">

        <h3>9. Iodized Salt Used</h3>

        <div class="form-group">
            <select name="salt">
                <option value="">Select Salt Type</option>
                <option value="Rock">Rock</option>
                <option value="Fine">Fine</option>
            </select>
        </div>

    </div>

    
    <div class="form-section">

        <h3>10. Family Planning</h3>

        <div class="form-grid">

            <div class="form-group">
                <label>Family Planning Method</label>
                <input type="text" name="familyMethod"
                    placeholder="Enter method">
            </div>

            <div class="form-group">
                <label>Date Started</label>
                <input type="date" name="methodStart">
            </div>

            <div class="form-group">
                <label>Date of Ligation</label>
                <input type="date" name="ligationDate">
            </div>

        </div>

    </div>

    `;
}

let memberCounter = 0;

function addFamilyMember(role = "Child") {

    const container = document.getElementById(
        "familyMembersContainer"
    );

    if (!container) return;

    memberCounter++;

    const memberId = memberCounter;

    const member = document.createElement("div");

    member.className = "member-card";
    member.dataset.memberId = memberId;

    member.innerHTML = `

        <h4>
            ${role === "Child" ? "Family Member / Child" : role}

            ${role === "Child" ? `
                <button type="button" class="remove-member">
                    Remove
                </button>
            ` : ""}
        </h4>

        <div class="form-grid">

            <div class="form-group">
                <label>Surname <span class="required-mark">*</span></label>
                <input type="text" class="member-surname" placeholder="Surname" required pattern=".*\\S.*">
            </div>
            <div class="form-group">
                <label>Given Name <span class="required-mark">*</span></label>
                <input type="text" class="member-given" placeholder="Given name" required pattern=".*\\S.*">
            </div>
            <div class="form-group">
                <label>Middle Name (optional)</label>
                <input type="text" class="member-middle" placeholder="Middle name or N/A">
            </div>

            <div class="form-group">
                <label>Relationship <span class="required-mark">*</span></label>
                <input type="text" class="member-role"
                    value="${role}" required>
            </div>

            <div class="form-group">
                <label>Date of Birth</label>
                <input type="date" class="member-dob">
            </div>

            <div class="form-group">
                <label>Age</label>
                <input type="number" class="member-age"
                    min="0" placeholder="Age">
            </div>

            <div class="form-group">
                <label>Occupation</label>
                <input type="text" class="member-occupation"
                    placeholder="Occupation">
            </div>

            <div class="form-group">
                <label>Income</label>
                <input type="number" class="member-income"
                    min="0" placeholder="Monthly income">
            </div>

            <div class="form-group full-width">
                <label>Immunization</label>
                <input type="text" class="member-immunization"
                    placeholder="Immunization details">
            </div>

        </div>

    `;

    container.appendChild(member);

    const removeButton = member.querySelector(".remove-member");

    if (removeButton) {
        removeButton.addEventListener("click", async () => {
            if (await confirmAction("Remove resident?", "Remove this resident from the unsaved form?", "Remove")) member.remove();
        });
    }

}

document.addEventListener("click", (e) => {

    if (e.target.id === "addMemberBtn") {
        addFamilyMember("Child");
    }

});

householdForm.addEventListener("submit", (e) => {

    e.preventDefault();

    const formData = new FormData(householdForm);

    const householdNo = String(formData.get("householdNo") || "").trim();

    if (households.some(h => h.householdNo.toLowerCase() === householdNo.toLowerCase())) {
        document.getElementById("formMessage").textContent = "This household number already exists.";
        document.getElementById("formMessage").style.color = "#b22";
        return;
    }

    const memberCards = document.querySelectorAll(".member-card");

    const members = Array.from(memberCards).map(card => {

        return {
            surname: card.querySelector(".member-surname").value.trim(),
            givenName: card.querySelector(".member-given").value.trim(),
            middleName: card.querySelector(".member-middle").value.trim(),
            name: [card.querySelector(".member-given").value.trim(), card.querySelector(".member-middle").value.trim(), card.querySelector(".member-surname").value.trim()].filter(v => v && v.toUpperCase() !== "N/A").join(" "),
            relationship: card.querySelector(".member-role").value,
            dob: card.querySelector(".member-dob").value,
            age: card.querySelector(".member-age").value,
            occupation: card.querySelector(".member-occupation").value,
            income: card.querySelector(".member-income").value,
            immunization: card.querySelector(".member-immunization").value
        };

    });

    const record = {

        id: Date.now(),

        householdNo: householdNo,

        familyCount: formData.get("familyCount"),

        members: members,

        hospitalized: formData.get("hospitalized"),
        hospitalReason: formData.get("hospitalReason"),
        familyDeath: formData.get("familyDeath"),

        ownership: formData.get("ownership"),
        drainage: formData.get("drainage"),
        fence: formData.get("fence"),
        dwelling: formData.get("dwelling"),
        meralco: formData.get("meralco"),
        telephone: formData.get("telephone"),

        waterSupply: formData.get("waterSupply"),
        toilet: formData.get("toilet"),

        foodProduction: formData.getAll("foodProduction"),

        pregnant: formData.get("pregnant"),
        maternalImmunization: formData.get("maternalImmunization"),
        lmp: formData.get("lmp"),
        edd: formData.get("edd"),
        feeding: formData.get("feeding"),

        salt: formData.get("salt"),

        familyMethod: formData.get("familyMethod"),
        methodStart: formData.get("methodStart"),
        ligationDate: formData.get("ligationDate")

    };

    record.createdAt = new Date().toISOString();
    households.push(record);

    saveHouseholds();

    renderHouseholds();

    resetRegistration();
    document.getElementById("formMessage").textContent = "Household saved successfully.";
    showPage("households");

});

function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);

}

function renderHouseholds(search = "") {
    const table = document.getElementById("householdTable");
    const query = search.trim().toLowerCase();
    const filtered = households.filter(h => String(h.householdNo || "").toLowerCase().includes(query) ||
        (h.members || []).some(m => String(m.name || "").toLowerCase().includes(query)));
    table.innerHTML = filtered.length ? filtered.map(h => `
        <tr><td>${escapeHTML(h.householdNo)}</td><td>${(h.members || []).length}</td>
        <td>${escapeHTML(h.familyCount || "—")}</td><td>${escapeHTML(h.ownership || "—")}</td>
        <td>${escapeHTML(h.dwelling || "—")}</td><td>
        <button class="action-btn" data-action="view" data-id="${h.id}">View</button>
        <button class="action-btn delete-btn" data-action="delete" data-id="${h.id}">Delete</button>
        </td></tr>`).join("") : '<tr><td colspan="6" class="empty-row">No matching household records found.</td></tr>';
    updateStatistics();
}

document.getElementById("householdSearch").addEventListener("input", e => renderHouseholds(e.target.value));

document.getElementById("householdTable").addEventListener("click", async e => {
    const button = e.target.closest("button[data-action]");
    if (!button) return;
    const household = households.find(h => String(h.id) === button.dataset.id);
    if (!household) return;
    if (button.dataset.action === "delete") {
        if (!(await confirmAction("Delete household?", `Delete household ${household.householdNo}? This cannot be undone.`, "Delete"))) return;
        households = households.filter(h => h !== household);
        saveHouseholds();
        document.getElementById("householdDetails").hidden = true;
        renderHouseholds(document.getElementById("householdSearch").value);
    } else {
        const details = document.getElementById("householdDetails");
        const fields = [
            ["Household Number", household.householdNo], ["Number of Families", household.familyCount],
            ["Ownership", household.ownership], ["Dwelling", household.dwelling],
            ["Drainage", household.drainage], ["Fence", household.fence],
            ["Electricity", household.meralco], ["Telephone", household.telephone],
            ["Water Supply", household.waterSupply], ["Toilet", household.toilet],
            ["Hospitalized", household.hospitalized], ["Hospitalization Reason", household.hospitalReason],
            ["Death Reported", household.familyDeath], ["Pregnant", household.pregnant],
            ["Maternal Immunization", household.maternalImmunization], ["LMP", household.lmp],
            ["EDD", household.edd], ["Feeding", household.feeding],
            ["Iodized Salt", household.salt], ["Food Production", (household.foodProduction || []).join(", ")],
            ["Family Planning", household.familyMethod], ["Method Started", household.methodStart],
            ["Ligation Date", household.ligationDate]
        ];
        details.innerHTML = `<div class="card-heading"><h3>Household ${escapeHTML(household.householdNo)} Details</h3><button type="button" class="text-btn" id="closeDetails">Close</button></div>
        <dl>${fields.map(([k,v]) => `<div><dt>${escapeHTML(k)}</dt><dd>${escapeHTML(v || "Not recorded")}</dd></div>`).join("")}</dl>
        <h4>Resident Information</h4><div class="table-container"><table><thead><tr><th>Name</th><th>Relationship</th><th>Date of Birth</th><th>Age</th><th>Occupation</th><th>Income</th><th>Immunization</th></tr></thead><tbody>${(household.members || []).map(m => `<tr>${[m.name,m.relationship,m.dob,m.age,m.occupation,m.income,m.immunization].map(v => `<td>${escapeHTML(v || "—")}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
        details.hidden = false;
        document.getElementById("closeDetails").addEventListener("click", () => details.hidden = true);
        details.scrollIntoView({behavior: "smooth", block: "nearest"});
    }
});

function setText(id, value) {
    document.getElementById(id).textContent = value;
}

function barChart(elementId, entries, maxValue) {
    const parent = document.getElementById(elementId);
    const max = maxValue ?? Math.max(1, ...entries.map(e => e[1]));
    parent.innerHTML = entries.map(([label, number]) => `
        <div class="bar-item"><div class="bar-head"><span>${escapeHTML(label)}</span><strong>${number}${maxValue !== undefined ? ` / ${max}` : ""}</strong></div>
        <div class="bar-track"><div class="bar-fill" style="width:${max ? Math.min(100,number / max * 100) : 0}%"></div></div></div>`).join("");
}

function emptyRow(columns) { return `<tr><td colspan="${columns}" class="empty-row">No recorded information available.</td></tr>`; }
function countWhere(key, value = "Yes") { return households.filter(h => h[key] === value).length; }
function updateStatistics() {
    const members = households.flatMap(h => h.members || []);
    const total = households.length;
    const residents = members.length;
    const families = households.reduce((n,h) => n + (Number(h.familyCount) || 0), 0);
    const pregnant = countWhere("pregnant");
    const hospitalized = countWhere("hospitalized");
    const deaths = countWhere("familyDeath");
    const withPower = countWhere("meralco");
    const telephone = countWhere("telephone");
    const piped = households.filter(h => String(h.waterSupply || "").includes("Piped Water")).length;
    const noToilet = households.filter(h => h.toilet === "No Toilets");
    const immunized = members.filter(m => String(m.immunization || "").trim()).length;
    [ ["totalHouseholds",total],["totalMembers",residents],["totalFamilies",families],["totalPregnant",pregnant],
      ["healthPregnant",pregnant],["healthHospitalized",hospitalized],["healthDeaths",deaths],
      ["healthImmunized",immunized],["noToilets",noToilet.length],["withPower",withPower],
      ["withTelephone",telephone],["withPipedWater",piped] ].forEach(([id,v]) => setText(id,v));
    setText("householdSub", total === 1 ? "1 household on record" : `${total} households on record`);
    setText("memberSub", `${residents} listed residents`);
    setText("familiesSub", `${families} recorded families`);
    const ages = members.map(m => {
        if (m.dob) {
            const birth = new Date(`${m.dob}T00:00:00`);
            if (!Number.isNaN(birth.getTime())) {
                const today = new Date();
                let age = today.getFullYear() - birth.getFullYear();
                if (today.getMonth() < birth.getMonth() || (today.getMonth() === birth.getMonth() && today.getDate() < birth.getDate())) age--;
                return age >= 0 ? age : null;
            }
        }
        return m.age !== "" && m.age != null && Number(m.age) >= 0 ? Number(m.age) : null;
    });
    barChart("ageChart", [["Children (0–17)",ages.filter(a => a !== null && a < 18).length],
        ["Adults (18–59)",ages.filter(a => a !== null && a >= 18 && a < 60).length],
        ["Seniors (60+)",ages.filter(a => a !== null && a >= 60).length],
        ["Age not recorded",ages.filter(a => a === null).length]]);
    const coverage = [["Electricity",withPower],["Telephone",telephone],["Piped water",piped],
        ["With toilet facility",households.filter(h => h.toilet && h.toilet !== "No Toilets").length]];
    barChart("utilityChart",coverage,total);
    barChart("housingCoverage",coverage,total);
    const toilets = ["Water Sealed Toilet (Di Buhos)","Open Pit (Hukay)","Flush","Shared","No Toilets","Not recorded"];
    barChart("toiletBreakdown",toilets.map(name => [name, households.filter(h => (h.toilet || "Not recorded") === name).length]));
    document.getElementById("healthSummary").innerHTML = [
        ["Hospitalized households",hospitalized],["Deaths reported",deaths],
        ["Pregnant households",pregnant],["Immunization entries",immunized]
    ].map(([label,value]) => `<div class="indicator"><strong>${value}</strong><span>${label}</span></div>`).join("");
    const recent = [...households].sort((a,b) => (Date.parse(b.createdAt || 0) || Number(b.id) || 0) - (Date.parse(a.createdAt || 0) || Number(a.id) || 0)).slice(0,5);
    document.getElementById("recentHouseholds").innerHTML = recent.length ? recent.map(h =>
        `<div class="recent-item"><strong>${escapeHTML(h.householdNo)}</strong><small>${(h.members || []).length} residents</small></div>`).join("") : '<p>No household records yet. Register a household to see recent activity.</p>';
    const maternal = households.filter(h => h.pregnant === "Yes" || h.lmp || h.edd || h.feeding);
    document.getElementById("maternalTable").innerHTML = maternal.length ? maternal.map(h =>
        `<tr>${[h.householdNo,h.pregnant,h.lmp,h.edd,h.feeding].map(v => `<td>${escapeHTML(v || "—")}</td>`).join("")}</tr>`).join("") : emptyRow(5);
    const immunizations = households.flatMap(h => (h.members || []).filter(m => String(m.immunization || "").trim()).map(m => [h.householdNo,m.name,m.immunization]));
    const maternalNotes = households.filter(h => String(h.maternalImmunization || "").trim()).map(h => [h.householdNo,"Maternal / Infant",h.maternalImmunization]);
    const tracked = [...immunizations,...maternalNotes];
    document.getElementById("immunizationTable").innerHTML = tracked.length ? tracked.map(r => `<tr>${r.map(v => `<td>${escapeHTML(v || "—")}</td>`).join("")}</tr>`).join("") : emptyRow(3);
    const medical = households.filter(h => h.hospitalized === "Yes" || h.familyDeath === "Yes");
    document.getElementById("medicalTable").innerHTML = medical.length ? medical.map(h => `<tr>${[h.householdNo,h.hospitalized,h.hospitalReason,h.familyDeath].map(v => `<td>${escapeHTML(v || "—")}</td>`).join("")}</tr>`).join("") : emptyRow(4);
    document.getElementById("noToiletTable").innerHTML = noToilet.length ? noToilet.map(h => `<tr>${[h.householdNo,(h.members || []).length,h.ownership,h.waterSupply].map(v => `<td>${escapeHTML(v || "—")}</td>`).join("")}</tr>`).join("") : emptyRow(4);
}

setText("todayDate", new Intl.DateTimeFormat("en-PH", {dateStyle: "long"}).format(new Date()));
resetRegistration();
renderHouseholds();
