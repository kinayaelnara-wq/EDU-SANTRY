document.addEventListener("DOMContentLoaded", () => {
    const STORAGE_KEY = "edusantri_data_v2";
    const SESSION_KEY = "edusantri_user";

    const $ = (selector) => document.querySelector(selector);
    const $$ = (selector) => [...document.querySelectorAll(selector)];

    const hide = (element) => element?.classList.add("hidden");
    const show = (element) => element?.classList.remove("hidden");

    const escapeHTML = (value = "") =>
        String(value).replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[char]);

    const readData = () => {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
        } catch {
            return {};
        }
    };

    let saved = readData();

    let customMaterials = saved.materials || [];
    let customQuizzes = saved.quizzes || [];
    let quizResults = saved.results || [];
    let userProgress = saved.userProgress || {};
    let chatMessages = saved.messages || [];

    let activeUser = null;
    let selectedRole = "";
    let currentModule = "";
    let currentPage = 0;
    let currentQuiz = "";
    let quizTimer = null;
    let remainingTime = 1200;
    let quizAnswers = [];
    let quizQuestions = [];

    const modules = {
        thaharah: {
            title: "Fiqih - Thaharah",
            pages: [
                {
                    title: "Pengertian Thaharah",
                    content: `Thaharah adalah bersuci dari hadas dan najis.

                    Bersuci merupakan bagian penting dalam ibadah umat Islam.
                    Seorang muslim harus memperhatikan kebersihan diri,
                    pakaian, dan tempat sebelum melaksanakan ibadah.`
                },
                {
                    title: "Macam-Macam Air",
                    content: `Air yang dapat digunakan untuk bersuci antara lain:

1. Air hujan.
2. Air laut.
3. Air sungai.
4. Air sumur.
5. Air mata air.

                    Air tersebut termasuk contoh air yang dapat digunakan
                    untuk bersuci apabila memenuhi ketentuan.`
                },
                {
                    title: "Tata Cara Wudhu",
                    content: `Wudhu dilakukan sebelum melaksanakan ibadah tertentu.

                    Urutan umum wudhu:
1. Membaca niat.
2. Membasuh wajah.
3. Membasuh kedua tangan.
4. Mengusap sebagian kepala.
5. Membasuh kedua kaki.
6. Melakukan secara tertib.`
                },
                {
                    title: "Menjaga Kebersihan",
                    content: `Islam mengajarkan umatnya untuk menjaga kebersihan.

                    Kebersihan dapat dilakukan dengan:
1. Menjaga kebersihan badan.
2. Menjaga kebersihan pakaian.
3. Membersihkan tempat belajar.
4. Menjaga kebersihan lingkungan.

                    Kebersihan merupakan kebiasaan baik yang perlu diterapkan
                    dalam kehidupan sehari-hari.`
                }
            ]
        },

        nahwu: {
            title: "Nahwu",
            pages: [
                {
                    title: "Pengertian Ilmu Nahwu",
                    content: `Ilmu Nahwu adalah ilmu yang mempelajari perubahan
                    akhir kata dalam bahasa Arab serta kedudukannya dalam kalimat.

                    Ilmu ini membantu kita memahami susunan kalimat bahasa Arab.`
                },
                {
                    title: "Pembagian Kalimah",
                    content: `Dalam ilmu Nahwu, kalimah terbagi menjadi tiga:

1. Isim: kata benda atau nama.
2. Fi'il: kata kerja.
3. Huruf: kata tugas yang memiliki makna apabila
                    digabungkan dengan kata lain.`
                },
                {
                    title: "I'rab",
                    content: `I'rab adalah perubahan harakat pada akhir kata
                    karena perbedaan kedudukan kata dalam kalimat.

                    Secara umum, i'rab memiliki empat keadaan:
1. Rafa'.
2. Nashab.
3. Khafadh.
4. Jazm.`
                },
                {
                    title: "Contoh Kalimat",
                    content: `Contoh:

                    جَاءَ زَيْدٌ

                    Artinya: Zaid telah datang.

                    Kata زَيْدٌ berkedudukan sebagai fa'il atau pelaku
                    dalam kalimat tersebut.`
                }
            ]
        },

        arab: {
            title: "Bahasa Arab",
            pages: [
                {
                    title: "Salam dan Sapaan",
                    content: `Berikut beberapa ungkapan sapaan bahasa Arab:

                    السَّلَامُ عَلَيْكُمْ = Semoga keselamatan tercurah kepadamu.

                    وَعَلَيْكُمُ السَّلَامُ = Semoga keselamatan juga tercurah kepadamu.

                    صَبَاحُ الْخَيْرِ = Selamat pagi.

                    مَسَاءُ الْخَيْرِ = Selamat sore.`
                },
                {
                    title: "Kosakata di Sekolah",
                    content: `مَدْرَسَةٌ = Sekolah

                    كِتَابٌ = Buku

                    قَلَمٌ = Pena

                    كُرَّاسَةٌ = Buku tulis

                    مُعَلِّمٌ = Guru laki-laki

                    طَالِبٌ = Siswa`
                },
                {
                    title: "Angka dalam Bahasa Arab",
                    content: `وَاحِدٌ = Satu

                    اِثْنَانِ = Dua

                    ثَلَاثَةٌ = Tiga

                    أَرْبَعَةٌ = Empat

                    خَمْسَةٌ = Lima`
                },
                {
                    title: "Percakapan Sederhana",
                    content: `مَا اسْمُكَ؟ = Siapa namamu?

                    اِسْمِي أَحْمَدُ = Nama saya Ahmad.

                    كَيْفَ حَالُكَ؟ = Apa kabarmu?

                    أَنَا بِخَيْرٍ = Saya baik.`
                }
            ]
        }
    };

    const quizzes = {
        thaharah: [
            ["Apa pengertian thaharah?", ["Bersuci", "Berdagang", "Berjalan", "Beristirahat"], 0],
            ["Wudhu dilakukan untuk?", ["Bermain", "Bersuci", "Tidur", "Makan"], 1],
            ["Salah satu contoh air untuk bersuci adalah?", ["Air hujan", "Air berwarna cat", "Air minyak", "Air tinta"], 0],
            ["Salah satu anggota tubuh yang dibasuh saat wudhu adalah?", ["Rambut seluruhnya", "Wajah", "Punggung", "Dada"], 1],
            ["Sebelum beribadah, kita dianjurkan untuk menjaga?", ["Kebersihan", "Keributan", "Kemalasan", "Kekacauan"], 0],
            ["Thaharah berkaitan dengan?", ["Bersuci", "Berdagang", "Bercocok tanam", "Berolahraga"], 0],
            ["Contoh kebersihan lingkungan adalah?", ["Membuang sampah sembarangan", "Membersihkan tempat belajar", "Mengotori kelas", "Membiarkan sampah"], 1],
            ["Wudhu dilakukan sebelum ibadah tertentu seperti?", ["Shalat", "Tidur", "Bermain", "Berjalan"], 0],
            ["Salah satu anggota tubuh yang dibasuh ketika wudhu adalah?", ["Kaki", "Punggung", "Perut", "Dada"], 0],
            ["Kebersihan perlu diterapkan dalam?", ["Kehidupan sehari-hari", "Hari tertentu saja", "Saat ujian saja", "Saat diperintah saja"], 0]
        ],
        nahwu: [
            ["Ilmu Nahwu mempelajari?", ["Susunan kalimat Arab", "Ilmu olahraga", "Ilmu hitung", "Ilmu tumbuhan"], 0],
            ["Kalimah dalam bahasa Arab terbagi menjadi berapa?", ["Dua", "Tiga", "Empat", "Lima"], 1],
            ["Isim berarti?", ["Kata benda atau nama", "Kata kerja", "Huruf", "Angka"], 0],
            ["Fi'il adalah?", ["Kata kerja", "Kata benda", "Huruf", "Tanda baca"], 0],
            ["Huruf dalam ilmu Nahwu adalah?", ["Kata tugas", "Kata kerja", "Nama orang", "Kata benda"], 0],
            ["I'rab berkaitan dengan perubahan?", ["Akhir kata", "Awal paragraf", "Jumlah halaman", "Warna tulisan"], 0],
            ["Salah satu macam i'rab adalah?", ["Rafa'", "Warna", "Ukuran", "Nada"], 0],
            ["Fa'il memiliki arti?", ["Pelaku", "Tempat", "Waktu", "Benda"], 0],
            ["Bahasa Arab ditulis dari arah?", ["Kanan ke kiri", "Kiri ke kanan", "Atas ke bawah", "Bebas"], 0],
            ["Ilmu Nahwu membantu memahami?", ["Kalimat bahasa Arab", "Rumus fisika", "Peta dunia", "Ilmu musik"], 0]
        ],
        arab: [
            ["Apa arti كِتَابٌ?", ["Buku", "Pena", "Meja", "Sekolah"], 0],
            ["Apa arti قَلَمٌ?", ["Buku", "Pena", "Guru", "Siswa"], 1],
            ["Apa arti مَدْرَسَةٌ?", ["Rumah", "Sekolah", "Pasar", "Masjid"], 1],
            ["Apa arti وَاحِدٌ?", ["Satu", "Dua", "Tiga", "Empat"], 0],
            ["Apa arti اِثْنَانِ?", ["Satu", "Dua", "Tiga", "Empat"], 1],
            ["Apa arti صَبَاحُ الْخَيْرِ?", ["Selamat pagi", "Selamat malam", "Terima kasih", "Sampai jumpa"], 0],
            ["Apa arti السَّلَامُ عَلَيْكُمْ?", ["Salam", "Selamat makan", "Selamat tidur", "Selamat jalan"], 0],
            ["Apa arti مُعَلِّمٌ?", ["Guru laki-laki", "Siswa", "Buku", "Pena"], 0],
            ["Apa arti طَالِبٌ?", ["Guru", "Siswa", "Sekolah", "Rumah"], 1],
            ["Apa arti خَمْسَةٌ?", ["Tiga", "Empat", "Lima", "Enam"], 2]
        ]
    };

    // PENYIMPANAN

    function saveData() {
        const all = readData();

        all.materials = customMaterials;
        all.quizzes = customQuizzes;
        all.results = quizResults;
        all.userProgress = userProgress;
        all.messages = chatMessages;

        localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
    }

    function getProgress() {
        if (!activeUser) return { completed: [], scores: [] };

        return userProgress[activeUser.id] || {
            completed: [],
            scores: []
        };
    }

    function saveProgress(progress) {
        if (!activeUser) return;

        userProgress[activeUser.id] = progress;
        saveData();
    }

    function allMaterials() {
        return Object.entries(modules).map(([id, module]) => ({
            id,
            title: module.title,
            category: module.title,
            type: "default"
        })).concat(customMaterials.map(item => ({
            ...item,
            type: "custom"
        })));
    }

    // LOGIN

    $$(".role-option").forEach(button => {
        button.addEventListener("click", () => {
            selectedRole = button.dataset.role;

            hide($("#roleSelection"));
            show($("#loginForm"));

            const isStudent = selectedRole === "santri";

            $("#loginHeading").textContent = isStudent
                ? "Masuk sebagai Santri"
                : "Masuk sebagai Pengajar";

            $("#loginDescription").textContent = isStudent
                ? "Masukkan identitas santri."
                : "Masukkan identitas Ustaz atau Ustazah.";

            $("#loginIdLabel").textContent = isStudent
                ? "Nomor Induk Santri (NIS)"
                : "ID Pengajar";

            if (isStudent) {
                show($("#studentFields"));
                hide($("#teacherFields"));
            } else {
                hide($("#studentFields"));
                show($("#teacherFields"));
            }
        });
    });

    $("#btnBackRole").addEventListener("click", () => {
        hide($("#loginForm"));
        show($("#roleSelection"));
        $("#loginForm").reset();
    });

    $("#loginForm").addEventListener("submit", event => {
        event.preventDefault();

        const name = $("#loginName").value.trim();
        const id = $("#loginId").value.trim();

        if (!name || !id) {
            alert("Nama dan nomor identitas harus diisi.");
            return;
        }

        activeUser = {
            name,
            id,
            role: selectedRole,
            detail: selectedRole === "santri"
                ? $("#loginClass").value
                : $("#teacherType").value
        };

        sessionStorage.setItem(SESSION_KEY, JSON.stringify(activeUser));
        showDashboard();
    });

    // DASHBOARD

    function showDashboard() {
        hide($("#authScreen"));
        show($("#dashboard"));

        const isStudent = activeUser.role === "santri";

        $("#sidebarName").textContent = activeUser.name;
        $("#profileAvatar").textContent = activeUser.name.charAt(0).toUpperCase();
        $("#profileClass").textContent = activeUser.detail;

        renderChatMessages();

        if (isStudent) {
            show($("#studentNavigation"));
            hide($("#teacherNavigation"));

            $("#dashboardHeading").textContent = "Portal Pembelajaran Santri";
            $("#greetingTitle").textContent = `Assalamu'alaikum, ${activeUser.name}!`;

            switchView("beranda");
            updateStats();
            renderProgress();
            updateStudentQuizCards();
        } else {
            hide($("#studentNavigation"));
            show($("#teacherNavigation"));

            $("#dashboardHeading").textContent = "Portal Pengajar";
            $("#teacherGreeting").textContent = `Selamat Datang, ${activeUser.detail} ${activeUser.name}!`;

            switchView("teacher-home");
            renderTeacherMaterials();
            renderTeacherQuizzes();
            updateTeacherDashboard();
            updateTeacherProgress();
        }
    }

    function switchView(view) {
        const allowed = activeUser?.role === "santri"
            ? ["beranda", "materi", "kuis", "progres", "diskusi"]
            : ["teacher-home", "manage-material", "manage-quiz", "student-progress", "diskusi"];

        if (!allowed.includes(view)) return;

        $$(".view").forEach(section => section.classList.remove("active"));
        $(`#view-${view}`)?.classList.add("active");

        const nav = activeUser.role === "santri"
            ? $("#studentNavigation")
            : $("#teacherNavigation");

        nav.querySelectorAll(".nav-item").forEach(button => {
            button.classList.toggle("active", button.dataset.view === view);
        });

        const headings = {
            beranda: "Beranda",
            materi: "Materi Pembelajaran",
            kuis: "Kuis Pembelajaran",
            progres: "Progres Belajar",
            diskusi: "Diskusi Pembelajaran",
            "teacher-home": "Beranda Pengajar",
            "manage-material": "Kelola Materi",
            "manage-quiz": "Kelola Kuis",
            "student-progress": "Progres Santri"
        };

        $("#dashboardHeading").textContent = headings[view] || "EduSantri";

        if (view === "diskusi") {
            renderChatMessages();
        }
        if (view === "student-progress") {
            updateTeacherProgress();
        }
    }

    $$("#studentNavigation .nav-item, #teacherNavigation .nav-item")
        .forEach(button => {
            button.addEventListener("click", () => {
                switchView(button.dataset.view);
            });
        });

    // LOGOUT

    $("#btnLogout").addEventListener("click", () => {
        if (!confirm("Apakah kamu yakin ingin keluar?")) return;

        stopQuizTimer();
        sessionStorage.removeItem(SESSION_KEY);

        activeUser = null;
        hide($("#dashboard"));
        show($("#authScreen"));
        show($("#roleSelection"));
        hide($("#loginForm"));

        $("#loginForm").reset();
    });

    // PROGRES

    function averageScore() {
        const scores = getProgress().scores;

        if (!scores.length) return 0;

        return Math.round(
            scores.reduce((sum, item) => sum + item.score, 0) / scores.length
        );
    }

    function updateStats() {
        const progress = getProgress();

        $("#statMateri").textContent = allMaterials().length;
        $("#statNilai").textContent = averageScore();
        $("#statSelesai").textContent = progress.completed.length;
    }

    function renderProgress() {
        const progress = getProgress();

        const content = Object.entries(modules).map(([id, module]) => {
            const done = progress.completed.includes(id);
            const percent = done ? 100 : 0;

            return `
                <div class="progress-item">
                    <div class="progress-heading">
                        <span>${escapeHTML(module.title)}</span>
                        <span>${percent}%</span>
                    </div>
                    <div class="progress-track">
                        <div class="progress-fill" style="width:${percent}%"></div>
                    </div>
                </div>
            `;
        }).join("");

        $("#berandaProgress").innerHTML = content;
        $("#detailProgress").innerHTML = content;
        $("#detailNilai").textContent = averageScore();
    }

    function markCompleted(id) {
        const progress = getProgress();

        if (!progress.completed.includes(id)) {
            progress.completed.push(id);
        }

        saveProgress(progress);
        updateStats();
        renderProgress();
    }

    // MODAL

    function openModal(title, content) {
        $("#modalTitle").textContent = title;
        $("#modalBody").innerHTML = content;
        show($("#modalBackdrop"));
    }

    function closeModal() {
        hide($("#modalBackdrop"));
        stopQuizTimer();
    }

    $("#btnCloseModal").addEventListener("click", closeModal);

    $("#modalBackdrop").addEventListener("click", event => {
        if (event.target === $("#modalBackdrop")) closeModal();
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") closeModal();
    });

    // MATERI BAWAAN

    function openModule(id) {
        if (!modules[id]) return;

        currentModule = id;
        currentPage = 0;
        renderModulePage();
    }

    function renderModulePage() {
        const module = modules[currentModule];
        const page = module.pages[currentPage];

        openModal(module.title, `
            <div class="book-page">
                <h3>${escapeHTML(page.title)}</h3>
                <p>${escapeHTML(page.content)}</p>

                <div class="book-navigation">
                    <button id="previousPage" ${currentPage === 0 ? "disabled" : ""}>
                        ← Sebelumnya
                    </button>
                    <span>Halaman ${currentPage + 1} dari ${module.pages.length}</span>
                    <button id="nextPage">
                        ${currentPage === module.pages.length - 1 ? "Selesai ✓" : "Selanjutnya →"}
                    </button>
                </div>
            </div>
        `);

        $("#previousPage").addEventListener("click", () => {
            if (currentPage > 0) {
                currentPage--;
                renderModulePage();
            }
        });

        $("#nextPage").addEventListener("click", () => {
            if (currentPage < module.pages.length - 1) {
                currentPage++;
                renderModulePage();
            } else {
                markCompleted(currentModule);
                openModal("Materi Selesai", `
                    <div class="quiz-result">
                        <div style="font-size:45px">🌟</div>
                        <h2>Alhamdulillah!</h2>
                        <p>Kamu telah menyelesaikan materi ${escapeHTML(module.title)}.</p>
                        <button class="primary-button" id="finishModule">Kembali</button>
                    </div>
                `);

                $("#finishModule").addEventListener("click", closeModal);
            }
        });
    }

    function openCustomMaterial(id) {
        const material = customMaterials.find(item => item.id === id);
        if (!material) return;

        openModal(material.title, `
            <div class="book-page">
                <h3>${escapeHTML(material.category)}</h3>
                <p>${escapeHTML(material.content)}</p>
            </div>
        `);
    }

    document.addEventListener("click", event => {
        const button = event.target.closest("[data-module]");

        if (button) {
            openModule(button.dataset.module);
        }
    });

    // MATERI TAMBAHAN PENGAJAR

    $("#teacherMaterialForm").addEventListener("submit", event => {
        event.preventDefault();

        customMaterials.push({
            id: Date.now().toString(),
            title: $("#teacherMaterialTitle").value.trim(),
            category: $("#teacherMaterialCategory").value,
            content: $("#teacherMaterialContent").value.trim()
        });

        saveData();
        event.target.reset();
        renderTeacherMaterials();
        updateTeacherDashboard();

        alert("Materi berhasil disimpan.");
    });

    function renderTeacherMaterials() {
        const container = $("#teacherMaterialList");

        if (!customMaterials.length) {
            container.innerHTML = `<div class="empty-state">Belum ada materi tambahan.</div>`;
            return;
        }

        container.innerHTML = customMaterials.map(item => `
            <div class="list-item">
                <div>
                    <strong>${escapeHTML(item.title)}</strong>
                    <small>${escapeHTML(item.category)}</small>
                </div>
                <button class="delete-button" data-delete-material="${escapeHTML(item.id)}">
                    Hapus
                </button>
            </div>
        `).join("");
    }

    $("#teacherMaterialList").addEventListener("click", event => {
        const button = event.target.closest("[data-delete-material]");
        if (!button) return;

        const id = button.dataset.deleteMaterial;

        if (!confirm("Hapus materi ini?")) return;

        customMaterials = customMaterials.filter(item => item.id !== id);
        saveData();
        renderTeacherMaterials();
        updateTeacherDashboard();
    });

    // KUIS

    function getQuizQuestions(id) {
        return [
            ...(quizzes[id] || []).map((item, index) => ({
                id: `${id}-default-${index}`,
                question: item[0],
                options: item[1],
                answer: item[2]
            })),
            ...customQuizzes.filter(item => item.category === id)
        ];
    }

    document.addEventListener("click", event => {
        const button = event.target.closest("[data-quiz]");

        if (button) openQuiz(button.dataset.quiz);
    });

    function openQuiz(id) {
        currentQuiz = id;
        quizQuestions = getQuizQuestions(id);

        if (!quizQuestions.length) {
            alert("Belum ada soal untuk kategori ini.");
            return;
        }

        quizAnswers = new Array(quizQuestions.length).fill(null);
        remainingTime = 1200;

        renderQuizQuestion(0);
        startQuizTimer();
    }

    function renderQuizQuestion(index) {
        const question = quizQuestions[index];

        openModal("Kuis Pembelajaran", `
            <div class="quiz-timer" id="quizTimer">Waktu: 20:00</div>

            <div class="progress-heading">
                <span>Soal ${index + 1} dari ${quizQuestions.length}</span>
                <span>${Math.round((index + 1) / quizQuestions.length * 100)}%</span>
            </div>

            <div class="progress-track">
                <div class="progress-fill" style="width:${(index + 1) / quizQuestions.length * 100}%"></div>
            </div>

            <div class="quiz-question">${escapeHTML(question.question)}</div>

            <div>
                ${question.options.map((option, optionIndex) => `
                    <label class="quiz-option">
                        <input type="radio" name="quizAnswer"
                               value="${optionIndex}"
                               ${quizAnswers[index] === optionIndex ? "checked" : ""}>
                        <span>${String.fromCharCode(65 + optionIndex)}. ${escapeHTML(option)}</span>
                    </label>
                `).join("")}
            </div>

            <div class="book-navigation">
                <button id="previousQuestion" ${index === 0 ? "disabled" : ""}>
                    ← Sebelumnya
                </button>
                <button id="nextQuestion">
                    ${index === quizQuestions.length - 1 ? "Kumpulkan Jawaban" : "Berikutnya →"}
                </button>
            </div>
        `);

        $("#modalBody").querySelectorAll('input[name="quizAnswer"]').forEach(input => {
            input.addEventListener("change", () => {
                quizAnswers[index] = Number(input.value);
            });
        });

        $("#previousQuestion").addEventListener("click", () => {
            if (index > 0) renderQuizQuestion(index - 1);
        });

        $("#nextQuestion").addEventListener("click", () => {
            if (index < quizQuestions.length - 1) {
                renderQuizQuestion(index + 1);
            } else {
                finishQuiz();
            }
        });

        updateTimerDisplay();
    }

    function startQuizTimer() {
        stopQuizTimer();

        quizTimer = setInterval(() => {
            remainingTime--;
            updateTimerDisplay();

            if (remainingTime <= 0) {
                finishQuiz();
            }
        }, 1000);
    }

    function updateTimerDisplay() {
        const timer = $("#quizTimer");
        if (!timer) return;

        const minutes = Math.floor(remainingTime / 60);
        const seconds = remainingTime % 60;

        timer.textContent =
            `Waktu: ${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
    }

    function stopQuizTimer() {
        if (quizTimer) {
            clearInterval(quizTimer);
            quizTimer = null;
        }
    }

    function finishQuiz() {
        if (!quizTimer && !$("#quizTimer")) return;

        stopQuizTimer();

        let correct = 0;

        quizQuestions.forEach((question, index) => {
            if (quizAnswers[index] === Number(question.answer)) {
                correct++;
            }
        });

        const score = Math.round(correct / quizQuestions.length * 100);

        const progress = getProgress();
        progress.scores.push({
            category: currentQuiz,
            score,
            date: new Date().toISOString()
        });

        saveProgress(progress);

        quizResults.push({
            name: activeUser.name,
            id: activeUser.id,
            detail: activeUser.detail,
            category: currentQuiz,
            score,
            date: new Date().toISOString()
        });

        saveData();
        updateStats();
        renderProgress();
        updateStudentQuizCards();
        updateTeacherProgress();
        updateTeacherDashboard();

        openModal("Hasil Kuis", `
            <div class="quiz-result">
                <div style="font-size:50px">${score >= 70 ? "🏆" : "📖"}</div>
                <h2>${score}</h2>
                <h3>${score >= 70 ? "Selamat, kamu berhasil!" : "Tetap semangat belajar!"}</h3>
                <p>Jawaban benar: ${correct} dari ${quizQuestions.length} soal.</p>
                <p>Nilai kuis kamu telah disimpan.</p>
                <button id="closeQuizResult" class="primary-button">
                    Selesai
                </button>
            </div>
        `);

        $("#closeQuizResult").addEventListener("click", closeModal);
    }

    function updateStudentQuizCards() {
        const latest = getProgress().scores;

        const categories = [
            ["thaharah", "statusKuisThaharah"],
            ["nahwu", "statusKuisNahwu"],
            ["arab", "statusKuisArab"]
        ];

        categories.forEach(([category, elementId]) => {
            const scores = latest.filter(item => item.category === category);
            const element = $("#" + elementId);

            if (element) {
                element.textContent = scores.length
                    ? `Nilai terakhir: ${scores[scores.length - 1].score}`
                    : "Belum dikerjakan";
            }
        });
    }

    // TAMBAH SOAL KUIS

    $("#teacherQuizForm").addEventListener("submit", event => {
        event.preventDefault();

        customQuizzes.push({
            id: Date.now().toString(),
            category: $("#teacherQuizCategory").value,
            question: $("#teacherQuizQuestion").value.trim(),
            options: [
                $("#teacherOptionA").value.trim(),
                $("#teacherOptionB").value.trim(),
                $("#teacherOptionC").value.trim(),
                $("#teacherOptionD").value.trim()
            ],
            answer: Number($("#teacherCorrectAnswer").value)
        });

        saveData();
        event.target.reset();
        renderTeacherQuizzes();
        updateTeacherDashboard();

        alert("Soal kuis berhasil disimpan.");
    });

    function renderTeacherQuizzes() {
        const container = $("#teacherQuizList");

        if (!customQuizzes.length) {
            container.innerHTML = `<div class="empty-state">Belum ada soal tambahan.</div>`;
            return;
        }

        container.innerHTML = customQuizzes.map(item => `
            <div class="list-item">
                <div>
                    <strong>${escapeHTML(item.question)}</strong>
                    <small>${escapeHTML(item.category)}</small>
                </div>
                <button class="delete-button" data-delete-quiz="${escapeHTML(item.id)}">
                    Hapus
                </button>
            </div>
        `).join("");
    }

    $("#teacherQuizList").addEventListener("click", event => {
        const button = event.target.closest("[data-delete-quiz]");
        if (!button) return;

        if (!confirm("Hapus soal ini?")) return;

        customQuizzes = customQuizzes.filter(
            item => item.id !== button.dataset.deleteQuiz
        );

        saveData();
        renderTeacherQuizzes();
        updateTeacherDashboard();
    });

    // DASHBOARD PENGAJAR

    function updateTeacherDashboard() {
        $("#teacherStatMateri").textContent = allMaterials().length;

        const totalQuiz = Object.values(quizzes)
            .reduce((sum, list) => sum + list.length, 0) + customQuizzes.length;

        $("#teacherStatKuis").textContent = totalQuiz;
        $("#teacherStatHasil").textContent = quizResults.length;

        $("#teacherProfileInfo").textContent =
            `${activeUser?.detail || "Pengajar"} ${activeUser?.name || ""} mengelola materi dan kuis pembelajaran EduSantri.`;
    }

    function updateTeacherProgress() {
        const uniqueStudents = new Set(quizResults.map(item => item.id));
        const average = quizResults.length
            ? Math.round(quizResults.reduce((sum, item) => sum + item.score, 0) / quizResults.length)
            : 0;

        $("#progressTotalSantri").textContent = uniqueStudents.size;
        $("#progressTotalKuis").textContent = quizResults.length;
        $("#progressRataNilai").textContent = average;

        const container = $("#teacherStudentProgress");

        if (!quizResults.length) {
            container.innerHTML = `<div class="empty-state">Belum ada hasil kuis dari santri.</div>`;
            return;
        }

        const sorted = [...quizResults].reverse();

        container.innerHTML = `
            <div class="data-table-wrap">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Nama Santri</th>
                            <th>Kategori</th>
                            <th>Nilai</th>
                            <th>Tanggal</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${sorted.map(item => `
                            <tr>
                                <td>${escapeHTML(item.name)}</td>
                                <td>${escapeHTML(item.category)}</td>
                                <td><strong>${item.score}</strong></td>
                                <td>${new Date(item.date).toLocaleDateString("id-ID")}</td>
                            </tr>
                        `).join("")}
                    </tbody>
                </table>
            </div>
        `;
    }

    // DISKUSI

    const chatBox = $("#chatBox");

    function renderChatMessages() {
        if (!chatBox) return;

        const welcomeHTML = `
            <div class="chat-msg ustadz">
                <strong>EduSantri</strong>
                <p>Assalamu'alaikum! Silakan tuliskan pertanyaanmu.</p>
            </div>
        `;

        const itemsHTML = chatMessages.map(item => `
            <div class="chat-msg ${escapeHTML(item.role || "student")}">
                <strong>${escapeHTML(item.sender)}</strong>
                <p>${escapeHTML(item.text)}</p>
            </div>
        `).join("");

        chatBox.innerHTML = welcomeHTML + itemsHTML;
        chatBox.scrollTop = chatBox.scrollHeight;
    }

    function appendChatMessage(sender, text, role = "student") {
        chatMessages.push({
            sender,
            text,
            role,
            date: new Date().toISOString()
        });
        saveData();
        renderChatMessages();
    }

    $("#chatForm")?.addEventListener("submit", event => {
        event.preventDefault();

        const input = $("#chatInput");
        const text = input?.value.trim();
        if (!text) return;

        const isTeacher = activeUser?.role === "pengajar";
        const senderLabel = isTeacher
            ? `${activeUser?.detail || "Ustaz/Ustazah"} ${activeUser?.name || ""}`.trim()
            : (activeUser?.name || "Santri");

        appendChatMessage(senderLabel, text, isTeacher ? "ustadz" : "student");
        input.value = "";
    });

    renderChatMessages();

    // AUTO-LOGIN SESI

    const savedSession = sessionStorage.getItem(SESSION_KEY);
    if (savedSession) {
        try {
            activeUser = JSON.parse(savedSession);
            if (activeUser?.role) {
                showDashboard();
            }
        } catch {
            sessionStorage.removeItem(SESSION_KEY);
        }
    }
});
function sinkronProfilPengajar(jenisInput) {
    const dashboard = document.querySelector('.dashboard');
    if (!dashboard) return;

    const sumberTeks = [
        jenisInput,
        document.querySelector('.profile-details small')?.textContent,
        document.querySelector('.welcome-card h1')?.textContent,
        document.querySelector('#infoPengajarText, .info-pengajar-card p, .panel p')?.textContent,
        localStorage.getItem('edusantri_jenis_pengajar')
    ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

    const isUstazah = sumberTeks.includes('ustazah');

    dashboard.dataset.role = isUstazah ? 'ustazah' : 'ustaz';
    dashboard.classList.toggle('is-ustazah', isUstazah);
    dashboard.classList.toggle('is-ustaz', !isUstazah);

    // Sinkronkan juga inisial di sidebar (opsional: U / A)
    const avatarSidebar = document.querySelector('.sidebar .avatar');
    if (avatarSidebar) {
        avatarSidebar.dataset.role = isUstazah ? 'ustazah' : 'ustaz';
    }
}

// Dipanggil otomatis saat halaman/dashboard terbuka
document.addEventListener('DOMContentLoaded', () => sinkronProfilPengajar());

// Pantau perubahan teks nama/role kalau dirender ulang oleh JS
const observerTarget = document.querySelector('.dashboard');
if (observerTarget) {
    const observer = new MutationObserver(() => sinkronProfilPengajar());
    observer.observe(observerTarget, { childList: true, subtree: true, characterData: true });
}
function sinkronProfilPengajar(jenisInput) {
    const dashboard = document.querySelector('.dashboard');
    if (!dashboard) return;

    const sumberTeks = [
        jenisInput,
        document.querySelector('.profile-details small')?.textContent,
        document.querySelector('.welcome-card h1')?.textContent,
        document.querySelector('#infoPengajarText, .info-pengajar-card p, .panel p')?.textContent,
        localStorage.getItem('edusantri_jenis_pengajar')
    ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

    let role = 'santri';
    if (sumberTeks.includes('ustazah')) {
        role = 'ustazah';
    } else if (sumberTeks.includes('ustaz') || sumberTeks.includes('ustadz') || sumberTeks.includes('pengajar')) {
        role = 'ustaz';
    }

    dashboard.dataset.role = role;
    dashboard.classList.toggle('is-ustazah', role === 'ustazah');
    dashboard.classList.toggle('is-ustaz', role === 'ustaz');
    dashboard.classList.toggle('is-santri', role === 'santri');
}
function deteksiRoleDashboard(jenisInput) {
    const teks = [
        jenisInput,
        document.querySelector('.profile-details small')?.textContent,
        document.querySelector('.welcome-card h1')?.textContent,
        localStorage.getItem('edusantri_role'),
        localStorage.getItem('edusantri_jenis_pengajar')
    ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

    if (teks.includes('ustazah')) return 'ustazah';
    if (teks.includes('ustaz') || teks.includes('ustadz') || teks.includes('pengajar')) return 'ustaz';
    return 'santri';
}

function terapkanRoleDashboard(jenisInput) {
    const dashboard = document.querySelector('.dashboard');
    if (!dashboard) return;

    const role = deteksiRoleDashboard(jenisInput);
    dashboard.dataset.role = role;
    dashboard.classList.toggle('is-santri', role === 'santri');
    dashboard.classList.toggle('is-ustaz', role === 'ustaz');
    dashboard.classList.toggle('is-ustazah', role === 'ustazah');
    localStorage.setItem('edusantri_role', role);

    const avatar = dashboard.querySelector('.sidebar .avatar');
    if (avatar) {
        avatar.setAttribute('aria-label', `Profil ${role}`);
        [...avatar.childNodes].forEach((node) => {
            if (node.nodeType === Node.TEXT_NODE) node.textContent = '';
        });
    }
}

document.addEventListener('DOMContentLoaded', () => {
    terapkanRoleDashboard();
    // Jaga agar role tidak ke-reset saat klik menu sidebar
    document.querySelector('.sidebar')?.addEventListener('click', () => {
        setTimeout(() => terapkanRoleDashboard(), 0);
    });
});
function normalisasiRoleSantriAtauPengajar(jenisInput = '') {
    const teksKelas = document.querySelector('.profile-details small')?.textContent || '';
    const teksNama = document.querySelector('.profile-details strong')?.textContent || '';
    const teksWelcome = document.querySelector('.welcome-card h1')?.textContent || '';
    const teksInfo = document.querySelector('#infoPengajarText, .info-pengajar-card p, .panel p')?.textContent || '';

    const gabungan = [jenisInput, teksKelas, teksNama, teksWelcome, teksInfo]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

    // 1. Cek pengajar dulu agar tidak ketukar dengan kata "santri" di info/sambutan
    if (/\bustazah\b/.test(gabungan)) return 'ustazah';
    if (/\b(ustaz|ustadz|pengajar|guru)\b/.test(gabungan)) return 'ustaz';

    // 2. Cek santri (termasuk penanda kelas santri seperti Wustha / Ula / Ulya / Kelas)
    if (
        /\b(santri|santriwati|murid|siswa|kelas|wustha|ula|ulya)\b/.test(gabungan) ||
        jenisInput === 'santri'
    ) {
        return 'santri';
    }

    // 3. Fallback ke role tersimpan (jika belum ada teks baru)
    const tersimpan = localStorage.getItem('edusantri_role');
    if (tersimpan === 'ustazah' || tersimpan === 'ustaz' || tersimpan === 'santri') {
        return tersimpan;
    }

    return 'santri';
}

function ambilKelasSantri(kelasInput = '') {
    const raw = (
        kelasInput ||
        document.querySelector('.profile-details small')?.textContent ||
        localStorage.getItem('edusantri_kelas_santri') ||
        ''
    ).trim();

    if (!raw) return '';
    return raw.toLowerCase().replace(/\s+/g, '-');
}

function terapkanRoleDashboard(jenisInput = '', kelasInput = '') {
    const dashboard = document.querySelector('.dashboard');
    if (!dashboard) return;

    const role = normalisasiRoleSantriAtauPengajar(jenisInput);
    const kelasSlug = role === 'santri' ? ambilKelasSantri(kelasInput) : '';

    dashboard.dataset.role = role;
    dashboard.classList.toggle('is-santri', role === 'santri');
    dashboard.classList.toggle('is-ustaz', role === 'ustaz');
    dashboard.classList.toggle('is-ustazah', role === 'ustazah');

    if (role === 'santri' && kelasSlug) {
        dashboard.dataset.kelas = kelasSlug;
        localStorage.setItem('edusantri_kelas_santri', kelasSlug);
    } else {
        delete dashboard.dataset.kelas;
    }

    localStorage.setItem('edusantri_role', role);

    // Bersihkan huruf inisial di avatar sidebar agar avatar SVG/gambar tetap tampil bersih
    const avatar = dashboard.querySelector('.sidebar .avatar');
    if (avatar) {
        avatar.setAttribute('aria-label', `Profil ${role}`);
        [...avatar.childNodes].forEach((node) => {
            if (node.nodeType === Node.TEXT_NODE) node.textContent = '';
        });
    }
}

// Panggil ini di fungsi login / ganti akunmu:
// contoh: saat login santri -> terapkanRoleDashboard('santri', 'Kelas 1 Wustha');
// contoh: saat login ustaz  -> terapkanRoleDashboard('ustaz');
// contoh: saat login ustazah -> terapkanRoleDashboard('ustazah');

document.addEventListener('DOMContentLoaded', () => {
    terapkanRoleDashboard();

    const sidebar = document.querySelector('.sidebar');
    if (sidebar) {
        sidebar.addEventListener('click', () => {
            setTimeout(() => terapkanRoleDashboard(), 0);
        });
    }

    const dashboard = document.querySelector('.dashboard');
    if (dashboard) {
        const observer = new MutationObserver(() => {
            const avatar = dashboard.querySelector('.sidebar .avatar');
            if (!avatar) return;
            const hasDirectText = [...avatar.childNodes].some(
                (n) => n.nodeType === Node.TEXT_NODE && n.textContent.trim() !== ''
            );
            if (hasDirectText) {
                [...avatar.childNodes].forEach((n) => {
                    if (n.nodeType === Node.TEXT_NODE) n.textContent = '';
                });
            }
        });
        observer.observe(dashboard, { childList: true, subtree: true });
    }
});
// Tangkap submit / klik tombol "Masuk Dashboard" di halaman login Santri
document.addEventListener('DOMContentLoaded', () => {
    const formLogin = document.querySelector('form');
    const tombolMasuk = [...document.querySelectorAll('button, input[type="submit"]')].find(
        (el) => /masuk dashboard/i.test(el.textContent || el.value || '')
    );

    const simpanRoleSantriSaatMasuk = () => {
        const judulHalaman = document.body.textContent || '';
        const isLoginSantri = /masuk sebagai santri|nomor induk santri/i.test(judulHalaman);
        if (!isLoginSantri) return;

        const selectKelas = document.querySelector('select');
        const kelasDipilih = selectKelas?.value || selectKelas?.selectedOptions?.[0]?.textContent || '';

        // Bersihkan sisa role pengajar lama sebelum masuk sebagai santri
        localStorage.removeItem('edusantri_jenis_pengajar');
        localStorage.setItem('edusantri_role', 'santri');
        if (kelasDipilih) {
            localStorage.setItem('edusantri_kelas_santri', kelasDipilih.trim());
        }

        if (typeof terapkanRoleDashboard === 'function') {
            terapkanRoleDashboard('santri', kelasDipilih);
        }
    };

    formLogin?.addEventListener('submit', simpanRoleSantriSaatMasuk, true);
    tombolMasuk?.addEventListener('click', simpanRoleSantriSaatMasuk, true);
});
const KEY_PROFIL_SANTRI = 'edusantri_profil_santri_v1';
const KEY_SESI_AKTIF = 'edusantri_sesi_aktif';

function buatKunciSantri(nama = '', nis = '', kelas = '') {
    const bersih = (s) => String(s || '').trim().toLowerCase().replace(/\s+/g, '_');
    // Prioritas NIS agar tetap sama walau penulisan nama/kelas sedikit beda
    if (bersih(nis)) return `nis:${bersih(nis)}`;
    return `santri:${bersih(nama)}:${bersih(kelas)}`;
}

function ambilMapProfilSantri() {
    try {
        return JSON.parse(localStorage.getItem(KEY_PROFIL_SANTRI) || '{}');
    } catch (_) {
        return {};
    }
}

function simpanMapProfilSantri(map) {
    localStorage.setItem(KEY_PROFIL_SANTRI, JSON.stringify(map));
}

// Panggil saat submit form "Masuk sebagai Santri"
function masukSebagaiSantri({ nama, nis, kelas, avatarKey = 'santriwati_hijab_putih' }) {
    const kunci = buatKunciSantri(nama, nis, kelas);
    const map = ambilMapProfilSantri();

    // Kalau santri ini sudah pernah masuk sebelumnya, PAKAI profil lamanya
    const profilLama = map[kunci];
    const profilFinal = profilLama || {
        role: 'santri',
        nama: (nama || '').trim(),
        nis: (nis || '').trim(),
        kelas: (kelas || '').trim(),
        avatarKey
    };

    // Update kelas jika berubah, tapi pertahankan avatarKey yang sudah melekat
    profilFinal.kelas = (kelas || profilFinal.kelas || '').trim();
    map[kunci] = profilFinal;
    simpanMapProfilSantri(map);

    const sesi = {
        role: 'santri',
        kunciSantri: kunci,
        nama: profilFinal.nama,
        nis: profilFinal.nis,
        kelas: profilFinal.kelas,
        avatarKey: profilFinal.avatarKey
    };

    localStorage.setItem(KEY_SESI_AKTIF, JSON.stringify(sesi));
    localStorage.setItem('edusantri_role', 'santri');
    localStorage.setItem('edusantri_kelas_santri', profilFinal.kelas);

    terapkanProfilDariSesi(sesi);
}

// Panggil saat klik "Keluar" (JANGAN hapus KEY_PROFIL_SANTRI)
function keluarAkun() {
    localStorage.removeItem(KEY_SESI_AKTIF);
    localStorage.removeItem('edusantri_role');
    localStorage.removeItem('edusantri_jenis_pengajar');
    // Sengaja TIDAK menghapus edusantri_profil_santri_v1 agar saat masuk lagi tetap sama
}

function terapkanProfilDariSesi(sesiOverride) {
    const dashboard = document.querySelector('.dashboard');
    if (!dashboard) return;

    let sesi = sesiOverride;
    if (!sesi) {
        try {
            sesi = JSON.parse(localStorage.getItem(KEY_SESI_AKTIF) || 'null');
        } catch (_) {
            sesi = null;
        }
    }

    const role = sesi?.role || localStorage.getItem('edusantri_role') || 'santri';
    dashboard.dataset.role = role;
    dashboard.classList.toggle('is-santri', role === 'santri');
    dashboard.classList.toggle('is-ustaz', role === 'ustaz');
    dashboard.classList.toggle('is-ustazah', role === 'ustazah');

    if (role === 'santri') {
        const map = ambilMapProfilSantri();
        const tersimpan = sesi?.kunciSantri ? map[sesi.kunciSantri] : null;
        const avatarKey = tersimpan?.avatarKey || sesi?.avatarKey || 'santriwati_hijab_putih';
        const kelas = tersimpan?.kelas || sesi?.kelas || localStorage.getItem('edusantri_kelas_santri') || '';

        dashboard.dataset.avatar = avatarKey;
        if (kelas) {
            dashboard.dataset.kelas = kelas.toLowerCase().replace(/\s+/g, '-');
        }
    } else {
        delete dashboard.dataset.avatar;
        delete dashboard.dataset.kelas;
    }

    // Bersihkan huruf inisial agar tidak menimpa avatar
    const avatarEl = dashboard.querySelector('.sidebar .avatar');
    if (avatarEl) {
        [...avatarEl.childNodes].forEach((node) => {
            if (node.nodeType === Node.TEXT_NODE) node.textContent = '';
        });
    }
}

// Sinkron otomatis saat halaman dimuat
document.addEventListener('DOMContentLoaded', () => {
    terapkanProfilDariSesi();
});
function setRoleDashboardExplicit(roleBaru, kelasSantri = '') {
    const dashboard = document.querySelector('.dashboard');
    const role = (roleBaru || 'santri').toLowerCase();

    // 1. Selalu bersihkan state lama dulu (anti nyangkut dari Ustaz/Ustazah)
    localStorage.removeItem('edusantri_jenis_pengajar');
    sessionStorage.removeItem('edusantri_jenis_pengajar');
    localStorage.setItem('edusantri_role', role);

    if (role === 'santri' && kelasSantri) {
        localStorage.setItem('edusantri_kelas_santri', String(kelasSantri).trim());
    } else if (role !== 'santri') {
        localStorage.removeItem('edusantri_kelas_santri');
    }

    if (!dashboard) return;

    dashboard.classList.remove('is-santri', 'is-ustaz', 'is-ustazah');
    dashboard.removeAttribute('data-avatar');
    dashboard.removeAttribute('data-kelas');

    dashboard.setAttribute('data-role', role);
    dashboard.classList.add(`is-${role}`);

    if (role === 'santri') {
        const kelasFinal = (kelasSantri || localStorage.getItem('edusantri_kelas_santri') || '').trim();
        dashboard.setAttribute('data-avatar', 'santriwati_hijab_putih');
        if (kelasFinal) {
            dashboard.setAttribute('data-kelas', kelasFinal.toLowerCase().replace(/\s+/g, '-'));
        }
    }

    const avatar = dashboard.querySelector('.sidebar .avatar');
    if (avatar) {
        avatar.removeAttribute('style');
        avatar.setAttribute('data-role', role);
        [...avatar.childNodes].forEach((n) => {
            if (n.nodeType === Node.TEXT_NODE || n.nodeName === 'SPAN' || n.nodeName === 'IMG') {
                n.remove();
            }
        });
    }
}
document.addEventListener("DOMContentLoaded", () => {
    const STORAGE_KEY = "edusantri_data_v2";
    const SESSION_KEY = "edusantri_user";
    const PROFILES_KEY = "edusantri_profiles_v1";

    const $ = (selector) => document.querySelector(selector);
    const $$ = (selector) => [...document.querySelectorAll(selector)];

    const hide = (element) => element?.classList.add("hidden");
    const show = (element) => element?.classList.remove("hidden");

    const escapeHTML = (value = "") =>
        String(value).replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[char]);

    const readData = () => {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
        } catch {
            return {};
        }
    };

    const readProfiles = () => {
        try {
            return JSON.parse(localStorage.getItem(PROFILES_KEY)) || {};
        } catch {
            return {};
        }
    };

    const writeProfiles = (profiles) => {
        localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles));
    };

    const slugify = (val = "") =>
        String(val).trim().toLowerCase().replace(/\s+/g, "-");

    // Kunci unik per santri (prioritas NIS, fallback nama+kelas) agar profil tetap sama saat keluar & masuk lagi
    const getSantriKey = (id = "", name = "", kelas = "") => {
        const cleanId = String(id || "").trim().toLowerCase();
        if (cleanId) return `santri:id:${cleanId}`;
        return `santri:name:${slugify(name)}:${slugify(kelas)}`;
    };

    function resolveSantriProfile(user) {
        const profiles = readProfiles();
        const key = getSantriKey(user.id, user.name, user.detail);
        const existing = profiles[key];

        const avatarKey = existing?.avatarKey || "santriwati_hijab_putih";
        const kelas = user.detail || existing?.kelas || "Kelas 1 Wustha";

        profiles[key] = {
            role: "santri",
            id: user.id,
            name: user.name,
            kelas,
            avatarKey
        };
        writeProfiles(profiles);

        return { key, kelas, avatarKey };
    }

    function syncDashboardIdentity(user) {
        const dashboard = $("#dashboard");
        const avatarEl = $("#profileAvatar");
        if (!dashboard || !user) return;

        // Bersihkan state role sebelumnya agar tidak bocor dari Ustaz/Ustazah ke Santri
        dashboard.classList.remove("is-santri", "is-ustaz", "is-ustazah");
        dashboard.removeAttribute("data-avatar");
        dashboard.removeAttribute("data-kelas");
        localStorage.removeItem("edusantri_jenis_pengajar");

        if (user.role === "santri") {
            const { kelas, avatarKey } = resolveSantriProfile(user);

            dashboard.setAttribute("data-role", "santri");
            dashboard.setAttribute("data-avatar", avatarKey);
            if (kelas) {
                dashboard.setAttribute("data-kelas", slugify(kelas));
            }
            dashboard.classList.add("is-santri");

            localStorage.setItem("edusantri_role", "santri");
            localStorage.setItem("edusantri_kelas_santri", kelas);

            if (avatarEl) {
                avatarEl.removeAttribute("style");
                avatarEl.setAttribute("data-role", "santri");
                avatarEl.setAttribute("data-avatar", avatarKey);
                avatarEl.textContent = ""; // Biarkan CSS/ilustrasi santriwati tampil bersih
            }
        } else {
            const isUstazah = /ustazah/i.test(user.detail || "");
            const teacherRole = isUstazah ? "ustazah" : "ustaz";

            dashboard.setAttribute("data-role", teacherRole);
            dashboard.classList.add(`is-${teacherRole}`);

            localStorage.setItem("edusantri_role", teacherRole);
            localStorage.removeItem("edusantri_kelas_santri");

            if (avatarEl) {
                avatarEl.removeAttribute("style");
                avatarEl.setAttribute("data-role", teacherRole);
                avatarEl.removeAttribute("data-avatar");
                avatarEl.textContent = "";
            }
        }
    }

    let saved = readData();

    let customMaterials = saved.materials || [];
    let customQuizzes = saved.quizzes || [];
    let quizResults = saved.results || [];
    let userProgress = saved.userProgress || {};
    let chatMessages = saved.messages || [];

    let activeUser = null;
    let selectedRole = "";
    let currentModule = "";
    let currentPage = 0;
    let currentQuiz = "";
    let quizTimer = null;
    let remainingTime = 1200;
    let quizAnswers = [];
    let quizQuestions = [];

    const modules = {
        thaharah: {
            title: "Fiqih - Thaharah",
            pages: [
                {
                    title: "Pengertian Thaharah",
                    content: `Thaharah adalah bersuci dari hadas dan najis.

                    Bersuci merupakan bagian penting dalam ibadah umat Islam.
                    Seorang muslim harus memperhatikan kebersihan diri,
                    pakaian, dan tempat sebelum melaksanakan ibadah.`
                },
                {
                    title: "Macam-Macam Air",
                    content: `Air yang dapat digunakan untuk bersuci antara lain:

1. Air hujan.
2. Air laut.
3. Air sungai.
4. Air sumur.
5. Air mata air.

                    Air tersebut termasuk contoh air yang dapat digunakan
                    untuk bersuci apabila memenuhi ketentuan.`
                },
                {
                    title: "Tata Cara Wudhu",
                    content: `Wudhu dilakukan sebelum melaksanakan ibadah tertentu.

                    Urutan umum wudhu:
1. Membaca niat.
2. Membasuh wajah.
3. Membasuh kedua tangan.
4. Mengusap sebagian kepala.
5. Membasuh kedua kaki.
6. Melakukan secara tertib.`
                },
                {
                    title: "Menjaga Kebersihan",
                    content: `Islam mengajarkan umatnya untuk menjaga kebersihan.

                    Kebersihan dapat dilakukan dengan:
1. Menjaga kebersihan badan.
2. Menjaga kebersihan pakaian.
3. Membersihkan tempat belajar.
4. Menjaga kebersihan lingkungan.

                    Kebersihan merupakan kebiasaan baik yang perlu diterapkan
                    dalam kehidupan sehari-hari.`
                }
            ]
        },

        nahwu: {
            title: "Nahwu",
            pages: [
                {
                    title: "Pengertian Ilmu Nahwu",
                    content: `Ilmu Nahwu adalah ilmu yang mempelajari perubahan
                    akhir kata dalam bahasa Arab serta kedudukannya dalam kalimat.

                    Ilmu ini membantu kita memahami susunan kalimat bahasa Arab.`
                },
                {
                    title: "Pembagian Kalimah",
                    content: `Dalam ilmu Nahwu, kalimah terbagi menjadi tiga:

1. Isim: kata benda atau nama.
2. Fi'il: kata kerja.
3. Huruf: kata tugas yang memiliki makna apabila
                    digabungkan dengan kata lain.`
                },
                {
                    title: "I'rab",
                    content: `I'rab adalah perubahan harakat pada akhir kata
                    karena perbedaan kedudukan kata dalam kalimat.

                    Secara umum, i'rab memiliki empat keadaan:
1. Rafa'.
2. Nashab.
3. Khafadh.
4. Jazm.`
                },
                {
                    title: "Contoh Kalimat",
                    content: `Contoh:

                    جَاءَ زَيْدٌ

                    Artinya: Zaid telah datang.

                    Kata زَيْدٌ berkedudukan sebagai fa'il atau pelaku
                    dalam kalimat tersebut.`
                }
            ]
        },

        arab: {
            title: "Bahasa Arab",
            pages: [
                {
                    title: "Salam dan Sapaan",
                    content: `Berikut beberapa ungkapan sapaan bahasa Arab:

                    السَّلَامُ عَلَيْكُمْ = Semoga keselamatan tercurah kepadamu.

                    وَعَلَيْكُمُ السَّلَامُ = Semoga keselamatan juga tercurah kepadamu.

                    صَبَاحُ الْخَيْرِ = Selamat pagi.

                    مَسَاءُ الْخَيْرِ = Selamat sore.`
                },
                {
                    title: "Kosakata di Sekolah",
                    content: `مَدْرَسَةٌ = Sekolah

                    كِتَابٌ = Buku

                    قَلَمٌ = Pena

                    كُرَّاسَةٌ = Buku tulis

                    مُعَلِّمٌ = Guru laki-laki

                    طَالِبٌ = Siswa`
                },
                {
                    title: "Angka dalam Bahasa Arab",
                    content: `وَاحِدٌ = Satu

                    اِثْنَانِ = Dua

                    ثَلَاثَةٌ = Tiga

                    أَرْبَعَةٌ = Empat

                    خَمْسَةٌ = Lima`
                },
                {
                    title: "Percakapan Sederhana",
                    content: `مَا اسْمُكَ؟ = Siapa namamu?

                    اِسْمِي أَحْمَدُ = Nama saya Ahmad.

                    كَيْفَ حَالُكَ؟ = Apa kabarmu?

                    أَنَا بِخَيْرٍ = Saya baik.`
                }
            ]
        }
    };

    const quizzes = {
        thaharah: [
            ["Apa pengertian thaharah?", ["Bersuci", "Berdagang", "Berjalan", "Beristirahat"], 0],
            ["Wudhu dilakukan untuk?", ["Bermain", "Bersuci", "Tidur", "Makan"], 1],
            ["Salah satu contoh air untuk bersuci adalah?", ["Air hujan", "Air berwarna cat", "Air minyak", "Air tinta"], 0],
            ["Salah satu anggota tubuh yang dibasuh saat wudhu adalah?", ["Rambut seluruhnya", "Wajah", "Punggung", "Dada"], 1],
            ["Sebelum beribadah, kita dianjurkan untuk menjaga?", ["Kebersihan", "Keributan", "Kemalasan", "Kekacauan"], 0],
            ["Thaharah berkaitan dengan?", ["Bersuci", "Berdagang", "Bercocok tanam", "Berolahraga"], 0],
            ["Contoh kebersihan lingkungan adalah?", ["Membuang sampah sembarangan", "Membersihkan tempat belajar", "Mengotori kelas", "Membiarkan sampah"], 1],
            ["Wudhu dilakukan sebelum ibadah tertentu seperti?", ["Shalat", "Tidur", "Bermain", "Berjalan"], 0],
            ["Salah satu anggota tubuh yang dibasuh ketika wudhu adalah?", ["Kaki", "Punggung", "Perut", "Dada"], 0],
            ["Kebersihan perlu diterapkan dalam?", ["Kehidupan sehari-hari", "Hari tertentu saja", "Saat ujian saja", "Saat diperintah saja"], 0]
        ],
        nahwu: [
            ["Ilmu Nahwu mempelajari?", ["Susunan kalimat Arab", "Ilmu olahraga", "Ilmu hitung", "Ilmu tumbuhan"], 0],
            ["Kalimah dalam bahasa Arab terbagi menjadi berapa?", ["Dua", "Tiga", "Empat", "Lima"], 1],
            ["Isim berarti?", ["Kata benda atau nama", "Kata kerja", "Huruf", "Angka"], 0],
            ["Fi'il adalah?", ["Kata kerja", "Kata benda", "Huruf", "Tanda baca"], 0],
            ["Huruf dalam ilmu Nahwu adalah?", ["Kata tugas", "Kata kerja", "Nama orang", "Kata benda"], 0],
            ["I'rab berkaitan dengan perubahan?", ["Akhir kata", "Awal paragraf", "Jumlah halaman", "Warna tulisan"], 0],
            ["Salah satu macam i'rab adalah?", ["Rafa'", "Warna", "Ukuran", "Nada"], 0],
            ["Fa'il memiliki arti?", ["Pelaku", "Tempat", "Waktu", "Benda"], 0],
            ["Bahasa Arab ditulis dari arah?", ["Kanan ke kiri", "Kiri ke kanan", "Atas ke bawah", "Bebas"], 0],
            ["Ilmu Nahwu membantu memahami?", ["Kalimat bahasa Arab", "Rumus fisika", "Peta dunia", "Ilmu musik"], 0]
        ],
        arab: [
            ["Apa arti كِتَابٌ?", ["Buku", "Pena", "Meja", "Sekolah"], 0],
            ["Apa arti قَلَمٌ?", ["Buku", "Pena", "Guru", "Siswa"], 1],
            ["Apa arti مَدْرَسَةٌ?", ["Rumah", "Sekolah", "Pasar", "Masjid"], 1],
            ["Apa arti وَاحِدٌ?", ["Satu", "Dua", "Tiga", "Empat"], 0],
            ["Apa arti اِثْنَانِ?", ["Satu", "Dua", "Tiga", "Empat"], 1],
            ["Apa arti صَبَاحُ الْخَيْرِ?", ["Selamat pagi", "Selamat malam", "Terima kasih", "Sampai jumpa"], 0],
            ["Apa arti السَّلَامُ عَلَيْكُمْ?", ["Salam", "Selamat makan", "Selamat tidur", "Selamat jalan"], 0],
            ["Apa arti مُعَلِّمٌ?", ["Guru laki-laki", "Siswa", "Buku", "Pena"], 0],
            ["Apa arti طَالِبٌ?", ["Guru", "Siswa", "Sekolah", "Rumah"], 1],
            ["Apa arti خَمْسَةٌ?", ["Tiga", "Empat", "Lima", "Enam"], 2]
        ]
    };

    // PENYIMPANAN

    function saveData() {
        const all = readData();

        all.materials = customMaterials;
        all.quizzes = customQuizzes;
        all.results = quizResults;
        all.userProgress = userProgress;
        all.messages = chatMessages;

        localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
    }

    function getProgress() {
        if (!activeUser) return { completed: [], scores: [] };

        return userProgress[activeUser.id] || {
            completed: [],
            scores: []
        };
    }

    function saveProgress(progress) {
        if (!activeUser) return;

        userProgress[activeUser.id] = progress;
        saveData();
    }

    function allMaterials() {
        return Object.entries(modules).map(([id, module]) => ({
            id,
            title: module.title,
            category: module.title,
            type: "default"
        })).concat(customMaterials.map(item => ({
            ...item,
            type: "custom"
        })));
    }

    // LOGIN

    $$(".role-option").forEach(button => {
        button.addEventListener("click", () => {
            selectedRole = button.dataset.role;

            hide($("#roleSelection"));
            show($("#loginForm"));

            const isStudent = selectedRole === "santri";

            $("#loginHeading").textContent = isStudent
                ? "Masuk sebagai Santri"
                : "Masuk sebagai Pengajar";

            $("#loginDescription").textContent = isStudent
                ? "Masukkan identitas santri."
                : "Masukkan identitas Ustaz atau Ustazah.";

            $("#loginIdLabel").textContent = isStudent
                ? "Nomor Induk Santri (NIS)"
                : "ID Pengajar";

            if (isStudent) {
                show($("#studentFields"));
                hide($("#teacherFields"));
            } else {
                hide($("#studentFields"));
                show($("#teacherFields"));
            }
        });
    });

    $("#btnBackRole").addEventListener("click", () => {
        hide($("#loginForm"));
        show($("#roleSelection"));
        $("#loginForm").reset();
        selectedRole = "";
    });

    $("#loginForm").addEventListener("submit", event => {
        event.preventDefault();

        const name = $("#loginName").value.trim();
        const id = $("#loginId").value.trim();

        if (!name || !id) {
            alert("Nama dan nomor identitas harus diisi.");
            return;
        }

        const roleFinal = selectedRole || "santri";

        activeUser = {
            name,
            id,
            role: roleFinal,
            detail: roleFinal === "santri"
                ? $("#loginClass").value
                : $("#teacherType").value
        };

        sessionStorage.setItem(SESSION_KEY, JSON.stringify(activeUser));
        showDashboard();
    });

    // DASHBOARD

    function showDashboard() {
        hide($("#authScreen"));
        show($("#dashboard"));

        const isStudent = activeUser.role === "santri";

        $("#sidebarName").textContent = activeUser.name;
        $("#profileClass").textContent = activeUser.detail;

        // Sinkronkan identitas & avatar SETELAH set teks, lalu ulangi di tick berikutnya
        syncDashboardIdentity(activeUser);
        setTimeout(() => syncDashboardIdentity(activeUser), 0);

        if (typeof renderChatMessages === "function") {
            renderChatMessages();
        }

        if (isStudent) {
            show($("#studentNavigation"));
            hide($("#teacherNavigation"));

            $("#dashboardHeading").textContent = "Portal Pembelajaran Santri";
            $("#greetingTitle").textContent = `Assalamu'alaikum, ${activeUser.name}!`;

            switchView("beranda");
            updateStats();
            renderProgress();
            updateStudentQuizCards();
        } else {
            hide($("#studentNavigation"));
            show($("#teacherNavigation"));

            $("#dashboardHeading").textContent = "Portal Pengajar";
            $("#teacherGreeting").textContent = `Selamat Datang, ${activeUser.detail} ${activeUser.name}!`;

            switchView("teacher-home");
            renderTeacherMaterials();
            renderTeacherQuizzes();
            updateTeacherDashboard();
            updateTeacherProgress();
        }
    }

    function switchView(view) {
        const allowed = activeUser?.role === "santri"
            ? ["beranda", "materi", "kuis", "progres", "diskusi"]
            : ["teacher-home", "manage-material", "manage-quiz", "student-progress", "diskusi"];

        if (!allowed.includes(view)) return;

        $$(".view").forEach(section => section.classList.remove("active"));
        $(`#view-${view}`)?.classList.add("active");

        const nav = activeUser.role === "santri"
            ? $("#studentNavigation")
            : $("#teacherNavigation");

        nav.querySelectorAll(".nav-item").forEach(button => {
            button.classList.toggle("active", button.dataset.view === view);
        });

        const headings = {
            beranda: "Beranda",
            materi: "Materi Pembelajaran",
            kuis: "Kuis Pembelajaran",
            progres: "Progres Belajar",
            diskusi: "Diskusi Pembelajaran",
            "teacher-home": "Beranda Pengajar",
            "manage-material": "Kelola Materi",
            "manage-quiz": "Kelola Kuis",
            "student-progress": "Progres Santri"
        };

        $("#dashboardHeading").textContent = headings[view] || "EduSantri";

        if (activeUser) {
            syncDashboardIdentity(activeUser);
        }

        if (view === "diskusi" && typeof renderChatMessages === "function") {
            renderChatMessages();
        }
        if (view === "student-progress") {
            updateTeacherProgress();
        }
    }

    $$("#studentNavigation .nav-item, #teacherNavigation .nav-item")
        .forEach(button => {
            button.addEventListener("click", () => {
                switchView(button.dataset.view);
            });
        });

    // LOGOUT

    $("#btnLogout").addEventListener("click", () => {
        if (!confirm("Apakah kamu yakin ingin keluar?")) return;

        stopQuizTimer();
        sessionStorage.removeItem(SESSION_KEY);
        localStorage.removeItem("edusantri_role");
        localStorage.removeItem("edusantri_jenis_pengajar");
        localStorage.removeItem("edusantri_kelas_santri");
        // Sengaja TIDAK menghapus PROFILES_KEY agar profil santri tetap sama saat masuk lagi

        const dashboard = $("#dashboard");
        if (dashboard) {
            dashboard.classList.remove("is-santri", "is-ustaz", "is-ustazah");
            dashboard.removeAttribute("data-role");
            dashboard.removeAttribute("data-avatar");
            dashboard.removeAttribute("data-kelas");
        }

        activeUser = null;
        selectedRole = "";
        hide($("#dashboard"));
        show($("#authScreen"));
        show($("#roleSelection"));
        hide($("#loginForm"));

        $("#loginForm").reset();
    });

    // PROGRES

    function averageScore() {
        const scores = getProgress().scores;

        if (!scores.length) return 0;

        return Math.round(
            scores.reduce((sum, item) => sum + item.score, 0) / scores.length
        );
    }

    function updateStats() {
        const progress = getProgress();

        $("#statMateri").textContent = allMaterials().length;
        $("#statNilai").textContent = averageScore();
        $("#statSelesai").textContent = progress.completed.length;
    }

    function renderProgress() {
        const progress = getProgress();

        const content = Object.entries(modules).map(([id, module]) => {
            const done = progress.completed.includes(id);
            const percent = done ? 100 : 0;

            return `
                <div class="progress-item">
                    <div class="progress-heading">
                        <span>${escapeHTML(module.title)}</span>
                        <span>${percent}%</span>
                    </div>
                    <div class="progress-track">
                        <div class="progress-fill" style="width:${percent}%"></div>
                    </div>
                </div>
            `;
        }).join("");

        $("#berandaProgress").innerHTML = content;
        $("#detailProgress").innerHTML = content;
        $("#detailNilai").textContent = averageScore();
    }

    function markCompleted(id) {
        const progress = getProgress();

        if (!progress.completed.includes(id)) {
            progress.completed.push(id);
        }

        saveProgress(progress);
        updateStats();
        renderProgress();
    }

    // MODAL

    function openModal(title, content) {
        $("#modalTitle").textContent = title;
        $("#modalBody").innerHTML = content;
        show($("#modalBackdrop"));
    }

    function closeModal() {
        hide($("#modalBackdrop"));
        stopQuizTimer();
    }

    $("#btnCloseModal").addEventListener("click", closeModal);

    $("#modalBackdrop").addEventListener("click", event => {
        if (event.target === $("#modalBackdrop")) closeModal();
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") closeModal();
    });

    // MATERI BAWAAN

    function openModule(id) {
        if (!modules[id]) return;

        currentModule = id;
        currentPage = 0;
        renderModulePage();
    }

    function renderModulePage() {
        const module = modules[currentModule];
        const page = module.pages[currentPage];

        openModal(module.title, `
            <div class="book-page">
                <h3>${escapeHTML(page.title)}</h3>
                <p>${escapeHTML(page.content)}</p>

                <div class="book-navigation">
                    <button id="previousPage" ${currentPage === 0 ? "disabled" : ""}>
                        ← Sebelumnya
                    </button>
                    <span>Halaman ${currentPage + 1} dari ${module.pages.length}</span>
                    <button id="nextPage">
                        ${currentPage === module.pages.length - 1 ? "Selesai ✓" : "Selanjutnya →"}
                    </button>
                </div>
            </div>
        `);

        $("#previousPage").addEventListener("click", () => {
            if (currentPage > 0) {
                currentPage--;
                renderModulePage();
            }
        });

        $("#nextPage").addEventListener("click", () => {
            if (currentPage < module.pages.length - 1) {
                currentPage++;
                renderModulePage();
            } else {
                markCompleted(currentModule);
                openModal("Materi Selesai", `
                    <div class="quiz-result">
                        <div style="font-size:45px">🌟</div>
                        <h2>Alhamdulillah!</h2>
                        <p>Kamu telah menyelesaikan materi ${escapeHTML(module.title)}.</p>
                        <button class="primary-button" id="finishModule">Kembali</button>
                    </div>
                `);

                $("#finishModule").addEventListener("click", closeModal);
            }
        });
    }

    document.addEventListener("click", event => {
        const button = event.target.closest("[data-module]");
        if (button) openModule(button.dataset.module);
    });

    // MATERI TAMBAHAN PENGAJAR

    $("#teacherMaterialForm")?.addEventListener("submit", event => {
        event.preventDefault();

        customMaterials.push({
            id: Date.now().toString(),
            title: $("#teacherMaterialTitle").value.trim(),
            category: $("#teacherMaterialCategory").value,
            content: $("#teacherMaterialContent").value.trim()
        });

        saveData();
        event.target.reset();
        renderTeacherMaterials();
        updateTeacherDashboard();

        alert("Materi berhasil disimpan.");
    });

    function renderTeacherMaterials() {
        const container = $("#teacherMaterialList");
        if (!container) return;

        if (!customMaterials.length) {
            container.innerHTML = `<div class="empty-state">Belum ada materi tambahan.</div>`;
            return;
        }

        container.innerHTML = customMaterials.map(item => `
            <div class="list-item">
                <div>
                    <strong>${escapeHTML(item.title)}</strong>
                    <small>${escapeHTML(item.category)}</small>
                </div>
                <button class="delete-button" data-delete-material="${escapeHTML(item.id)}">
                    Hapus
                </button>
            </div>
        `).join("");
    }

    $("#teacherMaterialList")?.addEventListener("click", event => {
        const button = event.target.closest("[data-delete-material]");
        if (!button) return;

        const id = button.dataset.deleteMaterial;
        if (!confirm("Hapus materi ini?")) return;

        customMaterials = customMaterials.filter(item => item.id !== id);
        saveData();
        renderTeacherMaterials();
        updateTeacherDashboard();
    });

    // KUIS

    function getQuizQuestions(id) {
        return [
            ...(quizzes[id] || []).map((item, index) => ({
                id: `${id}-default-${index}`,
                question: item[0],
                options: item[1],
                answer: item[2]
            })),
            ...customQuizzes.filter(item => item.category === id)
        ];
    }

    document.addEventListener("click", event => {
        const button = event.target.closest("[data-quiz]");
        if (button) openQuiz(button.dataset.quiz);
    });

    function openQuiz(id) {
        currentQuiz = id;
        quizQuestions = getQuizQuestions(id);

        if (!quizQuestions.length) {
            alert("Belum ada soal untuk kategori ini.");
            return;
        }

        quizAnswers = new Array(quizQuestions.length).fill(null);
        remainingTime = 1200;

        renderQuizQuestion(0);
        startQuizTimer();
    }

    function renderQuizQuestion(index) {
        const question = quizQuestions[index];

        openModal("Kuis Pembelajaran", `
            <div class="quiz-timer" id="quizTimer">Waktu: 20:00</div>

            <div class="progress-heading">
                <span>Soal ${index + 1} dari ${quizQuestions.length}</span>
                <span>${Math.round((index + 1) / quizQuestions.length * 100)}%</span>
            </div>

            <div class="progress-track">
                <div class="progress-fill" style="width:${(index + 1) / quizQuestions.length * 100}%"></div>
            </div>

            <div class="quiz-question">${escapeHTML(question.question)}</div>

            <div>
                ${question.options.map((option, optionIndex) => `
                    <label class="quiz-option">
                        <input type="radio" name="quizAnswer"
                               value="${optionIndex}"
                               ${quizAnswers[index] === optionIndex ? "checked" : ""}>
                        <span>${String.fromCharCode(65 + optionIndex)}. ${escapeHTML(option)}</span>
                    </label>
                `).join("")}
            </div>

            <div class="book-navigation">
                <button id="previousQuestion" ${index === 0 ? "disabled" : ""}>
                    ← Sebelumnya
                </button>
                <button id="nextQuestion">
                    ${index === quizQuestions.length - 1 ? "Kumpulkan Jawaban" : "Berikutnya →"}
                </button>
            </div>
        `);

        $("#modalBody").querySelectorAll('input[name="quizAnswer"]').forEach(input => {
            input.addEventListener("change", () => {
                quizAnswers[index] = Number(input.value);
            });
        });

        $("#previousQuestion").addEventListener("click", () => {
            if (index > 0) renderQuizQuestion(index - 1);
        });

        $("#nextQuestion").addEventListener("click", () => {
            if (index < quizQuestions.length - 1) {
                renderQuizQuestion(index + 1);
            } else {
                finishQuiz();
            }
        });

        updateTimerDisplay();
    }

    function startQuizTimer() {
        stopQuizTimer();

        quizTimer = setInterval(() => {
            remainingTime--;
            updateTimerDisplay();

            if (remainingTime <= 0) {
                finishQuiz();
            }
        }, 1000);
    }

    function updateTimerDisplay() {
        const timer = $("#quizTimer");
        if (!timer) return;

        const minutes = Math.floor(remainingTime / 60);
        const seconds = remainingTime % 60;

        timer.textContent =
            `Waktu: ${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
    }

    function stopQuizTimer() {
        if (quizTimer) {
            clearInterval(quizTimer);
            quizTimer = null;
        }
    }

    function finishQuiz() {
        if (!quizTimer && !$("#quizTimer")) return;

        stopQuizTimer();

        let correct = 0;

        quizQuestions.forEach((question, index) => {
            if (quizAnswers[index] === Number(question.answer)) {
                correct++;
            }
        });

        const score = Math.round(correct / quizQuestions.length * 100);

        const progress = getProgress();
        progress.scores.push({
            category: currentQuiz,
            score,
            date: new Date().toISOString()
        });

        saveProgress(progress);

        quizResults.push({
            name: activeUser.name,
            id: activeUser.id,
            detail: activeUser.detail,
            category: currentQuiz,
            score,
            date: new Date().toISOString()
        });

        saveData();
        updateStats();
        renderProgress();
        updateStudentQuizCards();
        updateTeacherProgress();
        updateTeacherDashboard();

        openModal("Hasil Kuis", `
            <div class="quiz-result">
                <div style="font-size:50px">${score >= 70 ? "🏆" : "📖"}</div>
                <h2>${score}</h2>
                <h3>${score >= 70 ? "Selamat, kamu berhasil!" : "Tetap semangat belajar!"}</h3>
                <p>Jawaban benar: ${correct} dari ${quizQuestions.length} soal.</p>
                <p>Nilai kuis kamu telah disimpan.</p>
                <button id="closeQuizResult" class="primary-button">
                    Selesai
                </button>
            </div>
        `);

        $("#closeQuizResult").addEventListener("click", closeModal);
    }

    function updateStudentQuizCards() {
        const latest = getProgress().scores;

        const categories = [
            ["thaharah", "statusKuisThaharah"],
            ["nahwu", "statusKuisNahwu"],
            ["arab", "statusKuisArab"]
        ];

        categories.forEach(([category, elementId]) => {
            const scores = latest.filter(item => item.category === category);
            const element = $("#" + elementId);

            if (element) {
                element.textContent = scores.length
                    ? `Nilai terakhir: ${scores[scores.length - 1].score}`
                    : "Belum dikerjakan";
            }
        });
    }

    // TAMBAH SOAL KUIS

    $("#teacherQuizForm")?.addEventListener("submit", event => {
        event.preventDefault();

        customQuizzes.push({
            id: Date.now().toString(),
            category: $("#teacherQuizCategory").value,
            question: $("#teacherQuizQuestion").value.trim(),
            options: [
                $("#teacherOptionA").value.trim(),
                $("#teacherOptionB").value.trim(),
                $("#teacherOptionC").value.trim(),
                $("#teacherOptionD").value.trim()
            ],
            answer: Number($("#teacherCorrectAnswer").value)
        });

        saveData();
        event.target.reset();
        renderTeacherQuizzes();
        updateTeacherDashboard();

        alert("Soal kuis berhasil disimpan.");
    });

    function renderTeacherQuizzes() {
        const container = $("#teacherQuizList");
        if (!container) return;

        if (!customQuizzes.length) {
            container.innerHTML = `<div class="empty-state">Belum ada soal tambahan.</div>`;
            return;
        }

        container.innerHTML = customQuizzes.map(item => `
            <div class="list-item">
                <div>
                    <strong>${escapeHTML(item.question)}</strong>
                    <small>${escapeHTML(item.category)}</small>
                </div>
                <button class="delete-button" data-delete-quiz="${escapeHTML(item.id)}">
                    Hapus
                </button>
            </div>
        `).join("");
    }

    $("#teacherQuizList")?.addEventListener("click", event => {
        const button = event.target.closest("[data-delete-quiz]");
        if (!button) return;

        if (!confirm("Hapus soal ini?")) return;

        customQuizzes = customQuizzes.filter(
            item => item.id !== button.dataset.deleteQuiz
        );

        saveData();
        renderTeacherQuizzes();
        updateTeacherDashboard();
    });

    // DASHBOARD PENGAJAR

    function updateTeacherDashboard() {
        $("#teacherStatMateri").textContent = allMaterials().length;

        const totalQuiz = Object.values(quizzes)
            .reduce((sum, list) => sum + list.length, 0) + customQuizzes.length;

        $("#teacherStatKuis").textContent = totalQuiz;
        $("#teacherStatHasil").textContent = quizResults.length;

        $("#teacherProfileInfo").textContent =
            `${activeUser?.detail || "Pengajar"} ${activeUser?.name || ""} mengelola materi dan kuis pembelajaran EduSantri.`;
    }

    function updateTeacherProgress() {
        const uniqueStudents = new Set(quizResults.map(item => item.id));
        const average = quizResults.length
            ? Math.round(quizResults.reduce((sum, item) => sum + item.score, 0) / quizResults.length)
            : 0;

        $("#progressTotalSantri").textContent = uniqueStudents.size;
        $("#progressTotalKuis").textContent = quizResults.length;
        $("#progressRataNilai").textContent = average;

        const container = $("#teacherStudentProgress");
        if (!container) return;

        if (!quizResults.length) {
            container.innerHTML = `<div class="empty-state">Belum ada hasil kuis dari santri.</div>`;
            return;
        }

        const sorted = [...quizResults].reverse();

        container.innerHTML = `
            <div class="data-table-wrap">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Nama Santri</th>
                            <th>Kategori</th>
                            <th>Nilai</th>
                            <th>Tanggal</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${sorted.map(item => `
                            <tr>
                                <td>${escapeHTML(item.name)}</td>
                                <td>${escapeHTML(item.category)}</td>
                                <td><strong>${item.score}</strong></td>
                                <td>${new Date(item.date).toLocaleDateString("id-ID")}</td>
                            </tr>
                        `).join("")}
                    </tbody>
                </table>
            </div>
        `;
    }

    // Pulihkan sesi aktif saat reload halaman
    try {
        const savedSession = JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null");
        if (savedSession?.role) {
            activeUser = savedSession;
            showDashboard();
        }
    } catch {
        // abaikan sesi rusak
    }
});
// Penjaga permanen avatar Santri saat klik menu, modal, atau mutasi DOM
    const dashboardEl = $("#dashboard");
    const avatarEl = $("#profileAvatar");

    const enforceSantriAvatarLock = () => {
        if (!dashboardEl) return;
        const isSantri =
            activeUser?.role === "santri" ||
            dashboardEl.getAttribute("data-role") === "santri";
        if (!isSantri) return;

        dashboardEl.setAttribute("data-role", "santri");
        dashboardEl.classList.add("is-santri");
        dashboardEl.classList.remove("is-ustaz", "is-ustazah");

        if (avatarEl) {
            avatarEl.setAttribute("data-role", "santri");
            if (avatarEl.textContent !== "") {
                avatarEl.textContent = "";
            }
        }
    };

    document.addEventListener("click", () => {
        enforceSantriAvatarLock();
        setTimeout(enforceSantriAvatarLock, 0);
    }, true);

    if (dashboardEl) {
        const avatarLockObserver = new MutationObserver(() => {
            enforceSantriAvatarLock();
        });
        avatarLockObserver.observe(dashboardEl, {
            attributes: true,
            childList: true,
            subtree: true,
            attributeFilter: ["class", "data-role", "data-avatar", "style"]
        });
        // Penjaga permanen avatar Santri saat klik menu, modal, atau mutasi DOM
    const dashboardEl = $("#dashboard");
    const avatarEl = $("#profileAvatar");

    const enforceSantriAvatarLock = () => {
        if (!dashboardEl) return;
        const isSantri =
            activeUser?.role === "santri" ||
            dashboardEl.getAttribute("data-role") === "santri";
        if (!isSantri) return;

        dashboardEl.setAttribute("data-role", "santri");
        dashboardEl.classList.add("is-santri");
        dashboardEl.classList.remove("is-ustaz", "is-ustazah");

        if (avatarEl) {
            avatarEl.setAttribute("data-role", "santri");
            if (avatarEl.textContent !== "") {
                avatarEl.textContent = "";
            }
        }
    };

    document.addEventListener("click", () => {
        enforceSantriAvatarLock();
        setTimeout(enforceSantriAvatarLock, 0);
    }, true);

    if (dashboardEl) {
        const avatarLockObserver = new MutationObserver(() => {
            enforceSantriAvatarLock();
        });
        avatarLockObserver.observe(dashboardEl, {
            attributes: true,
            childList: true,
            subtree: true,
            attributeFilter: ["class", "data-role", "data-avatar", "style"]
        });
    }
    }
    
    (() => {
    const STORAGE_KEY = "edusantri_data_v2";
    const DEFAULT_WELCOME_MSG = {
        id: "welcome-edusantri",
        sender: "EduSantri",
        role: "system",
        text: "Assalamu'alaikum! Silakan tuliskan pertanyaanmu.",
        time: ""
    };

    const $ = (sel) => document.querySelector(sel);

    function loadMessages() {
        try {
            const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
            if (Array.isArray(raw.messages) && raw.messages.length) {
                return raw.messages;
            }
        } catch (_) {}
        return [DEFAULT_WELCOME_MSG];
    }

    function saveMessages(messages) {
        try {
            const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
            raw.messages = messages;
            localStorage.setItem(STORAGE_KEY, JSON.stringify(raw));
        } catch (_) {}
    }

    function findChatContainer() {
        return (
            $("#chatMessages") ||
            $("#discussionMessages") ||
            $("#view-diskusi .chat-messages") ||
            $("#view-diskusi .messages") ||
            $("#view-diskusi [class*='chat-list']") ||
            $("#view-diskusi [class*='message-list']")
        );
    }

    function injectDeleteButtons() {
        const container = findChatContainer();
        if (!container) return;

        const items = [...container.children];
        items.forEach((item, idx) => {
            if (item.dataset.deleteReady === "1") return;
            item.dataset.deleteReady = "1";
            item.style.position = "relative";

            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "btn-delete-msg";
            btn.dataset.msgIndex = String(idx);
            btn.title = "Hapus pesan";
            btn.textContent = "×";
            item.appendChild(btn);
        });
    }

    function deleteMessageAt(index) {
        let messages = loadMessages();
        if (index < 0 || index >= messages.length) return;

        messages.splice(index, 1);
        if (!messages.length) {
            messages = [DEFAULT_WELCOME_MSG];
        }
        saveMessages(messages);

        if (typeof window.renderChatMessages === "function") {
            window.renderChatMessages();
        } else {
            const container = findChatContainer();
            const target = container?.children?.[index];
            if (target) target.remove();
        }

        setTimeout(injectDeleteButtons, 0);
    }

    function clearAllMessages() {
        if (!confirm("Hapus semua riwayat pesan diskusi?")) return;
        const resetList = [DEFAULT_WELCOME_MSG];
        saveMessages(resetList);

        if (typeof window.renderChatMessages === "function") {
            window.renderChatMessages();
        } else {
            const container = findChatContainer();
            if (container) {
                container.innerHTML = `
                    <div class="chat-message system">
                        <strong>EduSantri</strong>
                        <p>${DEFAULT_WELCOME_MSG.text}</p>
                    </div>
                `;
            }
        }
        setTimeout(injectDeleteButtons, 0);
    }

    // Klik tombol × pada bubble pesan
    document.addEventListener("click", (event) => {
        const delBtn = event.target.closest(".btn-delete-msg");
        if (delBtn) {
            event.stopPropagation();
            const idx = Number(delBtn.dataset.msgIndex);
            deleteMessageAt(idx);
            return;
        }

        if (event.target.closest("#btnClearChat")) {
            clearAllMessages();
        }
    });

    // Pasang tombol hapus saat buka tab Diskusi atau setelah kirim pesan
    document.addEventListener("click", () => {
        setTimeout(injectDeleteButtons, 50);
    });

    setTimeout(injectDeleteButtons, 150);
})();
// 1. Di event #btnLogout: JANGAN hapus edusantri_data_v2 (isi chat tetap aman)
$("#btnLogout")?.addEventListener("click", () => {
    // ... kode logout & sessionStorage.removeItem(SESSION_KEY) ...
    // JANGAN panggil clearAllMessages() atau localStorage.removeItem("edusantri_data_v2")
});

// 2. Pastikan hapus pesan pakai data-msg-id (bukan index DOM yang gampang meleset)
document.addEventListener("click", (event) => {
    const delBtn = event.target.closest(".btn-delete-msg");
    if (delBtn) {
        event.preventDefault();
        event.stopPropagation();

        const msgId = delBtn.dataset.msgId;
        const card = delBtn.closest(".chat-msg, [data-msg-id]");

        // Hapus di array chatMessages kalau ada
        if (typeof chatMessages !== "undefined" && Array.isArray(chatMessages)) {
            chatMessages = chatMessages.filter((m, i) => String(m.id ?? i) !== String(msgId));
            if (typeof saveData === "function") saveData();
        }

        if (card) card.remove();
        return;
    }

    const clearBtn = event.target.closest("#btnClearChat");
    if (clearBtn) {
        event.preventDefault();
        event.stopPropagation();
        if (!confirm("Hapus semua riwayat pesan diskusi?")) return;

        if (typeof chatMessages !== "undefined") {
            chatMessages = [];
            if (typeof saveData === "function") saveData();
        }

        const chatBox = document.querySelector("#chatBox");
        if (chatBox) {
            chatBox.innerHTML = `
                <div class="chat-msg ustadz" data-msg-id="welcome">
                    <div class="chat-msg-top">
                        <strong>EduSantri</strong>
                        <button type="button" class="btn-delete-msg" data-msg-id="welcome" title="Hapus pesan">✕</button>
                    </div>
                    <p>Assalamu'alaikum! Silakan tuliskan pertanyaanmu.</p>
                </div>
            `;
        }
    }
});
(() => {
    const STORAGE_KEY = "edusantri_data_v2";

    const getChatBox = () =>
        document.querySelector("#chatBox") ||
        document.querySelector("#view-diskusi .chat-box");

    const isMessageNode = (el, box) => {
        if (!el || !box || el === box) return false;
        if (el.tagName === "FORM" || el.closest("form")) return false;
        if (el.classList.contains("edusantri-del-btn")) return false;
        return el.parentElement === box;
    };

    const syncDeleteToStorage = (textSnapshot) => {
        try {
            const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
            if (!Array.isArray(raw.messages)) return;
            const norm = (s) => String(s || "").replace(/\s+/g, " ").trim();
            const target = norm(textSnapshot);
            const idx = raw.messages.findIndex((m) => {
                const txt = norm(m?.text ?? m?.message ?? m?.content ?? m);
                return target && txt && (target.includes(txt) || txt.includes(target));
            });
            if (idx !== -1) {
                raw.messages.splice(idx, 1);
                localStorage.setItem(STORAGE_KEY, JSON.stringify(raw));
            }
        } catch (_) {}
    };

    const ensureDeleteButtons = () => {
        const box = getChatBox();
        if (!box) return;

        [...box.children].forEach((item) => {
            if (!isMessageNode(item, box)) return;
            if (item.querySelector(".edusantri-del-btn")) return;

            if (getComputedStyle(item).position === "static") {
                item.style.position = "relative";
            }

            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "edusantri-del-btn";
            btn.textContent = "✕";
            btn.title = "Hapus pesan";
            btn.setAttribute("aria-label", "Hapus pesan");
            item.appendChild(btn);
        });
    };

    // Delegasi klik: hapus 1 pesan ATAU hapus semua pesan
    document.addEventListener("click", (e) => {
        const delBtn = e.target.closest(".edusantri-del-btn");
        if (delBtn) {
            e.preventDefault();
            e.stopPropagation();
            const box = getChatBox();
            const item = delBtn.parentElement;
            if (box && item && item.parentElement === box) {
                const clone = item.cloneNode(true);
                clone.querySelectorAll(".edusantri-del-btn").forEach((n) => n.remove());
                const snapshot = clone.textContent || "";
                item.remove();
                syncDeleteToStorage(snapshot);
            }
            return;
        }

        const clearBtn = e.target.closest("#btnClearChat");
        if (clearBtn) {
            e.preventDefault();
            e.stopPropagation();
            if (!confirm("Hapus semua pesan di diskusi?")) return;

            const box = getChatBox();
            if (box) {
                [...box.children].forEach((el) => {
                    if (el.tagName !== "FORM") el.remove();
                });
            }

            try {
                const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
                raw.messages = [];
                localStorage.setItem(STORAGE_KEY, JSON.stringify(raw));
            } catch (_) {}
        }
    }, true);

    // Pantau perubahan isi chat (termasuk saat pindah tab / kirim pesan)
    const observer = new MutationObserver(() => {
        ensureDeleteButtons();
    });
    observer.observe(document.body, { childList: true, subtree: true });

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", ensureDeleteButtons);
    } else {
        ensureDeleteButtons();
    }
})();
(function () {
    const STORAGE_KEY = "edusantri_data_v2";
    const WELCOME_MSG = {
        id: "welcome-edusantri",
        sender: "EduSantri",
        text: "Assalamu'alaikum! Silakan tuliskan pertanyaanmu."
    };

    function getChatBox() {
        return (
            document.querySelector("#chatBox") ||
            document.querySelector("#view-diskusi .chat-box")
        );
    }

    function readStore() {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
        } catch (_) {
            return {};
        }
    }

    function writeStore(data) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        } catch (_) {}
    }

    function getBubbles(box) {
        if (!box) return [];
        return Array.from(box.children).filter((el) => {
            if (!el || el.tagName === "FORM") return false;
            if (el.id === "chatForm" || el.classList.contains("chat-form")) return false;
            return true;
        });
    }

    function removeMessageFromStorage(bubble, index) {
        const store = readStore();
        if (!Array.isArray(store.messages)) return;

        const msgId = bubble?.dataset?.msgId;
        if (msgId) {
            const next = store.messages.filter((m) => String(m?.id) !== String(msgId));
            if (next.length !== store.messages.length) {
                store.messages = next;
                writeStore(store);
                return;
            }
        }

        const clone = bubble.cloneNode(true);
        clone.querySelectorAll(".edusantri-del-btn, .btn-delete-msg").forEach((n) => n.remove());
        const targetText = (clone.textContent || "").replace(/\s+/g, " ").trim();

        const idxByText = store.messages.findIndex((m) => {
            const t = String(m?.text ?? m?.message ?? m?.content ?? m ?? "")
                .replace(/\s+/g, " ")
                .trim();
            return targetText && t && (targetText.includes(t) || t.includes(targetText));
        });

        if (idxByText !== -1) {
            store.messages.splice(idxByText, 1);
        } else if (index >= 0 && index < store.messages.length) {
            store.messages.splice(index, 1);
        }
        writeStore(store);
    }

    function renderResetWelcome(box) {
        if (!box) return;
        box.innerHTML = `
            <div class="chat-msg ustadz" data-msg-id="${WELCOME_MSG.id}">
                <div class="chat-msg-top">
                    <strong>${WELCOME_MSG.sender}</strong>
                </div>
                <p>${WELCOME_MSG.text}</p>
            </div>
        `;
    }

    function decorateBubbles() {
        const box = getChatBox();
        if (!box) return;

        getBubbles(box).forEach((bubble, idx) => {
            if (bubble.querySelector(".edusantri-del-btn, .btn-delete-msg")) return;

            if (getComputedStyle(bubble).position === "static") {
                bubble.style.position = "relative";
            }

            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "edusantri-del-btn";
            btn.textContent = "✕";
            btn.title = "Hapus pesan";
            btn.setAttribute("aria-label", "Hapus pesan");

            btn.addEventListener("click", (e) => {
                e.preventDefault();
                e.stopPropagation();
                removeMessageFromStorage(bubble, idx);
                bubble.remove();
                decorateBubbles();
            });

            bubble.appendChild(btn);
        });
    }

    document.addEventListener(
        "click",
        (e) => {
            const clearBtn = e.target.closest("#btnClearChat");
            if (!clearBtn) return;

            e.preventDefault();
            e.stopPropagation();

            const box = getChatBox();
            const store = readStore();
            store.messages = [];
            writeStore(store);

            if (typeof window.chatMessages !== "undefined") {
                window.chatMessages = [];
            }

            renderResetWelcome(box);
            decorateBubbles();
        },
        true
    );

    const observer = new MutationObserver(() => {
        decorateBubbles();
    });

    function boot() {
        decorateBubbles();
        if (document.body) {
            observer.observe(document.body, { childList: true, subtree: true });
        }
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", boot);
    } else {
        boot();
    }
})();
console.log({
  clearBtn: !!document.querySelector("#btnClearChat"),
  chatBox: !!document.querySelector("#chatBox"),
  children: document.querySelector("#chatBox")?.children.length,
  lsKeys: Object.keys(localStorage).filter((k) => k.includes("edusantri")),
});
