document.addEventListener("DOMContentLoaded", function() {

    fetchEmails();

    const tabs = document.querySelectorAll(".tab");

    tabs.forEach(tab => {
        tab.addEventListener("click", function() {

            tabs.forEach(t => t.classList.remove("active"));
            this.classList.add("active");

            const tabText = this.innerText.trim();

            if (tabText.includes("Primary")) currentTab = "Primary";
            else if (tabText.includes("Promotions")) currentTab = "Promotions";
            else if (tabText.includes("Social")) currentTab = "Social";
            else if (tabText.includes("Updates")) currentTab = "Updates";

            renderFilteredEmails();
        });
    });

    const bulkDeleteBtn = document.getElementById("bulkDeleteBtn");
    if (bulkDeleteBtn) {
        bulkDeleteBtn.addEventListener("click", deleteSelected);
    }

    const spamNav = document.getElementById("spamNav");
    if (spamNav) {
        spamNav.addEventListener("click", function(e) {
            e.preventDefault();

            document.querySelectorAll(".nav-item")
                .forEach(item => item.classList.remove("active"));

            this.classList.add("active");

            const spamEmails = allEmails.filter(email =>
                email.category === "Spam" ||
                email.email_type.includes("Spam")
            );

            renderEmails(spamEmails);
        });
    }

    const inboxNav = document.getElementById("inboxNav");
    if (inboxNav) {
        inboxNav.addEventListener("click", function(e) {
            e.preventDefault();

            document.querySelectorAll(".nav-item")
                .forEach(item => item.classList.remove("active"));

            this.classList.add("active");

            const inboxEmails = allEmails.filter(email =>
                email.category === "Primary" ||
                email.category === "Important" ||
                email.category === "Critical"
            );

            renderEmails(inboxEmails);
            updateInboxCount();
        });
    }
    const starredNav = document.getElementById("starredNav");

    if (starredNav) {
        starredNav.addEventListener("click", function(e) {
            e.preventDefault();

            document.querySelectorAll(".nav-item")
                .forEach(item => item.classList.remove("active"));

            this.classList.add("active");

            const starredEmails = allEmails.filter(email => email.starred);

            renderEmails(starredEmails);
        });
    }
    const draftsNav = document.getElementById("draftsNav");
    if (draftsNav) {
        draftsNav.addEventListener("click", function(e) {
            e.preventDefault();

            document.querySelectorAll(".nav-item")
                .forEach(item => item.classList.remove("active"));

            this.classList.add("active");

            const draftEmails = allEmails.filter(email =>
                email.category === "Draft"
            );

            renderEmails(draftEmails);
        });
    }

    const purchasesNav = document.getElementById("purchasesNav");
    if (purchasesNav) {
        purchasesNav.addEventListener("click", function(e) {
            e.preventDefault();

            document.querySelectorAll(".nav-item")
                .forEach(item => item.classList.remove("active"));

            this.classList.add("active");

            const purchaseEmails = allEmails.filter(email =>
                email.category === "Purchase"
            );

            renderEmails(purchaseEmails);
        });
    }

});

let allEmails = [];
let currentTab = "Primary";

function fetchEmails() {
    fetch("/emails")
        .then(response => response.json())
        .then(data => {
            allEmails = data;
            updateInboxCount();
            updateTabCounts();
            updateMiniInboxCount();
            updateSidebarCounts();
            updateStarredCount();
            renderFilteredEmails();
        })
        .catch(error => {
            console.error("Error fetching emails:", error);
        });
}

function renderFilteredEmails() {

    let filtered = [];

    if (currentTab === "Primary") {
        filtered = allEmails.filter(email =>
            email.category === "Primary" ||
            email.category === "Important" ||
            email.category === "Critical"
        );
    } else if (currentTab === "Promotions") {
        filtered = allEmails.filter(email =>
            email.category === "Promotion"
        );
    } else if (currentTab === "Social") {
        filtered = allEmails.filter(email =>
            email.category === "Social"
        );
    } else if (currentTab === "Updates") {
        filtered = allEmails.filter(email =>
            email.category === "Updates"
        );
    }

    renderEmails(filtered);
}

