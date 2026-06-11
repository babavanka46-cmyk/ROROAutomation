// Prevent duplicate injection
if (window.GrokLoopInjected) {
    console.log('Grok Imagine Loop content script already loaded. Skipping re-initialization.');
} else {
    window.GrokLoopInjected = true;
    console.log('Grok Imagine Loop content script (V2) Initializing...');

    function detectLanguage() {
        const lang = document.documentElement.lang || navigator.language || 'en';
        console.log(`[Content] Detected Language: ${lang}`);
        return lang;
    }
    detectLanguage();

    // --- Selectors ---
    // --- Multi-Language Support ---
    const TRANSLATIONS = {
        send: [
            'send', 'post', 'submit', 'สร้าง', 'arrow_forward', 'arrowforward', 'create', 'generate', // English, Thai & generic
            'enviar', 'publicar', // Spanish, Portuguese
            'envoyer', 'publier', // French
            'absenden', 'senden', 'veröffentlichen', // German
            '发送', '发布', // Chinese (Simplified)
            '發送', '發布', // Chinese (Traditional)
            '送信', '投稿', // Japanese
            'отправить', // Russian
            'gönder', 'yayınla', // Turkish
            'kirmizi', 'kirim', // Indonesian
            'versturen', 'plaatsen', // Dutch
            'invia', 'pubblica', // Italian
            'wyslij', 'wyślij', 'opublikuj', // Polish
            'trimitere', 'publica', // Romanian
            'skicka', 'publicera', // Swedish
            'gửi', 'đăng', // Vietnamese
            'odeslat', 'zveřejnit', // Czech
            'küldés', 'közzététel', // Hungarian
            'إرسال', 'نشر', // Arabic
            'ارسال', 'انتشار', // Persian (Farsi)
            'bago', 'ipadala', // Filipino (Tagalog) - 'ipadala' = send
            '보내기', '게시', // Korean
            'भेजें', 'post', // Hindi
            'পাঠান', 'post', // Bengali
            'पाठवा', // Marathi
            'அனுப்பு', // Tamil
            'ப public', // Tamil (likely post/publish context dependent, keeping simple)
            'pampishandi', // Telugu (approx) -> 'pampinku' is send
            'nadisonla', // Telugu
            'відправити', 'опублікувати' // Ukrainian
        ],
        makeVideo: [
            'make video', 'generate', 'create video', 'สร้าง', 'สร้างวิดีโอ', // English & Thai
            'crear video', 'generar', // Spanish
            'créer une vidéo', 'générer', // French
            'video erstellen', 'generieren', // German
            '生成视频', '制作视频', // Chinese (Simplified)
            '生成影片', '製作影片', // Chinese (Traditional)
            '動画を作成', // Japanese
            'создать видео', // Russian
            'video oluştur', 'oluştur', // Turkish
            'buat video', // Indonesian
            'video maken', // Dutch
            'crea video', 'genera', // Italian
            'utwórz wideo', 'generuj', // Polish
            'creează video', // Romanian
            'skapa video', // Swedish
            'tạo video', // Vietnamese
            'vytvořit video', // Czech
            'videó készítése', // Hungarian
            'إنشاء فيديو', // Arabic
            'ساخت ویدیو', // Persian
            'gumawa ng video', // Filipino
            '동영상 만들기', '생성', // Korean
            'video banaye', // Hindi
            'ভিডিও তৈরি করুন', // Bengali
            'video banva', // Marathi
            'வீடியோ உருவாக்கு', // Tamil
            'video tayar', // Telugu
            'створити відео' // Ukrainian
        ],
        upload: [
            'add photos', 'add image', 'upload', 'เพิ่มสื่อ', 'อัปโหลดสื่อ', 'add media', // English & Thai
            'añadir', 'subir', // Spanish
            'ajouter', 'importer', // French
            'hochladen', 'hinzufügen', // German
            '添加', '上传', // Chinese (Simplified)
            '新增', '上傳', // Chinese (Traditional)
            '追加', // Japanese
            'загрузить', // Russian
            'yükle', 'ekle', // Turkish
            'unggah', 'tambah', // Indonesian
            'uploaden', 'toevoegen', // Dutch
            'carica', 'aggiungi', // Italian
            'prześlij', 'dodaj', // Polish
            'încarcă', 'adaugă', // Romanian
            'ladda upp', 'lägg till', // Swedish
            'tải lên', 'thêm', // Vietnamese
            'nahrát', 'přidat', // Czech
            'feltöltés', 'hozzáadás', // Hungarian
            'تحميل', 'إضافة', // Arabic
            'بارگذاری', 'افزودน', // Persian
            'mag-upload', 'magdagdag', // Filipino
            '업로드', '추가', // Korean
            'upload', 'jode', // Hindi
            'aplod', // Bengali
            'upload', // Marathi
            'yetr', // Tamil (upload)
            'ekk', // Telugu (upload)
            'adicionar', // Portuguese
            'завантажити', 'додати' // Ukrainian
        ],
        regenerate: [
            'redo', 'regenerate', 'try again', 'retry', 'vary', // English
            'regenerar', 'intentar de nuevo', 'variar', // Spanish
            'régénérer', 'réessayer', // French
            'neu erzeugen', 'erneut versuchen', // German
            '重新生成', // Chinese (Simplified)
            '重新生成', // Chinese (Traditional)
            '再試行', // Japanese
            'регенерировать', // Russian
            'yeniden oluştur', 'tekrar dene', // Turkish
            'buat ulang', 'coba lagi', // Indonesian
            'opnieuw', 'probeer opnieuw', // Dutch
            'rigenera', 'riprova', // Italian
            'wygeneruj ponownie', 'spróbuj ponownie', // Polish
            'regenerează', 'încearcă din nou', // Romanian
            'regenerera', 'försök igen', // Swedish
            'tạo lại', 'thử lại', // Vietnamese
            'regenerovat', 'zkusit znovu', // Czech
            'újragonerálás', 'próbáld újra', // Hungarian
            'إعادة التوليد', 'حاول مرة أخرى', // Arabic
            'تولید مجدد', 'تلاش مجدد', // Persian
            'muling buuin', // Filipino
            '재생성', '다시 시도', // Korean
            'phir se banaye', // Hindi
            'abar korun', // Bengali
            'punha banva', // Marathi
            'meendum', // Tamil
            'malli', // Telugu
            'відтворити', 'спробувати ще раз' // Ukrainian
        ],
        remove: [
            'remove', 'delete', 'close', 'ลบ', // English & Thai
            'eliminar', 'quitar', 'cerrar', // Spanish
            'supprimer', 'fermer', // French
            'entfernen', 'schließen', // German
            '删除', '关闭', // Chinese (Simplified)
            '刪除', '關閉', // Chinese (Traditional)
            '削除', '閉じる', // Japanese
            'удалить', // Russian
            'kaldır', 'sil', 'kapat', // Turkish
            'hapus', 'tutup', // Indonesian
            'verwijderen', 'sluiten', // Dutch
            'rimuovi', 'elimina', 'chiudi', // Italian
            'usuń', 'zamknij', // Polish
            'elimina', 'închide', // Romanian
            'ta bort', 'stäng', // Swedish
            'xóa', 'đóng', // Vietnamese
            'odstranit', 'zavřít', // Czech
            'eltávolít', 'bezár', // Hungarian
            'إزالة', 'حذف', 'إغلاق', // Arabic
            'حذف', 'بستن', // Persian
            'alisin', 'isara', // Filipino
            '삭제', '닫기', // Korean
            'hataye', 'band kare', // Hindi
            'muche felun', // Bengali
            'kadhun taka', // Marathi
            'neeku', // Tamil
            'tīsi', // Telugu
            'remover', 'fechar', // Portuguese
            'видалити', 'закрити' // Ukrainian
        ],
        moderation: [
            'content moderated', 'try a different idea', 'เนื้อหาต้องห้าม', 'ละเมิดนโยบาย', // English & Thai
            'contenido moderado', // Spanish
            'contenu modéré', // French
            'moderiert', // German
            '内容已过滤', // Chinese (Simplified)
            '內容已過濾', // Chinese (Traditional)
            '不適切なコンテンツ', // Japanese
            'контент модерируется', // Russian
            'içerik denetlendi', // Turkish
            'konten dimoderasi', // Indonesian
            'inhoud gemodereerd', // Dutch
            'contenuto moderato', // Italian
            'treść moderowana', // Polish
            'conținut moderat', // Romanian
            'innehåll modererat', // Swedish
            'nội dung đã kiểm duyệt', // Vietnamese
            'obsah moderován', // Czech
            'tartalom moderálva', // Hungarian
            'محتوى خاضع للإشراف', // Arabic
            'محتوا تعدیل شد', // Persian
            'na-moderate ang nilalaman', // Filipino
            '콘텐츠 검토됨', // Korean
            'samagri sanyamit', // Hindi (Approx)
            'moderet', // Bengali (borrowed)
            'conteúdo moderado', // Portuguese
            'контент модерується' // Ukrainian
        ],
        upscale: [
            'upscale', 'enhance', 'hd', 'alta definizione', 'high definition', // English & generic
            'escalar', 'mejorar vídeo', 'mejorar video', 'optimizar', // Spanish
            'rehausser', 'améliorer la vidéo', 'améliorer', 'optimiser', // French
            'hochskalieren', 'verbessern', 'optimieren', // German
            '放大', '增强', '升级', '超分', '优化', // Chinese (Simplified)
            '升級', '升級影片', // Chinese (Traditional)
            'アップスケール', '高画質化', '強化', '改善', // Japanese
            'улучшить', 'масштабировать', 'оптимизировать', // Russian
            'melhorar', 'otimizar', // Portuguese
            'iyileştir', // Turkish
            'tingkatkan', // Indonesian
            'opschalen', // Dutch
            'migliora', 'ottimizza video', // Italian
            'skaluj', 'ulepsz', // Polish
            'îmbunătățește', // Romanian
            'uppskala', // Swedish
            'nâng cấp', // Vietnamese
            'zvětšit', 'vylepšit', // Czech
            'javítás', 'felskálázás', // Hungarian
            'تحسين', // Arabic
            'ارتقا', // Persian
            'pabutihin', // Filipino
            '업스케일', '향상', // Korean
            'sudhare', // Hindi
            'unnoto', // Bengali
            'vadhva', // Marathi
            'mempat', // Tamil
            'penchu', // Telugu
            'покращити' // Ukrainian
        ],
        more: ['more', 'options', 'más', 'plus', 'mehr', '更多', 'その他', 'еще', 'mais', 'daha', 'lainnya', 'meer', 'altro', 'więcej', 'mai mult', 'mer', 'thêm', 'více', 'több', 'المزيد', 'بیشتر', 'higit pa', '더 보기', 'aur', 'aro', 'ankhin', 'melum', 'marian', 'ще'],
        edit: ['edit', 'change', 'modify', 'editar', 'modifier', 'bearbeiten', '编辑', '編集', 'изменить', 'düzenle', 'ubah', 'bewerken', 'modifica', 'edytuj', 'editează', 'redigera', 'chỉnh sửa', 'upravit', 'szerkesztés', 'تعديل', 'ویرایش', 'i-edit', '편집', 'badle', 'sompadon', 'badla', 'thiruthu', 'marpp', 'redahuvat'],
        skip: ['skip', 'pass', 'saltar', 'passer', 'überspringen', '跳过', 'スキップ', 'пропустить', 'pular', 'atla', 'lewati', 'overslaan', 'salta', 'pomiń', 'sari', 'hoppa över', 'bỏ qua', 'přeskočit', 'kihagyás', 'تخطي', 'رد شدن', 'laktawan', '건너뛰기', 'chode', 'bad din', 'soda', 'thavir', 'vadul', 'пропустити'],
        rateLimit: [
            'rate limit reached', 'upgrade to unlock more', 'limit exceeded', 'too many requests', 'กิจกรรมที่ผิดปกติ', 'ผิดปกติ', 'forbidden', '403', // English, Thai & generic
            'límite de velocidad', 'límite alcanzado', 'demasiadas peticiones', // Spanish
            'limite de débit', 'limite atteinte', 'trop de requêtes', // French
            'ratenlimit erreicht', 'limit überschritten', // German
            '达到了速率限制', '超过限制', '请求过多', // Chinese (Simplified)
            '達到速率限制', '超過限制', // Chinese (Traditional)
            'レート制限', '上限に達しました', // Japanese
            'превышен лимит', 'слишком много запросов', // Russian
            'limite de taxa', 'demasiadas solicitações' // Portuguese
        ],
        imagineMode: [
            'imagine', 'video', 'vídeo', 'vidéo', 'визуализировать', 'ভিডিও', 'വീഡിയോ', 'vidéo',
            'إيماجن', ' تصور', 'видя', '视频', '影片'
        ]
    };

    // --- Selectors ---
    const SELECTORS = {
        textArea: 'textarea, div[contenteditable="true"], div[role="textbox"]',
        // New Grok and Google Flow UI uses specific role-based textbox paragraphs
        promptInput: 'div[role="textbox"] p, paragraph[role="presentation"], div[role="textbox"]',
        uploadButton: 'button[aria-label], button[title], button svg rect, button',
        sendButton: 'button[type="submit"], button[aria-label], button',
        grokUpload: 'button[aria-label]',
        imagineMode: 'button' // Dynamic search used in sendPromptToGrok
    };

    // --- State ---
    let state = {
        segments: [],
        isRunning: false,
        currentSegmentIndex: -1,
        config: {
            timeout: 30000,
            pauseOnError: true, // Default enabled
            strictMode: false, // Default disabled (Legacy Button-First)
            showDashboard: false, // Default disabled per user request
            showDebugLogs: true, // Default enabled per user request
            skipOnModeration: false,
            outputMode: 'video',
            aspectRatio: '16:9',
            generationCount: 2
        }
    };



    // Load saved config immediately for logging/persistence
    chrome.storage.local.get(['grokLoopConfig'], (res) => {
        if (res.grokLoopConfig) {
            state.config = { ...state.config, ...res.grokLoopConfig };
            console.log('[Content] Loaded initial config:', state.config);
        }
    });

    // --- Console Override (Log Streaming) ---
    const originalConsole = {
        log: console.log,
        warn: console.warn,
        error: console.error
    };

    function broadcastLog(level, args) {
        // Only send if configured
        const shouldSend = state.config && state.config.showDebugLogs;

        // Debug the debugger:
        // originalConsole.log('[Content Debug] Broadcast?', shouldSend, state.config);

        if (shouldSend) {
            try {
                const safeArgs = args.map(a => {
                    try {
                        if (a instanceof Error) return { message: a.message, stack: a.stack, name: a.name };
                        if (typeof a === 'object' && a !== null) return JSON.parse(JSON.stringify(a));
                        return a;
                    } catch (e) {
                        return String(a);
                    }
                });

                chrome.runtime.sendMessage({
                    action: 'LOG_ENTRY',
                    payload: { level: level, args: safeArgs }
                }).catch(err => {
                    // originalConsole.warn('[Content Debug] Send failed:', err);
                });
            } catch (e) {
                // originalConsole.error('[Content Debug] Broadcast Error:', e);
            }
        }
    }

    console.log = (...args) => {
        originalConsole.log.apply(console, args);
        broadcastLog('log', args);
    };
    console.warn = (...args) => {
        originalConsole.warn.apply(console, args);
        broadcastLog('warn', args);
    };
    console.error = (...args) => {
        originalConsole.error.apply(console, args);
        broadcastLog('error', args);
    };

    // --- DOM Utilities ---
    function createEl(tag, className, text = '') {
        const el = document.createElement(tag);
        if (className) el.className = className;
        if (text) el.textContent = text;
        return el;
    }

    // --- Helper Functions ---
    function dataURItoBlob(dataURI) {
        const split = dataURI.split(',');
        const byteString = atob(split[1]);
        const mimeString = split[0].split(':')[1].split(';')[0];
        const ab = new ArrayBuffer(byteString.length);
        const ia = new Uint8Array(ab);
        for (let i = 0; i < byteString.length; i++) { ia[i] = byteString.charCodeAt(i); }
        return new Blob([ab], { type: mimeString });
    }

    function debugBtn(b) {
        return `[${b.tagName}] text="${b.textContent.trim().substring(0, 20)}..." aria="${b.ariaLabel || ''}" title="${b.title || ''}" class="${b.className}"`;
    }

    function blobToBase64(blob) {
        return new Promise((r, j) => {
            const rx = new FileReader();
            rx.onloadend = () => r(rx.result);
            rx.onerror = j;
            rx.readAsDataURL(blob);
        });
    }

    // --- Anti-Bot Helper Functions ---
    async function dispatchTypingEvents(element, type, data, key = data) {
        const keyboardInit = {
            bubbles: true,
            cancelable: true,
            composed: true,
            key: key || '',
            code: key === '\n' ? 'Enter' : '',
            inputType: type,
            data
        };

        element.dispatchEvent(new KeyboardEvent('keydown', keyboardInit));
        try {
            element.dispatchEvent(new InputEvent('beforeinput', {
                bubbles: true,
                cancelable: true,
                composed: true,
                inputType: type,
                data
            }));
        } catch (e) { }
    }

    async function finishTypingEvents(element, type, data, key = data) {
        try {
            element.dispatchEvent(new InputEvent('input', {
                bubbles: true,
                cancelable: false,
                composed: true,
                inputType: type,
                data
            }));
        } catch (e) {
            element.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
        }

        element.dispatchEvent(new KeyboardEvent('keyup', {
            bubbles: true,
            cancelable: true,
            composed: true,
            key: key || '',
            code: key === '\n' ? 'Enter' : ''
        }));
    }

    async function typeTextLikeHuman(element, text) {
        const delayFor = (char) => {
            if (char === '\n') return 60 + Math.random() * 45;
            if (/[,.!?;:]/.test(char)) return 35 + Math.random() * 35;
            return 12 + Math.random() * 18;
        };

        element.focus();

        if (element.tagName === 'TEXTAREA' || element.tagName === 'INPUT') {
            const descriptor = element.tagName === 'TEXTAREA'
                ? Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value')
                : Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value');

            if (descriptor?.set) descriptor.set.call(element, '');
            else element.value = '';
            element.dispatchEvent(new Event('input', { bubbles: true, composed: true }));

            for (const char of text) {
                const current = element.value || '';
                await dispatchTypingEvents(element, char === '\n' ? 'insertLineBreak' : 'insertText', char, char === '\n' ? 'Enter' : char);
                if (descriptor?.set) descriptor.set.call(element, current + char);
                else element.value = current + char;
                await finishTypingEvents(element, char === '\n' ? 'insertLineBreak' : 'insertText', char, char === '\n' ? 'Enter' : char);
                await new Promise(r => setTimeout(r, delayFor(char)));
            }

            element.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
            return;
        }

        const selection = window.getSelection();
        const range = document.createRange();
        range.selectNodeContents(element);
        selection.removeAllRanges();
        selection.addRange(range);
        await dispatchTypingEvents(element, 'deleteContentBackward', null, 'Backspace');
        document.execCommand('delete', false, null);
        await finishTypingEvents(element, 'deleteContentBackward', null, 'Backspace');

        for (const char of text) {
            const inputType = char === '\n' ? 'insertLineBreak' : 'insertText';
            const key = char === '\n' ? 'Enter' : char;
            await dispatchTypingEvents(element, inputType, char, key);
            document.execCommand('insertText', false, char);
            await finishTypingEvents(element, inputType, char, key);
            await new Promise(r => setTimeout(r, delayFor(char)));
        }

        element.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
    }

    async function insertTextFast(element, text) {
        if (element && element.closest && element.matches('p, span')) {
            const textbox = element.closest('div[role="textbox"], [contenteditable="true"]');
            if (textbox) element = textbox;
        }

        console.log('Typing prompt with simulated keystrokes...');
        await typeTextLikeHuman(element, text);
        await new Promise(r => setTimeout(r, 250));
    }

    async function simulateClick(element) {
        if (!element) return;

        try {
            element.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
        } catch (e) {
            element.scrollIntoView({ block: 'center', inline: 'center' });
        }
        await new Promise(r => setTimeout(r, 100));

        const mouseOpts = { bubbles: true, cancelable: true, view: window };
        const pointerOpts = { bubbles: true, cancelable: true, view: window, pointerId: 1, isPrimary: true, button: 0 };

        // 1. Move to element (hover)
        element.dispatchEvent(new MouseEvent('mouseover', mouseOpts));
        element.dispatchEvent(new MouseEvent('mouseenter', mouseOpts));

        // Reduced hover time for speed
        await new Promise(r => setTimeout(r, Math.random() * 100 + 50));

        // 2. Down
        element.dispatchEvent(new MouseEvent('mousedown', mouseOpts));
        element.focus();
        try { element.dispatchEvent(new PointerEvent('pointerdown', pointerOpts)); } catch (e) { }

        // Hold time
        await new Promise(r => setTimeout(r, Math.random() * 50 + 20));

        // 3. Up & Click
        element.dispatchEvent(new MouseEvent('mouseup', mouseOpts));
        try { element.dispatchEvent(new PointerEvent('pointerup', pointerOpts)); } catch (e) { }
        element.click();
    }

    async function flowStepDelay(reason = 'flow step', minMs = 1000, maxMs = 3000) {
        const delay = minMs + Math.random() * (maxMs - minMs);
        console.log(`[Flow] Waiting ${(delay / 1000).toFixed(1)}s after ${reason}...`);
        await new Promise(r => setTimeout(r, delay));
    }

    async function setAutomationZoom(zoomFactor = 0.5) {
        try {
            const response = await chrome.runtime.sendMessage({
                action: 'SET_TAB_ZOOM',
                payload: { zoomFactor }
            });

            if (response?.success) {
                console.log(`[Flow] Page zoom set to ${Math.round(zoomFactor * 100)}% for automation stability.`);
            } else {
                console.warn('[Flow] Page zoom request was not applied:', response?.error || 'unknown error');
            }
        } catch (err) {
            console.warn('[Flow] Page zoom request failed:', err?.message || err);
        }
    }

    function isEnabledButton(button) {
        if (!button) return false;
        const ariaDisabled = button.getAttribute('aria-disabled');
        const dataDisabled = button.getAttribute('data-disabled');
        return !button.disabled &&
            ariaDisabled !== 'true' &&
            dataDisabled !== 'true' &&
            !button.classList.contains('disabled');
    }

    function getEditableText(element) {
        if (!element) return '';
        if (typeof element.value === 'string') return element.value.trim();
        return (element.innerText || element.textContent || '').trim();
    }

    function getButtonSearchLabel(button) {
        if (!button) return '';
        const iconText = Array.from(button.querySelectorAll('.material-icons, .material-symbols, .google-symbols, svg title, i, span'))
            .map(el => el.textContent || '')
            .join(' ');

        return [
            button.textContent,
            button.innerText,
            button.ariaLabel,
            button.title,
            button.getAttribute('aria-label'),
            button.getAttribute('data-testid'),
            button.getAttribute('type'),
            iconText,
            button.innerHTML
        ].filter(Boolean).join(' ').trim().toLowerCase();
    }

    function isFlowSubmitLabel(label) {
        if (!label) return false;
        // Must NOT be these other toolbar buttons
        if (label.includes('add_2') || label.includes('agent') || label.includes('เพิ่มสื่อ')) return false;
        if (label.includes('tune') || label.includes('filter_list') || label.includes('settings')) return false;
        if (label.includes('close') || label.includes('image_search') || label.includes('upload')) return false;

        const hasSubmitIcon = label.includes('arrow_forward') ||
            label.includes('arrowforward') ||
            label.includes('send') ||
            label.includes('chevron_right');
        const hasSubmitText = label.includes('สร้าง') || label.includes('generate') || label.includes('create');
        return hasSubmitIcon && (hasSubmitText || label.length < 80);
    }

    function isLikelyFlowSubmitButton(button) {
        if (!button || !isVisibleElement(button)) return false;
        if (button.closest('nav') || button.closest('aside') || button.closest('[role="navigation"]')) return false;

        const label = getButtonSearchLabel(button);
        if (label.includes('agent') || label.includes('add_2') || label.includes('เพิ่มสื่อ')) return false;
        if (label.includes('close') || label.includes('settings') || label.includes('tune') || label.includes('filter_list')) return false;

        return isFlowSubmitLabel(label);
    }

    function findGoogleFlowSubmitButton(inputArea) {
        const buttons = Array.from(document.querySelectorAll('button'))
            .filter(button => isVisibleElement(button) && !button.closest('nav') && !button.closest('aside'));

        // Strategy 1: Look for button with arrow_forward icon (most reliable for Google Flow)
        const arrowButton = buttons.find(button => {
            const iconEl = button.querySelector('.material-icons, .material-symbols, [class*="material"]');
            const iconText = iconEl ? iconEl.textContent.trim().toLowerCase() : '';
            const accessibleName = (button.getAttribute('aria-label') || button.ariaLabel || button.title || '').toLowerCase();
            // Must have arrow_forward icon or aria-label indicating submit
            return (iconText === 'arrow_forward' || accessibleName.includes('arrow_forward') || accessibleName.includes('สร้าง') || accessibleName.includes('generate'));
        });
        if (arrowButton) {
            console.log('[FindBtn] Found via arrow_forward icon:', arrowButton.textContent.trim().substring(0, 30));
            return arrowButton;
        }

        // Strategy 2: Named match via accessible label
        const namedSubmitButton = buttons.find(button => {
            const accessibleName = [
                button.getAttribute('aria-label'),
                button.ariaLabel,
                button.title,
                button.innerText,
                button.textContent
            ].filter(Boolean).join(' ').trim().toLowerCase();
            return isFlowSubmitLabel(accessibleName);
        });
        if (namedSubmitButton) {
            console.log('[FindBtn] Found via named label:', namedSubmitButton.textContent.trim().substring(0, 30));
            return namedSubmitButton;
        }

        // Strategy 3: Styled-component class selector (fallback)
        const componentButtons = Array.from(document.querySelectorAll('button.sc-26b30722-5, [class*="sc-26b30722-10"] button'))
            .filter(button => isVisibleElement(button) && !button.closest('nav') && !button.closest('aside'));
        const componentButton = componentButtons.reverse().find(button => {
            const label = getButtonSearchLabel(button);
            return !label.includes('agent') &&
                !label.includes('add_2') &&
                !label.includes('เพิ่มสื่อ') &&
                !label.includes('settings') &&
                !label.includes('tune') &&
                !label.includes('close');
        });
        if (componentButton) {
            console.log('[FindBtn] Found via component class:', componentButton.textContent.trim().substring(0, 30));
            return componentButton;
        }

        // Strategy 4: Semantic search
        const semanticButton = Array.from(document.querySelectorAll('button')).find(isLikelyFlowSubmitButton);
        if (semanticButton) {
            console.log('[FindBtn] Found via semantic search:', semanticButton.textContent.trim().substring(0, 30));
            return semanticButton;
        }

        // Strategy 5: Last button inside prompt shell (most likely to be submit)
        const promptShell = inputArea?.closest?.('[class*="sc-26b30722"], form, [role="dialog"]');
        if (!promptShell) return null;

        const localButtons = Array.from(promptShell.querySelectorAll('button'))
            .filter(button => isVisibleElement(button) && !button.closest('nav') && !button.closest('aside'));

        const localBtn = localButtons.reverse().find(button => {
            const label = getButtonSearchLabel(button);
            return !label.includes('agent') &&
                !label.includes('add_2') &&
                !label.includes('เพิ่มสื่อ') &&
                !label.includes('settings') &&
                !label.includes('tune') &&
                !label.includes('close');
        }) || null;

        if (localBtn) console.log('[FindBtn] Found via local shell:', localBtn.textContent.trim().substring(0, 30));
        else console.warn('[FindBtn] Could not find submit button with any strategy!');
        return localBtn;
    }

    function getElementLabel(element) {
        return (element?.innerText || element?.textContent || element?.ariaLabel || element?.title || '').trim();
    }

    function getElementSearchText(element) {
        return [
            element?.innerText,
            element?.textContent,
            element?.ariaLabel,
            element?.title,
            element?.getAttribute?.('aria-label'),
            element?.getAttribute?.('aria-haspopup'),
            element?.getAttribute?.('data-state')
        ].filter(Boolean).join(' ').trim();
    }

    function isVisibleElement(element) {
        if (!element) return false;
        const style = window.getComputedStyle(element);
        const rect = element.getBoundingClientRect();
        return style.display !== 'none' && style.visibility !== 'hidden' && rect.width > 0 && rect.height > 0;
    }

    function isGoogleFlowPage() {
        return location.hostname.includes('labs.google') || location.hostname.includes('flow.google') || location.pathname.includes('/fx/');
    }

    function findFlowAgentButton() {
        if (!isGoogleFlowPage()) return null;

        const buttons = Array.from(document.querySelectorAll('button')).filter(isVisibleElement);
        return buttons.find(button => {
            const label = getElementLabel(button).replace(/\s+/g, ' ').trim().toLowerCase();
            return label === 'agent' &&
                !button.closest('[role="menu"]') &&
                !button.closest('nav') &&
                !button.closest('aside');
        }) || null;
    }

    function isFlowAgentEnabled(button) {
        if (!button) return false;

        const pressed = button.getAttribute('aria-pressed');
        if (pressed === 'true') return true;
        if (pressed === 'false') return false;

        const selected = button.getAttribute('aria-selected');
        if (selected === 'true') return true;
        if (selected === 'false') return false;

        const stateAttr = (button.getAttribute('data-state') || button.getAttribute('aria-checked') || '').toLowerCase();
        return stateAttr === 'on' || stateAttr === 'checked' || stateAttr === 'true';
    }

    async function ensureFlowAgentDisabled() {
        if (!isGoogleFlowPage()) return;

        const agentButton = findFlowAgentButton();
        if (!agentButton) {
            console.warn('[Flow] Agent button not found. Continuing without Agent-mode guard.');
            return;
        }

        if (!isFlowAgentEnabled(agentButton)) {
            console.log('[Flow] Agent mode is off.');
            return;
        }

        console.warn('[Flow] Agent mode is enabled. Turning it off before generation...');
        await simulateClick(agentButton);
        await new Promise(r => setTimeout(r, 650));

        const refreshedButton = findFlowAgentButton();
        if (isFlowAgentEnabled(refreshedButton)) {
            throw new Error('Flow Agent mode is still enabled. Please turn Agent off before running automation.');
        }

        console.log('[Flow] Agent mode is off.');
    }

    async function openFlowGenerationPanel() {
        if (!isGoogleFlowPage()) return null;

        const isPanelOpen = () => Array.from(document.querySelectorAll('[role="menu"]')).find(menu => {
            const text = getElementLabel(menu).toLowerCase();
            return isVisibleElement(menu) && (text.includes('รูปภาพ') || text.includes('วิดีโอ') || text.includes('image') || text.includes('video'));
        });

        let panel = isPanelOpen();
        if (panel) return panel;

        const buttons = Array.from(document.querySelectorAll('button')).filter(isVisibleElement);
        const settingsButton = buttons.find(button => {
            const label = getElementSearchText(button).toLowerCase();
            const hasFlowSettingsText = label.includes('crop_') ||
                label.includes('x2') ||
                label.includes('x3') ||
                label.includes('x4') ||
                label.includes('nano banana') ||
                label.includes('omni flash') ||
                label.includes('veo') ||
                label.includes('วิดีโอ') ||
                label.includes('video');

            return button.getAttribute('aria-haspopup') === 'menu' &&
                hasFlowSettingsText &&
                !label.includes('สร้าง') &&
                !label.includes('เพิ่มสื่อ') &&
                !label.includes('more_vert') &&
                !label.includes('filter_list') &&
                !button.closest('nav') &&
                !button.closest('aside');
        });

        if (!settingsButton) {
            console.warn('[Flow] Generation settings button not found. Skipping Flow panel configuration.');
            return null;
        }
        await simulateClick(settingsButton);
        await new Promise(r => setTimeout(r, 500));

        panel = isPanelOpen();
        if (!panel) {
            console.warn('[Flow] Generation settings menu did not open. Continuing with current Flow settings.');
            return null;
        }
        return panel;
    }

    async function clickFlowOption(panel, options, role = 'tab') {
        const wanted = Array.isArray(options) ? options : [options];
        const normalized = wanted.map(v => String(v).toLowerCase());
        const selector = role === 'menuitem'
            ? '[role="menuitem"], button, [role="option"]'
            : '[role="tab"], button';
        if (!panel) return false;
        const candidates = Array.from(panel.querySelectorAll(selector)).filter(isVisibleElement);
        const match = candidates.find(el => {
            const label = getElementLabel(el).toLowerCase();
            return normalized.some(value => label === value || label.includes(value));
        });

        if (!match) return false;
        if (match.getAttribute('aria-selected') === 'true') return true;
        await simulateClick(match);
        await flowStepDelay(`selecting "${getElementLabel(match)}"`);
        return true;
    }

    async function selectFlowModel(modelName) {
        if (!modelName) return true;

        let panel = await openFlowGenerationPanel();
        if (!panel) {
            console.warn('[Flow] Cannot open Flow panel for model selection. Leaving current model unchanged.');
            return false;
        }
        const modelButtons = Array.from(panel.querySelectorAll('button')).filter(button => {
            const label = getElementLabel(button);
            return isVisibleElement(button) && label.includes('arrow_drop_down');
        });
        const modelButton = modelButtons.find(button => !getElementLabel(button).toLowerCase().includes('crop_')) || modelButtons[0];
        if (!modelButton) {
            console.warn('Flow model dropdown not found. Leaving current model unchanged.');
            return false;
        }

        await simulateClick(modelButton);
        await new Promise(r => setTimeout(r, 500));

        const openMenus = Array.from(document.querySelectorAll('[role="menu"]')).filter(isVisibleElement);
        const modelMenu = openMenus.find(menu => getElementLabel(menu).toLowerCase().includes(modelName.toLowerCase()));
        if (!modelMenu) {
            console.warn(`Flow model menu did not expose "${modelName}".`);
            return false;
        }

        const clicked = await clickFlowOption(modelMenu, modelName, 'menuitem');
        await new Promise(r => setTimeout(r, 500));
        return clicked;
    }

    async function configureFlowGenerationPanel(config = {}) {
        if (!isGoogleFlowPage()) return;

        console.log('[Flow] Applying generation panel settings...', config);
        let panel = await openFlowGenerationPanel();
        if (!panel) {
            console.warn('[Flow] Flow panel unavailable. Continuing with existing page settings.');
            return;
        }

        const mediaType = config.outputMode === 'video' ? 'video' : 'image';
        await clickFlowOption(panel, mediaType === 'video' ? ['วิดีโอ', 'video'] : ['รูปภาพ', 'image']);
        panel = await openFlowGenerationPanel();
        if (!panel) return;

        if (mediaType === 'video') {
            const mode = config.generationMode === 'frame' ? ['เฟรม', 'frame'] : ['ส่วนผสม', 'mix'];
            await clickFlowOption(panel, mode);
            panel = await openFlowGenerationPanel();
            if (!panel) return;
        }

        if (config.aspectRatio) {
            const ratioOk = await clickFlowOption(panel, config.aspectRatio);
            if (!ratioOk) console.warn(`[Flow] Aspect ratio "${config.aspectRatio}" is not available in the current Flow mode.`);
            panel = await openFlowGenerationPanel();
            if (!panel) return;
        }

        const batch = `${config.generationCount || 2}x`;
        const batchOk = await clickFlowOption(panel, [batch, config.generationCount === 1 ? '1x' : batch]);
        if (!batchOk) console.warn(`[Flow] Batch "${batch}" is not available.`);
        panel = await openFlowGenerationPanel();
        if (!panel) return;

        await selectFlowModel(config.flowModel);
        panel = await openFlowGenerationPanel();
        if (!panel) return;

        if (mediaType === 'video' && config.flowDuration) {
            const durationOk = await clickFlowOption(panel, config.flowDuration);
            if (!durationOk) console.warn(`[Flow] Duration "${config.flowDuration}" is not available for the current model/mode.`);
            panel = await openFlowGenerationPanel();
            if (!panel) return;
        }

        const creditText = Array.from(panel.querySelectorAll('a, span'))
            .map(el => getElementLabel(el))
            .find(text => /เครดิต|credit/i.test(text) && text.length < 40);

        if (creditText) {
            console.log(`[Flow] Credit estimate: ${creditText}`);
            chrome.runtime.sendMessage({ action: 'FLOW_CREDIT_ESTIMATE', payload: { text: creditText } }).catch(() => {});
        }

        document.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, cancelable: true, key: 'Escape', code: 'Escape' }));
        await flowStepDelay('closing generation settings');
    }

    async function simulateEnterKey(element) {
        element.focus();
        await new Promise(r => setTimeout(r, 100));

        // STRATEGY 1: Direct React Handler Invocation
        try {
            const reactKey = Object.keys(element).find(key => key.startsWith('__reactProps$'));
            if (reactKey) {
                const props = element[reactKey];
                if (props && typeof props.onKeyDown === 'function') {
                    console.log('Found React onKeyDown handler. Invoking directly...');

                    const mockEvent = {
                        key: 'Enter',
                        code: 'Enter',
                        keyCode: 13,
                        which: 13,
                        charCode: 13,
                        bubbles: true,
                        cancelable: true,
                        preventDefault: () => { },
                        stopPropagation: () => { },
                        nativeEvent: new KeyboardEvent('keydown', { key: 'Enter', keyCode: 13, bubbles: true }),
                        currentTarget: element,
                        target: element
                    };

                    props.onKeyDown(mockEvent);

                    if (typeof props.onKeyPress === 'function') {
                        props.onKeyPress(mockEvent);
                    }

                    await new Promise(r => setTimeout(r, 50));
                    console.log('React handler invoked.');
                }
            }
        } catch (e) {
            console.warn('React handler invocation failed:', e);
        }

        // STRATEGY 2: Enhanced Native Events
        const eventInit = {
            bubbles: true,
            cancelable: true,
            composed: true,
            key: 'Enter',
            code: 'Enter',
            keyCode: 13,
            which: 13,
            charCode: 13,
            view: window
        };

        const down = new KeyboardEvent('keydown', eventInit);
        Object.defineProperty(down, 'keyCode', { value: 13 });
        Object.defineProperty(down, 'which', { value: 13 });
        element.dispatchEvent(down);

        const press = new KeyboardEvent('keypress', eventInit);
        Object.defineProperty(press, 'keyCode', { value: 13 });
        Object.defineProperty(press, 'which', { value: 13 });
        element.dispatchEvent(press);

        await new Promise(r => setTimeout(r, 50));

        const up = new KeyboardEvent('keyup', eventInit);
        Object.defineProperty(up, 'keyCode', { value: 13 });
        Object.defineProperty(up, 'which', { value: 13 });
        element.dispatchEvent(up);

        if (element.form) {
            // element.form.requestSubmit(); 
        }
    }

    async function uploadImageToGrok(input) {
        let fileInput = document.querySelector('input[type="file"]');

        if (!fileInput) {
            const buttons = Array.from(document.querySelectorAll('button'));
            const uploadTrigger = buttons.find(b => {
                const label = (b.textContent || b.ariaLabel || b.title || '').toLowerCase();
                const hasAdd = label.includes('เพิ่มสื่อ') || label.includes('สร้าง') || label.includes('add') || label.includes('media') || label.includes('upload');
                return hasAdd && !b.closest('nav') && !b.closest('aside');
            });

            if (uploadTrigger) {
                console.log('Clicking upload trigger to reveal input...');
                await simulateClick(uploadTrigger);
                await new Promise(r => setTimeout(r, 1000));
                
                // Look for "อัปโหลดสื่อ" or "Upload media" inside menu/popups
                const menuItems = Array.from(document.querySelectorAll('button, [role="menuitem"], [role="option"]'));
                const uploadItem = menuItems.find(item => {
                    const text = (item.textContent || item.ariaLabel || '').toLowerCase();
                    return text.includes('อัปโหลด') || text.includes('upload') || text.includes('media');
                });

                if (uploadItem) {
                    console.log('Clicking upload item inside menu...');
                    await simulateClick(uploadItem);
                    await new Promise(r => setTimeout(r, 1000));
                }

                fileInput = document.querySelector('input[type="file"]');
            }
        }

        if (!fileInput) {
            const hiddenInput = document.querySelector('input[type="file"]');
            if (hiddenInput) fileInput = hiddenInput;
        }

        if (!fileInput) throw new Error('File input not found. Please ensure the media menu is open.');

        let blob = input;
        if (typeof input === 'string') blob = dataURItoBlob(input);

        const fileName = `input.${blob.type.split('/')[1]}`;
        const file = new File([blob], fileName, { type: blob.type });
        const dataTransfer = new DataTransfer();
        dataTransfer.items.add(file);
        fileInput.files = dataTransfer.files;

        fileInput.dispatchEvent(new Event('change', { bubbles: true }));
        fileInput.dispatchEvent(new Event('input', { bubbles: true }));
        await new Promise(r => setTimeout(r, 3000));
    }

    async function sendPromptToGrok(text) {
        await new Promise(r => setTimeout(r, 1000)); // Reduced initial pause

        let inputArea = null;
        const timeoutMs = state.config.timeout;
        const retryDelay = 2000;
        const maxRetries = Math.ceil(timeoutMs / retryDelay);

        for (let attempt = 0; attempt < maxRetries; attempt++) {
            console.log(`Searching for input area (${attempt + 1}/${maxRetries})...`);

            // 0. Ensure Imagine Mode is active (Feb 2026 UI) - Skip on Google domains
            if (!location.host.includes('google')) {
                const imagineBtn = Array.from(document.querySelectorAll('button')).find(b => {
                    // EXTREMELY IMPORTANT: Do not click the main Grok "Imagine" app icon in the sidebar nav
                    if (b.closest('nav') || b.closest('aside') || b.closest('[role="navigation"]')) return false;

                    const text = (b.innerText || b.textContent || b.ariaLabel || b.title || '').toLowerCase();
                    // Match translations for "Imagine", "Video", "Vídeo" etc.
                    return TRANSLATIONS.imagineMode.some(k => text.includes(k));
                });
                if (imagineBtn && !imagineBtn.classList.contains('active') && !imagineBtn.getAttribute('aria-selected')) {
                    console.log('Activating Imagine/Video mode...');
                    await simulateClick(imagineBtn);
                    await new Promise(r => setTimeout(r, 1000));
                }
            }

            // 1. Precise selectors (Updated for Feb 2026 and Google Flow)
            const slatePlaceholder = document.querySelector('[data-slate-placeholder="true"]');
            const slateTextbox = slatePlaceholder?.closest('[role="textbox"], [contenteditable="true"]');

            inputArea = slateTextbox ||
                document.querySelector('div[contenteditable="true"][role="textbox"]') ||
                document.querySelector('div[role="textbox"]') ||
                document.querySelector('[data-slate-editor="true"]') ||
                document.querySelector(SELECTORS.promptInput) ||
                document.querySelector('textarea[placeholder*="customize"]') ||
                document.querySelector('input[placeholder*="customize"]');

            if (inputArea) break;

            // 2. Loose selectors
            const candidates = Array.from(document.querySelectorAll('textarea, input[type="text"], div[contenteditable="true"], p[role="presentation"]'));
            const visibleCandidates = candidates.filter(el => {
                const style = window.getComputedStyle(el);
                return style.display !== 'none' && style.visibility !== 'hidden' && el.offsetParent !== null;
            });

            // 2a. Strict Check
            inputArea = visibleCandidates.find(el => {
                const placeholder = (el.placeholder || el.getAttribute('aria-placeholder') || el.innerText || '').toLowerCase();
                return placeholder.includes('video') || placeholder.includes('vídeo') || placeholder.includes('customize') || placeholder.includes('prompt') || placeholder.includes('imagin') || placeholder.includes('สร้าง');
            });

            // 2b. Fallback
            if (!inputArea && visibleCandidates.length > 0) {
                inputArea = visibleCandidates.find(el => {
                    const placeholder = (el.placeholder || el.getAttribute('aria-placeholder') || '').toLowerCase();
                    return !placeholder.includes('search');
                });
            }

            if (inputArea) break;
            await new Promise(r => setTimeout(r, retryDelay));
        }

        // Final fallback
        if (!inputArea) {
            const visibleInputs = Array.from(document.querySelectorAll('textarea, input[type="text"]')).filter(el => {
                const style = window.getComputedStyle(el);
                return style.display !== 'none' && style.visibility !== 'hidden' && el.offsetParent !== null;
            });
            if (visibleInputs.length === 1) {
                inputArea = visibleInputs[0];
            }
        }

        if (!inputArea) throw new Error('Could not find text input area.');

        console.log('Inserting text (Fast Method)...');
        await insertTextFast(inputArea, text);

        await flowStepDelay('typing prompt', 1000, 2000);

        // --- SUBMISSION LOGIC ---

        // OPTION A: STRICT MODE (Enter Key Only)
        if (state.config.strictMode) {
            console.log('STRICT MODE: Submitting via Enter Key ONLY...');
            await simulateEnterKey(inputArea);

            await new Promise(r => setTimeout(r, 1000));
            // Success check: Input detached or cleared?
            if (!inputArea.isConnected || (inputArea.value || inputArea.textContent || '').trim() === '') {
                console.log('Strict Enter submission successful.');
                return;
            }

            // Retry once
            console.warn('Strict Enter failed. Retrying one time...');
            await simulateEnterKey(inputArea);
            await new Promise(r => setTimeout(r, 1000));

            if (!inputArea.isConnected || (inputArea.value || inputArea.textContent || '').trim() === '') {
                return;
            }

            throw new Error('Strict Mode: Enter Key Submission Failed. (Button fallback disabled)');
        }

        // OPTION B: LEGACY/DEFAULT (Button First -> Enter Fallback)
        console.log('Legacy Mode: Searching for Send/Make Video button...');

        let sendBtn = null;

        if (isGoogleFlowPage()) {
            console.log('Google Flow: Looking for submit button directly (skipping Enter to avoid newline)...');

            // Clean up any accidental newlines that might have been added
            const currentText = getEditableText(inputArea);
            console.log(`[Submit] Input text length: ${currentText.length}, content preview: "${currentText.substring(0, 50)}"`);

            // Wait briefly for UI to settle after text insertion
            await new Promise(r => setTimeout(r, 800));

            for (let i = 0; i < 25; i++) {
                sendBtn = findGoogleFlowSubmitButton(inputArea);
                console.log(`[Submit] Attempt ${i + 1}/25 - button found: ${!!sendBtn}, enabled: ${sendBtn ? isEnabledButton(sendBtn) : 'N/A'}`);

                if (sendBtn) {
                    if (!isEnabledButton(sendBtn)) {
                        console.log('[Submit] Button found but disabled. Waiting...');
                        await new Promise(r => setTimeout(r, 800));
                        continue;
                    }

                    console.log('[Submit] Found enabled Google Flow submit button! Clicking now...');

                    // Strategy 1: Try React onClick handler directly
                    try {
                        const reactKey = Object.keys(sendBtn).find(k => k.startsWith('__reactProps$') || k.startsWith('__reactFiber$'));
                        const propsKey = Object.keys(sendBtn).find(k => k.startsWith('__reactProps$'));
                        if (propsKey) {
                            const props = sendBtn[propsKey];
                            if (props && typeof props.onClick === 'function') {
                                console.log('[Submit] Invoking React onClick handler directly...');
                                const syntheticClick = {
                                    type: 'click',
                                    target: sendBtn,
                                    currentTarget: sendBtn,
                                    bubbles: true,
                                    cancelable: true,
                                    preventDefault: () => {},
                                    stopPropagation: () => {},
                                    nativeEvent: new MouseEvent('click', { bubbles: true, cancelable: true })
                                };
                                props.onClick(syntheticClick);
                                console.log('[Submit] React onClick invoked successfully.');
                                await new Promise(r => setTimeout(r, 500));

                                // Check if submission worked
                                if (!inputArea.isConnected || getEditableText(inputArea).trim() === '') {
                                    console.log('[Submit] React click worked - input cleared/detached.');
                                    return;
                                }
                            }
                        }
                    } catch (e) {
                        console.warn('[Submit] React onClick invocation failed:', e);
                    }

                    // Strategy 2: Native simulateClick + element.click()
                    console.log('[Submit] Falling back to native simulateClick...');
                    await simulateClick(sendBtn);
                    await new Promise(r => setTimeout(r, 300));

                    // Strategy 3: Direct .click() if still connected
                    if (document.contains(sendBtn) && isEnabledButton(sendBtn)) {
                        console.log('[Submit] Button still active after simulateClick - calling .click() directly...');
                        sendBtn.click();
                        await new Promise(r => setTimeout(r, 300));
                    }

                    // Check result
                    if (!inputArea.isConnected || getEditableText(inputArea).trim() === '') {
                        console.log('[Submit] Submission successful - input cleared/detached.');
                    } else {
                        console.warn('[Submit] Input still has content after click. Submit may have failed.');
                    }
                    return;
                }

                // Button not found yet - short wait and retry
                await new Promise(r => setTimeout(r, 600));
            }

            // Final fallback: try Enter key
            console.warn('[Submit] Button not found after 25 attempts. Trying Enter key as last resort...');
            await simulateEnterKey(inputArea);
            return;
        }

        for (let i = 0; i < 20; i++) {
            const buttons = Array.from(document.querySelectorAll('button'));
            sendBtn = buttons.find(b => {
                if (b.closest('nav') || b.closest('aside') || b.closest('[role="navigation"]')) return false;

                const svgTitle = b.querySelector('svg title')?.textContent || '';
                const iconText = b.querySelector('.material-icons, .material-symbols')?.textContent || '';
                const label = (b.textContent + ' ' + b.ariaLabel + ' ' + b.title + ' ' + svgTitle + ' ' + iconText).trim().toLowerCase();

                // Multi-Language Match
                const isSend = TRANSLATIONS.send.some(k => label === k || label.includes(k));
                const isMakeVideo = TRANSLATIONS.makeVideo.some(k => label === k || label.includes(k));

                return isSend || isMakeVideo;
            });

            if (sendBtn) {
                if (!sendBtn.disabled && !sendBtn.classList.contains('disabled')) {
                    console.log('Found enabled Send button. Clicking humanly...');
                    await simulateClick(sendBtn);
                    return;
                }
            }
            await new Promise(r => setTimeout(r, 500));
        }

        console.warn('Could not find enabled Send button after 10s. Falling back to Enter key...');
        inputArea.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, cancelable: true, keyCode: 13, key: 'Enter' }));
    }

    async function clearInputAttachments() {
        // Look for "Remove" buttons (X) strictly associated with cached thumbnails
        // Strategy: Find thumbnails first, then find their adjacent 'Remove' button.
        const cachedThumbnails = Array.from(document.querySelectorAll('img[alt*="image"], img[alt*="Up"], div[role="img"]')).filter(img => {
            // Filter to likely attachment thumbnails (usually small, in input area)
            // CRITICAL FIX: Only accept Blob/Data URLs (Uploaded images). Ignore static UI icons (https://...)
            if (img.tagName === 'IMG') {
                const src = (img.src || '').toLowerCase();
                if (!src.startsWith('blob:') && !src.startsWith('data:')) {
                    return false;
                }
            } else if (img.tagName === 'DIV' && img.getAttribute('role') === 'img') {
                // Strict check for DIV thumbnails: Must NOT be an avatar/user icon
                const label = (img.ariaLabel || '').toLowerCase();
                if (label.includes('user') || label.includes('profile') || label.includes('avatar') || label.includes('grok')) {
                    return false;
                }
            }

            return img.closest('div[role="group"]') || img.closest('.input-area') || (img.width < 150 && img.closest('form'));
        });

        console.log(`[Attachment Debug] Found ${cachedThumbnails.length} valid cached thumbnails.`);

        const removeBtns = [];

        cachedThumbnails.forEach(thumb => {
            // Look for sibling button or parent's sibling
            const container = thumb.closest('div[role="group"]') || thumb.parentElement;
            if (container) {
                const possibleBtns = container.querySelectorAll('button');
                possibleBtns.forEach(b => {
                    const label = (b.ariaLabel || b.title || '').toLowerCase();

                    // Strict filters to avoid clicking X buttons for modals/sidebars
                    // Skip if button is not truly part of the attachment thumbnail
                    if (b.closest('nav') || b.closest('aside') || b.closest('[role="navigation"]')) {
                        return; // Skip navigation elements
                    }

                    // Check if label matches a remove keyword
                    const isRemoveBtn = TRANSLATIONS.remove.some(k => label.includes(k));

                    // Additional safety: "close" alone is too generic
                    // Must match more specific keywords like "remove", "delete", "eliminate", etc.
                    // OR be near the actual thumbnail element

                    // We check if it matches ANY generic "close" term across languages
                    const genericCloseTerms = ['close', 'cerrar', 'fermer', 'schließen', 'chiudi', 'zamknij', 'zavřít', 'fechar'];
                    const isGenericCloseLabel = genericCloseTerms.some(term => label.trim() === term);
                    const hasCloseKeyword = genericCloseTerms.some(term => label.includes(term));

                    if (isRemoveBtn && !isGenericCloseLabel) {
                        // If it says "close" but also has other keywords, it's likely an attachment close button
                        removeBtns.push(b);
                    } else if (!hasCloseKeyword && isRemoveBtn) {
                        // If it matches remove/delete without the ambiguous "close", it's safe
                        removeBtns.push(b);
                    }
                    // Skip if label is just "close" - too risky
                });
            }
        });

        // Filter duplicates
        const uniqueBtns = [...new Set(removeBtns)];

        if (uniqueBtns.length > 0) {
            console.log(`Found ${uniqueBtns.length} cached attachments to clear. Removing...`);
            for (let btn of uniqueBtns) {
                // Double check it's not the main upload button
                const label = (btn.ariaLabel || btn.title || '').toLowerCase();
                if (TRANSLATIONS.upload.some(k => label.includes(k))) continue;

                // Final safety check: verify button is still in DOM and visible
                if (!document.contains(btn) || btn.offsetParent === null) continue;

                btn.click();
                await new Promise(r => setTimeout(r, 200));
            }
        }
    }

    function snapshotVideoSources() {
        return new Set(
            Array.from(document.querySelectorAll('video'))
                .map(v => v.src)
                .filter(s => s)
        );
    }

    function snapshotImageSources() {
        return new Set(
            Array.from(document.querySelectorAll('img'))
                .map(img => img.currentSrc || img.src)
                .filter(Boolean)
        );
    }

    async function waitForVideoResponse(existingVideos = snapshotVideoSources()) {
        // Snapshot existing video URLs to ignore them
        console.log('Waiting for new video... Existing:', existingVideos);

        return new Promise((resolve, reject) => {
            const timeoutMs = state.config && state.config.timeout ? state.config.timeout : 120000;
            let resolved = false;

            const cleanup = () => {
                resolved = true;
                observer.disconnect();
                clearInterval(poller);
                clearTimeout(failTimer);
            };

            const check = async () => {
                if (resolved) return;
                const videos = Array.from(document.querySelectorAll('video'));

                for (let v of videos) {
                    if (v.src && !existingVideos.has(v.src)) {
                        if (v.src.startsWith('blob:') || v.src.includes('video.twimg.com') || v.src.includes('grok.com') || v.src.includes('google') || v.src.includes('googleusercontent')) {
                            console.log('New video detected:', v.src);
                            cleanup();
                            await new Promise(r => setTimeout(r, 2000));
                            resolve(v.src);
                            return;
                        }
                    }
                }

                // Check for Content Moderation / Rate Limit via BROAD Text Scan
                const bodyText = document.body.innerText.toLowerCase();

                // Multi-Language Rate Limit Check
                if (TRANSLATIONS.rateLimit.some(k => bodyText.includes(k))) {
                    console.warn('Rate Limit Detected (Text Scan)!');
                    cleanup();
                    reject(new Error('Rate Limit Reached'));
                    return;
                }

                // Multi-Language Moderation Check
                if (TRANSLATIONS.moderation.some(k => bodyText.includes(k))) {
                    const hints = Array.from(document.querySelectorAll('div, span, p')).filter(el =>
                        el.innerText && TRANSLATIONS.moderation.some(k => el.innerText.toLowerCase().includes(k)) && el.offsetParent !== null
                    );

                    if (hints.length > 0) {
                        console.warn('Content Moderation Detected (Text Scan)!');
                        cleanup();
                        reject(new Error('Content Moderated'));
                        return;
                    }
                }

                // Check for "Broken Eye" Generation Failure icon
                const svgs = Array.from(document.querySelectorAll('svg'));
                const hasBrokenEye = svgs.some(svg => {
                    const rect = svg.getBoundingClientRect();
                    if (rect.width < 40 || rect.height < 40) return false;

                    const paths = Array.from(svg.querySelectorAll('path')).map(p => p.getAttribute('d') || '');

                    const hasSlashPath = paths.some(d => d.includes('M2 2l20 20') || d.includes('m2 2 20 20') || d.includes('M3 3l18 18') || d.includes('m3 3 18 18') || d.includes('L22 22') || d.includes('l18 18'));
                    const isPotentiallyEye = paths.some(d => d.includes('A') || d.includes('a') || d.includes('c') || d.includes('C'));

                    return hasSlashPath && isPotentiallyEye && svg.offsetParent !== null;
                });

                if (hasBrokenEye) {
                    console.warn('Generation Failure Detected (Broken Eye Icon)!');
                    cleanup();
                    reject(new Error('Generation Failed (Broken UI Icon)'));
                    return;
                }
            };

            const observer = new MutationObserver(check);
            observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });
            const poller = setInterval(check, 1000);
            const failTimer = setTimeout(() => {
                cleanup();
                console.error('Timeout waiting for video. Current videos:', Array.from(document.querySelectorAll('video')).map(v => v.src));
                reject(new Error('Timeout waiting for video generation'));
            }, timeoutMs);
        });
    }

    async function waitForImageResponse(existingImages = snapshotImageSources()) {
        console.log('Waiting for new image... Existing image count:', existingImages.size);

        return new Promise((resolve, reject) => {
            const timeoutMs = state.config && state.config.timeout ? state.config.timeout : 120000;
            let resolved = false;

            const cleanup = () => {
                resolved = true;
                observer.disconnect();
                clearInterval(poller);
                clearTimeout(failTimer);
            };

            const isLikelyGeneratedImage = (img) => {
                const src = img.currentSrc || img.src || '';
                if (!src || existingImages.has(src)) return false;
                if (src.startsWith('data:')) return false;
                if (src.includes('profile') || src.includes('avatar')) return false;

                const rect = img.getBoundingClientRect();
                if (rect.width < 120 || rect.height < 120) return false;
                if (!isVisibleElement(img)) return false;

                return src.startsWith('blob:') ||
                    src.includes('googleusercontent') ||
                    src.includes('labs.google') ||
                    src.includes('usercontent') ||
                    src.startsWith('https://');
            };

            const check = () => {
                if (resolved) return;

                const images = Array.from(document.querySelectorAll('img'));
                const generated = images.find(isLikelyGeneratedImage);
                if (generated) {
                    const src = generated.currentSrc || generated.src;
                    console.log('New image detected:', src);
                    cleanup();
                    resolve(src);
                    return;
                }

                const bodyText = document.body.innerText.toLowerCase();
                if (TRANSLATIONS.rateLimit.some(k => bodyText.includes(k))) {
                    cleanup();
                    reject(new Error('Rate Limit Reached'));
                    return;
                }

                if (TRANSLATIONS.moderation.some(k => bodyText.includes(k))) {
                    cleanup();
                    reject(new Error('Content Moderated'));
                }
            };

            const observer = new MutationObserver(check);
            observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });
            const poller = setInterval(check, 1000);
            const failTimer = setTimeout(() => {
                cleanup();
                reject(new Error('Timeout waiting for image generation'));
            }, timeoutMs);
        });
    }

    async function upscaleVideo() {
        await new Promise(r => setTimeout(r, 2000)); // Wait for UI to settle

        // 1. Scope Search to Main Content Area (to avoid Sidebar)
        const mainContent = document.querySelector('main') || document.body;

        // Helper to find button/menuitem by translations
        const findLocalizedBtn = (translationKeys, scope = document) => {
            if (!scope) return null;
            const elements = Array.from(scope.querySelectorAll('button, div[role="button"], div[role="menuitem"], div[role="option"], li, a'));
            return elements.find(el => {
                // Ignore navigation elements, sidebars, and explicitly HISTORY sections
                if (el.closest('nav') || el.closest('[role="navigation"]') || el.closest('aside') || el.closest('[class*="history" i]') || el.closest('[id*="history" i]')) return false;

                // Ignore invisible elements
                if (el.offsetParent === null) return false;

                const svgTitle = el.querySelector('svg title')?.textContent || '';
                const baseContent = (el.innerText || el.ariaLabel || el.title || el.textContent || svgTitle).trim();
                const content = baseContent.toLowerCase();

                // If the text is extremely long, it's probably a prompt/chat message, not a UI button.
                if (baseContent.length > 40) return false;

                // Explicitly EXCLUDE the Imagine/Video toggle button
                if (TRANSLATIONS.imagineMode.some(k => content === k || content.includes(k))) {
                    const isActive = el.classList.contains('active') || el.getAttribute('aria-selected') === 'true';
                    if (isActive || content.length < 15) {
                        return false;
                    }
                }

                const match = translationKeys.find(k => {
                    // special handling for short keywords like "hd" to require word boundaries
                    if (k === 'hd') return content === 'hd' || content.includes(' hd') || content.includes('hd ') || content.includes(' hd ') || content.includes('[hd');
                    return content === k || content.includes(k);
                });

                if (match && !el.disabled) {
                    console.log(`[Upscale Debug] Match found for keys [${translationKeys[0]}...]: "${match}" in "${content}"`);
                    return true;
                }
                return false;
            });
        };

        let upscaleBtn = null;

        // 1. Try finding 'Upscale' directly via translations (maybe it's already visible)
        console.log('Searching for Upscale button directly...');
        upscaleBtn = findLocalizedBtn(TRANSLATIONS.upscale, mainContent);

        if (!upscaleBtn) {
            console.log('Upscale button not found directly. Checking menus...');

            // NEW HEURISTIC: Find the specific "Video Settings" button with the ... SVG or text
            // The user provided the HTML for the exact new button: it contains a specific SVG or the literal characters "..."
            let menuBtns = Array.from(mainContent.querySelectorAll('button, div[role="button"]')).filter(b => {
                // EXPLICITLY ignore anything in the sidebar/history area
                if (b.closest('nav') || b.closest('[role="navigation"]') || b.closest('aside') || b.closest('[class*="history" i]') || b.closest('[id*="history" i]')) return false;

                const text = (b.innerText || b.ariaLabel || b.title || '').toLowerCase();
                if (text.includes('...') || text.includes('…') || TRANSLATIONS.more.some(k => text.includes(k))) return true;

                // Also check for SVG with 3 dots, gear/settings icon
                const svgs = b.querySelectorAll('svg');
                if (svgs.length > 0) {
                    for (let svg of svgs) {
                        const title = (svg.querySelector('title')?.textContent || '').toLowerCase();
                        if (TRANSLATIONS.more.some(k => title.includes(k))) return true;

                        // Check for user-provided specific "More" SVG
                        if (svg.classList.contains('stroke-[2]') && svg.classList.contains('transition-transform')) return true;

                        // Heuristic: Does the SVG have exactly 3 circles?
                        const circles = svg.querySelectorAll('circle');
                        if (circles.length === 3) return true;
                    }
                }
                return false;
            });

            // 1. Force find by the exact SVG classes provided by the user (Bypassing querySelector escaping)
            let exactBtn = null;
            for (const svg of document.querySelectorAll('svg')) {
                if (svg.classList.contains('stroke-[2]') && svg.classList.contains('transition-transform')) {
                    exactBtn = svg.closest('button, div[role="button"]');
                    if (exactBtn && !exactBtn.closest('aside') && !exactBtn.closest('[class*="history" i]')) break;
                }
            }
            if (exactBtn) {
                console.log('[DEBUG] 🎯 Found exact user-provided Video Settings SVG button:', exactBtn);
                menuBtns.unshift(exactBtn);
            }

            // Re-order menus to prioritize the one right next to the submit button (most likely the Video Settings)
            const submitBtn = Array.from(document.querySelectorAll('button')).find(b => {
                if (b.closest('nav') || b.closest('[role="navigation"]') || b.closest('aside')) return false;
                const aria = (b.ariaLabel || b.title || '').toLowerCase();
                return aria.includes('submit') || aria.includes('send') || (b.type === 'submit') || b.querySelector('path[d*="M2 21v-5"]');
            }) || document.querySelector('button[type="submit"]');

            if (submitBtn && submitBtn.parentElement) {
                // Look for any button in the same container as the submit button
                const siblings = Array.from(submitBtn.parentElement.querySelectorAll('button, div[role="button"]'));
                for (const sib of siblings) {
                    if (sib !== submitBtn && !sib.closest('aside')) {
                        console.log('[DEBUG] Found potential Video Settings dropdown near Submit button!');
                        menuBtns = menuBtns.filter(m => m !== sib);
                        menuBtns.unshift(sib);
                    }
                }
            }

            // Additionally try to find by proximity to Edit/Redo if standard more button fails
            if (menuBtns.length === 0) {
                const actionBtn = findLocalizedBtn(TRANSLATIONS.regenerate, mainContent) || findLocalizedBtn(TRANSLATIONS.edit, mainContent);
                if (actionBtn && actionBtn.parentElement) {
                    const siblings = Array.from(actionBtn.parentElement.querySelectorAll('button'));
                    const lastBtn = siblings[siblings.length - 1];
                    if (lastBtn && lastBtn !== actionBtn) {
                        menuBtns.push(lastBtn);
                    }
                }
            }

            // Deduplicate
            menuBtns = [...new Set(menuBtns)];

            console.log(`[DEBUG] Total potential menu buttons found: ${menuBtns.length}`);
            menuBtns.forEach((b, idx) => console.log(`[DEBUG] MenuBtn ${idx}:`, b.outerHTML.substring(0, 150) + '...'));

            for (const menuBtn of menuBtns) {
                console.log('Found potential menu button. Clicking to reveal options...', menuBtn);

                await simulateClick(menuBtn);
                await new Promise(r => setTimeout(r, 1000));

                let isOpen = menuBtn.getAttribute('aria-expanded') === 'true' || menuBtn.getAttribute('data-state') === 'open';
                if (!isOpen) {
                    menuBtn.focus();
                    menuBtn.click();
                    await new Promise(r => setTimeout(r, 1000));
                }

                await new Promise(r => setTimeout(r, 1000));

                // ONLY search within the opened menu/popover (not the whole document)
                let openMenuContainers = Array.from(document.querySelectorAll('[role="menu"], [role="dialog"], [data-radix-popper-content-wrapper], [data-state="open"]')).filter(el => el.tagName !== 'BUTTON');
                const controlledId = menuBtn.getAttribute('aria-controls');
                if (controlledId) {
                    const controlledEl = document.getElementById(controlledId);
                    if (controlledEl) openMenuContainers.push(controlledEl);
                }

                // Remove duplicates and search
                openMenuContainers = [...new Set(openMenuContainers)];

                for (const container of openMenuContainers) {
                    upscaleBtn = findLocalizedBtn(TRANSLATIONS.upscale, container);
                    if (upscaleBtn) break;
                }

                if (upscaleBtn) {
                    console.log('Found Upscale button inside menu!');
                    break;
                } else {
                    // Click again to close before trying the next one
                    await simulateClick(menuBtn);
                    await new Promise(r => setTimeout(r, 500));
                }
            }

            if (!upscaleBtn) {
                console.warn('Could not find Upscale button via any menu strategy.');
                // DIAGNOSTIC DUMP
                console.log('%c --- DIAGNOSTIC DUMP ---', 'color: cyan; font-weight: bold;');
                const likelyToolbar = document.querySelector('button')?.parentElement;
                if (likelyToolbar) {
                    console.log('Sample Toolbar HTML:', likelyToolbar.innerHTML);
                }

                console.warn('Attempting pure legacy fallback for Upscale button...');
                // LEGACY FALLBACK: Just find any button with the word "Upscale" or "Enhance" anywhere on the screen
                const allButtons = Array.from(document.querySelectorAll('button, div[role="button"], div[role="menuitem"], a'));
                upscaleBtn = allButtons.find(b => {
                    const content = (b.innerText || b.ariaLabel || b.textContent || '').toLowerCase();
                    // Basic visible check
                    if (b.offsetWidth === 0 && b.offsetHeight === 0) return false;
                    // Exclude sidebar history
                    if (b.closest('aside') || b.closest('[class*="history" i]')) return false;

                    return TRANSLATIONS.upscale.some(k => {
                        if (k === 'hd') return content === 'hd' || content.includes(' hd ');
                        return content.includes(k);
                    }) && !b.disabled;
                });

                if (upscaleBtn) {
                    console.log('Found Upscale button via pure legacy fallback!', upscaleBtn);
                }
            }
        }

        if (!upscaleBtn) {
            console.warn('Upscale button not found anywhere.');

            // PANIC DUMP: Log all text on screen to see if we missed it or if menu is closed
            console.log('%c --- PANIC DUMP (Visible Text) ---', 'color: red; font-weight: bold;');
            const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
                acceptNode: function (node) {
                    if (!node.parentElement) return NodeFilter.FILTER_REJECT;
                    const style = window.getComputedStyle(node.parentElement);
                    if (style.display === 'none' || style.visibility === 'hidden') return NodeFilter.FILTER_REJECT;
                    return NodeFilter.FILTER_ACCEPT;
                }
            });

            let node;
            const foundText = [];
            while (node = walker.nextNode()) {
                const txt = node.textContent.trim();
                if (txt.length > 2) foundText.push(txt);
            }
            console.log('Visible Text dump:', foundText);
            console.log('Searching for matches in dump:', foundText.filter(t => TRANSLATIONS.upscale.some(k => t.toLowerCase().includes(k))));

            throw new Error('Upscale button not found.');
        }

        console.log('Found Upscale button. Clicking...');
        await simulateClick(upscaleBtn);

        // Wait for the NEW video
        console.log('Waiting for upscaled video generation...');
        return waitForVideoResponse();
    }

    async function handleABTest() {
        // Wait briefly for UI to potentially show A/B test (Skip button)
        await new Promise(r => setTimeout(r, 2000));

        const findSkipBtn = () => {
            const buttons = Array.from(document.querySelectorAll('button'));
            return buttons.find(b => {
                const text = (b.innerText || b.ariaLabel || '').toLowerCase();
                return TRANSLATIONS.skip.some(k => text.includes(k)) && !b.disabled;
            });
        };

        const skipBtn = findSkipBtn();

        if (skipBtn) {
            console.log('A/B Test detected (Skip button found).');

            if (state.config.autoSkip) {
                console.log('Auto-Skip enabled. Clicking Skip...');
                await simulateClick(skipBtn);
                // Wait for skip to process
                await new Promise(r => setTimeout(r, 2000));

                // Do NOT wait for a new video. The video is likely already there (the one we just generated).
                // Returning null keeps the previously detected videoUrl in processSegment.
                return null;
            } else {
                console.log('Auto-Skip disabled. Waiting for user selection...');
                // Poll until Skip button is GONE (meaning user selected something)
                return new Promise((resolve) => {
                    const check = setInterval(async () => {
                        if (!findSkipBtn()) {
                            clearInterval(check);
                            console.log('User selection detected (Skip button gone). Resuming...');
                            await new Promise(r => setTimeout(r, 1000));
                            // Use whatever video is now current
                            const videoUrl = await waitForVideoResponse();
                            resolve(videoUrl);
                        }
                    }, 1000);
                });
            }
        }

        return null; // No A/B test detected
    }

    async function extractLastFrame(videoUrl) {
        console.log('Fetching video data via background script to bypass CORS...');
        const dataUrl = await new Promise((resolve, reject) => {
            chrome.runtime.sendMessage({
                action: 'FETCH_VIDEO_AS_DATA_URL',
                payload: { url: videoUrl }
            }, (response) => {
                if (chrome.runtime.lastError) return reject(chrome.runtime.lastError);
                if (response && response.success) resolve(response.dataUrl);
                else reject(new Error(response?.error || 'Unknown background fetch error'));
            });
        });

        const blob = dataURItoBlob(dataUrl);
        const objectUrl = URL.createObjectURL(blob);
        const video = document.createElement('video');
        video.muted = true;
        video.autoplay = false;

        return new Promise((resolve, reject) => {
            video.onloadedmetadata = async () => {
                try {
                    const time = Math.max(0, video.duration - 0.1);
                    video.currentTime = time;
                    await new Promise(r => video.onseeked = r);

                    const canvas = document.createElement('canvas');
                    canvas.width = video.videoWidth;
                    canvas.height = video.videoHeight;
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(video, 0, 0);

                    canvas.toBlob(b => {
                        URL.revokeObjectURL(objectUrl);
                        video.remove();
                        resolve(b);
                    }, 'image/jpeg', 0.95);

                } catch (e) {
                    URL.revokeObjectURL(objectUrl);
                    reject(e);
                }
            };
            video.onerror = (e) => {
                URL.revokeObjectURL(objectUrl);
                reject(new Error('Video load error'));
            };
            video.src = objectUrl;
        });
    }

    // --- Dashboard UI ---
    class Dashboard {
        constructor() {
            const existing = document.getElementById('grok-loop-dashboard');
            if (existing) existing.remove();

            this.root = createEl('div', '');
            this.root.id = 'grok-loop-dashboard';
            this.isDismissed = false;
            this.render();

            const append = () => {
                document.body.appendChild(this.root);
                console.log('Dashboard appended to body.');
            };

            if (document.body) {
                append();
            } else {
                window.addEventListener('DOMContentLoaded', append);
            }

            // Init visibility from storage
            chrome.storage.local.get(['grokLoopConfig'], (res) => {
                const cfg = res.grokLoopConfig || {};
                console.log('[Content] Dashboard checking storage. Show?', cfg.showDashboard);

                // Strict check: Only hide if explicitly false
                if (cfg.showDashboard === false) {
                    this.setVisibility(false);
                } else {
                    // Default is visible (flex)
                }
            });
        }

        setVisibility(visible) {
            if (this.root) {
                this.isDismissed = !visible;
                this.root.style.display = visible ? '' : 'none';
            }
        }

        render() {
            this.root.innerHTML = '';

            // Header
            const header = createEl('div', 'dashboard-header');
            header.style.display = 'flex';
            header.style.justifyContent = 'space-between';
            header.style.alignItems = 'center';
            header.appendChild(createEl('h3', '', 'Flow Loop'));

            // Drag Logic (Simplified for readability in replace)
            let isDragging = false;
            let currentX, currentY, initialX, initialY;
            let xOffset = 0, yOffset = 0;

            header.onmousedown = (e) => {
                if (e.target.tagName === 'BUTTON' || e.target.tagName === 'INPUT') return; // Don't drag on controls
                initialX = e.clientX - xOffset;
                initialY = e.clientY - yOffset;
                isDragging = true;
            };

            document.addEventListener('mousemove', (e) => {
                if (isDragging) {
                    e.preventDefault();
                    currentX = e.clientX - initialX;
                    currentY = e.clientY - initialY;
                    xOffset = currentX;
                    yOffset = currentY;
                    this.root.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
                }
            });

            document.addEventListener('mouseup', () => { isDragging = false; });

            // Controls Container
            const controls = createEl('div', 'dashboard-controls');
            controls.style.display = 'flex';
            controls.style.gap = '8px';

            // Settings Button
            const settingsBtn = createEl('button', 'icon-btn', '⚙');
            settingsBtn.title = 'Settings';
            settingsBtn.onclick = () => {
                const panel = this.root.querySelector('.settings-panel');
                if (panel) {
                    panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
                }
            };
            controls.appendChild(settingsBtn);

            // Collapse Button
            const collapseBtn = createEl('button', 'icon-btn', '⇄');
            collapseBtn.title = 'Collapse/Expand';
            collapseBtn.onclick = () => {
                this.root.classList.toggle('collapsed');
                if (this.root.classList.contains('collapsed')) {
                    this.root.style.transform = '';
                    xOffset = 0; yOffset = 0;
                }
            };
            controls.appendChild(collapseBtn);

            const closeBtn = createEl('button', 'icon-btn close-btn', '×');
            closeBtn.title = 'Close Dashboard';
            closeBtn.onclick = () => {
                this.isDismissed = true;
                this.root.style.display = 'none';
                chrome.storage.local.get(['grokLoopConfig'], (res) => {
                    const cfg = res.grokLoopConfig || {};
                    cfg.showDashboard = false;
                    chrome.storage.local.set({ 'grokLoopConfig': cfg });
                });
            };
            controls.appendChild(closeBtn);

            header.appendChild(controls);
            this.root.appendChild(header);

            // Settings Panel
            const settingsPanel = createEl('div', 'settings-panel');
            settingsPanel.style.display = 'none';
            settingsPanel.style.padding = '10px';
            settingsPanel.style.background = 'rgba(0,0,0,0.3)';
            settingsPanel.style.borderBottom = '1px solid rgba(255,255,255,0.1)';
            settingsPanel.style.fontSize = '12px';

            // Option: Strict Mode
            const strictRow = createEl('div', 'setting-row');
            strictRow.style.display = 'flex';
            strictRow.style.alignItems = 'center';
            strictRow.style.gap = '8px';

            const strictCb = createEl('input', '');
            strictCb.type = 'checkbox';
            strictCb.id = 'setting-strict-mode';
            strictCb.checked = state.config.strictMode || false;

            strictCb.onchange = (e) => {
                state.config.strictMode = e.target.checked;
                console.log('Strict Mode toggled:', state.config.strictMode);
                // Save to storage
                chrome.storage.local.get(['grokLoopConfig'], (res) => {
                    const cfg = res.grokLoopConfig || {};
                    cfg.strictMode = state.config.strictMode;
                    chrome.storage.local.set({ 'grokLoopConfig': cfg });
                });
            };

            const strictLabel = createEl('label', '', 'Strict Enter Mode (No Fallback)');
            strictLabel.htmlFor = 'setting-strict-mode';
            strictLabel.title = "If enabled, forces use of Enter key purely. If disabled (default), tries button click first.";

            strictRow.appendChild(strictCb);
            strictRow.appendChild(strictLabel);
            settingsPanel.appendChild(strictRow);

            // Option: Skip on Moderation
            const skipModRow = createEl('div', 'setting-row');
            skipModRow.style.display = 'flex';
            skipModRow.style.alignItems = 'center';
            skipModRow.style.gap = '8px';
            skipModRow.style.marginTop = '4px';

            const skipModCb = createEl('input', '');
            skipModCb.type = 'checkbox';
            skipModCb.id = 'setting-skip-mod';
            skipModCb.checked = state.config.skipOnModeration || false;

            skipModCb.onchange = (e) => {
                state.config.skipOnModeration = e.target.checked;
                console.log('Skip on Moderation toggled:', state.config.skipOnModeration);
                chrome.storage.local.get(['grokLoopConfig'], (res) => {
                    const cfg = res.grokLoopConfig || {};
                    cfg.skipOnModeration = state.config.skipOnModeration;
                    chrome.storage.local.set({ 'grokLoopConfig': cfg });
                });
            };

            const skipModLabel = createEl('label', '', 'Skip on Moderation Failure');
            skipModLabel.htmlFor = 'setting-skip-mod';
            skipModLabel.title = "If enabled, heavily moderated segments will be marked as 'error' and skipped instead of pausing the workflow.";

            skipModRow.appendChild(skipModCb);
            skipModRow.appendChild(skipModLabel);
            settingsPanel.appendChild(skipModRow);

            this.root.appendChild(settingsPanel);


            // List
            const list = createEl('div', 'segments-list');
            if (state.segments.length === 0) {
                const empty = createEl('div', 'segment-info', 'Ready to start...');
                empty.style.padding = '10px';
                list.appendChild(empty);
            } else {
                state.segments.forEach((seg, index) => {
                    const card = createEl('div', `segment-card ${seg.status} ${index === state.currentSegmentIndex ? 'active' : ''}`);

                    const info = createEl('div', 'segment-info');
                    info.textContent = `Segment ${index + 1} • ${seg.status.toUpperCase()}${seg.phase ? ` · ${seg.phase}` : ''}`;
                    card.appendChild(info);

                    const prompt = createEl('div', 'segment-prompt', seg.prompt);
                    card.appendChild(prompt);

                    if (seg.errorMessage) {
                        const errorDetail = createEl('div', 'segment-error-detail', seg.errorMessage);
                        card.appendChild(errorDetail);
                    }

                    if (seg.inputImage || seg.videoUrl || seg.imageUrl) {
                        const mediaContainer = createEl('div', 'segment-media');
                        if (seg.videoUrl) {
                            const video = createEl('video', 'preview-video');
                            video.src = seg.videoUrl;
                            video.controls = true;
                            video.muted = true;
                            mediaContainer.appendChild(video);
                        } else if (seg.imageUrl) {
                            const image = createEl('img', 'preview-image');
                            image.src = seg.imageUrl;
                            image.style.width = '100%';
                            image.style.borderRadius = '4px';
                            mediaContainer.appendChild(image);
                        }
                        card.appendChild(mediaContainer);
                    }

                    const actions = createEl('div', 'segment-actions');
                    if (seg.videoUrl || seg.imageUrl) {
                        const dlBtn = createEl('button', 'action-btn secondary', '⬇');
                        dlBtn.title = 'Download Result';
                        dlBtn.style.fontSize = '14px';
                        dlBtn.style.padding = '2px 6px';
                        dlBtn.onclick = () => window.LoopManager.downloadSegment(index);
                        actions.appendChild(dlBtn);
                    }
                    if (seg.status !== 'working') {
                        // Icon Button for Regen
                        const regenBtn = createEl('button', 'action-btn', '↻');
                        regenBtn.title = `Regenerate Scene ${index + 1}`;
                        regenBtn.style.fontSize = '14px';
                        regenBtn.style.padding = '2px 6px';

                        regenBtn.onclick = () => {
                            // "Act similar to the pop up to allow user to regen a scene or all the scenes after"
                            if (confirm(`Regenerate Scene ${index + 1}?\n\n• OK: Regenerate this scene AND cascaded updates for subsequent scenes.\n• Cancel: Abort.`)) {
                                window.LoopManager.regenerateSegment(index);
                            }
                        };
                        actions.appendChild(regenBtn);
                    }
                    card.appendChild(actions);

                    list.appendChild(card);
                });
            }
            this.root.appendChild(list);

            // Status Bar
            const status = createEl('div', 'status-bar');
            status.style.display = 'flex';
            status.style.justifyContent = 'space-between';
            status.style.alignItems = 'center';
            status.style.gap = '8px';

            const statusText = createEl('span', '', state.isRunning ? 'Running...' : 'Paused/Idle');
            status.appendChild(statusText);

            if (state.segments.length > 0) {
                const pauseBtn = createEl('button', 'action-btn', state.isRunning ? 'Pause' : 'Resume');
                pauseBtn.style.padding = '4px 8px';
                pauseBtn.style.fontSize = '12px';
                pauseBtn.onclick = () => window.LoopManager.togglePause();
                status.appendChild(pauseBtn);
            }

            this.root.appendChild(status);
        }

        update() {
            this.render();
            if (this.isDismissed || state.config.showDashboard === false) {
                this.root.style.display = 'none';
            }
            // Broadcast state to Popup
            try {
                chrome.runtime.sendMessage({
                    action: 'LOOP_STATE_UPDATE',
                    payload: {
                        isRunning: state.isRunning,
                        currentSegmentIndex: state.currentSegmentIndex,
                        segments: state.segments.map(s => ({
                            prompt: s.prompt,
                            status: s.status,
                            phase: s.phase,
                            errorMessage: s.errorMessage,
                            videoUrl: s.videoUrl,
                            imageUrl: s.imageUrl
                        }))
                    }
                }).catch(() => {
                    // Popup likely closed, ignore error
                });
            } catch (e) { }
        }
    }

    // --- Loop Manager ---
    window.LoopManager = {
        dashboard: null,

        init() {
            this.dashboard = new Dashboard();
            console.log('LoopManager initialized dashboard');
        },

        async start(payload) {
            console.log('LoopManager starting...', payload);
            if (state.isRunning) return;

            await setAutomationZoom(0.5);

            // Fetch images from storage since they are no longer in payload due to 64MiB limit
            let storedScenes = [];
            let storedGlobalImageUrl = null;
            try {
                const result = await chrome.storage.local.get(['grokLoopScenes', 'grokLoopImage']);
                storedScenes = result.grokLoopScenes || [];
                if (result.grokLoopImage) {
                    storedGlobalImageUrl = typeof result.grokLoopImage === 'string'
                        ? result.grokLoopImage
                        : result.grokLoopImage.dataUrl;
                }
            } catch (err) {
                console.error('Error fetching images from storage', err);
            }

            state.config = {
                ...state.config, // Preserve existing (like storage loaded debug flags)
                timeout: (payload.timeout || 30) * 1000,
                maxDelay: payload.maxDelay || 15,
                retryLimit: payload.retryLimit !== undefined ? payload.retryLimit : 2,
                upscale: payload.upscale,
                autoDownload: payload.autoDownload,
                autoSkip: payload.autoSkip,
                reuseInitialImage: payload.reuseInitialImage,
                pauseOnModeration: payload.pauseOnModeration,
                showDebugLogs: payload.showDebugLogs !== undefined ? payload.showDebugLogs : state.config.showDebugLogs,
                showDashboard: payload.showDashboard !== undefined ? payload.showDashboard : state.config.showDashboard,
                moderationRetryLimit: payload.moderationRetryLimit || 2,
                outputMode: payload.outputMode || 'video',
                generationMode: payload.generationMode || 'mix',
                aspectRatio: payload.aspectRatio || '16:9',
                generationCount: payload.generationCount || 2,
                flowModel: payload.flowModel || '',
                flowDuration: payload.flowDuration || '',
                initialImage: payload.hasInitialImage && storedGlobalImageUrl ? dataURItoBlob(storedGlobalImageUrl) : (payload.initialImage ? dataURItoBlob(payload.initialImage) : null)
            };

            // Map Payload scenes to Segments (Convert DataURLs to Blobs)
            state.segments = payload.scenes ? payload.scenes.map((s, i) => {
                let imgDataUrl = s.inputImage || null; // Fallback if older payload format sent it
                if (s.hasImage && !imgDataUrl && storedScenes[i] && storedScenes[i].image) {
                    imgDataUrl = storedScenes[i].image.dataUrl;
                }
                return {
                    id: i,
                    prompt: s.prompt,
                    inputImage: imgDataUrl ? dataURItoBlob(imgDataUrl) : null,
                    videoUrl: null,
                    imageUrl: null,
                    phase: null,
                    status: 'pending'
                };
            }) : payload.prompts.map((p, i) => ({ // Fallback for legacy calls
                id: i,
                prompt: p,
                inputImage: null,
                videoUrl: null,
                imageUrl: null,
                phase: null,
                status: 'pending'
            }));

            // Handle Scene 1 Fallback if no specific input image but global exists (and NOT reuse, to behave like legacy "Start with Image")
            // Actually, processSegment handles this via state.config.initialImage logic. 
            // But strict "Scene 1 Only" logic usually implies Scene 1 gets it explicitly.
            if (!state.config.reuseInitialImage && state.config.initialImage && !state.segments[0].inputImage) {
                state.segments[0].inputImage = state.config.initialImage;
            }

            // REMOVED: Legacy Loop Expansion (was causing crash)

            // Clear extracted frames from previous runs
            chrome.storage.local.remove('grokLoopExtractedFrames');

            state.isRunning = true;
            state.currentSegmentIndex = 0;
            this.dashboard.update();

            // Respect user preference for dashboard visibility
            // Default to true if undefined (for back-compat), but popup sends it now.
            const shouldShow = (state.config.showDashboard !== false);
            this.dashboard.setVisibility(shouldShow);

            await this.processQueue();
        },

        async restore(savedState) {
            console.log('Restoring loop state...', savedState);
            state.segments = savedState.segments;
            state.currentSegmentIndex = savedState.currentSegmentIndex;
            state.config = savedState.config;
            state.isRunning = true;

            if (state.currentSegmentIndex >= 0 && state.currentSegmentIndex < state.segments.length) {
                const seg = state.segments[state.currentSegmentIndex];
                if (seg.status === 'working' || seg.status === 'error') {
                    seg.status = 'pending';
                }
            }

            this.dashboard.update();
            if (this.dashboard.root.style.display === 'none') {
                this.dashboard.root.style.display = 'flex';
            }

            await this.processQueue();
        },

        saveState() {
            const segmentsToSave = state.segments.map(s => ({
                id: s.id,
                prompt: s.prompt,
                videoUrl: s.videoUrl,
                imageUrl: s.imageUrl,
                status: s.status,
                inputImage: null
            }));

            const savePayload = {
                segments: segmentsToSave,
                currentSegmentIndex: state.currentSegmentIndex,
                config: state.config
            };

            chrome.storage.local.set({ 'grokLoopState': savePayload });
        },

        async togglePause(shouldResume, resumePayload) {
            // Default to toggle if no argument provided (e.g. from UI button)
            if (shouldResume === undefined) shouldResume = !state.isRunning;

            state.isRunning = shouldResume;

            if (shouldResume) {
                console.log('Resuming loop...');

                // Merge Payload Updates (if provided)
                if (resumePayload && resumePayload.scenes) {
                    console.log('Merging updated scenes from Resume payload...');

                    let storedScenes = [];
                    try {
                        const result = await chrome.storage.local.get(['grokLoopScenes']);
                        storedScenes = result.grokLoopScenes || [];
                    } catch (err) {
                        console.error('Error fetching images for resume', err);
                    }

                    // 1. Update Existing Segments
                    resumePayload.scenes.forEach((updatedScene, i) => {
                        let imgDataUrl = null;
                        if (updatedScene.hasImage && storedScenes[i] && storedScenes[i].image) {
                            imgDataUrl = storedScenes[i].image.dataUrl;
                        } else if (updatedScene.inputImage) {
                            imgDataUrl = updatedScene.inputImage; // Fallback legacy
                        }

                        // If this is an existing segment
                        if (i < state.segments.length) {
                            // Only update future or current segments. Don't touch history.
                            if (i >= state.currentSegmentIndex && state.currentSegmentIndex !== -1) {
                                state.segments[i].prompt = updatedScene.prompt;
                                if (updatedScene.hasImage !== undefined || updatedScene.inputImage !== undefined) {
                                    if (typeof imgDataUrl === 'string' && imgDataUrl.startsWith('data:')) {
                                        state.segments[i].inputImage = dataURItoBlob(imgDataUrl);
                                    } else {
                                        state.segments[i].inputImage = imgDataUrl;
                                    }
                                }
                            }
                        } else {
                            // 2. Append New Segments
                            console.log(`Appending new scene ${i + 1} from Resume payload...`);
                            const newSeg = {
                                id: i,
                                prompt: updatedScene.prompt,
                                inputImage: imgDataUrl ? (typeof imgDataUrl === 'string' && imgDataUrl.startsWith('data:') ? dataURItoBlob(imgDataUrl) : imgDataUrl) : null,
                                videoUrl: null,
                                imageUrl: null,
                                status: 'pending'
                            };
                            state.segments.push(newSeg);
                        }
                    });

                    // 3. Handle Resume Logic (If we were finished but now have more work)
                    if (state.currentSegmentIndex === -1 || (state.currentSegmentIndex >= state.segments.length - 1 && ['done', 'error'].some(s => state.segments[state.segments.length - 1].status.includes(s)))) {
                        // Find the first pending segment
                        let connectionPoint = state.segments.findIndex(s => s.status === 'pending');

                        // If no pending, look for errors to retry
                        if (connectionPoint === -1) {
                            const firstError = state.segments.findIndex(s => s.status.includes('error'));
                            if (firstError !== -1) {
                                console.log('Resume: No pending segments. Retrying errors...');
                                // Reset errors to pending
                                state.segments.forEach(s => {
                                    if (s.status.includes('error')) s.status = 'pending';
                                });
                                connectionPoint = firstError;
                            }
                        }

                        // If still no connection point (all done), Restart Loop?
                        if (connectionPoint === -1 && state.segments.length > 0) {
                            console.log('Resume: All done. Restarting loop from scratch...');
                            state.segments.forEach(s => {
                                s.status = 'pending';
                                s.videoUrl = null;
                                s.imageUrl = null;
                                s.inputImage = null; // Clear generated images? Optional. 
                                // Probably safer to NOT clear inputImage if it was custom.
                                // But if it was extracted, maybe we should? 
                                // Let's keep specific resetting minimal. 
                                // regenerateSegment resets inputImage only if cascaded.
                            });
                            connectionPoint = 0;
                        }

                        if (connectionPoint !== -1) {
                            console.log(`Resume requested on finished/stopped loop. Restarting queue at ${connectionPoint}...`);
                            state.currentSegmentIndex = connectionPoint;
                        }
                    }
                }

                this.dashboard.update();

                // If we were stuck in a loop/delay, state.isRunning=true will unlock it.
                // If we were effectively stopped, we might need to kick processQueue?
                // But loop is usually:
                // while(state.isRunning) { ... }
                // If we set isRunning=false, the loop exits `break`.
                // So we DO need to re-trigger `processQueue` if it fully stopped.

                // Check if loop is active
                // A simple way is to check if we are 'working'

                // Actually, if we Pause, the `start()` loop breaks (line 917: `if (!state.isRunning) break;`).
                // So valid Resume must restart the queue from current index.
                this.processQueue();
            } else {
                console.log('Pausing loop...');
                this.dashboard.update();
                // The running loop will hit `if (!state.isRunning)` and break.
            }
        },


        async waitForVideoInputState() {
            // Wait for the UI to recognize the image upload
            console.log('Waiting for image upload to process (Looking for Placeholder/Button)...');

            // Allow up to 20 seconds for upload processing
            for (let i = 0; i < 40; i++) {
                // 1. Placeholder Check (Targeted)
                const inputs = Array.from(document.querySelectorAll('textarea, input[type="text"]'));
                const foundPlaceholder = inputs.some(el => {
                    const ph = (el.getAttribute('placeholder') || el.innerText || '').toLowerCase();
                    return ph.includes('type to customize') || ph.includes('type to imagine') || ph.includes('customize video') || ph.includes('imagin');
                });

                // 2. Button State Check (Backup)
                const makeBtn = Array.from(document.querySelectorAll('button')).find(b => {
                    const text = (b.innerText || '').toLowerCase();
                    return TRANSLATIONS.makeVideo.some(k => text.includes(k)) && !b.disabled && !b.classList.contains('disabled');
                });

                if (foundPlaceholder || makeBtn) {
                    console.log('Upload success confirmed.');
                    await new Promise(r => setTimeout(r, 1000)); // Safety cooldown
                    return;
                }
                await new Promise(r => setTimeout(r, 500));
            }

            console.warn('Timed out waiting for upload indicator.');
            throw new Error('Image Upload Failed (Timeout)');
        },

        async processQueue() {
            for (let i = state.currentSegmentIndex; i < state.segments.length; i++) {
                state.currentSegmentIndex = i;

                if (!state.isRunning) {
                    console.log('Loop paused.');
                    this.saveState();
                    this.dashboard.update();
                    break;
                }

                if (state.segments[i].status === 'done') continue;



                if (!state.isRunning) {
                    console.log('Loop paused during delay.');
                    this.saveState();
                    this.dashboard.update();
                    break;
                }

                try {
                    await this.processSegment(i);
                } catch (err) {
                    console.error('Loop Error (Stopped):', err);
                    state.isRunning = false;
                    // Ensure status shows error in UI
                    if (!state.segments[i].status.includes('error') && !state.segments[i].status.includes('paused')) {
                        state.segments[i].status = 'error';
                    }
                    this.dashboard.update();
                    this.saveState();
                    break;
                }

                // Pause After Scene (Step Mode)
                if (state.config.pauseAfterScene && state.isRunning) {
                    console.log('Pause After Scene active. Pausing loop...');
                    state.isRunning = false;
                    this.dashboard.update(); // Broadcast "Paused" state
                }

                this.saveState();

                if (!state.isRunning) break;
            }

            if (state.currentSegmentIndex >= state.segments.length - 1) {
                const lastSeg = state.segments[state.segments.length - 1];
                if (lastSeg.status === 'done' || lastSeg.status.includes('error')) {
                    state.isRunning = false;
                    state.currentSegmentIndex = -1;
                    this.dashboard.update();
                    chrome.storage.local.remove('grokLoopState');
                    console.log('Loop finished. State cleared.');
                }
            }
        },

        setSegmentPhase(seg, phase) {
            seg.phase = phase;
            console.log(`[Segment ${seg.id + 1}] ${phase}`);
            this.dashboard.update();
        },

        hasConfiguredImageInput(seg, index) {
            const isFirst = index === 0;
            return !!seg.inputImage ||
                !!(state.config.reuseInitialImage && state.config.initialImage) ||
                !!(isFirst && state.config.initialImage);
        },

        getPipelineType(seg, index) {
            const outputMode = state.config.outputMode === 'image' ? 'image' : 'video';
            const hasImageInput = this.hasConfiguredImageInput(seg, index);

            if (outputMode === 'image') {
                return hasImageInput ? 'image-to-image' : 'text-to-image';
            }

            return hasImageInput || index > 0 ? 'image-to-video' : 'text-to-video';
        },

        async ensureMainComposeView() {
            // If we are on an individual post from a previous segment, exit to the main compose view.
            if (!window.location.pathname.includes('/post/')) return;

            console.log('Currently in Post View. Navigating back to main compose screen...');
            window.history.back();
            await new Promise(r => setTimeout(r, 2000));

            if (!window.location.pathname.includes('/post/')) return;

            console.log('Still in Post View. Attempting UI fallback click...');
            const buttons = Array.from(document.querySelectorAll('button'));
            const closeButton = buttons.find(b => {
                const label = (b.ariaLabel || b.title || '').toLowerCase();
                return label.includes('back') || TRANSLATIONS.remove.some(k => label.includes(k));
            });

            if (closeButton) {
                closeButton.click();
                await new Promise(r => setTimeout(r, 1500));
            }
        },

        async prepareFlowForSegment() {
            await this.ensureMainComposeView();
            await clearInputAttachments();
            await flowStepDelay('clearing input state');
            await ensureFlowAgentDisabled();
            await flowStepDelay('checking Agent mode');
            await configureFlowGenerationPanel(state.config);
            await flowStepDelay('applying generation settings');
        },

        async ensureVideoChainInput(index) {
            const seg = state.segments[index];
            if (seg.inputImage || index === 0 || state.config.reuseInitialImage) return;

            const prevSeg = state.segments[index - 1];
            if (!prevSeg?.videoUrl) {
                throw new Error(`Previous segment ${index} has no output video to chain from.`);
            }

            console.log(`Extracting last frame from Segment ${index} (Late Extract)...`);
            const extractedBlob = await extractLastFrame(prevSeg.videoUrl);
            seg.inputImage = extractedBlob;
            blobToBase64(extractedBlob).then(b64 => {
                chrome.storage.local.get(['grokLoopExtractedFrames'], (res) => {
                    const frames = res.grokLoopExtractedFrames || {};
                    frames[index] = b64;
                    chrome.storage.local.set({ grokLoopExtractedFrames: frames });
                });
            });
        },

        resolveImageInput(seg, index, { allowVideoFallback = false } = {}) {
            const isFirst = index === 0;
            const reuseImage = state.config.reuseInitialImage;
            let imageToUpload = seg.inputImage;

            if (!imageToUpload) {
                if (reuseImage && state.config.initialImage) {
                    imageToUpload = state.config.initialImage;
                    console.log('[Debug-Image] Selected: Global initial image (Reuse ON)');
                } else if (isFirst && state.config.initialImage) {
                    imageToUpload = state.config.initialImage;
                    console.log('[Debug-Image] Selected: Global initial image (First Segment)');
                } else if (allowVideoFallback && index > 0 && state.lastGeneratedImage) {
                    imageToUpload = state.lastGeneratedImage;
                    console.log('[Debug-Image] Selected: Last generated frame (Video fallback, Index > 0)');
                } else {
                    console.log(`[Debug-Image] Selected: NULL. (Index: ${index}, LastGen: ${!!state.lastGeneratedImage}, ConfigInit: ${!!state.config.initialImage})`);
                }
            } else {
                console.log('[Debug-Image] Selected: Pre-defined input image (Custom or Extracted)');
            }

            return imageToUpload;
        },

        async uploadPipelineImage(imageToUpload, index) {
            if (!imageToUpload) {
                console.log('No input image found for this segment. Proceeding text-only (or starting fresh)...');
                await flowStepDelay('text-only setup');
                return;
            }

            console.log(`Uploading input image for Segment ${index + 1}...`);
            const base64 = await blobToBase64(imageToUpload);
            await uploadImageToGrok(base64);
            await this.waitForVideoInputState();
            await flowStepDelay('uploading input image');
        },

        buildFinalPrompt(seg) {
            let finalPrompt = seg.prompt || '';
            if (state.config.globalPrompt && state.config.globalPrompt.trim().length > 0) {
                const suffix = state.config.globalPrompt.trim();
                finalPrompt = finalPrompt ? `${finalPrompt} ${suffix}` : suffix;
                console.log(`Applied Global Suffix: "${suffix}" -> Final: "${finalPrompt}"`);
            }
            return finalPrompt;
        },

        async submitPromptAndCapture(finalPrompt, index) {
            console.log(`Sending prompt for Segment ${index + 1}...`);
            await flowStepDelay('preparing to submit prompt');
            const existingVideosBeforeSubmit = snapshotVideoSources();
            const existingImagesBeforeSubmit = snapshotImageSources();
            await sendPromptToGrok(finalPrompt);
            return { existingVideosBeforeSubmit, existingImagesBeforeSubmit };
        },

        async waitForImagePipelineResult(existingImagesBeforeSubmit) {
            return waitForImageResponse(existingImagesBeforeSubmit);
        },

        async waitForVideoPipelineResult(existingVideosBeforeSubmit) {
            let videoUrl = await waitForVideoResponse(existingVideosBeforeSubmit);

            const abVideoUrl = await handleABTest();
            if (abVideoUrl) videoUrl = abVideoUrl;

            if (state.config.upscale) {
                try {
                    console.log('Upscaling requested. Looking for Upscale button...');
                    const upscaledUrl = await upscaleVideo();
                    if (upscaledUrl) {
                        console.log('Upscale successful. Replacing video URL.');
                        videoUrl = upscaledUrl;
                    }
                } catch (upscaleErr) {
                    console.warn('Upscaling failed (skipping, using original):', upscaleErr);
                }
            }

            return videoUrl;
        },

        async runTextToImagePipeline(seg, index) {
            console.log(`[Pipeline] text-to-image for Segment ${index + 1}`);
            this.setSegmentPhase(seg, 'preparing Flow');
            await this.prepareFlowForSegment();
            this.setSegmentPhase(seg, 'text-only setup');
            await this.uploadPipelineImage(null, index);
            const finalPrompt = this.buildFinalPrompt(seg);
            this.setSegmentPhase(seg, 'submitting prompt');
            const { existingImagesBeforeSubmit } = await this.submitPromptAndCapture(finalPrompt, index);
            this.setSegmentPhase(seg, 'waiting for image result');
            return { imageUrl: await this.waitForImagePipelineResult(existingImagesBeforeSubmit), videoUrl: null };
        },

        async runImageToImagePipeline(seg, index) {
            console.log(`[Pipeline] image-to-image for Segment ${index + 1}`);
            this.setSegmentPhase(seg, 'preparing Flow');
            await this.prepareFlowForSegment();
            this.setSegmentPhase(seg, 'resolving input image');
            const imageToUpload = this.resolveImageInput(seg, index);
            this.setSegmentPhase(seg, 'uploading input image');
            await this.uploadPipelineImage(imageToUpload, index);
            const finalPrompt = this.buildFinalPrompt(seg);
            this.setSegmentPhase(seg, 'submitting prompt');
            const { existingImagesBeforeSubmit } = await this.submitPromptAndCapture(finalPrompt, index);
            this.setSegmentPhase(seg, 'waiting for image result');
            return { imageUrl: await this.waitForImagePipelineResult(existingImagesBeforeSubmit), videoUrl: null };
        },

        async runTextToVideoPipeline(seg, index) {
            console.log(`[Pipeline] text-to-video for Segment ${index + 1}`);
            this.setSegmentPhase(seg, 'preparing Flow');
            await this.prepareFlowForSegment();
            this.setSegmentPhase(seg, 'text-only setup');
            await this.uploadPipelineImage(null, index);
            const finalPrompt = this.buildFinalPrompt(seg);
            this.setSegmentPhase(seg, 'submitting prompt');
            const { existingVideosBeforeSubmit } = await this.submitPromptAndCapture(finalPrompt, index);
            this.setSegmentPhase(seg, 'waiting for video result');
            const videoUrl = await this.waitForVideoPipelineResult(existingVideosBeforeSubmit);
            this.setSegmentPhase(seg, 'preparing next frame');
            await this.proactivelyPrepareNextVideoFrame(videoUrl, index);
            return { videoUrl, imageUrl: null };
        },

        async runImageToVideoPipeline(seg, index) {
            console.log(`[Pipeline] image-to-video for Segment ${index + 1}`);
            this.setSegmentPhase(seg, 'preparing Flow');
            await this.prepareFlowForSegment();
            this.setSegmentPhase(seg, 'resolving video input frame');
            await this.ensureVideoChainInput(index);
            const imageToUpload = this.resolveImageInput(seg, index, { allowVideoFallback: true });
            this.setSegmentPhase(seg, 'uploading input image');
            await this.uploadPipelineImage(imageToUpload, index);
            const finalPrompt = this.buildFinalPrompt(seg);
            this.setSegmentPhase(seg, 'submitting prompt');
            const { existingVideosBeforeSubmit } = await this.submitPromptAndCapture(finalPrompt, index);
            this.setSegmentPhase(seg, 'waiting for video result');
            const videoUrl = await this.waitForVideoPipelineResult(existingVideosBeforeSubmit);
            this.setSegmentPhase(seg, 'preparing next frame');
            await this.proactivelyPrepareNextVideoFrame(videoUrl, index);
            return { videoUrl, imageUrl: null };
        },

        async proactivelyPrepareNextVideoFrame(videoUrl, index) {
            if (state.config.outputMode === 'image' || index + 1 >= state.segments.length || state.config.reuseInitialImage) return;

            const nextSeg = state.segments[index + 1];

            if (!nextSeg.inputImage) {
                console.log(`Proactively extracting frame for Segment ${index + 2}...`);

                let extraAttempts = 3;
                let extractSuccess = false;

                while (extraAttempts > 0 && !extractSuccess) {
                    try {
                        const nextFrame = await extractLastFrame(videoUrl);
                        nextSeg.inputImage = nextFrame;
                        state.lastGeneratedImage = nextFrame;
                        blobToBase64(nextFrame).then(b64 => {
                            chrome.storage.local.get(['grokLoopExtractedFrames'], (res) => {
                                const frames = res.grokLoopExtractedFrames || {};
                                frames[index + 1] = b64;
                                chrome.storage.local.set({ grokLoopExtractedFrames: frames });
                            });
                        });
                        extractSuccess = true;
                        console.log('Proactive extraction successful.');
                    } catch (e) {
                        console.warn(`Proactive extraction failed (Attempts left: ${extraAttempts - 1}):`, e.message || e);
                        extraAttempts--;
                        if (extraAttempts > 0) {
                            console.log('Retrying extraction in 3s...');
                            await new Promise(r => setTimeout(r, 3000));
                        } else {
                            console.error('Proactive extraction failed after all retries.');
                            if (!state.config.continueOnFailure) {
                                throw new Error("Proactive Frame Extraction Failed. Stopping loop (Pause on Error is enabled).");
                            }
                        }
                    }
                }
            } else {
                console.log(`Segment ${index + 2} has a custom image. Skipping frame extraction.`);
                try {
                    const fallbackFrame = await extractLastFrame(videoUrl);
                    state.lastGeneratedImage = fallbackFrame;
                    blobToBase64(fallbackFrame).then(b64 => {
                        chrome.storage.local.get(['grokLoopExtractedFrames'], (res) => {
                            const frames = res.grokLoopExtractedFrames || {};
                            frames[index + 1] = b64;
                            chrome.storage.local.set({ grokLoopExtractedFrames: frames });
                        });
                    });
                } catch (e) { }
            }
        },

        async applySegmentOutputs(seg, index, result) {
            seg.videoUrl = result.videoUrl || null;
            seg.imageUrl = result.imageUrl || null;
            seg.status = 'done';
            seg.phase = null;
            seg.errorMessage = null;

            if (state.config.autoDownload && (seg.videoUrl || seg.imageUrl)) {
                try {
                    console.log(`Auto-downloading Segment ${index + 1}...`);
                    window.LoopManager.downloadSegment(index);
                } catch (dlErr) {
                    console.warn('Auto-download failed:', dlErr);
                }
            }
        },

        async applyHumanLikeQueueDelay() {
            if (state.config.maxDelay <= 0) return;

            const minDelay = state.config.maxDelay * 0.33;
            const randomFactor = Math.random() * 0.67;
            const delaySec = minDelay + (randomFactor * state.config.maxDelay);
            const delayMs = Math.floor(delaySec * 1000);

            console.log(`Human-like Wait: ${Math.round(delayMs / 1000)}s (Max: ${state.config.maxDelay}s)`);

            for (let t = 0; t < delayMs; t += 100) {
                if (!state.isRunning) break;
                await new Promise(r => setTimeout(r, 100));
            }
        },

        async processSegment(index) {
            const seg = state.segments[index];
            const maxRetries = Number.isFinite(Number(state.config.retryLimit)) ? Number(state.config.retryLimit) : 2;
            let modAttempts = 0; // Track moderation retries separately

            for (let attempt = 0; attempt <= maxRetries; attempt++) {
                if (!state.isRunning) return;

                try {
                    console.log(`Processing Segment ${index + 1} (Attempt ${attempt + 1}/${maxRetries + 1})...`);

                    seg.status = 'working';
                    seg.phase = `starting attempt ${attempt + 1}/${maxRetries + 1}`;
                    seg.errorMessage = null;
                    this.dashboard.update();

                    const pipelineType = this.getPipelineType(seg, index);
                    const pipelineMap = {
                        'text-to-image': this.runTextToImagePipeline,
                        'text-to-video': this.runTextToVideoPipeline,
                        'image-to-image': this.runImageToImagePipeline,
                        'image-to-video': this.runImageToVideoPipeline
                    };

                    const pipeline = pipelineMap[pipelineType];
                    if (!pipeline) throw new Error(`Unknown pipeline type: ${pipelineType}`);

                    const result = await pipeline.call(this, seg, index);
                    await this.applySegmentOutputs(seg, index, result);
                    await this.applyHumanLikeQueueDelay();

                    console.log(`Segment ${index + 1} complete.`);
                    this.dashboard.update();
                    return;

                } catch (err) {
                    console.error('Segment Error:', err);
                    seg.errorMessage = err?.message || String(err);
                    seg.phase = null;

                    // 1. Specific Handlers (Priority)

                    // Rate Limit
                    if (err.message === 'Rate Limit Reached') {
                        console.error('Rate Limit Reached. Creating Alert...');
                        state.isRunning = false;
                        seg.status = 'paused (rate limit)';
                        this.dashboard.update();
                        alert("Grok Rate Limit Reached!\n\nPlease wait 24 hours or switch accounts to continue.\nThe loop has been paused.");
                        return; // Stop.
                    }

                    // Generation Failure (Broken UI Icon)
                    if (err.message && err.message.includes('Broken UI Icon')) {
                        console.warn('Generation Failed internally on Grok side (Broken Eye Icon).');
                        seg.status = `failed (attempt ${attempt + 1}/${maxRetries + 1})`;
                        this.dashboard.update();

                        if (attempt >= maxRetries && !state.config.continueOnFailure) {
                            console.error('Max retries reached for internal generation failure. Pausing.');
                            state.isRunning = false;
                            alert(`Loop Paused: Segment ${index + 1} failed repeatedly to generate.\n\nOption 'Continue on Failure' is disabled.`);
                            return;
                        }

                        console.log('Retrying in 3 seconds...');
                        await new Promise(r => setTimeout(r, 3000));
                        continue; // Retry standard loop
                    }

                    // Content Moderation
                    if (err.message === 'Content Moderated') {
                        // Check if Pause on Moderation is ENABLED
                        if (state.config.pauseOnModeration) {
                            console.warn('Content Moderation hit & Pause on Mod Enabled. Pausing...');
                            state.isRunning = false;
                            seg.status = 'paused (moderation)';
                            this.dashboard.update();
                            alert("Loop Paused: Content Moderated.\n\nOption 'Pause on Moderation' is enabled.");
                            return;
                        }

                        modAttempts++;
                        const limit = state.config.moderationRetryLimit || 2; // Default 2

                        if (modAttempts <= limit) {
                            console.warn(`Content Moderation hit (${modAttempts}/${limit}). Waiting 3s then clicking Redo...`);
                            seg.status = `moderated (${modAttempts}/${limit})`;
                            this.dashboard.update();

                            await new Promise(r => setTimeout(r, 3000));

                            // Try to find and click Redo/Regenerate button (Multi-Language)
                            // FIX: Exclude Dashboard buttons to prevent self-clicking
                            const redoBtn = Array.from(document.querySelectorAll('button')).find(b => {
                                // Exclude dashboard
                                if (b.closest('#grok-loop-dashboard')) return false;

                                const text = (b.innerText || '').toLowerCase();
                                const aria = (b.getAttribute('aria-label') || '').toLowerCase();
                                const title = (b.title || '').toLowerCase();

                                return TRANSLATIONS.regenerate.some(k =>
                                    text.includes(k) || aria.includes(k) || title.includes(k)
                                ) && !b.disabled;
                            });

                            if (redoBtn) {
                                console.log('Clicking Redo/Regenerate button:', redoBtn.innerText || redoBtn.ariaLabel);
                                await simulateClick(redoBtn);
                            } else {
                                console.warn('Redo button not found. Falling back to full retry loop.');
                            }

                            // Decrement attempt to not count against crash retries
                            attempt--;
                            continue;
                        } else {
                            console.error('Moderation Limit Reached.');

                            if (state.config.skipOnModeration) {
                                console.warn('Skip on Moderation enabled. Marking segment as error and continuing...');
                                seg.status = 'error (moderated)';
                                this.dashboard.update();
                                return; // Continue to next segment
                            } else {
                                state.isRunning = false;
                                seg.status = 'paused (moderation limit)';
                                this.dashboard.update();
                                alert("Loop Paused: Content Moderation Limit Reached.\n\nPlease adjust your prompt/image and click Resume.");
                                return;
                            }
                        }
                    }




                    console.error(`Segment ${index + 1} failed on attempt ${attempt + 1}:`, err);

                    if (attempt < maxRetries) {
                        console.log('Retrying in 3 seconds...');
                        await new Promise(r => setTimeout(r, 3000));
                    } else {
                        seg.status = 'error';
                        seg.phase = null;
                        this.dashboard.update();
                        if (!state.config.continueOnFailure) {
                            state.isRunning = false;
                            throw err;
                        } else {
                            console.warn('Max retries reached. Skipping segment (Continue on Failure ON).');
                        }
                    }
                }
            }
        },

        async regenerateSegment(index, newPrompt) {
            if (state.isRunning) {
                alert('⚠️ กรุณากด Pause ก่อน แล้วค่อย Regenerate\n\n(Please Pause the automation first before regenerating.)');
                return;
            }

            const isImageMode = state.config.outputMode === 'image';
            const isLastScene = index + 1 >= state.segments.length;
            const canCascade = !isImageMode && !isLastScene;

            let cascade = false;
            if (canCascade) {
                // Video mode with subsequent scenes → ask about cascade
                cascade = confirm(
                    `🔄 Regenerate Scene ${index + 1}?\n\n` +
                    `• OK: Regenerate scene นี้ + อัปเดต cascade ไปยังฉากถัดไปทั้งหมด\n` +
                    `• Cancel: ยกเลิก`
                );
                if (!cascade) return; // user cancelled
            } else {
                // Text-to-image mode OR last scene → simple confirm
                const confirmed = confirm(
                    `🔄 Regenerate Scene ${index + 1}?\n\n` +
                    `• OK: สร้างฉากนี้ใหม่\n` +
                    `• Cancel: ยกเลิก`
                );
                if (!confirmed) return;
            }

            const seg = state.segments[index];
            if (newPrompt && typeof newPrompt === 'string') {
                console.log(`Updating prompt for Segment ${index + 1} before regeneration.`);
                seg.prompt = newPrompt;
            }

            seg.status = 'pending';
            seg.videoUrl = null;
            seg.imageUrl = null;

            if (cascade) {
                for (let i = index + 1; i < state.segments.length; i++) {
                    state.segments[i].status = 'pending';
                    state.segments[i].videoUrl = null;
                    state.segments[i].imageUrl = null;
                    state.segments[i].inputImage = null;
                }
            }

            state.isRunning = true;
            state.currentSegmentIndex = index;
            this.dashboard.update();

            await this.processQueue();
        },

        async downloadSegment(index) {
            const seg = state.segments[index];
            const mediaUrl = seg?.videoUrl || seg?.imageUrl;
            if (mediaUrl) {
                // Fetch the absolute latest prefix from storage right before downloading
                // in case the user changed it in the popup while generating.
                const stored = await chrome.storage.local.get('grokLoopConfig');
                let userPrefix = '';
                if (stored.grokLoopConfig && stored.grokLoopConfig.filenamePrefix) {
                    userPrefix = stored.grokLoopConfig.filenamePrefix.trim();
                }

                // If undefined or empty in storage, fallback to in-memory config prefix, or empty
                let prefix = userPrefix || (state.config.filenamePrefix ? state.config.filenamePrefix.trim() : '');
                if (prefix && !prefix.endsWith('_')) prefix = `${prefix}_`;
                const isImage = !!seg.imageUrl && !seg.videoUrl;
                const extension = isImage ? 'png' : 'mp4';
                const filename = `${prefix}flow_${isImage ? 'image' : 'video'}_segment_${index + 1}.${extension}`;

                // For Blob URLs, Background script downloads randomly strip filenames and use UUIDs.
                // Doing it via an anchor tag in the content script preserves the filename perfectly.
                if (mediaUrl.startsWith('blob:')) {
                    const a = document.createElement('a');
                    a.href = mediaUrl;
                    a.download = filename;
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                    console.log(`Triggered local download for ${filename}`);
                } else {
                    // Fallback to background script for standard URLs (CORS handling)
                    chrome.runtime.sendMessage({
                        action: 'DOWNLOAD_VIDEO',
                        payload: { url: mediaUrl, filename: filename }
                    });
                }
            }
        }
    };

    // --- Init ---
    window.LoopManager.init();

    // Listener - Messages
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
        console.log('[Content] Received message:', message);

        if (message.action === 'START_LOOP') {
            window.LoopManager.start(message.payload);
            sendResponse({ status: 'STARTED' });
        }
        else if (message.action === 'PAUSE_LOOP') {
            window.LoopManager.togglePause(false);
        }
        else if (message.action === 'RESUME_LOOP') {
            if (!state.isRunning) window.LoopManager.togglePause(true, message.payload);
        }
        else if (message.action === 'REGENERATE_SEGMENT') {
            window.LoopManager.regenerateSegment(message.payload.index, message.payload.prompt);
        }
        else if (message.action === 'DOWNLOAD_SEGMENT') {
            window.LoopManager.downloadSegment(message.payload.index);
        }
        else if (message.action === 'SET_DASHBOARD_VISIBILITY') {
            window.LoopManager.dashboard.setVisibility(message.payload.visible);
        }
    });

    // Listener - Storage (Sync Config Runtime)
    chrome.storage.onChanged.addListener((changes, area) => {
        if (area === 'local' && changes.grokLoopConfig) {
            const newConfig = changes.grokLoopConfig.newValue;
            if (newConfig) {
                console.log('[Content] Config updated from storage:', newConfig);
                // Update specific keys relevant to runtime
                if (state.config) {
                    if (newConfig.pauseOnModeration !== undefined) state.config.pauseOnModeration = newConfig.pauseOnModeration;
                    if (newConfig.showDashboard !== undefined) {
                        state.config.showDashboard = newConfig.showDashboard;
                        window.LoopManager.dashboard.setVisibility(newConfig.showDashboard);
                    }
                    if (newConfig.showDebugLogs !== undefined) state.config.showDebugLogs = newConfig.showDebugLogs;
                    if (newConfig.moderationRetryLimit !== undefined) state.config.moderationRetryLimit = newConfig.moderationRetryLimit;
                    if (newConfig.pauseAfterScene !== undefined) state.config.pauseAfterScene = newConfig.pauseAfterScene;
                    if (newConfig.outputMode !== undefined) state.config.outputMode = newConfig.outputMode;
                    if (newConfig.generationMode !== undefined) state.config.generationMode = newConfig.generationMode;
                    if (newConfig.aspectRatio !== undefined) state.config.aspectRatio = newConfig.aspectRatio;
                    if (newConfig.generationCount !== undefined) state.config.generationCount = newConfig.generationCount;
                    if (newConfig.flowModel !== undefined) state.config.flowModel = newConfig.flowModel;
                    if (newConfig.flowDuration !== undefined) state.config.flowDuration = newConfig.flowDuration;
                    // Other runtime configs can be synced here if needed
                }
            }
        }
    });
}
