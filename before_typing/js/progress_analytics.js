// 統合版（kids_roman-typing_unified）学習進捗・成長記録・分析エンジン
// js/common.js の直後に読み込むこと。既存の ProgressManager を破壊せず拡張します。
// 会員サイトへの組み込みを見据え、userId 単位の名前空間分離と adapter 差し替えに対応。
(function (root) {
    'use strict';

    const STORAGE_KEY_PREFIX = 'kids_roman_typing_unified_progress_v2';
    const LEGACY_STORAGE_KEY = 'kids_roman_typing_progress_v1';
    const BACKUP_KEY = 'kids_roman_typing_unified_real_backup_v2';
    const SCHEMA_VERSION = 2;
    const MAX_SESSIONS = 200;
    const RECENT_WINDOW = 5;

    const FALLBACK_CURRICULUM = [
        { id: 'abc_b', step: 1, title: 'アルファベット A-Z', file: 'abc_b.html', device: 'touch' },
        { id: 'abc_read', step: 2, title: 'アルファベット よみ', file: 'abc_read.html', device: 'touch' },
        { id: 'abc_s', step: 3, title: 'こもじあて', file: 'abc_s.html', device: 'touch' },
        { id: 'abc_upper', step: 4, title: 'おおもじあて', file: 'abc_upper.html', device: 'touch' },
        { id: 'roman0', step: 5, title: 'ローマじ つなぎ', file: 'roman0.html', device: 'keyboard' },
        { id: 'roman_puzzle', step: 6, title: 'もじあつめ パズル', file: 'roman_puzzle.html', device: 'keyboard' },
        { id: 'roman1', step: 7, title: 'ローマじ AIUEO', file: 'roman1.html', device: 'keyboard' },
        { id: 'roman2', step: 8, title: 'ローマじ マスター', file: 'roman2.html', device: 'keyboard' }
    ];

    const ACTIVE_CURRICULUM = (typeof CURRICULUM !== 'undefined' && Array.isArray(CURRICULUM))
        ? CURRICULUM
        : FALLBACK_CURRICULUM;

    const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
    const ROW_ORDER = ['a', 'ka', 'sa', 'ta', 'na', 'ha', 'ma', 'ya', 'ra', 'wa'];
    const ROW_LABELS = {
        a: 'あ行',
        ka: 'か行',
        sa: 'さ行',
        ta: 'た行',
        na: 'な行',
        ha: 'は行',
        ma: 'ま行',
        ya: 'や行',
        ra: 'ら行',
        wa: 'わ行'
    };
    const VOWELS = ['A', 'I', 'U', 'E', 'O'];
    const GENRE_LABELS = {
        animal: 'どうぶつ',
        food: 'たべもの',
        vehicle: 'のりもの',
        school: 'がっこう',
        all: 'ぜんぶ'
    };

    const CONFUSION_PAIRS = [
        ['B', 'D'],
        ['P', 'Q'],
        ['C', 'S'],
        ['G', 'J'],
        ['M', 'N'],
        ['I', 'L']
    ];

    const STEP_META_DEF = {
        abc_b: {
            phase: 1,
            shortName: 'A-Z',
            passHintKid: '10もんで 80%いじょう（5もん100%を2かいもOK）',
            passHintAdult: '10問以上で正答率80%以上（または5問100%を2回）'
        },
        abc_read: {
            phase: 1,
            shortName: 'よみ',
            passHintKid: '10もんで 80%いじょう（5もん100%を2かいもOK）',
            passHintAdult: '10問以上で正答率80%以上（または5問100%を2回）'
        },
        abc_s: {
            phase: 1,
            shortName: 'こもじ',
            passHintKid: '10もんで 80%いじょう（5もん100%を2かいもOK）',
            passHintAdult: '10問以上で正答率80%以上（または5問100%を2回）'
        },
        abc_upper: {
            phase: 1,
            shortName: 'おおもじ',
            passHintKid: '10もんで 80%いじょう（5もん100%を2かいもOK）',
            passHintAdult: '10問以上で正答率80%以上（または5問100%を2回）'
        },
        roman0: {
            phase: 2,
            shortName: 'つなぎ',
            passHintKid: '10もんで せいかいりつ 85%いじょう',
            passHintAdult: '10問以上で正答率85%以上'
        },
        roman_puzzle: {
            phase: 2,
            shortName: 'パズル',
            passHintKid: '1せっと クリア（まちがい すくなめ）',
            passHintAdult: '1セット完走かつ正答率75%以上'
        },
        roman1: {
            phase: 3,
            shortName: 'AIUEO',
            passHintKid: '10もん せいかい ＆ 80%いじょう',
            passHintAdult: '正解10問以上かつ正答率80%以上'
        },
        roman2: {
            phase: 3,
            shortName: 'マスター',
            passHintKid: '3つの ぎょう いじょうを クリア',
            passHintAdult: '3行以上で正答率80%以上を達成'
        }
    };

    const STEPS = {};
    const STEP_ORDER = [];
    ACTIVE_CURRICULUM.forEach(item => {
        const extra = STEP_META_DEF[item.id] || {
            phase: 1,
            shortName: item.title,
            passHintKid: 'くりあ しよう',
            passHintAdult: 'クリア条件を達成'
        };
        STEPS[item.id] = {
            id: item.id,
            number: item.step,
            step: item.step,
            file: item.file,
            title: item.title,
            device: item.device,
            phase: extra.phase,
            shortName: extra.shortName,
            passHintKid: extra.passHintKid,
            passHintAdult: extra.passHintAdult
        };
        STEP_ORDER.push(item.id);
    });

    const SAMPLE_PRESETS = [
        {
            id: 'beginner',
            label: '① ゆい',
            title: '① はじめたばかり・ゆい',
            badge: '1〜2F中心',
            desc: '1Fを克服しながら合格し、2Fの読みを練習し始めた段階。'
        },
        {
            id: 'growing',
            label: '② たろう',
            title: '② ぐんぐん成長中・たろう',
            badge: '1〜4F＋パズル体験',
            desc: 'B/Dは克服済み、P/Qで混同あり。5F・6Fも少し試した段階。'
        },
        {
            id: 'romaji',
            label: '③ はな',
            title: '③ ローマ字チャレンジ中・はな',
            badge: '1〜7F合格・8F練習',
            desc: 'アルファベットとパズルは安定。母音U/Oと8Fさ行を練習中。'
        },
        {
            id: 'master',
            label: '④ そら',
            title: '④ タワーかんせい！・そら',
            badge: '全8F合格・発展中',
            desc: '全8段クリア済み。「はやい」やヒントOFF・ノーミスに挑戦中。'
        },
        {
            id: 'all_perfect',
            label: '⑤ れお',
            title: '⑤ ぜんぶパーフェクト！・れお',
            badge: '全8F虹色',
            desc: '全8段すべて全範囲ノーミス達成！虹色タワーと特別ダンスを確認できます。'
        }
    ];

    function isSameLocalDay(isoA, isoB) {
        if (!isoA || !isoB) return false;
        const a = new Date(isoA);
        const b = new Date(isoB);
        if (isNaN(a.getTime()) || isNaN(b.getTime())) return false;
        return a.getFullYear() === b.getFullYear() &&
               a.getMonth() === b.getMonth() &&
               a.getDate() === b.getDate();
    }

    function nowIso() {
        return new Date().toISOString();
    }

    function createDefaultStepMeta() {
        return {
            played: false,
            legacyCleared: false,
            allChars: false,
            perfect: false,
            playCount: 0,
            clearCount: 0,
            lastPlayedAt: null,
            manualPassed: false,
            manualPassedAt: null,
            memo: ''
        };
    }

    function createEmptyData(userId) {
        const steps = {};
        STEP_ORDER.forEach(id => {
            steps[id] = createDefaultStepMeta();
        });
        return {
            schemaVersion: SCHEMA_VERSION,
            userId: userId || 'local-default',
            profileName: '',
            samplePresetId: null,
            updatedAt: null,
            settings: {
                advancementMode: 'auto' // 'auto' | 'manual'
            },
            steps,
            sessions: []
        };
    }

    function normalizeData(raw, fallbackUserId) {
        const base = createEmptyData(fallbackUserId);
        if (!raw || typeof raw !== 'object') return base;

        base.schemaVersion = SCHEMA_VERSION;
        base.userId = typeof raw.userId === 'string' && raw.userId ? raw.userId : base.userId;
        base.profileName = typeof raw.profileName === 'string' ? raw.profileName : '';
        base.samplePresetId = typeof raw.samplePresetId === 'string' && raw.samplePresetId ? raw.samplePresetId : null;
        base.updatedAt = typeof raw.updatedAt === 'string' ? raw.updatedAt : null;

        if (raw.settings && (raw.settings.advancementMode === 'auto' || raw.settings.advancementMode === 'manual')) {
            base.settings.advancementMode = raw.settings.advancementMode;
        }

        if (raw.steps && typeof raw.steps === 'object') {
            STEP_ORDER.forEach(id => {
                const s = raw.steps[id];
                if (s && typeof s === 'object') {
                    base.steps[id] = {
                        played: Boolean(s.played || s.legacyCleared || (Number(s.playCount) || 0) > 0),
                        legacyCleared: Boolean(s.legacyCleared),
                        allChars: Boolean(s.allChars),
                        perfect: Boolean(s.perfect),
                        playCount: Math.max(0, Number(s.playCount) || 0),
                        clearCount: Math.max(0, Number(s.clearCount) || 0),
                        lastPlayedAt: typeof s.lastPlayedAt === 'string' ? s.lastPlayedAt : null,
                        manualPassed: Boolean(s.manualPassed),
                        manualPassedAt: typeof s.manualPassedAt === 'string' ? s.manualPassedAt : null,
                        memo: typeof s.memo === 'string' ? s.memo : ''
                    };
                }
            });
        }

        if (Array.isArray(raw.sessions)) {
            base.sessions = raw.sessions
                .filter(s => s && typeof s === 'object' && STEPS[s.stepId])
                .slice(-MAX_SESSIONS);
        }

        return base;
    }

    function extractBaseMistakeKey(key) {
        if (typeof key !== 'string') return '';
        const idx = key.indexOf('(');
        return idx > 0 ? key.slice(0, idx) : key;
    }

    function computeRowMapFromSessions(sessions) {
        const map = {};
        ROW_ORDER.forEach(rowKey => {
            map[rowKey] = {
                rowKey,
                label: ROW_LABELS[rowKey],
                tested: 0,
                correct: 0,
                misses: 0,
                accuracy: null,
                cleared: false,
                sessionCount: 0
            };
        });

        sessions.forEach(s => {
            const hasRowStats = s.rowStats && typeof s.rowStats === 'object';
            const selectedRows = s.settings && Array.isArray(s.settings.selectedRows) ? s.settings.selectedRows : [];
            const seenInSession = new Set();

            if (hasRowStats) {
                Object.keys(s.rowStats).forEach(rk => {
                    if (!map[rk]) return;
                    const rs = s.rowStats[rk] || {};
                    const tested = Number(rs.tested) || 0;
                    const correct = Number(rs.correct) || 0;
                    const misses = Number(rs.misses) || 0;
                    if (tested > 0 || correct > 0 || misses > 0) {
                        map[rk].tested += tested;
                        map[rk].correct += correct;
                        map[rk].misses += misses;
                        map[rk].sessionCount += 1;
                        seenInSession.add(rk);

                        const denom = tested > 0 ? Math.max(tested, correct + misses) : (correct + misses);
                        const sessAcc = denom > 0 ? (correct / denom) * 100 : 0;
                        if (tested >= 3 && sessAcc >= 80) {
                            map[rk].cleared = true;
                        }
                    }
                });
            }

            if (s.stepId === 'roman2' && s.clearCount >= 8 && s.accuracy >= 80) {
                selectedRows.forEach(rk => {
                    if (map[rk]) {
                        map[rk].cleared = true;
                        if (!seenInSession.has(rk)) {
                            map[rk].sessionCount += 1;
                        }
                    }
                });
            }
        });

        ROW_ORDER.forEach(rk => {
            const r = map[rk];
            const denom = Math.max(r.tested, r.correct + r.misses);
            if (denom > 0) {
                r.accuracy = Math.round((r.correct / denom) * 100);
                if (r.tested >= 3 && r.accuracy >= 80) {
                    r.cleared = true;
                }
            }
        });

        return map;
    }

    function createLocalStorageAdapter() {
        return {
            load(key) {
                try {
                    if (typeof root.localStorage === 'undefined') return null;
                    const str = root.localStorage.getItem(key);
                    return str ? JSON.parse(str) : null;
                } catch (e) {
                    console.warn('ProgressManager localStorage load error:', e);
                    return null;
                }
            },
            save(key, data) {
                try {
                    if (typeof root.localStorage === 'undefined') return;
                    root.localStorage.setItem(key, JSON.stringify(data));
                } catch (e) {
                    console.warn('ProgressManager localStorage save error:', e);
                }
            },
            clear(key) {
                try {
                    if (typeof root.localStorage === 'undefined') return;
                    root.localStorage.removeItem(key);
                } catch (e) {
                    console.warn('ProgressManager localStorage clear error:', e);
                }
            }
        };
    }

    function makeTs(daysAgo, hoursAgo) {
        const day = 24 * 60 * 60 * 1000;
        return new Date(Date.now() - daysAgo * day - (hoursAgo || 0) * 3600000).toISOString();
    }

    function buildSamplePresetData(presetId, userId) {
        const data = createEmptyData(userId || 'local-default');
        data.samplePresetId = presetId;
        data.settings.advancementMode = 'auto';

        if (presetId === 'beginner') {
            data.profileName = 'ゆい（テスト）';
            data.steps.abc_b.memo = 'BとDの形が見分けられるようになってきた！';
            data.steps.abc_read.memo = 'C/S・G/Jの音を次回いっしょに確認。';
            data.sessions = [
                {
                    id: 'bg_1', stepId: 'abc_b', timestamp: makeTs(4, 2),
                    totalQuestions: 5, clearCount: 3, firstTryCorrect: 3, accuracy: 60,
                    score: null, maxCombo: null, missCount: 3, thruCount: 0, durationSec: 52,
                    settings: { voiceMode: 'ja', questionCount: 5 },
                    itemsTested: ['A','B','D','G','E'],
                    itemMistakes: { B: 1, D: 1, G: 1 }, rowStats: null, vowelStats: null
                },
                {
                    id: 'bg_2', stepId: 'abc_b', timestamp: makeTs(2, 1),
                    totalQuestions: 10, clearCount: 7, firstTryCorrect: 7, accuracy: 70,
                    score: null, maxCombo: null, missCount: 4, thruCount: 0, durationSec: 94,
                    settings: { voiceMode: 'ja', questionCount: 10 },
                    itemsTested: ['A','B','C','D','E','F','G','H','I','J'],
                    itemMistakes: { G: 2, J: 1, S: 1 }, rowStats: null, vowelStats: null
                },
                {
                    id: 'bg_3', stepId: 'abc_b', timestamp: makeTs(0, 2),
                    totalQuestions: 10, clearCount: 8, firstTryCorrect: 8, accuracy: 80,
                    score: null, maxCombo: null, missCount: 2, thruCount: 0, durationSec: 81,
                    settings: { voiceMode: 'ja', questionCount: 10 },
                    itemsTested: ['A','B','D','E','G','H','J','K','M','N'],
                    itemMistakes: { G: 1, J: 1 }, rowStats: null, vowelStats: null
                },
                {
                    id: 'bg_4', stepId: 'abc_read', timestamp: makeTs(0, 1),
                    totalQuestions: 10, clearCount: 6, firstTryCorrect: 6, accuracy: 60,
                    score: null, maxCombo: null, missCount: 5, thruCount: 0, durationSec: 88,
                    settings: { voiceMode: 'ja', questionCount: 10 },
                    itemsTested: ['A','B','C','D','G','J','L','M','N','S'],
                    itemMistakes: { C: 2, S: 1, G: 1, J: 1 }, rowStats: null, vowelStats: null
                }
            ];
            data.steps.abc_b.played = true; data.steps.abc_b.playCount = 3; data.steps.abc_b.clearCount = 3; data.steps.abc_b.lastPlayedAt = makeTs(0, 2);
            data.steps.abc_read.played = true; data.steps.abc_read.playCount = 1; data.steps.abc_read.clearCount = 1; data.steps.abc_read.lastPlayedAt = makeTs(0, 1);
            return data;
        }

        if (presetId === 'romaji') {
            data.profileName = 'はな（テスト）';
            data.steps.abc_b.manualPassed = true; data.steps.abc_b.manualPassedAt = makeTs(10);
            data.steps.abc_read.manualPassed = true; data.steps.abc_read.manualPassedAt = makeTs(9);
            data.steps.abc_s.manualPassed = true; data.steps.abc_s.manualPassedAt = makeTs(8);
            data.steps.abc_upper.manualPassed = true; data.steps.abc_upper.manualPassedAt = makeTs(7);
            data.steps.roman0.manualPassed = true; data.steps.roman0.manualPassedAt = makeTs(5);
            data.steps.roman_puzzle.manualPassed = true; data.steps.roman_puzzle.manualPassedAt = makeTs(4);
            data.steps.roman1.memo = '母音UとOのキー位置を「ゆっくり」で再確認。';
            data.steps.roman2.memo = 'あ・か行はOK！次回はさ行だけ絞って練習予定。';

            data.sessions = [
                {
                    id: 'rm_1', stepId: 'abc_b', timestamp: makeTs(10, 1),
                    totalQuestions: 26, clearCount: 25, firstTryCorrect: 25, accuracy: 96,
                    score: null, maxCombo: null, missCount: 1, thruCount: 0, durationSec: 138,
                    settings: { voiceMode: 'en', questionCount: 26 },
                    itemsTested: ALPHABET.slice(), itemMistakes: { Q: 1 }, rowStats: null, vowelStats: null
                },
                {
                    id: 'rm_2', stepId: 'abc_read', timestamp: makeTs(9, 1),
                    totalQuestions: 26, clearCount: 26, firstTryCorrect: 26, accuracy: 100,
                    score: null, maxCombo: null, missCount: 0, thruCount: 0, durationSec: 118,
                    settings: { voiceMode: 'ja', questionCount: 26 },
                    itemsTested: ALPHABET.slice(), itemMistakes: {}, rowStats: null, vowelStats: null
                },
                {
                    id: 'rm_3', stepId: 'abc_s', timestamp: makeTs(8, 1),
                    totalQuestions: 10, clearCount: 9, firstTryCorrect: 9, accuracy: 90,
                    score: null, maxCombo: null, missCount: 1, thruCount: 0, durationSec: 76,
                    settings: { voiceMode: 'ja', questionCount: 10 },
                    itemsTested: ['A','B','D','E','G','P','Q','R','T','Y'], itemMistakes: {}, rowStats: null, vowelStats: null
                },
                {
                    id: 'rm_4', stepId: 'abc_upper', timestamp: makeTs(7, 1),
                    totalQuestions: 10, clearCount: 9, firstTryCorrect: 9, accuracy: 90,
                    score: null, maxCombo: null, missCount: 1, thruCount: 0, durationSec: 79,
                    settings: { voiceMode: 'ja', questionCount: 10 },
                    itemsTested: ['A','B','D','F','G','L','M','N','P','Q'], itemMistakes: {}, rowStats: null, vowelStats: null
                },
                {
                    id: 'rm_5', stepId: 'roman0', timestamp: makeTs(6, 1),
                    totalQuestions: 10, clearCount: 10, firstTryCorrect: 9, accuracy: 90,
                    score: 1420, maxCombo: 6, missCount: 1, thruCount: 0, durationSec: 84,
                    settings: { mode: 'step', hint: true, questionCount: 10, selectedRows: ['a','ka','sa','ta'] },
                    itemsTested: ['あ','い','か','き','さ','し','た','ち','て','と'],
                    itemMistakes: { 'し(S)': 1 },
                    rowStats: { a:{tested:2,correct:2,misses:0}, ka:{tested:2,correct:2,misses:0}, sa:{tested:2,correct:1,misses:1}, ta:{tested:4,correct:4,misses:0} },
                    vowelStats: null
                },
                {
                    id: 'rm_6', stepId: 'roman0', timestamp: makeTs(5, 1),
                    totalQuestions: 15, clearCount: 15, firstTryCorrect: 14, accuracy: 93,
                    score: 2680, maxCombo: 9, missCount: 1, thruCount: 0, durationSec: 112,
                    settings: { mode: 'random', hint: false, questionCount: 15, selectedRows: ['a','ka','sa','ta','na','ha'] },
                    itemsTested: ['あ','う','お','か','く','さ','す','そ','た','な','に','は','ひ','ふ','ほ'],
                    itemMistakes: { 'ふ(H)': 1 },
                    rowStats: { a:{tested:3,correct:3,misses:0}, ka:{tested:2,correct:2,misses:0}, sa:{tested:3,correct:3,misses:0}, ta:{tested:1,correct:1,misses:0}, na:{tested:2,correct:2,misses:0}, ha:{tested:4,correct:3,misses:1} },
                    vowelStats: null
                },
                {
                    id: 'rm_7', stepId: 'roman_puzzle', timestamp: makeTs(4, 2),
                    totalQuestions: 5, clearCount: 5, firstTryCorrect: 5, accuracy: 100,
                    score: null, maxCombo: null, missCount: 0, thruCount: 0, durationSec: 130,
                    settings: { genre: 'animal', spellHint: true, guideGlow: true, shortestCount: 3 },
                    itemsTested: ['ねこ','いぬ','とら','うま','かめ'], itemMistakes: {}, rowStats: null, vowelStats: null
                },
                {
                    id: 'rm_8', stepId: 'roman_puzzle', timestamp: makeTs(4, 1),
                    totalQuestions: 5, clearCount: 5, firstTryCorrect: 4, accuracy: 83,
                    score: null, maxCombo: null, missCount: 1, thruCount: 0, durationSec: 148,
                    settings: { genre: 'food', spellHint: true, guideGlow: true, shortestCount: 2 },
                    itemsTested: ['りんご','すいか','めろん','ぱん','すし'], itemMistakes: { 'めろん': 1 }, rowStats: null, vowelStats: null
                },
                {
                    id: 'rm_9', stepId: 'roman1', timestamp: makeTs(3, 1),
                    totalQuestions: 17, clearCount: 14, firstTryCorrect: 14, accuracy: 82,
                    score: 1850, maxCombo: 6, missCount: 2, thruCount: 1, durationSec: 60,
                    settings: { speed: 'slow', mode: 'time', time: 60 },
                    itemsTested: ['A','I','U','E','O'], itemMistakes: { U: 2, O: 1 }, rowStats: null,
                    vowelStats: { A:{total:4,misses:0}, I:{total:3,misses:0}, U:{total:4,misses:2}, E:{total:3,misses:0}, O:{total:3,misses:1} }
                },
                {
                    id: 'rm_10', stepId: 'roman1', timestamp: makeTs(2, 1),
                    totalQuestions: 23, clearCount: 18, firstTryCorrect: 18, accuracy: 78,
                    score: 2560, maxCombo: 7, missCount: 3, thruCount: 2, durationSec: 60,
                    settings: { speed: 'normal', mode: 'time', time: 60 },
                    itemsTested: ['A','I','U','E','O'], itemMistakes: { U: 3, O: 2 }, rowStats: null,
                    vowelStats: { A:{total:5,misses:0}, I:{total:5,misses:0}, U:{total:5,misses:3}, E:{total:4,misses:0}, O:{total:4,misses:2} }
                },
                {
                    id: 'rm_11', stepId: 'roman2', timestamp: makeTs(1, 1),
                    totalQuestions: 16, clearCount: 11, firstTryCorrect: 11, accuracy: 69,
                    score: 1920, maxCombo: 4, missCount: 4, thruCount: 1, durationSec: 60,
                    settings: { speed: 'normal', mode: 'time', time: 60, selectedRows: ['a','ka','sa','ta'] },
                    itemsTested: ['A','I','U','E','O','K','S','T'], itemMistakes: { S: 3, U: 2 },
                    rowStats: { a:{tested:4,correct:4,misses:0}, ka:{tested:4,correct:4,misses:0}, sa:{tested:4,correct:1,misses:3}, ta:{tested:4,correct:2,misses:2} },
                    vowelStats: { A:{total:4,success:4}, I:{total:3,success:3}, U:{total:4,success:2}, E:{total:2,success:2}, O:{total:3,success:2} }
                },
                {
                    id: 'rm_12', stepId: 'roman2', timestamp: makeTs(0, 1),
                    totalQuestions: 14, clearCount: 10, firstTryCorrect: 10, accuracy: 71,
                    score: 2110, maxCombo: 5, missCount: 3, thruCount: 1, durationSec: 60,
                    settings: { speed: 'normal', mode: 'time', time: 60, selectedRows: ['sa','ta'] },
                    itemsTested: ['A','I','U','E','O','S','T'], itemMistakes: { S: 2, U: 1, O: 1 },
                    rowStats: { sa:{tested:6,correct:3,misses:3}, ta:{tested:4,correct:3,misses:1} },
                    vowelStats: { A:{total:2,success:2}, I:{total:2,success:2}, U:{total:2,success:1}, E:{total:2,success:2}, O:{total:2,success:1} }
                }
            ];
            data.steps.abc_b.played = true; data.steps.abc_b.playCount = 1; data.steps.abc_b.allChars = true; data.steps.abc_b.lastPlayedAt = makeTs(10, 1);
            data.steps.abc_read.played = true; data.steps.abc_read.playCount = 1; data.steps.abc_read.allChars = true; data.steps.abc_read.perfect = true; data.steps.abc_read.lastPlayedAt = makeTs(9, 1);
            data.steps.abc_s.played = true; data.steps.abc_s.playCount = 1; data.steps.abc_s.lastPlayedAt = makeTs(8, 1);
            data.steps.abc_upper.played = true; data.steps.abc_upper.playCount = 1; data.steps.abc_upper.lastPlayedAt = makeTs(7, 1);
            data.steps.roman0.played = true; data.steps.roman0.playCount = 2; data.steps.roman0.lastPlayedAt = makeTs(5, 1);
            data.steps.roman_puzzle.played = true; data.steps.roman_puzzle.playCount = 2; data.steps.roman_puzzle.perfect = false; data.steps.roman_puzzle.lastPlayedAt = makeTs(4, 1);
            data.steps.roman1.played = true; data.steps.roman1.playCount = 2; data.steps.roman1.lastPlayedAt = makeTs(2, 1);
            data.steps.roman2.played = true; data.steps.roman2.playCount = 2; data.steps.roman2.lastPlayedAt = makeTs(0, 1);
            return data;
        }

        if (presetId === 'master') {
            data.profileName = 'そら（テスト）';
            STEP_ORDER.forEach((id, idx) => {
                data.steps[id].played = true;
                data.steps[id].allChars = true;
                data.steps[id].perfect = ['abc_b', 'abc_read', 'abc_s', 'abc_upper', 'roman_puzzle'].includes(id);
                data.steps[id].playCount = id === 'roman2' ? 3 : 2;
                data.steps[id].clearCount = id === 'roman2' ? 3 : 2;
                data.steps[id].manualPassed = true;
                data.steps[id].manualPassedAt = makeTs(10 - idx);
                data.steps[id].lastPlayedAt = makeTs(Math.max(0, 7 - idx), 1);
            });
            data.steps.roman2.memo = '全10行クリア！スピード「はやい」でも安定して入力できています。';
            data.sessions = [
                {
                    id: 'ms_1', stepId: 'abc_b', timestamp: makeTs(9, 1),
                    totalQuestions: 26, clearCount: 26, firstTryCorrect: 26, accuracy: 100,
                    score: null, maxCombo: null, missCount: 0, thruCount: 0, durationSec: 120,
                    settings: { voiceMode: 'en', questionCount: 26 },
                    itemsTested: ALPHABET.slice(), itemMistakes: {}, rowStats: null, vowelStats: null
                },
                {
                    id: 'ms_2', stepId: 'abc_b', timestamp: makeTs(8, 1),
                    totalQuestions: 26, clearCount: 26, firstTryCorrect: 26, accuracy: 100,
                    score: null, maxCombo: null, missCount: 0, thruCount: 0, durationSec: 102,
                    settings: { voiceMode: 'en', questionCount: 26 },
                    itemsTested: ALPHABET.slice(), itemMistakes: {}, rowStats: null, vowelStats: null
                },
                {
                    id: 'ms_3', stepId: 'abc_read', timestamp: makeTs(7, 1),
                    totalQuestions: 26, clearCount: 26, firstTryCorrect: 26, accuracy: 100,
                    score: null, maxCombo: null, missCount: 0, thruCount: 0, durationSec: 98,
                    settings: { voiceMode: 'ja', questionCount: 26 },
                    itemsTested: ALPHABET.slice(), itemMistakes: {}, rowStats: null, vowelStats: null
                },
                {
                    id: 'ms_4', stepId: 'abc_s', timestamp: makeTs(6, 1),
                    totalQuestions: 26, clearCount: 26, firstTryCorrect: 26, accuracy: 100,
                    score: null, maxCombo: null, missCount: 0, thruCount: 0, durationSec: 145,
                    settings: { voiceMode: 'en', questionCount: 26 },
                    itemsTested: ALPHABET.slice(), itemMistakes: {}, rowStats: null, vowelStats: null
                },
                {
                    id: 'ms_5', stepId: 'abc_upper', timestamp: makeTs(5, 1),
                    totalQuestions: 26, clearCount: 26, firstTryCorrect: 26, accuracy: 100,
                    score: null, maxCombo: null, missCount: 0, thruCount: 0, durationSec: 140,
                    settings: { voiceMode: 'en', questionCount: 26 },
                    itemsTested: ALPHABET.slice(), itemMistakes: {}, rowStats: null, vowelStats: null
                },
                {
                    id: 'ms_6', stepId: 'roman0', timestamp: makeTs(4, 1),
                    totalQuestions: 25, clearCount: 25, firstTryCorrect: 24, accuracy: 96,
                    score: 4520, maxCombo: 18, missCount: 1, thruCount: 0, durationSec: 132,
                    settings: { mode: 'random', hint: false, questionCount: 25, selectedRows: ROW_ORDER.slice() },
                    itemsTested: ['あ','か','さ','た','な','は','ま','や','ら','わ'],
                    itemMistakes: { 'ん(N)': 1 },
                    rowStats: { a:{tested:3,correct:3,misses:0}, ka:{tested:3,correct:3,misses:0}, sa:{tested:3,correct:3,misses:0}, ta:{tested:3,correct:3,misses:0}, na:{tested:3,correct:3,misses:0}, ha:{tested:3,correct:3,misses:0}, ma:{tested:2,correct:2,misses:0}, ya:{tested:2,correct:2,misses:0}, ra:{tested:2,correct:2,misses:0}, wa:{tested:1,correct:0,misses:1} },
                    vowelStats: null
                },
                {
                    id: 'ms_7', stepId: 'roman_puzzle', timestamp: makeTs(3, 1),
                    totalQuestions: 5, clearCount: 5, firstTryCorrect: 5, accuracy: 100,
                    score: null, maxCombo: null, missCount: 0, thruCount: 0, durationSec: 108,
                    settings: { genre: 'all', spellHint: false, guideGlow: false, shortestCount: 4 },
                    itemsTested: ['ろけっと','えんぴつ','りんご','くるま','ねこ'], itemMistakes: {}, rowStats: null, vowelStats: null
                },
                {
                    id: 'ms_8', stepId: 'roman1', timestamp: makeTs(2, 1),
                    totalQuestions: 23, clearCount: 22, firstTryCorrect: 22, accuracy: 96,
                    score: 4210, maxCombo: 15, missCount: 1, thruCount: 0, durationSec: 60,
                    settings: { speed: 'fast', mode: 'time', time: 60 },
                    itemsTested: ['A','I','U','E','O'], itemMistakes: { E: 1 }, rowStats: null,
                    vowelStats: { A:{total:5,misses:0}, I:{total:5,misses:0}, U:{total:4,misses:0}, E:{total:5,misses:1}, O:{total:4,misses:0} }
                },
                {
                    id: 'ms_9', stepId: 'roman2', timestamp: makeTs(1, 1),
                    totalQuestions: 28, clearCount: 25, firstTryCorrect: 25, accuracy: 89,
                    score: 6820, maxCombo: 14, missCount: 2, thruCount: 1, durationSec: 60,
                    settings: { speed: 'fast', mode: 'time', time: 60, selectedRows: ['a','ka','sa','ta','na'] },
                    itemsTested: ['A','I','U','E','O','K','S','T','N'], itemMistakes: { N: 1, U: 1 },
                    rowStats: { a:{tested:6,correct:6,misses:0}, ka:{tested:5,correct:5,misses:0}, sa:{tested:5,correct:4,misses:1}, ta:{tested:5,correct:5,misses:0}, na:{tested:4,correct:4,misses:0} },
                    vowelStats: { A:{total:6,success:6}, I:{total:5,success:5}, U:{total:6,success:5}, E:{total:5,success:5}, O:{total:6,success:5} }
                },
                {
                    id: 'ms_10', stepId: 'roman2', timestamp: makeTs(0, 1),
                    totalQuestions: 26, clearCount: 23, firstTryCorrect: 23, accuracy: 88,
                    score: 6540, maxCombo: 12, missCount: 3, thruCount: 0, durationSec: 60,
                    settings: { speed: 'fast', mode: 'time', time: 60, selectedRows: ['ha','ma','ya','ra','wa'] },
                    itemsTested: ['A','I','U','E','O','H','M','Y','R','W'], itemMistakes: { W: 2, R: 1 },
                    rowStats: { ha:{tested:5,correct:5,misses:0}, ma:{tested:5,correct:5,misses:0}, ya:{tested:4,correct:4,misses:0}, ra:{tested:5,correct:4,misses:1}, wa:{tested:4,correct:2,misses:2} },
                    vowelStats: { A:{total:6,success:6}, I:{total:4,success:4}, U:{total:5,success:5}, E:{total:4,success:4}, O:{total:4,success:3} }
                }
            ];
            return data;
        }

        if (presetId === 'all_perfect') {
            data.profileName = 'れお（テスト）';
            STEP_ORDER.forEach((id, idx) => {
                data.steps[id].played = true;
                data.steps[id].allChars = true;
                data.steps[id].perfect = true;
                data.steps[id].playCount = 2;
                data.steps[id].clearCount = 2;
                data.steps[id].manualPassed = true;
                data.steps[id].manualPassedAt = makeTs(8 - idx);
                data.steps[id].lastPlayedAt = makeTs(Math.max(0, 7 - idx), 1);
            });
            data.steps.roman2.memo = '全8段すべて全範囲ノーミス達成！レインボーマスター！';
            data.sessions = [
                {
                    id: 'ap_1', stepId: 'abc_b', timestamp: makeTs(7, 1),
                    totalQuestions: 26, clearCount: 26, firstTryCorrect: 26, accuracy: 100,
                    score: null, maxCombo: null, missCount: 0, thruCount: 0, durationSec: 96,
                    settings: { voiceMode: 'en', questionCount: 26, questionOrder: 'weak_first' },
                    itemsTested: ALPHABET.slice(), itemMistakes: {}, rowStats: null, vowelStats: null
                },
                {
                    id: 'ap_2', stepId: 'abc_read', timestamp: makeTs(6, 1),
                    totalQuestions: 26, clearCount: 26, firstTryCorrect: 26, accuracy: 100,
                    score: null, maxCombo: null, missCount: 0, thruCount: 0, durationSec: 92,
                    settings: { voiceMode: 'ja', questionCount: 26, questionOrder: 'weak_first' },
                    itemsTested: ALPHABET.slice(), itemMistakes: {}, rowStats: null, vowelStats: null
                },
                {
                    id: 'ap_3', stepId: 'abc_s', timestamp: makeTs(5, 1),
                    totalQuestions: 26, clearCount: 26, firstTryCorrect: 26, accuracy: 100,
                    score: null, maxCombo: null, missCount: 0, thruCount: 0, durationSec: 128,
                    settings: { voiceMode: 'en', questionCount: 26, questionOrder: 'weak_first' },
                    itemsTested: ALPHABET.slice(), itemMistakes: {}, rowStats: null, vowelStats: null
                },
                {
                    id: 'ap_4', stepId: 'abc_upper', timestamp: makeTs(4, 1),
                    totalQuestions: 26, clearCount: 26, firstTryCorrect: 26, accuracy: 100,
                    score: null, maxCombo: null, missCount: 0, thruCount: 0, durationSec: 125,
                    settings: { voiceMode: 'en', questionCount: 26, questionOrder: 'weak_first' },
                    itemsTested: ALPHABET.slice(), itemMistakes: {}, rowStats: null, vowelStats: null
                },
                {
                    id: 'ap_5', stepId: 'roman0', timestamp: makeTs(3, 1),
                    totalQuestions: 25, clearCount: 25, firstTryCorrect: 25, accuracy: 100,
                    score: 5200, maxCombo: 25, missCount: 0, thruCount: 0, durationSec: 118,
                    settings: { mode: 'random', hint: false, questionCount: 25, selectedRows: ROW_ORDER.slice() },
                    itemsTested: ['あ','か','さ','た','な','は','ま','や','ら','わ'],
                    itemMistakes: {},
                    rowStats: { a:{tested:3,correct:3,misses:0}, ka:{tested:3,correct:3,misses:0}, sa:{tested:3,correct:3,misses:0}, ta:{tested:3,correct:3,misses:0}, na:{tested:3,correct:3,misses:0}, ha:{tested:3,correct:3,misses:0}, ma:{tested:2,correct:2,misses:0}, ya:{tested:2,correct:2,misses:0}, ra:{tested:2,correct:2,misses:0}, wa:{tested:1,correct:1,misses:0} },
                    vowelStats: null
                },
                {
                    id: 'ap_6', stepId: 'roman_puzzle', timestamp: makeTs(2, 1),
                    totalQuestions: 5, clearCount: 5, firstTryCorrect: 5, accuracy: 100,
                    score: null, maxCombo: null, missCount: 0, thruCount: 0, durationSec: 94,
                    settings: { genre: 'all', spellHint: false, guideGlow: false, shortestCount: 5 },
                    itemsTested: ['ろけっと','えんぴつ','りんご','くるま','ねこ'],
                    itemMistakes: {}, rowStats: null, vowelStats: null
                },
                {
                    id: 'ap_7', stepId: 'roman1', timestamp: makeTs(1, 1),
                    totalQuestions: 24, clearCount: 24, firstTryCorrect: 24, accuracy: 100,
                    score: 4860, maxCombo: 24, missCount: 0, thruCount: 0, durationSec: 60,
                    settings: { speed: 'fast', mode: 'time', time: 60 },
                    itemsTested: ['A','I','U','E','O'], itemMistakes: {}, rowStats: null,
                    vowelStats: { A:{total:5,misses:0}, I:{total:5,misses:0}, U:{total:5,misses:0}, E:{total:5,misses:0}, O:{total:4,misses:0} }
                },
                {
                    id: 'ap_8', stepId: 'roman2', timestamp: makeTs(0, 1),
                    totalQuestions: 25, clearCount: 25, firstTryCorrect: 25, accuracy: 100,
                    score: 7950, maxCombo: 25, missCount: 0, thruCount: 0, durationSec: 60,
                    settings: { speed: 'fast', mode: 'time', time: 60, selectedRows: ROW_ORDER.slice() },
                    itemsTested: ['A','I','U','E','O','K','S','T','N','H','M','Y','R','W'],
                    itemMistakes: {},
                    rowStats: { a:{tested:3,correct:3,misses:0}, ka:{tested:3,correct:3,misses:0}, sa:{tested:3,correct:3,misses:0}, ta:{tested:3,correct:3,misses:0}, na:{tested:2,correct:2,misses:0}, ha:{tested:3,correct:3,misses:0}, ma:{tested:2,correct:2,misses:0}, ya:{tested:2,correct:2,misses:0}, ra:{tested:2,correct:2,misses:0}, wa:{tested:2,correct:2,misses:0} },
                    vowelStats: { A:{total:5,success:5}, I:{total:5,success:5}, U:{total:5,success:5}, E:{total:5,success:5}, O:{total:5,success:5} }
                }
            ];
            return data;
        }

        // Default: 'growing'
        data.samplePresetId = 'growing';
        data.profileName = 'たろう（テスト）';
        data.steps.abc_b.manualPassed = true; data.steps.abc_b.manualPassedAt = makeTs(6);
        data.steps.abc_b.memo = '英語モードにも慣れてきてバッチリ！';
        data.steps.abc_read.manualPassed = true; data.steps.abc_read.manualPassedAt = makeTs(4);
        data.steps.abc_s.memo = 'b と d は克服！p と q を次回少し確認。';
        data.steps.roman_puzzle.memo = 'どうぶつ5問に挑戦。とら・かめで少し迷いあり。';

        data.sessions = [
            {
                id: 'gr_1', stepId: 'abc_b', timestamp: makeTs(8, 2),
                totalQuestions: 10, clearCount: 7, firstTryCorrect: 7, accuracy: 70,
                score: null, maxCombo: null, missCount: 4, thruCount: 0, durationSec: 78,
                settings: { voiceMode: 'ja', questionCount: 10 },
                itemsTested: ['A','B','C','D','G','H','J','M','N','S'],
                itemMistakes: { B: 1, D: 1, G: 1, J: 1 }, rowStats: null, vowelStats: null
            },
            {
                id: 'gr_2', stepId: 'abc_b', timestamp: makeTs(6, 1),
                totalQuestions: 26, clearCount: 25, firstTryCorrect: 25, accuracy: 96,
                score: null, maxCombo: null, missCount: 1, thruCount: 0, durationSec: 165,
                settings: { voiceMode: 'en', questionCount: 26 },
                itemsTested: ALPHABET.slice(), itemMistakes: { Q: 1 }, rowStats: null, vowelStats: null
            },
            {
                id: 'gr_3', stepId: 'abc_read', timestamp: makeTs(5, 2),
                totalQuestions: 10, clearCount: 8, firstTryCorrect: 8, accuracy: 80,
                score: null, maxCombo: null, missCount: 2, thruCount: 0, durationSec: 72,
                settings: { voiceMode: 'ja', questionCount: 10 },
                itemsTested: ['A','C','E','G','I','J','K','L','S','W'],
                itemMistakes: { C: 1, G: 1 }, rowStats: null, vowelStats: null
            },
            {
                id: 'gr_4', stepId: 'abc_read', timestamp: makeTs(4, 1),
                totalQuestions: 10, clearCount: 10, firstTryCorrect: 10, accuracy: 100,
                score: null, maxCombo: null, missCount: 0, thruCount: 0, durationSec: 60,
                settings: { voiceMode: 'ja', questionCount: 10 },
                itemsTested: ['B','C','D','E','F','G','H','J','S','Z'],
                itemMistakes: {}, rowStats: null, vowelStats: null
            },
            {
                id: 'gr_5', stepId: 'abc_s', timestamp: makeTs(3, 3),
                totalQuestions: 10, clearCount: 8, firstTryCorrect: 8, accuracy: 80,
                score: null, maxCombo: null, missCount: 2, thruCount: 0, durationSec: 108,
                settings: { voiceMode: 'ja', questionCount: 10 },
                itemsTested: ['A','B','D','E','G','P','Q','R','T','Y'],
                itemMistakes: { P: 1, Q: 1 }, rowStats: null, vowelStats: null
            },
            {
                id: 'gr_6', stepId: 'abc_s', timestamp: makeTs(2, 1),
                totalQuestions: 10, clearCount: 8, firstTryCorrect: 8, accuracy: 80,
                score: null, maxCombo: null, missCount: 3, thruCount: 0, durationSec: 94,
                settings: { voiceMode: 'ja', questionCount: 10 },
                itemsTested: ['A','B','D','F','G','M','P','Q','R','U'],
                itemMistakes: { P: 1, Q: 2 }, rowStats: null, vowelStats: null
            },
            {
                id: 'gr_7', stepId: 'abc_upper', timestamp: makeTs(1, 2),
                totalQuestions: 10, clearCount: 7, firstTryCorrect: 7, accuracy: 70,
                score: null, maxCombo: null, missCount: 4, thruCount: 0, durationSec: 102,
                settings: { voiceMode: 'ja', questionCount: 10 },
                itemsTested: ['A','B','D','E','G','I','L','P','Q','R'],
                itemMistakes: { P: 1, Q: 1, L: 1, G: 1 }, rowStats: null, vowelStats: null
            },
            {
                id: 'gr_8', stepId: 'roman0', timestamp: makeTs(0, 2),
                totalQuestions: 10, clearCount: 10, firstTryCorrect: 8, accuracy: 80,
                score: 1240, maxCombo: 5, missCount: 3, thruCount: 0, durationSec: 95,
                settings: { mode: 'step', hint: true, questionCount: 10, selectedRows: ['a','ka','sa'] },
                itemsTested: ['あ','い','う','え','お','か','き','く','さ','し'],
                itemMistakes: { 'し(S)': 2, 'く(K)': 1 },
                rowStats: { a:{tested:5,correct:5,misses:0}, ka:{tested:3,correct:2,misses:1}, sa:{tested:2,correct:1,misses:2} },
                vowelStats: null
            },
            {
                id: 'gr_9', stepId: 'roman_puzzle', timestamp: makeTs(0, 1),
                totalQuestions: 5, clearCount: 5, firstTryCorrect: 3, accuracy: 71,
                score: null, maxCombo: null, missCount: 2, thruCount: 0, durationSec: 162,
                settings: { genre: 'animal', spellHint: true, guideGlow: true, shortestCount: 1 },
                itemsTested: ['ねこ','いぬ','とら','うま','かめ'],
                itemMistakes: { 'とら': 1, 'かめ': 1 }, rowStats: null, vowelStats: null
            }
        ];
        data.steps.abc_b.played = true; data.steps.abc_b.playCount = 2; data.steps.abc_b.allChars = true; data.steps.abc_b.lastPlayedAt = makeTs(6, 1);
        data.steps.abc_read.played = true; data.steps.abc_read.playCount = 2; data.steps.abc_read.perfect = false; data.steps.abc_read.lastPlayedAt = makeTs(4, 1);
        data.steps.abc_s.played = true; data.steps.abc_s.playCount = 2; data.steps.abc_s.lastPlayedAt = makeTs(2, 1);
        data.steps.abc_upper.played = true; data.steps.abc_upper.playCount = 1; data.steps.abc_upper.lastPlayedAt = makeTs(1, 2);
        data.steps.roman0.played = true; data.steps.roman0.playCount = 1; data.steps.roman0.lastPlayedAt = makeTs(0, 2);
        data.steps.roman_puzzle.played = true; data.steps.roman_puzzle.playCount = 1; data.steps.roman_puzzle.lastPlayedAt = makeTs(0, 1);
        return data;
    }

    const defaultAdapter = createLocalStorageAdapter();
    const target = (typeof ProgressManager !== 'undefined' && ProgressManager) ? ProgressManager : {};

    Object.assign(target, {
        STORAGE_KEY_PREFIX,
        LEGACY_STORAGE_KEY,
        BACKUP_KEY,
        SCHEMA_VERSION,
        CURRICULUM: ACTIVE_CURRICULUM,
        ALPHABET,
        ROW_ORDER,
        ROW_LABELS,
        VOWELS,
        GENRE_LABELS,
        CONFUSION_PAIRS,
        STEPS,
        STEP_ORDER,
        SAMPLE_PRESETS,

        _userId: 'local-default',
        _storageKey: null,
        _adapter: defaultAdapter,
        _onSave: null,

        configure(options = {}) {
            if (typeof options.userId === 'string' && options.userId.trim()) {
                this._userId = options.userId.trim();
            }
            if (options.storageKey !== undefined) {
                this._storageKey = options.storageKey || null;
            }
            if (options.adapter && typeof options.adapter.load === 'function' && typeof options.adapter.save === 'function') {
                this._adapter = options.adapter;
            }
            if (options.onSave !== undefined) {
                this._onSave = typeof options.onSave === 'function' ? options.onSave : null;
            }
            this._emitChange({ action: 'configure' });
            return this;
        },

        getStorageKey() {
            if (this._storageKey) return this._storageKey;
            if (!this._userId || this._userId === 'local-default') {
                return STORAGE_KEY_PREFIX;
            }
            return `${STORAGE_KEY_PREFIX}:${this._userId}`;
        },

        _migrateLegacyIfNeeded() {
            const legacy = this._adapter.load(LEGACY_STORAGE_KEY);
            if (!legacy || typeof legacy !== 'object' || Array.isArray(legacy.sessions)) return null;
            const migrated = createEmptyData(this._userId);
            let foundAny = false;
            STEP_ORDER.forEach(id => {
                const raw = legacy[id];
                if (raw && typeof raw === 'object') {
                    foundAny = true;
                    migrated.steps[id] = {
                        played: Boolean(raw.played || raw.cleared || (Number(raw.playCount) || 0) > 0),
                        legacyCleared: Boolean(raw.cleared),
                        allChars: Boolean(raw.allChars),
                        perfect: Boolean(raw.perfect),
                        playCount: Math.max(0, Number(raw.playCount) || 0),
                        clearCount: Math.max(0, Number(raw.clearCount) || 0),
                        lastPlayedAt: typeof raw.lastPlayedAt === 'string' ? raw.lastPlayedAt : null,
                        manualPassed: Boolean(raw.cleared),
                        manualPassedAt: raw.cleared ? (raw.lastPlayedAt || null) : null,
                        memo: ''
                    };
                }
            });
            return foundAny ? migrated : null;
        },

        load() {
            const raw = this._adapter.load(this.getStorageKey());
            if (raw) {
                return normalizeData(raw, this._userId);
            }
            if (this._userId === 'local-default' && !this._storageKey) {
                const migrated = this._migrateLegacyIfNeeded();
                if (migrated) return migrated;
            }
            return createEmptyData(this._userId);
        },

        save(data, meta = {}) {
            const normalized = normalizeData(data, this._userId);
            normalized.updatedAt = nowIso();
            this._adapter.save(this.getStorageKey(), normalized);
            if (this._onSave) {
                try {
                    this._onSave(normalized, meta.session || null);
                } catch (e) {
                    console.warn('ProgressManager onSave hook error:', e);
                }
            }
            this._emitChange(meta);
            return normalized;
        },

        _emitChange(detail) {
            try {
                if (typeof root.dispatchEvent === 'function' && typeof root.CustomEvent === 'function') {
                    root.dispatchEvent(new root.CustomEvent('progressChanged', { detail: detail || {} }));
                }
            } catch (e) {
                // ignore
            }
        },

        // ---- 判定モード / メモ / プロフィール ----
        getAdvancementMode() {
            return this.load().settings.advancementMode || 'auto';
        },

        setAdvancementMode(mode) {
            const next = mode === 'manual' ? 'manual' : 'auto';
            const data = this.load();
            data.settings.advancementMode = next;
            this.save(data, { action: 'advancementMode', mode: next });
            return next;
        },

        setProfileName(name) {
            const data = this.load();
            data.profileName = typeof name === 'string' ? name.trim().slice(0, 40) : '';
            this.save(data, { action: 'profileName' });
            return data.profileName;
        },

        setManualPass(appId, passed) {
            if (!STEPS[appId]) return false;
            const data = this.load();
            const boolVal = Boolean(passed);
            data.steps[appId].manualPassed = boolVal;
            data.steps[appId].manualPassedAt = boolVal ? nowIso() : null;
            this.save(data, { action: 'manualPass', appId, passed: boolVal });
            return boolVal;
        },

        setStepMemo(appId, memo) {
            if (!STEPS[appId]) return '';
            const data = this.load();
            data.steps[appId].memo = typeof memo === 'string' ? memo.slice(0, 200) : '';
            this.save(data, { action: 'memo', appId });
            return data.steps[appId].memo;
        },

        getStepWeakItems(appId, dataArg) {
            const data = dataArg || this.load();
            const weak = new Set();
            data.sessions.forEach(s => {
                if (s.stepId !== appId || !s.itemMistakes) return;
                Object.entries(s.itemMistakes).forEach(([k, count]) => {
                    if ((Number(count) || 0) > 0) {
                        weak.add(extractBaseMistakeKey(k));
                    }
                });
            });
            return weak;
        },

        // ---- パーフェクト判定（全範囲を1回でノーミス達成）----
        isFullPerfectSession(appId, s) {
            if (!s) return false;
            if (appId === 'abc_b' || appId === 'abc_read' || appId === 'abc_s' || appId === 'abc_upper') {
                return s.totalQuestions >= 26 && s.accuracy === 100 && s.missCount === 0;
            }
            if (appId === 'roman0') {
                return Boolean(
                    s.settings &&
                    Array.isArray(s.settings.selectedRows) &&
                    s.settings.selectedRows.length >= 10 &&
                    s.totalQuestions >= 20 &&
                    s.missCount === 0 &&
                    s.accuracy === 100
                );
            }
            if (appId === 'roman_puzzle') {
                return Boolean(
                    s.settings &&
                    s.settings.genre === 'all' &&
                    s.clearCount >= 5 &&
                    s.missCount === 0
                );
            }
            if (appId === 'roman1') {
                return Boolean(
                    s.clearCount >= 10 &&
                    s.missCount === 0 &&
                    s.thruCount === 0 &&
                    s.vowelStats &&
                    VOWELS.every(v => ((s.vowelStats[v] && s.vowelStats[v].total) || 0) > 0)
                );
            }
            if (appId === 'roman2') {
                return Boolean(
                    s.settings &&
                    Array.isArray(s.settings.selectedRows) &&
                    s.settings.selectedRows.length >= 10 &&
                    s.clearCount >= 15 &&
                    s.missCount === 0 &&
                    s.thruCount === 0
                );
            }
            return false;
        },

        // ---- 評価ロジック（純粋関数）----
        evaluateStep(appId, dataArg) {
            const step = STEPS[appId];
            if (!step) return null;
            const data = dataArg || this.load();
            const sessions = data.sessions.filter(s => s.stepId === appId);
            const stepMeta = data.steps[appId] || createDefaultStepMeta();
            const advancementMode = data.settings.advancementMode || 'auto';
            const today = nowIso();

            const playCount = Math.max(sessions.length, stepMeta.playCount || 0);
            const todayCount = sessions.filter(s => isSameLocalDay(s.timestamp, today)).length;
            const latestSession = sessions.length > 0 ? sessions[sessions.length - 1] : null;
            const lastPlayedAt = latestSession ? latestSession.timestamp : stepMeta.lastPlayedAt;

            let bestAccuracy = 0;
            let bestScore = null;
            sessions.forEach(s => {
                if ((Number(s.accuracy) || 0) > bestAccuracy) bestAccuracy = Number(s.accuracy) || 0;
                if (s.score != null && (bestScore === null || s.score > bestScore)) {
                    bestScore = s.score;
                }
            });

            let autoStars = 0;
            let rowMap = null;
            let clearedRowsCount = 0;

            if (sessions.length >= 1) {
                autoStars = 1;

                if (appId === 'abc_b' || appId === 'abc_read' || appId === 'abc_s' || appId === 'abc_upper') {
                    const perfect5Sessions = sessions.filter(s => s.totalQuestions >= 5 && s.accuracy === 100);
                    const pass2 =
                        sessions.some(s => (s.totalQuestions >= 10 && s.accuracy >= 80) || (s.totalQuestions >= 26 && s.accuracy >= 75)) ||
                        perfect5Sessions.length >= 2;
                    if (pass2) autoStars = 2;

                    const perfect10Sessions = sessions.filter(s => s.totalQuestions >= 10 && s.accuracy === 100);
                    const distinctPerfectLetters = new Set();
                    perfect10Sessions.forEach(s => {
                        (s.itemsTested || []).forEach(ch => {
                            if (typeof ch === 'string' && ch.length === 1) distinctPerfectLetters.add(ch.toUpperCase());
                        });
                    });
                    const pass3 =
                        sessions.some(s => s.totalQuestions >= 26 && s.accuracy >= 95) ||
                        (perfect10Sessions.length >= 2 && distinctPerfectLetters.size >= 18);
                    if (pass3) autoStars = 3;
                } else if (appId === 'roman0') {
                    rowMap = computeRowMapFromSessions(sessions);
                    clearedRowsCount = ROW_ORDER.filter(rk => rowMap[rk].cleared).length;
                    if (sessions.some(s => s.totalQuestions >= 10 && s.accuracy >= 85)) {
                        autoStars = 2;
                    }
                    if (sessions.some(s =>
                        (s.totalQuestions >= 20 && s.accuracy >= 95) ||
                        (s.totalQuestions >= 10 && s.settings && s.settings.hint === false && s.accuracy >= 90)
                    )) {
                        autoStars = 3;
                    }
                } else if (appId === 'roman_puzzle') {
                    if (sessions.some(s => s.clearCount >= 3 && s.accuracy >= 75)) {
                        autoStars = 2;
                    }
                    const perfectGenres = new Set();
                    sessions.forEach(s => {
                        if (s.clearCount >= 3 && s.missCount === 0 && s.settings && s.settings.genre) {
                            perfectGenres.add(s.settings.genre);
                        }
                    });
                    const pass3 =
                        sessions.some(s =>
                            s.clearCount >= 4 && s.missCount === 0 && s.settings &&
                            (s.settings.genre === 'all' || s.settings.spellHint === false || (Number(s.settings.shortestCount) || 0) >= 3)
                        ) ||
                        perfectGenres.size >= 2;
                    if (pass3) autoStars = 3;
                } else if (appId === 'roman1') {
                    if (sessions.some(s =>
                        (s.clearCount >= 10 && s.accuracy >= 80) ||
                        (s.settings && s.settings.mode === 'nomiss' && s.clearCount >= 8)
                    )) {
                        autoStars = 2;
                    }
                    if (sessions.some(s =>
                        (s.settings && s.settings.speed !== 'slow' && s.clearCount >= 15 && s.accuracy >= 90) ||
                        (s.settings && s.settings.mode === 'nomiss' && s.clearCount >= 12)
                    )) {
                        autoStars = 3;
                    }
                } else if (appId === 'roman2') {
                    rowMap = computeRowMapFromSessions(sessions);
                    clearedRowsCount = ROW_ORDER.filter(rk => rowMap[rk].cleared).length;
                    if (clearedRowsCount >= 3 || sessions.some(s => s.clearCount >= 12 && s.accuracy >= 80)) {
                        autoStars = 2;
                    }
                    if (
                        clearedRowsCount >= 8 &&
                        sessions.some(s => s.settings && s.settings.speed !== 'slow' && s.accuracy >= 85 && s.clearCount >= 15)
                    ) {
                        autoStars = 3;
                    }
                }
            } else {
                if (appId === 'roman0' || appId === 'roman2') {
                    rowMap = computeRowMapFromSessions([]);
                }
                if (stepMeta.legacyCleared) {
                    autoStars = stepMeta.perfect ? 3 : 2;
                } else if (stepMeta.played || playCount > 0) {
                    autoStars = 1;
                }
            }

            const fullPerfect = sessions.length > 0
                ? sessions.some(s => this.isFullPerfectSession(appId, s))
                : Boolean(stepMeta.legacyCleared && stepMeta.perfect);
            if (fullPerfect) {
                autoStars = 3;
            }
            const noMissCount = sessions.filter(s => s.clearCount > 0 && s.missCount === 0 && s.thruCount === 0).length;

            const autoPassed = autoStars >= 2;
            const manualPassed = Boolean(stepMeta.manualPassed);
            const effectivePassed = advancementMode === 'manual' ? manualPassed : autoPassed;
            const master = Boolean(effectivePassed && autoStars === 3);

            let status = 'not_started';
            if (fullPerfect && effectivePassed) {
                status = 'perfect';
            } else if (master) {
                status = 'master';
            } else if (effectivePassed) {
                status = 'passed';
            } else if (stepMeta.played || playCount > 0) {
                status = 'in_progress';
            }

            return {
                step,
                stepId: appId,
                playCount,
                todayCount,
                lastPlayedAt,
                latestSession,
                bestAccuracy,
                bestScore,
                autoStars,
                autoPassed,
                manualPassed,
                manualPassedAt: stepMeta.manualPassedAt,
                memo: stepMeta.memo || '',
                allChars: Boolean(stepMeta.allChars),
                master,
                perfect: fullPerfect,
                noMissCount,
                advancementMode,
                effectivePassed,
                status,
                rowMap,
                clearedRowsCount
            };
        },

        // ---- 既存 common.js / index.html 互換API ----
        getRecord(appId) {
            if (!appId || !STEPS[appId]) {
                return {
                    played: false,
                    cleared: false,
                    autoPassed: false,
                    manualPassed: false,
                    autoStars: 0,
                    allChars: false,
                    master: false,
                    perfect: false,
                    noMissCount: 0,
                    playCount: 0,
                    clearCount: 0,
                    lastPlayedAt: null,
                    bestAccuracy: 0,
                    bestScore: null,
                    memo: ''
                };
            }
            const data = this.load();
            const meta = data.steps[appId] || createDefaultStepMeta();
            const ev = this.evaluateStep(appId, data);
            return {
                played: Boolean(meta.played || ev.playCount > 0),
                cleared: ev.effectivePassed,
                autoPassed: ev.autoPassed,
                manualPassed: ev.manualPassed,
                autoStars: ev.autoStars,
                allChars: Boolean(meta.allChars),
                master: ev.master,
                perfect: ev.perfect,
                noMissCount: ev.noMissCount,
                playCount: ev.playCount,
                clearCount: Math.max(meta.clearCount || 0, ev.effectivePassed ? 1 : 0),
                lastPlayedAt: ev.lastPlayedAt,
                bestAccuracy: ev.bestAccuracy,
                bestScore: ev.bestScore,
                memo: meta.memo || ''
            };
        },

        markPlayed(appId) {
            if (!appId || !STEPS[appId]) return;
            const data = this.load();
            const meta = data.steps[appId];
            meta.played = true;
            meta.playCount = (meta.playCount || 0) + 1;
            meta.lastPlayedAt = nowIso();
            this.save(data, { action: 'markPlayed', appId });
        },

        markCleared(appId, metaArg = {}) {
            if (!appId || !STEPS[appId]) {
                return { isFirstClear: false, isAllJustCleared: false, clearedCount: this.getClearedCount() };
            }
            const data = this.load();
            const prevClearedCount = STEP_ORDER.filter(id => this.evaluateStep(id, data).effectivePassed).length;
            const wasAllCleared = prevClearedCount === STEP_ORDER.length;
            const prevEval = this.evaluateStep(appId, data);
            const meta = data.steps[appId];

            const latestForStep = data.sessions.filter(s => s.stepId === appId).slice(-1)[0];
            const hasRecentSession = latestForStep && (Date.now() - new Date(latestForStep.timestamp).getTime()) < 5000;

            meta.played = true;
            meta.allChars = Boolean(meta.allChars || metaArg.allChars);
            meta.perfect = Boolean(meta.perfect || metaArg.perfect);
            meta.playCount = Math.max(meta.playCount || 0, 1);
            if (!hasRecentSession) {
                meta.legacyCleared = true;
                meta.clearCount = (meta.clearCount || 0) + 1;
            }
            meta.lastPlayedAt = nowIso();

            const saved = this.save(data, { action: 'markCleared', appId });
            const nextEval = this.evaluateStep(appId, saved);
            const clearedCount = STEP_ORDER.filter(id => this.evaluateStep(id, saved).effectivePassed).length;
            return {
                isFirstClear: !prevEval.effectivePassed && nextEval.effectivePassed,
                isAllJustCleared: !wasAllCleared && clearedCount === STEP_ORDER.length,
                clearedCount
            };
        },

        recordSession(appId, payload = {}) {
            const step = STEPS[appId];
            if (!step) {
                console.warn('ProgressManager.recordSession: unknown appId', appId);
                return null;
            }

            const data = this.load();
            const prevClearedCount = STEP_ORDER.filter(id => this.evaluateStep(id, data).effectivePassed).length;
            const wasAllCleared = prevClearedCount === STEP_ORDER.length;
            const prevEval = this.evaluateStep(appId, data);
            const prevWeakItems = this.getStepWeakItems(appId, data);

            const normalizedMistakes = {};
            if (payload.itemMistakes && typeof payload.itemMistakes === 'object') {
                Object.entries(payload.itemMistakes).forEach(([k, v]) => {
                    const num = Number(v) || 0;
                    if (num > 0) normalizedMistakes[k] = num;
                });
            }

            const session = {
                id: 's_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
                stepId: appId,
                timestamp: nowIso(),
                totalQuestions: Math.max(0, Number(payload.totalQuestions) || 0),
                clearCount: Math.max(0, Number(payload.clearCount ?? payload.firstTryCorrect) || 0),
                firstTryCorrect: Math.max(0, Number(payload.firstTryCorrect ?? payload.clearCount) || 0),
                accuracy: Math.max(0, Math.min(100, Math.round(Number(payload.accuracy) || 0))),
                score: payload.score != null ? Math.round(Number(payload.score)) : null,
                maxCombo: payload.maxCombo != null ? Number(payload.maxCombo) : null,
                missCount: Math.max(0, Number(payload.missCount) || 0),
                thruCount: Math.max(0, Number(payload.thruCount) || 0),
                durationSec: Math.max(1, Math.round(Number(payload.durationSec) || 1)),
                settings: payload.settings && typeof payload.settings === 'object' ? payload.settings : {},
                itemsTested: Array.isArray(payload.itemsTested) ? payload.itemsTested : [],
                itemMistakes: normalizedMistakes,
                rowStats: payload.rowStats && typeof payload.rowStats === 'object' ? payload.rowStats : null,
                vowelStats: payload.vowelStats && typeof payload.vowelStats === 'object' ? payload.vowelStats : null
            };

            data.sessions.push(session);
            if (data.sessions.length > MAX_SESSIONS) {
                data.sessions = data.sessions.slice(-MAX_SESSIONS);
            }

            const meta = data.steps[appId];
            meta.played = true;
            meta.playCount = Math.max((meta.playCount || 0), data.sessions.filter(s => s.stepId === appId).length);
            meta.clearCount = (meta.clearCount || 0) + 1;
            let cumulativeAllCleared = false;
            if (['abc_b', 'abc_read', 'abc_s', 'abc_upper'].includes(appId)) {
                cumulativeAllCleared = this.getStepAlphabetMastery(appId, data).allCleared;
            }
            const isSessionNoMiss = session.clearCount > 0 && session.missCount === 0 && session.thruCount === 0;
            const isFullPerfect = this.isFullPerfectSession(appId, session);
            meta.allChars = Boolean(meta.allChars || payload.allChars || cumulativeAllCleared);
            meta.perfect = Boolean(meta.perfect || isFullPerfect);
            meta.lastPlayedAt = session.timestamp;

            const savedData = this.save(data, { action: 'recordSession', appId, session });
            const nextEval = this.evaluateStep(appId, savedData);
            const clearedCount = STEP_ORDER.filter(id => this.evaluateStep(id, savedData).effectivePassed).length;

            // 苦手リベンジ（克服した文字）
            const mistakeBaseKeys = new Set(Object.keys(normalizedMistakes).map(extractBaseMistakeKey));
            const overcomeSet = new Set();
            session.itemsTested.forEach(item => {
                const base = extractBaseMistakeKey(item);
                if (prevWeakItems.has(base) && !mistakeBaseKeys.has(base)) {
                    overcomeSet.add(base);
                }
            });
            const overcomeItems = Array.from(overcomeSet).slice(0, 6);

            const todayTotalPlays = savedData.sessions.filter(s => isSameLocalDay(s.timestamp, session.timestamp)).length;
            const nextStepId = step.number < STEP_ORDER.length ? STEP_ORDER[step.number] : null;
            const nextStep = nextStepId ? STEPS[nextStepId] : null;

            const progressInfo = {
                isFirstClear: !prevEval.effectivePassed && nextEval.effectivePassed,
                isAllJustCleared: !wasAllCleared && clearedCount === STEP_ORDER.length,
                clearedCount
            };

            return {
                step,
                session,
                prevEval,
                nextEval,
                isNewBestAccuracy: prevEval.playCount > 0 && session.accuracy > prevEval.bestAccuracy,
                isNewBestScore: session.score != null && prevEval.bestScore != null && session.score > prevEval.bestScore,
                accuracyDiff: prevEval.latestSession ? (session.accuracy - prevEval.latestSession.accuracy) : null,
                justPassed: progressInfo.isFirstClear,
                justMastered: !prevEval.master && nextEval.master,
                justFullPerfect: !prevEval.perfect && nextEval.perfect,
                isSessionNoMiss,
                isFullPerfect,
                overcomeItems,
                nextStep,
                todayTotalPlays,
                allTotalPlays: savedData.sessions.length,
                progressInfo
            };
        },

        hasAnyRecord() {
            const data = this.load();
            return data.sessions.length > 0 || STEP_ORDER.some(id => {
                const m = data.steps[id];
                return m && (m.played || m.legacyCleared || m.manualPassed || m.playCount > 0);
            });
        },

        getStatsSummary() {
            const data = this.load();
            let playedCount = 0;
            let clearedCount = 0;
            let allCharsCount = 0;
            let masterCount = 0;
            let perfectCount = 0;
            STEP_ORDER.forEach(id => {
                const m = data.steps[id] || createDefaultStepMeta();
                const ev = this.evaluateStep(id, data);
                if (m.played || ev.playCount > 0) playedCount++;
                if (ev.effectivePassed) clearedCount++;
                if (m.allChars) allCharsCount++;
                if (ev.master) masterCount++;
                if (ev.perfect) perfectCount++;
            });
            return {
                playedCount,
                clearedCount,
                allCharsCount,
                masterCount,
                perfectCount,
                total: STEP_ORDER.length
            };
        },

        isCleared(appId) {
            const ev = this.evaluateStep(appId);
            return Boolean(ev && ev.effectivePassed);
        },

        getClearedCount() {
            const data = this.load();
            return STEP_ORDER.filter(id => this.evaluateStep(id, data).effectivePassed).length;
        },

        getNextStep(dataArg) {
            const data = dataArg || this.load();
            const foundId = STEP_ORDER.find(id => !this.evaluateStep(id, data).effectivePassed);
            if (!foundId) return null;
            return ACTIVE_CURRICULUM.find(c => c.id === foundId) || STEPS[foundId];
        },

        getNextOf(appId) {
            const idx = ACTIVE_CURRICULUM.findIndex(item => item.id === appId);
            if (idx === -1 || idx >= ACTIVE_CURRICULUM.length - 1) return null;
            return ACTIVE_CURRICULUM[idx + 1];
        },

        snapshot() {
            return JSON.parse(JSON.stringify(this.load()));
        },

        restore(snap) {
            if (!snap || typeof snap !== 'object') return;
            if (snap.schemaVersion === SCHEMA_VERSION && Array.isArray(snap.sessions)) {
                this.save(snap, { action: 'restore' });
            } else {
                const migrated = createEmptyData(this._userId);
                STEP_ORDER.forEach(id => {
                    const s = snap[id];
                    if (s && typeof s === 'object') {
                        migrated.steps[id].played = Boolean(s.played);
                        migrated.steps[id].legacyCleared = Boolean(s.cleared);
                        migrated.steps[id].allChars = Boolean(s.allChars);
                        migrated.steps[id].perfect = Boolean(s.perfect);
                    }
                });
                this.save(migrated, { action: 'restore' });
            }
        },

        resetAll() {
            this._adapter.clear(this.getStorageKey());
            if (this._userId === 'local-default' && !this._storageKey) {
                this._adapter.clear(LEGACY_STORAGE_KEY);
                this._adapter.clear(BACKUP_KEY);
            }
            this._emitChange({ action: 'reset' });
        },

        // ---- ステップ別アルファベット習熟度・出題ピックアップ（1F〜4F） ----
        getStepAlphabetMastery(appId, dataArg) {
            const data = dataArg || this.load();
            const sessions = data.sessions.filter(s => s.stepId === appId);
            const letters = {};
            ALPHABET.forEach(ch => {
                letters[ch] = {
                    char: ch,
                    lastOutcome: 'none', // 'none' | 'cleared' | 'missed'
                    everMissed: false,
                    totalTested: 0,
                    totalMistakes: 0
                };
            });

            sessions.forEach(s => {
                const testedSet = new Set();
                (s.itemsTested || []).forEach(ch => {
                    const up = String(ch).toUpperCase();
                    if (letters[up]) testedSet.add(up);
                });
                const mistakeMap = {};
                Object.entries(s.itemMistakes || {}).forEach(([k, v]) => {
                    const up = extractBaseMistakeKey(k).toUpperCase();
                    const num = Number(v) || 0;
                    if (letters[up] && num > 0) {
                        mistakeMap[up] = (mistakeMap[up] || 0) + num;
                        testedSet.add(up);
                    }
                });
                testedSet.forEach(up => {
                    const info = letters[up];
                    info.totalTested += 1;
                    if (mistakeMap[up] > 0) {
                        info.lastOutcome = 'missed';
                        info.everMissed = true;
                        info.totalMistakes += mistakeMap[up];
                    } else {
                        info.lastOutcome = 'cleared';
                    }
                });
            });

            const missed = [];
            const untested = [];
            const overcome = [];
            const mastered = [];
            ALPHABET.forEach(ch => {
                const info = letters[ch];
                if (info.lastOutcome === 'missed') missed.push(ch);
                else if (info.lastOutcome === 'none') untested.push(ch);
                else if (info.everMissed) overcome.push(ch);
                else mastered.push(ch);
            });

            const cleared = overcome.concat(mastered);
            return {
                appId,
                letters,
                missed,
                untested,
                overcome,
                mastered,
                cleared,
                clearedCount: cleared.length,
                remainingCount: ALPHABET.length - cleared.length,
                allCleared: cleared.length === ALPHABET.length
            };
        },

        pickAlphabetQuestions(appId, count, mode = 'weak_first', dataArg) {
            const shuffle = (arr) => {
                const copy = arr.slice();
                for (let i = copy.length - 1; i > 0; i--) {
                    const j = Math.floor(Math.random() * (i + 1));
                    const tmp = copy[i];
                    copy[i] = copy[j];
                    copy[j] = tmp;
                }
                return copy;
            };

            const targetCount = Math.max(1, Math.min(ALPHABET.length, Number(count) || ALPHABET.length));
            if (mode !== 'weak_first' || targetCount >= ALPHABET.length) {
                return shuffle(ALPHABET).slice(0, targetCount);
            }

            // 案B：にがて(missed) → まだ(untested) を優先し、足りない分は 克服済み(overcome) → 安定(mastered) で補う
            const m = this.getStepAlphabetMastery(appId, dataArg);
            const ordered = [
                ...shuffle(m.missed),
                ...shuffle(m.untested),
                ...shuffle(m.overcome),
                ...shuffle(m.mastered)
            ];
            const picked = [];
            const seen = new Set();
            for (let i = 0; i < ordered.length && picked.length < targetCount; i++) {
                const ch = ordered[i];
                if (!seen.has(ch)) {
                    seen.add(ch);
                    picked.push(ch);
                }
            }
            return shuffle(picked);
        },

        // ---- 分析ロジック（純粋関数）----
        getAlphabetAnalytics(dataArg, filterStepId = 'all') {
            const data = dataArg || this.load();
            const alphaIds = ['abc_b', 'abc_read', 'abc_s', 'abc_upper'];
            const targetIds = (filterStepId && filterStepId !== 'all' && alphaIds.includes(filterStepId))
                ? [filterStepId]
                : alphaIds;

            const relevantSessions = data.sessions.filter(s => targetIds.includes(s.stepId));
            const recentSessions = relevantSessions.slice(-RECENT_WINDOW);

            const letters = {};
            ALPHABET.forEach(ch => {
                letters[ch] = {
                    char: ch,
                    totalTested: 0,
                    totalMistakes: 0,
                    recentTested: 0,
                    recentMistakes: 0,
                    status: 'untested'
                };
            });

            relevantSessions.forEach(s => {
                const seen = new Set();
                (s.itemsTested || []).forEach(ch => {
                    const up = String(ch).toUpperCase();
                    if (letters[up] && !seen.has(up)) {
                        letters[up].totalTested += 1;
                        seen.add(up);
                    }
                });
                Object.entries(s.itemMistakes || {}).forEach(([k, count]) => {
                    const up = extractBaseMistakeKey(k).toUpperCase();
                    if (letters[up]) {
                        letters[up].totalMistakes += Number(count) || 0;
                    }
                });
            });

            recentSessions.forEach(s => {
                const seen = new Set();
                (s.itemsTested || []).forEach(ch => {
                    const up = String(ch).toUpperCase();
                    if (letters[up] && !seen.has(up)) {
                        letters[up].recentTested += 1;
                        seen.add(up);
                    }
                });
                Object.entries(s.itemMistakes || {}).forEach(([k, count]) => {
                    const up = extractBaseMistakeKey(k).toUpperCase();
                    if (letters[up]) {
                        letters[up].recentMistakes += Number(count) || 0;
                    }
                });
            });

            const weakList = [];
            const overcomeList = [];
            const masteredList = [];

            ALPHABET.forEach(ch => {
                const l = letters[ch];
                if (l.totalTested === 0 && l.totalMistakes === 0) {
                    l.status = 'untested';
                } else if (l.recentMistakes > 0) {
                    l.status = 'weak';
                    weakList.push(l);
                } else if (l.totalMistakes > 0 && l.recentTested > 0 && l.recentMistakes === 0) {
                    l.status = 'overcome';
                    overcomeList.push(l);
                } else {
                    l.status = 'mastered';
                    masteredList.push(l);
                }
            });

            weakList.sort((a, b) => b.recentMistakes - a.recentMistakes || b.totalMistakes - a.totalMistakes);
            overcomeList.sort((a, b) => b.totalMistakes - a.totalMistakes);

            const confusionAlerts = CONFUSION_PAIRS
                .filter(([a, b]) => letters[a].status === 'weak' || letters[b].status === 'weak')
                .map(([a, b]) => ({
                    pair: `${a} / ${b}`,
                    letters: [a, b],
                    aStatus: letters[a].status,
                    bStatus: letters[b].status
                }));

            return {
                filterStepId,
                sessionCount: relevantSessions.length,
                letters,
                weakList,
                overcomeList,
                masteredList,
                confusionAlerts
            };
        },

        getRomajiAnalytics(dataArg) {
            const data = dataArg || this.load();
            const roman0Sessions = data.sessions.filter(s => s.stepId === 'roman0');
            const puzzleSessions = data.sessions.filter(s => s.stepId === 'roman_puzzle');
            const roman1Sessions = data.sessions.filter(s => s.stepId === 'roman1');
            const roman2Sessions = data.sessions.filter(s => s.stepId === 'roman2');
            const allRomajiSessions = data.sessions.filter(s =>
                ['roman0', 'roman_puzzle', 'roman1', 'roman2'].includes(s.stepId)
            );

            // 母音 (roman1 + roman2)
            const vowelTotals = {};
            VOWELS.forEach(v => {
                vowelTotals[v] = { key: v, total: 0, misses: 0, accuracy: null };
            });

            roman1Sessions.concat(roman2Sessions).forEach(s => {
                if (!s.vowelStats) return;
                VOWELS.forEach(v => {
                    const vs = s.vowelStats[v] || s.vowelStats[v.toLowerCase()];
                    if (!vs) return;
                    const total = Number(vs.total) || 0;
                    const misses = vs.misses !== undefined
                        ? (Number(vs.misses) || 0)
                        : Math.max(0, total - (Number(vs.success) || 0));
                    vowelTotals[v].total += total;
                    vowelTotals[v].misses += misses;
                });
            });

            VOWELS.forEach(v => {
                const vt = vowelTotals[v];
                if (vt.total > 0) {
                    vt.accuracy = Math.max(0, Math.min(100, Math.round(((vt.total - vt.misses) / vt.total) * 100)));
                }
            });

            // パズル (roman_puzzle)
            const puzzleGenres = new Set();
            const puzzleWordMisses = {};
            let puzzleShortestTotal = 0;
            let puzzleQuestionsTotal = 0;
            puzzleSessions.forEach(s => {
                if (s.settings && s.settings.genre) puzzleGenres.add(s.settings.genre);
                puzzleShortestTotal += Number(s.settings && s.settings.shortestCount) || 0;
                puzzleQuestionsTotal += Number(s.totalQuestions) || 0;
                Object.entries(s.itemMistakes || {}).forEach(([w, c]) => {
                    puzzleWordMisses[w] = (puzzleWordMisses[w] || 0) + (Number(c) || 0);
                });
            });
            const puzzleTopMisses = Object.entries(puzzleWordMisses)
                .map(([word, count]) => ({ word, count }))
                .sort((a, b) => b.count - a.count)
                .slice(0, 6);

            const step5Rows = computeRowMapFromSessions(roman0Sessions);
            const step8Rows = computeRowMapFromSessions(roman2Sessions);

            // 直近のミスが多い文字・キー（5F〜8F）
            const recentMissCounts = {};
            allRomajiSessions.slice(-10).forEach(s => {
                Object.entries(s.itemMistakes || {}).forEach(([k, c]) => {
                    const count = Number(c) || 0;
                    if (count > 0) {
                        recentMissCounts[k] = (recentMissCounts[k] || 0) + count;
                    }
                });
            });
            const topMisses = Object.entries(recentMissCounts)
                .map(([key, count]) => ({ key, count }))
                .sort((a, b) => b.count - a.count)
                .slice(0, 10);

            return {
                roman0SessionCount: roman0Sessions.length,
                puzzleSessionCount: puzzleSessions.length,
                roman1SessionCount: roman1Sessions.length,
                roman2SessionCount: roman2Sessions.length,
                vowels: VOWELS.map(v => vowelTotals[v]),
                step5Rows,
                step8Rows,
                puzzle: {
                    sessionCount: puzzleSessions.length,
                    genres: Array.from(puzzleGenres),
                    shortestTotal: puzzleShortestTotal,
                    questionsTotal: puzzleQuestionsTotal,
                    topMisses: puzzleTopMisses
                },
                topMisses
            };
        },

        analyzeData(dataArg) {
            const data = normalizeData(dataArg, this._userId);
            const today = nowIso();
            const evaluations = STEP_ORDER.map(id => this.evaluateStep(id, data));
            const passedCount = evaluations.filter(ev => ev.effectivePassed).length;
            const masterCount = evaluations.filter(ev => ev.master).length;
            const perfectCount = evaluations.filter(ev => ev.perfect).length;
            const totalPlays = data.sessions.length;
            const todayPlays = data.sessions.filter(s => isSameLocalDay(s.timestamp, today)).length;
            const totalDurationSec = data.sessions.reduce((sum, s) => sum + (Number(s.durationSec) || 0), 0);
            const lastActiveAt = data.sessions.length > 0 ? data.sessions[data.sessions.length - 1].timestamp : null;
            const recId = STEP_ORDER.find(id => !this.evaluateStep(id, data).effectivePassed);
            const recommendedStep = recId ? STEPS[recId] : null;

            const alphabet = this.getAlphabetAnalytics(data, 'all');
            const romaji = this.getRomajiAnalytics(data);

            const adviceList = [];
            if (totalPlays === 0 && !evaluations.some(ev => ev.playCount > 0)) {
                adviceList.push({
                    type: 'info',
                    title: 'まだ記録がありません',
                    text: '1F「アルファベット A-Z」から始めてみましょう。「テストデータ比較」タブから4パターンの見え方を確認できます。'
                });
            } else {
                if (alphabet.overcomeList.length > 0) {
                    const names = alphabet.overcomeList.slice(0, 4).map(l => l.char).join('・');
                    adviceList.push({
                        type: 'praise',
                        title: '克服できた文字があります！',
                        text: `以前つまずいていた「${names}」が直近の練習ではミスなくできています。「前より上手になったね！」と声をかけてあげましょう。`
                    });
                }

                if (alphabet.confusionAlerts.length > 0) {
                    const pairs = alphabet.confusionAlerts.slice(0, 3).map(p => p.pair).join('、');
                    adviceList.push({
                        type: 'focus',
                        title: '混同しやすい文字ペアのフォロー',
                        text: `「${pairs}」の付近で間違いが見られます。形の向きや音のちがいを一緒に確認すると定着しやすくなります。`
                    });
                } else if (alphabet.weakList.length > 0) {
                    const weakChars = alphabet.weakList.slice(0, 4).map(l => l.char).join('・');
                    adviceList.push({
                        type: 'focus',
                        title: 'アルファベットで迷いやすい文字',
                        text: `直近では「${weakChars}」で選び直しが多くなっています。5問モードや読み上げヒントで負担少なく反復しましょう。`
                    });
                }

                if (romaji.puzzle.topMisses.length > 0) {
                    const words = romaji.puzzle.topMisses.slice(0, 3).map(m => m.word).join('・');
                    adviceList.push({
                        type: 'focus',
                        title: '6F パズルで迷った単語',
                        text: `「${words}」で綴りの並び替えミスがありました。おてほんガイドONで音とつづりを結びつけると効果的です。`
                    });
                }

                const weakVowels = romaji.vowels.filter(v => v.total >= 5 && v.accuracy !== null && v.accuracy < 80);
                if (weakVowels.length > 0) {
                    const vw = weakVowels.sort((a, b) => a.accuracy - b.accuracy).map(v => `${v.key}（${v.accuracy}%）`).join('・');
                    adviceList.push({
                        type: 'focus',
                        title: '母音キーの確認ポイント',
                        text: `母音「${vw}」の正答率がやや低めです。指の色分けを意識して 7F（ゆっくり）で慣らすのが効果的です。`
                    });
                }

                const weakRows8 = ROW_ORDER.map(rk => romaji.step8Rows[rk]).filter(r => r.tested >= 3 && r.accuracy !== null && r.accuracy < 80);
                if (weakRows8.length > 0) {
                    const rowStr = weakRows8.slice(0, 3).map(r => `${r.label}（${r.accuracy}%）`).join('・');
                    adviceList.push({
                        type: 'focus',
                        title: '8F のおすすめ練習範囲',
                        text: `「${rowStr}」がまだ不安定です。これらの行だけに絞って「ゆっくり」から始めると達成感を得やすくなります。`
                    });
                }

                if (recommendedStep) {
                    adviceList.push({
                        type: 'next',
                        title: '次に取り組むおすすめステップ',
                        text: `現在は ${recommendedStep.number}F「${recommendedStep.title}」の定着をめざす段階です（目安：${recommendedStep.passHintAdult}）。`
                    });
                } else {
                    adviceList.push({
                        type: 'praise',
                        title: '全8段 タワー完成おめでとうございます！',
                        text: 'すべてのステップで合格基準を達成しました。「はやい」スピード、ヒントOFF、ノーミスモードでさらなる定着に挑戦できます。'
                    });
                }
            }

            return {
                profileName: data.profileName,
                samplePresetId: data.samplePresetId,
                advancementMode: data.settings.advancementMode || 'auto',
                updatedAt: data.updatedAt,
                passedCount,
                masterCount,
                perfectCount,
                totalSteps: STEP_ORDER.length,
                totalPlays,
                todayPlays,
                totalDurationSec,
                lastActiveAt,
                recommendedStep,
                evaluations,
                alphabet,
                romaji,
                adviceList: adviceList.slice(0, 5),
                recentSessions: data.sessions.slice(-20).reverse()
            };
        },

        getSupporterSummary(dataArg) {
            return this.analyzeData(dataArg || this.load());
        },

        // ---- テストデータ比較・切替・バックアップ復元 ----
        getSamplePresets() {
            return SAMPLE_PRESETS.slice();
        },

        buildSamplePresetData(presetId) {
            return buildSamplePresetData(presetId, this._userId);
        },

        hasRealDataBackup() {
            return Boolean(this._adapter.load(BACKUP_KEY));
        },

        loadSamplePreset(presetId) {
            const current = this.load();
            if (!current.samplePresetId && (current.sessions.length > 0 || this.hasAnyRecord())) {
                if (!this.hasRealDataBackup()) {
                    this._adapter.save(BACKUP_KEY, current);
                }
            }
            const presetData = buildSamplePresetData(presetId, this._userId);
            return this.save(presetData, { action: 'loadSamplePreset', presetId });
        },

        restoreRealDataFromBackup() {
            const backup = this._adapter.load(BACKUP_KEY);
            if (backup) {
                backup.samplePresetId = null;
                this._adapter.clear(BACKUP_KEY);
                return this.save(backup, { action: 'restoreRealData' });
            }
            this._adapter.clear(this.getStorageKey());
            this._emitChange({ action: 'exitSampleMode' });
            return createEmptyData(this._userId);
        },

        compareSamplePresets() {
            return SAMPLE_PRESETS.map(preset => {
                const presetData = buildSamplePresetData(preset.id, this._userId);
                return {
                    preset,
                    summary: this.analyzeData(presetData)
                };
            });
        },

        // ---- テキスト出力・JSON入出力 ----
        buildTextReport(dataArg) {
            const summary = this.getSupporterSummary(dataArg);
            const name = summary.profileName ? `${summary.profileName} さん` : '学習者';
            const modeLabel = summary.advancementMode === 'manual' ? '補助者の合格スタンプ判定' : 'アプリ自動判定';
            const mins = Math.round(summary.totalDurationSec / 60);
            const lines = [];
            lines.push('【キーボードへのみち 学習のきろく】');
            lines.push(`対象: ${name}`);
            lines.push(`判定モード: ${modeLabel}`);
            lines.push(`到達度: ${summary.passedCount} / ${summary.totalSteps} だん合格`);
            lines.push(`総プレイ回数: ${summary.totalPlays} 回（累計 約${mins}分）`);
            if (summary.recommendedStep) {
                lines.push(`次のおすすめ: ${summary.recommendedStep.number}F ${summary.recommendedStep.title}`);
            } else {
                lines.push('次のおすすめ: 全8だん かんせい！（発展チャレンジ中）');
            }
            lines.push('');
            lines.push('■ ステップ別のようす');
            summary.evaluations.forEach(ev => {
                const stars = '★'.repeat(ev.autoStars) + '☆'.repeat(3 - ev.autoStars);
                const passMark = ev.status === 'perfect'
                    ? '【パーフェクト】'
                    : (ev.status === 'master'
                        ? '【マスター】'
                        : (ev.effectivePassed ? '【合格】' : (ev.playCount > 0 ? '【練習中】' : '【未挑戦】')));
                const best = ev.playCount > 0 ? `最高${ev.bestAccuracy}% / ${ev.playCount}回` : '-';
                lines.push(`${ev.step.number}F ${ev.step.title}: ${passMark} ${stars} (${best})${ev.memo ? ' / メモ: ' + ev.memo : ''}`);
            });

            if (summary.alphabet.overcomeList.length > 0) {
                lines.push('');
                lines.push(`■ 克服できた文字: ${summary.alphabet.overcomeList.map(l => l.char).join(', ')}`);
            }
            if (summary.alphabet.weakList.length > 0) {
                lines.push(`■ 練習中の文字: ${summary.alphabet.weakList.slice(0, 8).map(l => l.char).join(', ')}`);
            }
            if (summary.romaji.puzzle.topMisses.length > 0) {
                lines.push(`■ 6F パズルで迷った単語: ${summary.romaji.puzzle.topMisses.map(m => m.word).join(', ')}`);
            }
            const testedVowels = summary.romaji.vowels.filter(v => v.total > 0);
            if (testedVowels.length > 0) {
                lines.push(`■ 母音の正答率: ${testedVowels.map(v => `${v.key}:${v.accuracy}%`).join(' / ')}`);
            }
            const clearedRows = ROW_ORDER.map(rk => summary.romaji.step8Rows[rk]).filter(r => r.cleared).map(r => r.label);
            if (clearedRows.length > 0) {
                lines.push(`■ 8F クリア行: ${clearedRows.join('・')}`);
            }
            return lines.join('\n');
        },

        exportJSON() {
            return JSON.stringify(this.load(), null, 2);
        },

        importJSON(jsonStr) {
            if (typeof jsonStr !== 'string' || !jsonStr.trim()) {
                return { ok: false, error: 'データが空です。' };
            }
            try {
                const parsed = JSON.parse(jsonStr);
                if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.sessions)) {
                    return { ok: false, error: '学習記録の形式が正しくありません。' };
                }
                parsed.samplePresetId = null;
                const saved = this.save(parsed, { action: 'import' });
                return { ok: true, data: saved };
            } catch (e) {
                return { ok: false, error: 'JSONの読み込みに失敗しました。' };
            }
        }
    });

    root.ProgressManager = target;
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = target;
    }
})(typeof window !== 'undefined' ? window : globalThis);