function renderEmails(emails) {

    const emailList = document.getElementById("emailList");
    emailList.innerHTML = "";

    let draggedRow = null;

    emails.forEach(email => {

                const row = document.createElement("div");
                row.className = email.read ? "email-row read" : "email-row unread";
                row.setAttribute("data-id", email.email_id);

                row.innerHTML = `
            <div class="drag-handle">
                <div class="dot"></div>
                <div class="dot"></div>
                <div class="dot"></div>
                <div class="dot"></div>
                <div class="dot"></div>
                <div class="dot"></div>
            </div>  

            <div class="email-checkbox">
                <input type="checkbox" class="email-checkbox-input">
            </div>

            <div class="star-btn">
                <span class="material-symbols-outlined star-icon">star</span>
            </div>

            <div class="email-sender">${email.sender}</div>

            <div class="email-subject">
                <span class="subject-text">${email.subject}</span>
                <span class="email-preview">
                    — ${email.body ? email.body.substring(0, 60) + "..." : ""}
                </span>
            </div>

            <div class="email-right">
                ${
                    currentTab === "Primary"
                    ? `<span class="priority-badge ${getPriorityClass(email.priority)}">
                            ${getPriorityLabel(email.priority, email.email_type)}
                    </span>`
                    : `<span class="email-type-badge-list ${getTypeClass(email.email_type)}">
                            ${email.email_type}
                    </span>`
                }
            </div>
        `;

            const starBtn = row.querySelector(".star-btn");
            const starIcon = row.querySelector(".star-icon");

            if (email.starred) {
                starBtn.classList.add("starred");
                starIcon.textContent = "star";
            } else {
                starIcon.textContent = "star_outline";
            }

            starBtn.addEventListener("click", function (e) {
                e.stopPropagation();

                email.starred = !email.starred;

                if (email.starred) {
                    starBtn.classList.add("starred");
                    starIcon.textContent = "star";
                } else {
                    starBtn.classList.remove("starred");
                    starIcon.textContent = "star_outline";
                }

                updateStarredCount();   

                if (document.querySelector("#starredNav.active")) {
                    renderEmails(allEmails.filter(e => e.starred));
                }
            });
        const dragHandle = row.querySelector(".drag-handle");

        dragHandle.setAttribute("draggable", "true");

        dragHandle.addEventListener("dragstart", function () {
            draggedRow = row;
            row.classList.add("dragging");
        });

        row.addEventListener("dragover", function (e) {
            e.preventDefault();
        });

        row.addEventListener("drop", function (e) {
            e.preventDefault();

            if (draggedRow && draggedRow !== row) {
                emailList.insertBefore(draggedRow, row);
            }
        });

        row.addEventListener("dragend", function () {
            row.classList.remove("dragging");
            draggedRow = null;
        });

        row.addEventListener("click", function (e) {
            if (
                e.target.closest(".email-checkbox") ||
                e.target.closest(".star-btn")
            ) {
                return;
            }

            openEmail(email);
            email.read = true;
            renderFilteredEmails();
            updateTabCounts();
            updateMiniInboxCount();
            document.getElementById("viewSenderEmail").innerText = email.email_id;
        });

        emailList.appendChild(row);
    });
    setupCheckboxListeners();
    setupSelectAllListener();
    updateToolbarState();
}

