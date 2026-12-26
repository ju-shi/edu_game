// 共通設定・カリキュラム・進捗・シェル・サウンド管理スクリプト

// ----------------------------------------------------
// -1. Icons (統一単色SVGアイコンセット：currentColor)
// ----------------------------------------------------
const Icons = {
    paths: {
        arrowLeft: '<path d="M19 12H5"/><path d="m12 19-7-7 7-7"/>',
        arrowRight: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
        chevronRight: '<path d="m9 18 6-6-6-6"/>',
        play: '<polygon points="6 4 20 12 6 20 6 4" fill="currentColor" stroke="none"/>',
        volumeOn: '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>',
        volumeOff: '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/>',
        check: '<polyline points="20 6 9 17 4 12"/>',
        settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
        touch: '<rect x="6" y="2" width="12" height="20" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/>',
        keyboard: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M6 8h.01M10 8h.01M14 8h.01M18 8h.01M8 12h.01M12 12h.01M16 12h.01M7 16h10"/>',
        alert: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>',
        letters: '<path d="m4 20 4-12 4 12"/><line x1="5.5" y1="16" x2="10.5" y2="16"/><path d="M15 11h5l-5 9h5"/>',
        caseLower: '<circle cx="10" cy="14" r="4"/><line x1="14" y1="10" x2="14" y2="18"/><line x1="18" y1="7" x2="18" y2="18"/>',
        caseUpper: '<path d="m5 19 4.5-14 4.5 14"/><line x1="6.8" y1="14.5" x2="12.2" y2="14.5"/><path d="M17 19V5"/>',
        link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
        puzzle: '<path d="M19.439 7.85c-.049.322.059.648.289.878l1.568 1.568c.47.47.706 1.087.706 1.704s-.235 1.233-.706 1.704l-1.611 1.611a.98.98 0 0 1-.837.276c-.47-.07-.802-.48-.968-.925a2.501 2.501 0 1 0-3.214 3.214c.446.166.855.497.925.968a.979.979 0 0 1-.276.837l-1.61 1.61a2.404 2.404 0 0 1-1.705.707 2.402 2.402 0 0 1-1.704-.706l-1.568-1.568a1.026 1.026 0 0 0-.877-.29c-.493.074-.84.504-1.02.968a2.5 2.5 0 1 1-3.237-3.237c.464-.18.894-.527.967-1.02a1.026 1.026 0 0 0-.289-.877l-1.568-1.568A2.402 2.402 0 0 1 1.998 12c0-.617.236-1.234.706-1.704L4.23 8.77c.24-.24.581-.353.917-.303.515.077.877.528 1.073 1.01a2.5 2.5 0 1 0 3.259-3.259c-.482-.196-.933-.558-1.01-1.073-.05-.336.062-.676.303-.917l1.525-1.525A2.402 2.402 0 0 1 12 1.998c.617 0 1.234.236 1.704.706l1.568 1.568c.23.23.556.338.877.29.493-.074.84-.504 1.02-.968a2.5 2.5 0 1 1 3.237 3.237c-.464.18-.894.527-.967 1.02Z"/>',
        bolt: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
        trophy: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
        sparkles: '<path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/>',
        star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" fill="currentColor" stroke="currentColor" stroke-width="1.5"/>'
    },

    svg(name, size = 16) {
        const inner = this.paths[name] || '';
        return `<svg class="ui-icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
    }
};

// ----------------------------------------------------
// 0. CURRICULUM (8ステップの正規定義)
// ----------------------------------------------------
const CURRICULUM = [
    {
        id: 'abc_b',
        step: 1,
        stage: 1,
        stageTitle: 'ステージ1：アルファベットをおぼえよう',
        title: 'アルファベット A-Z',
        desc: 'おとをきいて もじをえらぶ',
        file: 'abc_b.html',
        device: 'touch',
        iconKey: 'volumeOn'
    },
    {
        id: 'abc_read',
        step: 2,
        stage: 1,
        stageTitle: 'ステージ1：アルファベットをおぼえよう',
        title: 'アルファベット よみ',
        desc: 'もじの よみかたを えらぶ',
        file: 'abc_read.html',
        device: 'touch',
        iconKey: 'letters'
    },
    {
        id: 'abc_s',
        step: 3,
        stage: 1,
        stageTitle: 'ステージ1：アルファベットをおぼえよう',
        title: 'こもじあて',
        desc: 'おおもじを こもじに つなぐ',
        file: 'abc_s.html',
        device: 'touch',
        iconKey: 'caseLower'
    },
    {
        id: 'abc_upper',
        step: 4,
        stage: 1,
        stageTitle: 'ステージ1：アルファベットをおぼえよう',
        title: 'おおもじあて',
        desc: 'こもじを おおもじに つなぐ',
        file: 'abc_upper.html',
        device: 'touch',
        iconKey: 'caseUpper'
    },
    {
        id: 'roman0',
        step: 5,
        stage: 2,
        stageTitle: 'ステージ2：ローマじの しくみを しろう',
        title: 'ローマじ つなぎ',
        desc: '2つのもじで ローマじをつくる',
        file: 'roman0.html',
        device: 'keyboard',
        iconKey: 'link'
    },
    {
        id: 'roman_puzzle',
        step: 6,
        stage: 2,
        stageTitle: 'ステージ2：ローマじの しくみを しろう',
        title: 'もじあつめ パズル',
        desc: 'マップをあるいて たんごをつくる',
        file: 'roman_puzzle.html',
        device: 'keyboard',
        iconKey: 'puzzle'
    },
    {
        id: 'roman1',
        step: 7,
        stage: 3,
        stageTitle: 'ステージ3：キーボードで うってみよう',
        title: 'ローマじ AIUEO',
        desc: 'あ・い・う・え・おを すばやくうつ',
        file: 'roman1.html',
        device: 'keyboard',
        iconKey: 'bolt'
    },
    {
        id: 'roman2',
        step: 8,
        stage: 3,
        stageTitle: 'ステージ3：キーボードで うってみよう',
        title: 'ローマじ マスター',
        desc: 'ひらがなの ローマじを うつ',
        file: 'roman2.html',
        device: 'keyboard',
        iconKey: 'trophy'
    }
];

// ----------------------------------------------------
// 1. SettingsManager (設定の保存と共有)
// ----------------------------------------------------
const SettingsManager = {
    STORAGE_KEY: 'kids_roman_typing_settings_v3',

    defaultSettings: {
        soundEnabled: true, // v3 §3.5 Kids-Low：ミュート常設＋視覚併用＋丸い短音色のため初期ON
        voiceMode: 'ja', // 'ja' (日本語よみ) / 'en' (英語ネイティブ)
        speed: 'normal', // 'slow' / 'normal' / 'fast'
        alphabetOrder: 'weak_first', // 'weak_first' (にがて・まだのもじ) / 'random'
        alphabetReadingScript: 'katakana', // 'katakana' (基本) / 'hiragana' (カタカナ未習得の子向け)
        mapLayouts: {}   // アプリ別 26マスコレクションマップ表示状態
    },

    getMapLayout(appId, fallback = 'abc') {
        const layouts = this.load().mapLayouts || {};
        return layouts[appId] || fallback;
    },

    setMapLayout(appId, layout) {
        if (!appId) return;
        const settings = this.load();
        settings.mapLayouts = { ...(settings.mapLayouts || {}), [appId]: layout };
        this.save(settings);
    },

    load() {
        try {
            const data = localStorage.getItem(this.STORAGE_KEY);
            if (data) {
                return { ...this.defaultSettings, ...JSON.parse(data) };
            }
        } catch (e) {
            console.error('LocalStorage load error:', e);
        }
        return { ...this.defaultSettings };
    },

    save(settings) {
        try {
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(settings));
            window.dispatchEvent(new Event('settingsChanged'));
        } catch (e) {
            console.error('LocalStorage save error:', e);
        }
    },

    get(key) {
        return this.load()[key];
    },

    set(key, value) {
        const settings = this.load();
        settings[key] = value;
        this.save(settings);
    }
};

// ----------------------------------------------------
// 1.2 AlphabetReading (アルファベット読み表記の一元管理)
// ----------------------------------------------------
const AlphabetReading = {
    katakana: {
        'A': 'エー', 'B': 'ビー', 'C': 'シー', 'D': 'ディー', 'E': 'イー', 'F': 'エフ', 'G': 'ジー',
        'H': 'エイチ', 'I': 'アイ', 'J': 'ジェー', 'K': 'ケー', 'L': 'エル', 'M': 'エム', 'N': 'エヌ',
        'O': 'オー', 'P': 'ピー', 'Q': 'キュー', 'R': 'アール', 'S': 'エス', 'T': 'ティー', 'U': 'ユー',
        'V': 'ブイ', 'W': 'ダブリュー', 'X': 'エックス', 'Y': 'ワイ', 'Z': 'ゼット'
    },
    hiragana: {
        'A': 'えー', 'B': 'びー', 'C': 'しー', 'D': 'でぃー', 'E': 'いー', 'F': 'えふ', 'G': 'じー',
        'H': 'えいち', 'I': 'あい', 'J': 'じぇー', 'K': 'けー', 'L': 'える', 'M': 'えむ', 'N': 'えぬ',
        'O': 'おー', 'P': 'ぴー', 'Q': 'きゅー', 'R': 'あーる', 'S': 'えす', 'T': 'てぃー', 'U': 'ゆー',
        'V': 'ぶい', 'W': 'だぶりゅー', 'X': 'えっくす', 'Y': 'わい', 'Z': 'ぜっと'
    },

    getScript() {
        return SettingsManager.get('alphabetReadingScript') === 'hiragana' ? 'hiragana' : 'katakana';
    },

    setScript(script) {
        const next = script === 'hiragana' ? 'hiragana' : 'katakana';
        SettingsManager.set('alphabetReadingScript', next);
        return next;
    },

    get(char, script = null) {
        if (!char) return '';
        const key = String(char).trim().toUpperCase();
        const mode = script === 'hiragana' || script === 'katakana' ? script : this.getScript();
        return (this[mode] && this[mode][key]) || key;
    },

    getSpeechJa(char) {
        if (!char) return '';
        const key = String(char).trim().toUpperCase();
        return this.hiragana[key] || key;
    },

    getAll(script = null) {
        const mode = script === 'hiragana' || script === 'katakana' ? script : this.getScript();
        return { ...this[mode] };
    },

    getLabel(script = null) {
        const mode = script === 'hiragana' || script === 'katakana' ? script : this.getScript();
        return mode === 'hiragana' ? 'ひらがな' : 'カタカナ';
    }
};

// ----------------------------------------------------
// 1.3 GlobalSettings (全ゲーム共通の総合設定モーダル)
// ----------------------------------------------------
const GlobalSettings = {
    MODAL_ID: 'global-settings-modal',
    _onKeyDown: null,

    open() {
        if (document.getElementById(this.MODAL_ID)) {
            this.syncModalUI();
            return;
        }

        const overlay = document.createElement('div');
        overlay.id = this.MODAL_ID;
        overlay.className = 'modal-overlay global-settings-modal';
        overlay.setAttribute('role', 'dialog');
        overlay.setAttribute('aria-modal', 'true');
        overlay.setAttribute('aria-label', 'ぜんたい せってい');

        overlay.innerHTML = `
            <div class="modal-content">
                <h3 class="global-settings-title">⚙️ ぜんたい せってい</h3>
                <p class="global-settings-desc">すべての ゲームに まとめて はんえい されます。</p>

                <div class="settings-row">
                    <span class="settings-label">アルファベットの よみひょうき</span>
                    <div class="toggle-group">
                        <button type="button" id="gs-script-katakana" class="toggle-item" onclick="GlobalSettings.setReadingScript('katakana')">カタカナ<br><span class="gs-sub">（きほん）</span></button>
                        <button type="button" id="gs-script-hiragana" class="toggle-item" onclick="GlobalSettings.setReadingScript('hiragana')">ひらがな<br><span class="gs-sub">（まだの子むけ）</span></button>
                    </div>
                    <div class="global-settings-preview" id="gs-reading-preview"></div>
                </div>

                <div class="settings-row">
                    <span class="settings-label">おと と こえ</span>
                    <div class="toggle-group">
                        <button type="button" id="gs-sound-on" class="toggle-item" onclick="SoundController.setEnabled(true)">ON</button>
                        <button type="button" id="gs-sound-off" class="toggle-item" onclick="SoundController.setEnabled(false)">OFF</button>
                    </div>
                </div>

                <div class="settings-row">
                    <span class="settings-label">アルファベットの こえ</span>
                    <div class="toggle-group">
                        <button type="button" id="gs-voice-ja" class="toggle-item" onclick="GlobalSettings.setVoiceMode('ja')">にほんご</button>
                        <button type="button" id="gs-voice-en" class="toggle-item" onclick="GlobalSettings.setVoiceMode('en')">えいご</button>
                    </div>
                </div>

                <div class="global-settings-footer">
                    <button type="button" class="btn-pop" id="gs-close-btn" style="min-width: 140px; min-height: 48px;">とじる</button>
                </div>
            </div>
        `;

        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) this.close();
        });

        this._onKeyDown = (e) => {
            if (e.key === 'Escape') this.close();
        };

        document.body.appendChild(overlay);
        document.addEventListener('keydown', this._onKeyDown);

        const closeBtn = document.getElementById('gs-close-btn');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.close());
            closeBtn.focus();
        }

        this.syncModalUI();
    },

    close() {
        const overlay = document.getElementById(this.MODAL_ID);
        if (overlay) overlay.remove();
        if (this._onKeyDown) {
            document.removeEventListener('keydown', this._onKeyDown);
            this._onKeyDown = null;
        }
    },

    setReadingScript(script) {
        AlphabetReading.setScript(script);
        this.syncModalUI();
    },

    setVoiceMode(mode) {
        const next = mode === 'en' ? 'en' : 'ja';
        SettingsManager.set('voiceMode', next);
        this.syncModalUI();
    },

    syncModalUI() {
        const overlay = document.getElementById(this.MODAL_ID);
        if (!overlay) return;

        const script = AlphabetReading.getScript();
        const soundOn = SoundController.isEnabled();
        const voiceMode = SettingsManager.get('voiceMode') === 'en' ? 'en' : 'ja';

        const kBtn = document.getElementById('gs-script-katakana');
        const hBtn = document.getElementById('gs-script-hiragana');
        if (kBtn) kBtn.classList.toggle('active', script === 'katakana');
        if (hBtn) hBtn.classList.toggle('active', script === 'hiragana');

        const sOn = document.getElementById('gs-sound-on');
        const sOff = document.getElementById('gs-sound-off');
        if (sOn) sOn.classList.toggle('active', soundOn);
        if (sOff) sOff.classList.toggle('active', !soundOn);

        const vJa = document.getElementById('gs-voice-ja');
        const vEn = document.getElementById('gs-voice-en');
        if (vJa) vJa.classList.toggle('active', voiceMode === 'ja');
        if (vEn) vEn.classList.toggle('active', voiceMode === 'en');

        const preview = document.getElementById('gs-reading-preview');
        if (preview) {
            preview.textContent = `れい：A ➜ ${AlphabetReading.get('A', script)} ／ B ➜ ${AlphabetReading.get('B', script)}`;
        }
    },

    init() {
        window.addEventListener('settingsChanged', () => this.syncModalUI());
        window.addEventListener('storage', () => this.syncModalUI());
    }
};

// ----------------------------------------------------
// 1.5 ProgressManager (学習進捗の保存・取得)
// ----------------------------------------------------
const ProgressManager = {
    STORAGE_KEY: 'kids_roman_typing_progress_v1',

    load() {
        try {
            const raw = localStorage.getItem(this.STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed && typeof parsed === 'object') {
                    return parsed;
                }
            }
        } catch (e) {
            console.error('Progress load error:', e);
        }
        return {};
    },

    save(data) {
        try {
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data));
            window.dispatchEvent(new Event('progressChanged'));
        } catch (e) {
            console.error('Progress save error:', e);
        }
    },

    getRecord(appId) {
        if (!appId) {
            return {
                played: false,
                cleared: false,
                allChars: false,
                perfect: false,
                playCount: 0,
                clearCount: 0,
                lastPlayedAt: null
            };
        }
        const raw = this.load()[appId] || {};
        const cleared = Boolean(raw.cleared);
        return {
            played: Boolean(raw.played || cleared || (raw.playCount || 0) > 0),
            cleared,
            allChars: Boolean(raw.allChars),
            perfect: Boolean(raw.perfect),
            playCount: raw.playCount || 0,
            clearCount: raw.clearCount || (cleared ? 1 : 0),
            lastPlayedAt: raw.lastPlayedAt || null
        };
    },

    markPlayed(appId) {
        if (!appId) return;
        const data = this.load();
        const prev = data[appId] || {};
        data[appId] = {
            ...prev,
            played: true,
            cleared: Boolean(prev.cleared),
            allChars: Boolean(prev.allChars),
            perfect: Boolean(prev.perfect),
            playCount: (prev.playCount || 0) + 1,
            clearCount: prev.clearCount || (prev.cleared ? 1 : 0),
            lastPlayedAt: new Date().toISOString()
        };
        this.save(data);
    },

    markCleared(appId, meta = {}) {
        if (!appId) return { isFirstClear: false, isAllJustCleared: false, clearedCount: this.getClearedCount() };
        const data = this.load();
        const prevClearedCount = CURRICULUM.filter(item => data[item.id] && data[item.id].cleared).length;
        const wasAllCleared = prevClearedCount === CURRICULUM.length;
        const prev = data[appId] || {};
        const wasCleared = Boolean(prev.cleared);

        data[appId] = {
            ...prev,
            played: true,
            cleared: true,
            allChars: Boolean(prev.allChars || meta.allChars),
            perfect: Boolean(prev.perfect || meta.perfect),
            playCount: Math.max(prev.playCount || 0, 1),
            clearCount: (prev.clearCount || (wasCleared ? 1 : 0)) + 1,
            lastPlayedAt: new Date().toISOString()
        };
        this.save(data);

        const clearedCount = CURRICULUM.filter(item => data[item.id] && data[item.id].cleared).length;
        return {
            isFirstClear: !wasCleared,
            isAllJustCleared: !wasAllCleared && clearedCount === CURRICULUM.length,
            clearedCount
        };
    },

    hasAnyRecord() {
        return CURRICULUM.some(item => {
            const rec = this.getRecord(item.id);
            return rec.played || rec.cleared;
        });
    },

    getStatsSummary() {
        let playedCount = 0;
        let clearedCount = 0;
        let allCharsCount = 0;
        let perfectCount = 0;
        CURRICULUM.forEach(item => {
            const rec = this.getRecord(item.id);
            if (rec.played) playedCount++;
            if (rec.cleared) clearedCount++;
            if (rec.allChars) allCharsCount++;
            if (rec.perfect) perfectCount++;
        });
        return {
            playedCount,
            clearedCount,
            allCharsCount,
            perfectCount,
            total: CURRICULUM.length
        };
    },

    snapshot() {
        return JSON.parse(JSON.stringify(this.load()));
    },

    restore(snap) {
        if (!snap || typeof snap !== 'object') return;
        this.save(snap);
    },

    isCleared(appId) {
        const data = this.load();
        return Boolean(data[appId] && data[appId].cleared);
    },

    getClearedCount() {
        const data = this.load();
        return CURRICULUM.filter(item => data[item.id] && data[item.id].cleared).length;
    },

    getNextStep() {
        const data = this.load();
        return CURRICULUM.find(item => !(data[item.id] && data[item.id].cleared)) || null;
    },

    getNextOf(appId) {
        const idx = CURRICULUM.findIndex(item => item.id === appId);
        if (idx === -1 || idx >= CURRICULUM.length - 1) return null;
        return CURRICULUM[idx + 1];
    },

    resetAll() {
        try {
            localStorage.removeItem(this.STORAGE_KEY);
            window.dispatchEvent(new Event('progressChanged'));
        } catch (e) {
            console.error('Progress reset error:', e);
        }
    }
};

// ----------------------------------------------------
// 1.7 MotionUtils / MicroReward / CelebrationManager / ToastManager (v3)
// ----------------------------------------------------
const MotionUtils = {
    prefersReducedMotion() {
        return Boolean(
            typeof window !== 'undefined' &&
            window.matchMedia &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches
        );
    }
};

const MicroReward = {
    pop(targetEl, options = {}) {
        if (!targetEl || typeof targetEl.getBoundingClientRect !== 'function') return;
        targetEl.classList.remove('micro-pop');
        void targetEl.offsetWidth;
        targetEl.classList.add('micro-pop');
        setTimeout(() => targetEl.classList.remove('micro-pop'), 260);

        if (MotionUtils.prefersReducedMotion()) return;
        const rect = targetEl.getBoundingClientRect();
        if (rect.width === 0 && rect.height === 0) return;

        const count = options.stars || 2;
        for (let i = 0; i < count; i++) {
            const star = document.createElement('div');
            star.className = 'micro-star-burst';
            const offsetX = count === 1 ? 0 : (i === 0 ? -16 : 16);
            star.style.left = `${rect.left + rect.width / 2 + offsetX}px`;
            star.style.top = `${rect.top + Math.min(rect.height * 0.35, 22)}px`;
            star.innerHTML = Icons.svg('star', i === 0 ? 22 : 18);
            document.body.appendChild(star);
            setTimeout(() => star.remove(), 340);
        }
    },

    shake(targetEl) {
        if (!targetEl || MotionUtils.prefersReducedMotion()) return;
        targetEl.classList.remove('gentle-shake');
        void targetEl.offsetWidth;
        targetEl.classList.add('gentle-shake');
        setTimeout(() => targetEl.classList.remove('gentle-shake'), 240);
    }
};

const CelebrationManager = {
    celebrate(resultInfo, options = {}) {
        // v3 §3.1 & §3.4 Kids-Low：通常クリアは軽め、初回／パーフェクト／全クリアは華やかに（非ブロック）
        if (MotionUtils.prefersReducedMotion()) return;

        const isBig = Boolean(
            (resultInfo && (resultInfo.isFirstClear || resultInfo.isAllJustCleared)) ||
            options.isPerfect
        );
        const colors = ['#0EA5E9', '#22C55E', '#FACC15', '#F97316', '#FB7185'];
        const count = (resultInfo && resultInfo.isAllJustCleared) ? 44 : (isBig ? 32 : 18);

        for (let i = 0; i < count; i++) {
            const c = document.createElement('div');
            const size = 7 + Math.floor(Math.random() * 5);
            c.style.cssText = `position:fixed; width:${size}px; height:${size}px; background:${colors[i % colors.length]}; top:-12px; left:${Math.random() * 100}vw; z-index:1900; pointer-events:none; border-radius:${i % 2 === 0 ? '50%' : '3px'};`;
            document.body.appendChild(c);
            const duration = 900 + Math.random() * 600;
            c.animate([
                { transform: 'translateY(0) rotate(0deg)', opacity: 1 },
                { transform: `translateY(100vh) rotate(${Math.random() * 480}deg)`, opacity: 0.2 }
            ], {
                duration,
                easing: 'ease-out'
            }).onfinish = () => c.remove();
        }
    }
};

const ToastManager = {
    timerId: null,

    dismiss() {
        if (this.timerId) {
            clearTimeout(this.timerId);
            this.timerId = null;
        }
        const existing = document.getElementById('undo-toast-common');
        if (existing) existing.remove();
    },

    showUndo(message, onUndo, durationMs = 5000) {
        this.dismiss();
        const toast = document.createElement('div');
        toast.id = 'undo-toast-common';
        toast.className = 'undo-toast';
        toast.setAttribute('role', 'status');
        toast.setAttribute('aria-live', 'polite');

        toast.innerHTML = `
            <span>${message}</span>
            <button type="button" class="undo-toast-btn" id="undo-toast-action">もとに もどす</button>
        `;

        document.body.appendChild(toast);

        const btn = document.getElementById('undo-toast-action');
        if (btn) {
            btn.addEventListener('click', () => {
                this.dismiss();
                if (typeof onUndo === 'function') onUndo();
            });
        }

        this.timerId = setTimeout(() => this.dismiss(), durationMs);
    }
};

// ----------------------------------------------------
// 2. AudioManager (Web Audio API による丸みのある効果音再生)
// ----------------------------------------------------
const AudioManager = {
    ctx: null,

    init() {
        if (!this.ctx) {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    },

    playTone(freq, type = 'sine', duration = 0.2, vol = 0.1) {
        if (!SettingsManager.get('soundEnabled')) return;
        this.init();
        try {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
            gain.gain.setValueAtTime(vol, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start();
            osc.stop(this.ctx.currentTime + duration);
        } catch (e) {
            console.warn('Audio play error:', e);
        }
    },

    play(type) {
        if (type === 'ok') {
            // ピコーン（丸みのある短いsine波）
            this.playTone(523, 'sine', 0.14, 0.08);
            setTimeout(() => this.playTone(659, 'sine', 0.2, 0.08), 80);
        } else if (type === 'ng') {
            // やわらかい低め2音（sawtoothを廃止しtriangle波で耳当たりを改善）
            this.playTone(220, 'triangle', 0.12, 0.045);
            setTimeout(() => this.playTone(185, 'triangle', 0.14, 0.04), 90);
        } else if (type === 'clear') {
            // ファンファーレ（クリア）
            const scale = [523, 659, 783, 1046];
            scale.forEach((freq, idx) => {
                setTimeout(() => this.playTone(freq, 'sine', 0.26, 0.07), idx * 90);
            });
        } else if (type === 'perfect') {
            // パーフェクト（square波を廃止し丸みのあるtriangle波に統一）
            const scale = [523, 659, 783, 1046, 1318];
            scale.forEach((freq, idx) => {
                setTimeout(() => this.playTone(freq, 'triangle', 0.28, 0.055), idx * 95);
            });
        }
    }
};

// ----------------------------------------------------
// 3. SpeechManager (Web Speech API による読み上げ)
// ----------------------------------------------------
const SpeechManager = {
    voices: [],

    initVoices() {
        if (!('speechSynthesis' in window)) return;
        const updateVoices = () => {
            const list = window.speechSynthesis.getVoices();
            if (list && list.length > 0) {
                this.voices = list;
            }
        };
        updateVoices();
        if (window.speechSynthesis.onvoiceschanged !== undefined) {
            window.speechSynthesis.onvoiceschanged = updateVoices;
        }
    },

    getBestVoice(langType) {
        if (!this.voices || this.voices.length === 0) {
            if ('speechSynthesis' in window) {
                this.voices = window.speechSynthesis.getVoices();
            }
        }
        if (!this.voices || this.voices.length === 0) return null;

        if (langType === 'en') {
            const preferredEn = ['Jenny', 'Zira', 'Google US', 'Samantha', 'David', 'Aria', 'Guy'];
            for (const name of preferredEn) {
                const found = this.voices.find(v =>
                    v.lang.toLowerCase().startsWith('en') && v.name.includes(name)
                );
                if (found) return found;
            }

            const usVoice = this.voices.find(v => v.lang.toLowerCase() === 'en-us' || v.lang.toLowerCase() === 'en_us');
            if (usVoice) return usVoice;

            const gbVoice = this.voices.find(v => v.lang.toLowerCase() === 'en-gb' || v.lang.toLowerCase() === 'en_gb');
            if (gbVoice) return gbVoice;

            const anyEn = this.voices.find(v => v.lang.toLowerCase().startsWith('en'));
            if (anyEn) return anyEn;
        } else {
            const preferredJa = ['Nanami', 'Haruka', 'Google 日本語', 'Kyoko', 'Ayumi', 'Ichiro'];
            for (const name of preferredJa) {
                const found = this.voices.find(v =>
                    v.lang.toLowerCase().startsWith('ja') && v.name.includes(name)
                );
                if (found) return found;
            }

            const jaVoice = this.voices.find(v => v.lang.toLowerCase() === 'ja-jp' || v.lang.toLowerCase() === 'ja_jp');
            if (jaVoice) return jaVoice;

            const anyJa = this.voices.find(v => v.lang.toLowerCase().startsWith('ja'));
            if (anyJa) return anyJa;
        }

        return null;
    },

    // 英語アルファベット単文字の誤読防止・音素固定マップ
    englishLetterMap: {
        'H': 'aitch',
        'L': 'ell',
        'R': 'are',
        'U': 'you',
        'V': 'vee',
        'W': 'double you',
        'Y': 'wye',
        'Z': 'zee'
    },

    unlock() {
        this.initVoices();
        AudioManager.init();
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            const u = new SpeechSynthesisUtterance('');
            u.volume = 0;
            window.speechSynthesis.speak(u);
        }
    },

    speak(text, customLang = null) {
        if (!SettingsManager.get('soundEnabled')) return;
        if (!('speechSynthesis' in window)) return;

        window.speechSynthesis.cancel();

        const settings = SettingsManager.load();
        const langMode = customLang || settings.voiceMode;
        let speakText = text;

        if (langMode === 'en') {
            const charKey = text ? text.trim().toUpperCase() : '';
            if (charKey && this.englishLetterMap[charKey]) {
                speakText = this.englishLetterMap[charKey];
            } else if (charKey && charKey.length === 1 && charKey >= 'A' && charKey <= 'Z') {
                speakText = charKey;
            }
        }

        const uttr = new SpeechSynthesisUtterance(speakText);

        if (langMode === 'en') {
            uttr.lang = 'en-US';
            uttr.rate = 0.8;
            const enVoice = this.getBestVoice('en');
            if (enVoice) uttr.voice = enVoice;
        } else {
            uttr.lang = 'ja-JP';
            uttr.rate = 1.0;
            const jaVoice = this.getBestVoice('ja');
            if (jaVoice) uttr.voice = jaVoice;
        }

        window.speechSynthesis.speak(uttr);
    },

    cancel() {
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
        }
    }
};

if (typeof window !== 'undefined') {
    SpeechManager.initVoices();
}

// ----------------------------------------------------
// 4. Navigation (穏やかで分かりやすい確認モーダル)
// ----------------------------------------------------
const Navigation = {
    showQuitModal(onQuit, options = {}) {
        if (document.getElementById('quit-modal-common')) return;

        const title = options.title || 'れんしゅうを おわる？';
        const message = options.message || 'いまの れんしゅうを とちゅうで おわって もどります。';
        const confirmLabel = options.confirmLabel || 'もどる';
        const cancelLabel = options.cancelLabel || 'つづける';

        const overlay = document.createElement('div');
        overlay.id = 'quit-modal-common';
        overlay.className = 'modal-overlay';
        overlay.setAttribute('role', 'dialog');
        overlay.setAttribute('aria-modal', 'true');

        overlay.innerHTML = `
            <div class="modal-content">
                <h3 style="margin: 0 0 10px 0; color: var(--text-main); font-size: 21px; font-weight: 800;">${title}</h3>
                <p style="font-size: 15px; font-weight: 700; line-height: 1.6; margin: 0 0 22px 0; color: var(--text-sub);">
                    ${message}
                </p>
                <div style="display: flex; gap: 12px; justify-content: center; flex-wrap: wrap;">
                    <button id="modal-btn-cancel" class="btn-pop" style="padding: 12px 24px; min-width: 124px; min-height: 48px;">${cancelLabel}</button>
                    <button id="modal-btn-quit" class="btn-pop btn-pop-gray" style="padding: 12px 24px; min-width: 124px; min-height: 48px;">${confirmLabel}</button>
                </div>
            </div>
        `;

        const close = () => {
            document.removeEventListener('keydown', onKeyDown);
            overlay.remove();
        };

        const onKeyDown = (e) => {
            if (e.key === 'Escape') {
                close();
            }
        };

        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) close();
        });

        document.body.appendChild(overlay);
        document.addEventListener('keydown', onKeyDown);

        const cancelBtn = document.getElementById('modal-btn-cancel');
        const quitBtn = document.getElementById('modal-btn-quit');

        cancelBtn.addEventListener('click', close);
        quitBtn.addEventListener('click', () => {
            close();
            if (onQuit) {
                onQuit();
            } else {
                window.location.href = 'index.html';
            }
        });

        cancelBtn.focus();
    }
};

// ----------------------------------------------------
// 5. AppShell (共通トップバー & リザルト導線)
// ----------------------------------------------------
const AppShell = {
    init(appId, options = {}) {
        if (document.getElementById('app-shell-bar')) return;

        const item = CURRICULUM.find(c => c.id === appId);
        if (!item) return;

        const isPlaying = typeof options.isPlaying === 'function' ? options.isPlaying : () => false;
        const hasProgress = typeof options.hasProgress === 'function' ? options.hasProgress : isPlaying;

        const bar = document.createElement('header');
        bar.id = 'app-shell-bar';
        bar.className = 'app-shell-bar';
        bar.innerHTML = `
            <button type="button" class="app-shell-back" id="app-shell-home-btn" aria-label="ホームへもどる">
                ${Icons.svg('arrowLeft', 15)}
                <span>ホームへ</span>
            </button>
            <div class="app-shell-center">
                <span class="app-shell-step-badge">ステップ ${item.step}</span>
                <span class="app-shell-title">${item.title}</span>
            </div>
            <div class="app-shell-actions">
                <button type="button" class="app-shell-settings-btn" onclick="GlobalSettings.open()" aria-label="ぜんたい せってい" title="ぜんたい せってい">
                    ${Icons.svg('settings', 16)}<span class="app-shell-settings-label">せってい</span>
                </button>
                <button type="button" class="sound-toggle-btn" onclick="SoundController.toggle()">${Icons.svg('volumeOn', 16)}<span>おと: ON</span></button>
            </div>
        `;

        document.body.prepend(bar);
        document.body.classList.add('has-app-shell');

        // キーボードへのみち共通：陽だまりの雲と丘シルエット背景を自動挿入
        if (document.body.classList.contains('tower-theme') && !document.querySelector('.tower-bg-scenery')) {
            const scenery = document.createElement('div');
            scenery.className = 'tower-bg-scenery';
            scenery.setAttribute('aria-hidden', 'true');
            scenery.innerHTML = `
                <svg class="tower-bg-clouds" viewBox="0 0 1440 180" preserveAspectRatio="xMidYMin slice" fill="none">
                    <g fill="rgba(255,255,255,0.78)">
                        <ellipse cx="140" cy="68" rx="68" ry="26" />
                        <ellipse cx="190" cy="54" rx="46" ry="24" />
                        <ellipse cx="110" cy="58" rx="36" ry="20" />
                        <ellipse cx="1220" cy="78" rx="76" ry="26" />
                        <ellipse cx="1165" cy="64" rx="42" ry="22" />
                        <ellipse cx="1275" cy="62" rx="44" ry="22" />
                    </g>
                </svg>
                <svg class="tower-bg-hills" viewBox="0 0 1440 160" preserveAspectRatio="none" fill="none">
                    <path d="M0 105 C260 40, 520 140, 820 82 C1080 34, 1280 96, 1440 66 L1440 160 L0 160 Z" fill="rgba(187, 247, 208, 0.55)" />
                    <path d="M0 128 C340 86, 620 152, 980 108 C1180 84, 1340 118, 1440 106 L1440 160 L0 160 Z" fill="rgba(134, 239, 172, 0.45)" />
                </svg>
            `;
            document.body.prepend(scenery);
        }

        // タッチ専用端末でキーボード必須ステップを開いたときの控えめな案内（v2 §1.5）
        const isTouchOnly = typeof window.matchMedia === 'function'
            && window.matchMedia('(pointer: coarse)').matches
            && !window.matchMedia('(pointer: fine)').matches;
        if (item.device === 'keyboard' && isTouchOnly && !document.getElementById('keyboard-device-notice')) {
            const notice = document.createElement('div');
            notice.id = 'keyboard-device-notice';
            notice.className = 'inline-notice-banner inline-notice-banner--top';
            notice.innerHTML = `
                <span class="inline-notice-text">${Icons.svg('keyboard', 16)}<span>がめんの キーを タップしても あそべるよ！（パソコンの キーボードでも あそべます）</span></span>
                <div style="display:flex; gap:6px; flex-shrink:0;">
                    <a href="index.html" class="inline-notice-action inline-notice-action--ghost">ホームへ</a>
                    <button type="button" class="inline-notice-action inline-notice-action--ghost" id="close-kbd-notice">とじる</button>
                </div>
            `;
            bar.insertAdjacentElement('afterend', notice);
            const closeBtn = document.getElementById('close-kbd-notice');
            if (closeBtn) closeBtn.addEventListener('click', () => notice.remove());
        }

        const homeBtn = document.getElementById('app-shell-home-btn');
        if (homeBtn) {
            homeBtn.addEventListener('click', () => {
                // v2 §1.5：進捗があるプレイ中だけ確認モーダルを表示
                if (isPlaying() && hasProgress()) {
                    Navigation.showQuitModal(
                        () => { window.location.href = 'index.html'; },
                        {
                            title: 'ホームに もどる？',
                            message: 'いまの れんしゅうを とちゅうで おわって ホームに もどります。',
                            confirmLabel: 'ホームへ もどる',
                            cancelLabel: 'つづける'
                        }
                    );
                } else {
                    window.location.href = 'index.html';
                }
            });
        }

        SoundController.updateAllUI();
    },

    mountSoundNotice(targetSelector, message = 'いま おとが OFF です。おとを きいて あそぶ ステップだよ！') {
        const anchor = typeof targetSelector === 'string'
            ? document.querySelector(targetSelector)
            : targetSelector;
        if (!anchor) return null;

        const banner = document.createElement('div');
        banner.className = 'inline-notice-banner sound-off-notice';
        banner.setAttribute('role', 'status');
        banner.innerHTML = `
            <span class="inline-notice-text">${Icons.svg('volumeOff', 16)}<span>${message}</span></span>
            <button type="button" class="inline-notice-action" onclick="SoundController.setEnabled(true)">${Icons.svg('volumeOn', 15)}<span>おとを ON にする</span></button>
        `;
        anchor.insertAdjacentElement('beforebegin', banner);

        const sync = () => {
            banner.classList.toggle('hidden', SoundController.isEnabled());
        };
        sync();
        window.addEventListener('settingsChanged', sync);
        window.addEventListener('storage', sync);
        return banner;
    },

    bindDisclosure(btnSelector, panelSelector, closedLabel, openLabel) {
        const btn = typeof btnSelector === 'string' ? document.querySelector(btnSelector) : btnSelector;
        const panel = typeof panelSelector === 'string' ? document.querySelector(panelSelector) : panelSelector;
        if (!btn || !panel) return;
        btn.setAttribute('aria-expanded', String(!panel.classList.contains('hidden')));
        btn.addEventListener('click', () => {
            const isNowHidden = panel.classList.toggle('hidden');
            const isOpen = !isNowHidden;
            btn.setAttribute('aria-expanded', String(isOpen));
            btn.textContent = isOpen ? openLabel : closedLabel;
        });
    },

    bindSettingsDisclosure(btnSelector, panelSelector) {
        this.bindDisclosure(btnSelector, panelSelector, 'せっていを かえる', 'せっていを とじる');
    },

    mountResultNav(targetSelector, appId) {
        const container = typeof targetSelector === 'string'
            ? document.querySelector(targetSelector)
            : targetSelector;
        if (!container) return;

        // 重複生成を防止
        const existing = container.querySelector('.result-nav-bar');
        if (existing) existing.remove();

        const next = ProgressManager.getNextOf(appId);
        const nav = document.createElement('div');
        nav.className = 'result-nav-bar';

        if (next) {
            nav.innerHTML = `
                <a href="${next.file}" class="result-nav-btn result-nav-btn--primary">
                    <span>つぎへ：${next.title}</span>
                    ${Icons.svg('arrowRight', 16)}
                </a>
                <a href="index.html" class="result-nav-btn result-nav-btn--secondary">ホームへ もどる</a>
            `;
        } else {
            nav.innerHTML = `
                <a href="index.html" class="result-nav-btn result-nav-btn--primary">
                    <span>ホームへ もどる</span>
                </a>
            `;
        }

        container.appendChild(nav);
    }
};

// ----------------------------------------------------
// 6. SoundController (共通サウンドトグル制御)
// ----------------------------------------------------
const SoundController = {
    isEnabled() {
        return Boolean(SettingsManager.get('soundEnabled'));
    },

    setEnabled(nextState) {
        const enabled = Boolean(nextState);
        if (enabled) SpeechManager.unlock();
        SettingsManager.set('soundEnabled', enabled);
        this.updateAllUI();
        if (enabled) {
            AudioManager.playTone(523, 'sine', 0.1, 0.07);
        } else {
            SpeechManager.cancel();
        }
        return enabled;
    },

    toggle() {
        return this.setEnabled(!this.isEnabled());
    },

    updateAllUI() {
        const enabled = this.isEnabled();
        document.querySelectorAll('.sound-toggle-btn').forEach(btn => {
            btn.innerHTML = enabled
                ? `${Icons.svg('volumeOn', 16)}<span>おと: ON</span>`
                : `${Icons.svg('volumeOff', 16)}<span>おと: OFF</span>`;
            btn.classList.toggle('sound-off', !enabled);
            btn.setAttribute('aria-pressed', String(enabled));
            btn.setAttribute('title', enabled ? 'おと・こえを けす' : 'おと・こえを だす');
        });

        const masterOn = document.getElementById('soundMasterBtn');
        const masterOff = document.getElementById('soundMasterBtnOff');
        if (masterOn && masterOff) {
            masterOn.classList.toggle('active', enabled);
            masterOff.classList.toggle('active', !enabled);
        }
    },

    init() {
        this.updateAllUI();
        window.addEventListener('settingsChanged', () => this.updateAllUI());
        window.addEventListener('storage', () => this.updateAllUI());
    }
};

window.addEventListener('DOMContentLoaded', () => {
    SoundController.init();
    GlobalSettings.init();
});
