const PROXY_URL = 'https://renggli-mailbox.adrien-renggli.workers.dev/';
const MAX_FILES = 10;
const MAX_TOTAL_SIZE = 19 * 1024 * 1024; // 19 MB total
const ALLOWED_TYPES = new Set([
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
    'image/heic',
    'image/heif',
    'application/pdf',
]);
const ALLOWED_EXTENSIONS = /\.(jpe?g|png|webp|gif|heic|heif|pdf)$/i;

const form = document.getElementById('mailbox-form');
const status = document.getElementById('form-status');
const submitBtn = document.getElementById('submit-btn');
const fileInput = document.getElementById('file-input');
const fileList = document.getElementById('file-list');

let selectedFiles = [];

function setStatus(message, colorClass) {
    status.className = `text-center text-sm font-medium ${colorClass}`;
    status.textContent = message;
}

function isAllowedFile(file) {
    return ALLOWED_TYPES.has(file.type) || ALLOWED_EXTENSIONS.test(file.name);
}

function formatSize(bytes) {
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} Ko`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`;
}

function renderFileList() {
    fileList.innerHTML = '';

    selectedFiles.forEach((file, index) => {
        const li = document.createElement('li');
        li.className = 'flex items-center justify-between gap-2 px-3 py-1.5 bg-white/80 border border-slate-200/80 rounded-lg text-xs text-slate-700';

        const info = document.createElement('span');
        info.className = 'truncate';
        info.textContent = `${file.name} (${formatSize(file.size)})`;

        const removeBtn = document.createElement('button');
        removeBtn.type = 'button';
        removeBtn.className = 'text-slate-400 hover:text-red-500 transition-colors px-1';
        removeBtn.setAttribute('aria-label', `Retirer ${file.name}`);
        removeBtn.innerHTML = '<i class="fa-solid fa-xmark"></i>';
        removeBtn.addEventListener('click', () => {
            selectedFiles.splice(index, 1);
            renderFileList();
        });

        li.append(info, removeBtn);
        fileList.appendChild(li);
    });
}

fileInput.addEventListener('change', () => {
    const incoming = Array.from(fileInput.files);
    fileInput.value = ''; // Reset so users can add more files in another click
    if (!incoming.length) return;

    let currentTotal = selectedFiles.reduce((sum, f) => sum + f.size, 0);

    for (const file of incoming) {
        if (!isAllowedFile(file)) {
            setStatus(`Format non supporté : ${file.name}`, 'text-red-500');
            continue;
        }
        if (selectedFiles.length >= MAX_FILES) {
            setStatus(`Maximum ${MAX_FILES} fichiers autorisés.`, 'text-red-500');
            break;
        }
        if (currentTotal + file.size > MAX_TOTAL_SIZE) {
            setStatus('La taille totale dépasse la limite de 19 Mo.', 'text-red-500');
            break;
        }
        selectedFiles.push(file);
        currentTotal += file.size;
    }

    renderFileList();
});

form.addEventListener('submit', async (e) => {
    e.preventDefault();

    submitBtn.disabled = true;
    setStatus('Envoi en cours...', 'text-slate-500');

    try {
        const formData = new FormData(form);
        selectedFiles.forEach((file) => formData.append('files', file));

        const res = await fetch(PROXY_URL, {
            method: 'POST',
            body: formData,
        });
        const data = await res.json();

        if (!res.ok || !data.success) {
            throw new Error(data.error || 'Erreur inconnue');
        }

        setStatus('Message envoyé ! Merci 💌', 'text-emerald-600');
        form.reset();
        selectedFiles = [];
        renderFileList();
    } catch (err) {
        setStatus(err.message || "Oups, une erreur s'est produite.", 'text-red-500');
    } finally {
        submitBtn.disabled = false;
    }
});