function openEmail(email) {

    const emailList = document.getElementById("emailList");
    const emailTabs = document.getElementById("emailTabs");
    const emailToolbar = document.getElementById("emailToolbar");
    const emailView = document.getElementById("emailView");

    emailList.style.display = "none";
    emailTabs.style.display = "none";
    emailToolbar.style.display = "none";
    emailView.style.display = "block";

    document.getElementById("viewSubject").innerText = email.subject;
    document.getElementById("viewSenderName").innerText = email.sender;
    document.getElementById("viewSenderEmail").innerText = email.email_id;
    document.getElementById("viewDate").innerText = email.date;

    document.getElementById("viewBody").textContent = email.body;

    const emailTypeBox = document.getElementById("viewEmailType");
    emailTypeBox.className = "email-type-badge " + getTypeClass(email.email_type);
    emailTypeBox.innerText = email.email_type;

    const summaryBox = document.querySelector(".gmail-summary-box");
    const summaryList = document.getElementById("viewSummary");

    summaryList.innerHTML = "";

    if (email.category === "Draft" || !email.summary || email.summary.length === 0) {
        summaryBox.style.display = "none";
    } else {
        summaryBox.style.display = "block";

        email.summary.forEach(point => {
            const li = document.createElement("li");
            li.innerText = point;
            summaryList.appendChild(li);
        });
    }
}

function goBack() {

    document.getElementById("emailList").style.display = "block";
    document.getElementById("emailTabs").style.display = "flex";
    document.getElementById("emailToolbar").style.display = "flex";
    document.getElementById("emailView").style.display = "none";
}

function getTypeClass(type) {

    if (!type) return "";

    if (type.includes("Urgent")) return "badge-urgent";
    if (type.includes("Work")) return "badge-work";
    if (type.includes("Personal")) return "badge-Personal";
    if (type.includes("Promotion")) return "badge-promo";
    if (type.includes("Spam")) return "badge-spam";
    if (type.includes("Social")) return "badge-social";
    if (type.includes("Updates")) return "badge-update";

    return "";
}

function getPriorityLabel(priority, emailType) {

    let base = "";

    if (priority === 1) base = "Critical";
    else if (priority === 2) base = "High";
    else if (priority === 3) base = "";
    else if (priority === 4) base = "Low";
    else if (priority === 5) base = "Spam";
    else base = "Normal";

    if (emailType.includes("Office")) {
        return "📌 Office / " + base;
    }

    if (emailType.includes("Personal")) {
        return "👤 Personal  " + base;
    }

    if (emailType.includes("Promotion")) {
        return "🎁 Promotion / " + base;
    }

    if (emailType.includes("Spam")) {
        return "🚫 Spam / " + base;
    }

    return base;
}

function getPriorityClass(priority) {

    if (priority === 1) return "priority-critical";
    if (priority === 2) return "priority-high";
    if (priority === 3) return "priority-personal";
    if (priority === 4) return "priority-low";
    if (priority === 5) return "priority-spam";

    return "";
}
function updateTabCounts() {

    const promoCount = allEmails.filter(e =>
        e.category === "Promotion" && !e.read
    ).length;

    const socialCount = allEmails.filter(e =>
        e.category === "Social" && !e.read
    ).length;

    const updateCount = allEmails.filter(e =>
        e.category === "Updates" && !e.read
    ).length;
    
    const promoEl = document.getElementById("promoCount");
    const socialEl = document.getElementById("socialCount");
    const updateEl = document.getElementById("updateCount");

    if (promoEl)
        promoEl.innerText = promoCount > 0 ? promoCount + " new" : "";

    if (socialEl)
        socialEl.innerText = socialCount > 0 ? socialCount + " new" : "";

    if (updateEl)
        updateEl.innerText = updateCount > 0 ? updateCount + " new" : "";
}
function deleteSelected() {
    console.log("Remaining emails:", allEmails.length);

    const selected = document.querySelectorAll(".email-checkbox-input:checked");

    selected.forEach(cb => {

        const row = cb.closest(".email-row");
        const emailId = row.getAttribute("data-id");

        allEmails = allEmails.filter(email => 
            String(email.email_id) !== String(emailId)
        );

        row.remove();
    });

    updateInboxCount();
    updateMiniInboxCount();
    updateTabCounts();
    renderFilteredEmails();
    updateSidebarCounts(); 
    updateToolbarState();
}
function updateToolbarState() {

    const toolbar = document.getElementById("emailToolbar");
    if (!toolbar) return;

    const selectedCount =
        document.querySelectorAll(".email-checkbox-input:checked").length;

    if (selectedCount > 0) {
        toolbar.classList.add("bulk-mode");
    } else {
        toolbar.classList.remove("bulk-mode");
    }
}
document.addEventListener("DOMContentLoaded", function () {

    const toggleMore = document.getElementById("toggleMore");
    const moreSection = document.getElementById("moreSection");
    const moreIcon = document.getElementById("moreIcon");
    const moreText = document.getElementById("moreText");

    toggleMore.addEventListener("click", function(e) {
        e.preventDefault();

        moreSection.classList.toggle("hidden");

        if (moreSection.classList.contains("hidden")) {
            moreIcon.textContent = "expand_more";
            moreText.textContent = "More";
        } else {
            moreIcon.textContent = "expand_less";
            moreText.textContent = "Less";
        }
    });

});
spamNav.addEventListener("click", function (e) {
    e.preventDefault();

    document.querySelectorAll(".nav-item").forEach(item => {
        item.classList.remove("active");
    });

    this.classList.add("active");

    const spamEmails = allEmails.filter(email =>
        email.category === "Spam" || email.email_type.includes("Spam")
    );

    renderEmails(spamEmails);
});

