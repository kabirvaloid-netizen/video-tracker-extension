function addSmallAddButton() {

    if (!location.pathname.startsWith("/watch")) return;

    if (document.getElementById("yt-add-btn")) return;

    const titleElement = document.querySelector("ytd-watch-metadata h1");
    if (!titleElement) return;

    // Small Add Button
    const addBtn = document.createElement("button");
    addBtn.id = "yt-add-btn";
    addBtn.textContent = "Add to To-Do";

    addBtn.style.marginLeft = "10px";
    addBtn.style.padding = "4px 8px";
    addBtn.style.fontSize = "12px";
    addBtn.style.background = "#ff0000";
    addBtn.style.color = "white";
    addBtn.style.border = "none";
    addBtn.style.borderRadius = "4px";
    addBtn.style.cursor = "pointer";

    titleElement.appendChild(addBtn);

    addBtn.addEventListener("click", showCategoryPopup);
}

/* ---------- Custom Category Popup ---------- */
function showCategoryPopup() {

    // Prevent duplicate popup
    if (document.getElementById("yt-category-popup")) return;

    const popup = document.createElement("div");
    popup.id = "yt-category-popup";

    popup.style.position = "fixed";
    popup.style.top = "50%";
    popup.style.left = "50%";
    popup.style.transform = "translate(-50%, -50%)";
    popup.style.background = "white";
    popup.style.padding = "20px";
    popup.style.borderRadius = "8px";
    popup.style.boxShadow = "0 0 15px rgba(0,0,0,0.3)";
    popup.style.zIndex = "9999";
    popup.style.display = "flex";
    popup.style.flexDirection = "column";
    popup.style.gap = "10px";
    popup.style.textAlign = "center";

    const text = document.createElement("div");
    text.textContent = "Choose Category";
    text.style.fontWeight = "bold";

    const studyBtn = document.createElement("button");
    studyBtn.textContent = "📚 Study";
    studyBtn.style.background = "#d32f2f";

    const leisureBtn = document.createElement("button");
    leisureBtn.textContent = "🎮 Leisure";
    leisureBtn.style.background = "#388e3c";

    [studyBtn, leisureBtn].forEach(btn => {
        btn.style.color = "white";
        btn.style.border = "none";
        btn.style.padding = "6px 12px";
        btn.style.borderRadius = "6px";
        btn.style.cursor = "pointer";
    });

    popup.appendChild(text);
    popup.appendChild(studyBtn);
    popup.appendChild(leisureBtn);

    document.body.appendChild(popup);

    studyBtn.onclick = () => saveVideo("study");
    leisureBtn.onclick = () => saveVideo("leisure");

    function saveVideo(category) {

        const video = {
            title: document.title.replace(" - YouTube", ""),
            url: location.href,
            category: category
        };

        chrome.storage.local.get(["videos"], (res) => {
            const videos = res.videos || [];

            if (videos.some(v => v.url === video.url)) {
                alert("Video already saved");
                popup.remove();
                return;
            }

            videos.push(video);
            chrome.storage.local.set({ videos }, () => {
                alert(`Saved as ${category.toUpperCase()}`);
                popup.remove();
            });
        });
    }
}

/* ---------- Handle YouTube Dynamic Navigation ---------- */
setInterval(addSmallAddButton, 1000);