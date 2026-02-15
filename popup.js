document.addEventListener("DOMContentLoaded", () => {

    const studyList = document.getElementById("studyList");
    const leisureList = document.getElementById("leisureList");

    const addBtn = document.getElementById("addBtn");
    const clearBtn = document.getElementById("clearBtn");
    const darkToggle = document.getElementById("darkToggle");

    const overallAvg = document.getElementById("overallAvg");
    const studyAvg = document.getElementById("studyAvg");
    const leisureAvg = document.getElementById("leisureAvg");

    let allVideos = [];

    /* ---------------- LOAD DATA ---------------- */

    chrome.storage.local.get(["videos", "darkMode"], (res) => {
        allVideos = res.videos || [];
        render(allVideos);

        if (res.darkMode) {
            document.body.classList.add("dark");
            darkToggle.checked = true;
        }
    });

    /* ---------------- DARK MODE ---------------- */

    darkToggle.addEventListener("change", () => {
        const isDark = darkToggle.checked;
        document.body.classList.toggle("dark", isDark);
        chrome.storage.local.set({ darkMode: isDark });
    });

    /* ---------------- ADD VIDEO ---------------- */

    addBtn.addEventListener("click", showCategoryChooser);

    function showCategoryChooser() {

        if (document.getElementById("categoryChooser")) return;

        const chooser = document.createElement("div");
        chooser.id = "categoryChooser";
        chooser.style.position = "fixed";
        chooser.style.top = "50%";
        chooser.style.left = "50%";
        chooser.style.transform = "translate(-50%, -50%)";
        chooser.style.background = document.body.classList.contains("dark") ? "#2a2a2a" : "#ffffff";
        chooser.style.color = document.body.classList.contains("dark") ? "#ffffff" : "#000000";
        chooser.style.padding = "16px";
        chooser.style.borderRadius = "10px";
        chooser.style.boxShadow = "0 8px 20px rgba(0,0,0,0.3)";
        chooser.style.zIndex = "9999";
        chooser.style.display = "flex";
        chooser.style.flexDirection = "column";
        chooser.style.gap = "10px";
        chooser.style.width = "200px";
        chooser.style.textAlign = "center";

        chooser.innerHTML = `
            <strong>Select category</strong>
            <button id="chooseStudy">Study</button>
            <button id="chooseLeisure">Leisure</button>
        `;

        chooser.querySelectorAll("button").forEach(btn => {
            btn.style.padding = "6px";
            btn.style.border = "none";
            btn.style.borderRadius = "6px";
            btn.style.cursor = "pointer";
            btn.style.color = "white";
        });

        chooser.querySelector("#chooseStudy").style.background = "#2e7d32";
        chooser.querySelector("#chooseLeisure").style.background = "#c62828";

        document.body.appendChild(chooser);

        chooser.querySelector("#chooseStudy").onclick = () => {
            addCurrentVideo("study");
            chooser.remove();
        };

        chooser.querySelector("#chooseLeisure").onclick = () => {
            addCurrentVideo("leisure");
            chooser.remove();
        };
    }

    function addCurrentVideo(category) {

        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {

            const url = tabs[0].url;
            const title = tabs[0].title.replace(" - YouTube", "");

            if (allVideos.some(v => v.url === url)) {
                alert("Video already added");
                return;
            }

            const video = {
                title,
                url,
                category,
                progress: 0
            };

            allVideos.push(video);

            chrome.storage.local.set({ videos: allVideos }, () => {
                render(allVideos);
            });
        });
    }

    /* ---------------- CLEAR ALL ---------------- */

    clearBtn.addEventListener("click", () => {
        if (!confirm("Clear all videos?")) return;

        chrome.storage.local.set({ videos: [] }, () => {
            allVideos = [];
            render(allVideos);
        });
    });

    /* ---------------- RENDER ---------------- */

    function render(videos) {

        studyList.innerHTML = "";
        leisureList.innerHTML = "";

        videos.forEach((video, index) => {

            const li = document.createElement("li");
            li.classList.add(video.category);

            /* Thumbnail */
            const img = document.createElement("img");
            img.className = "thumbnail";
            img.src = getThumbnail(video.url);

            /* Content */
            const content = document.createElement("div");
            content.className = "video-content";

            const link = document.createElement("a");
            link.href = video.url;
            link.textContent = video.title;
            link.target = "_blank";

            const slider = document.createElement("input");
            slider.type = "range";
            slider.min = 0;
            slider.max = 100;
            slider.value = video.progress || 0;

            const label = document.createElement("div");
            label.className = "progress-label";
            label.textContent = `${slider.value}% watched`;

            slider.oninput = () => {
                video.progress = parseInt(slider.value);
                label.textContent = `${slider.value}% watched`;
                chrome.storage.local.set({ videos: allVideos }, () => {
                    updateInsights(allVideos);
                });
            };

            /* Delete button */
            const deleteBtn = document.createElement("button");
            deleteBtn.className = "delete-btn";
            deleteBtn.textContent = "×";
            deleteBtn.onclick = () => {
                allVideos.splice(index, 1);
                chrome.storage.local.set({ videos: allVideos }, () => {
                    render(allVideos);
                });
            };

            content.appendChild(link);
            content.appendChild(slider);
            content.appendChild(label);

            li.appendChild(img);
            li.appendChild(content);
            li.appendChild(deleteBtn);

            if (video.category === "study") {
                studyList.appendChild(li);
            } else {
                leisureList.appendChild(li);
            }
        });

        updateInsights(videos);
    }

    /* ---------------- INSIGHTS ---------------- */

    function updateInsights(videos) {

        if (!videos || videos.length === 0) {
            overallAvg.textContent = "Overall Avg: 0%";
            studyAvg.textContent = "Study Avg: 0%";
            leisureAvg.textContent = "Leisure Avg: 0%";
            return;
        }

        let totalProgress = 0;
        let studyTotal = 0;
        let leisureTotal = 0;
        let studyCount = 0;
        let leisureCount = 0;

        videos.forEach(v => {
            const p = v.progress || 0;
            totalProgress += p;

            if (v.category === "study") {
                studyTotal += p;
                studyCount++;
            } else {
                leisureTotal += p;
                leisureCount++;
            }
        });

        overallAvg.textContent =
            `Overall Avg: ${Math.round(totalProgress / videos.length)}%`;

        studyAvg.textContent =
            `Study Avg: ${studyCount ? Math.round(studyTotal / studyCount) : 0}%`;

        leisureAvg.textContent =
            `Leisure Avg: ${leisureCount ? Math.round(leisureTotal / leisureCount) : 0}%`;

    }

    /* ---------------- THUMBNAIL HELPER ---------------- */

    function getThumbnail(url) {
        try {
            if (url.includes("watch")) {
                return `https://img.youtube.com/vi/${new URL(url).searchParams.get("v")}/hqdefault.jpg`;
            }
            if (url.includes("youtu.be")) {
                return `https://img.youtube.com/vi/${url.split("youtu.be/")[1].split("?")[0]}/hqdefault.jpg`;
            }
            if (url.includes("/shorts/")) {
                return `https://img.youtube.com/vi/${url.split("/shorts/")[1].split("?")[0]}/hqdefault.jpg`;
            }
        } catch (e) {}
        return "https://via.placeholder.com/320x180?text=No+Thumbnail";
    }

});