inboxNav.addEventListener("click", function (e) {
    e.preventDefault();

    document.querySelectorAll(".nav-item").forEach(item => {
        item.classList.remove("active");
    });

    this.classList.add("active");

    const inboxEmails = allEmails.filter(email =>
        email.category !== "Spam" && !email.email_type.includes("Spam")
    );

    renderEmails(inboxEmails);

    updateInboxCount();
});
function updateInboxCount() {
    const inboxCount = allEmails.filter(email =>
        email.category !== "Spam"
    ).length;

    const inboxCountElement = document.querySelector("#inboxNav .nav-count");

    if (inboxCountElement) {
        inboxCountElement.innerText = inboxCount > 0 ? inboxCount : "";
    }
}

function setupCheckboxListeners() {

    const checkboxes = document.querySelectorAll(".email-checkbox-input");

    checkboxes.forEach(cb => {
        cb.addEventListener("change", function () {

            updateToolbarState();

            const all = document.querySelectorAll(".email-checkbox-input").length;
            const checked = document.querySelectorAll(".email-checkbox-input:checked").length;

            const selectAll = document.getElementById("selectAllCheckbox");

            if (selectAll) {
                selectAll.checked = all === checked;
                selectAll.indeterminate = checked > 0 && checked < all;
            }
        });
    });
}
function setupSelectAllListener() { 

    const selectAll = document.getElementById("selectAllCheckbox");
    if (!selectAll) return;

    selectAll.addEventListener("change", function () {

        const checkboxes = document.querySelectorAll(".email-checkbox-input");

        checkboxes.forEach(cb => {
            cb.checked = this.checked;
        });

        updateToolbarState();
    });
}
function updateMiniInboxCount() {

    const count = allEmails.filter(email =>
        email.category !== "Spam" && !email.read
    ).length;

    const badge = document.getElementById("miniInboxCount");

    if (!badge) return;

    if (count > 0) {
        badge.innerText = count;
        badge.style.display = "flex";
    } else {
        badge.style.display = "none";
    }
}
function updateSidebarCounts() {

    const draftTotal = allEmails.filter(email =>
        email.category === "Draft"
    ).length;

    const purchaseTotal = allEmails.filter(email =>
        email.category === "Purchase"
    ).length;

    const draftEl = document.getElementById("draftCount");
    const purchaseEl = document.getElementById("purchaseCount");

    if (draftEl) draftEl.innerText = draftTotal > 0 ? draftTotal : "";
    if (purchaseEl) purchaseEl.innerText = purchaseTotal > 0 ? purchaseTotal : "";
}
function updateStarredCount() {

    const starredTotal = allEmails.filter(email => email.starred).length;

    const starredEl = document.getElementById("starredCount");

    if (!starredEl) return;

    starredEl.innerText = starredTotal > 0 ? starredTotal : "";
}