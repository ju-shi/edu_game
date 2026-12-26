// 統合版（kids_roman-typing_unified）学習進捗UI
// こども向け成長表示・できたずかん・補助者ダッシュボード・4パターンテストデータ比較・印刷シート
(function (root) {
    'use strict';

    const UIState = {
        supporterTab: 'overview',
        alphaFilter: 'all',
        historyFilter: 'all'
    };

    function getPM() {
        return root.ProgressManager || (typeof ProgressManager !== 'undefined' ? ProgressManager : null);
    }

    function escapeHtml(val) {
        return String(val == null ? '' : val)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function renderStarsHtml(count, extraClass) {
        const c = Math.max(0, Math.min(3, Number(count) || 0));
        let html = `<span class="${extraClass || 'step-stars'}" aria-label="ほし${c}こ">`;
        for (let i = 1; i <= 3; i++) {
            html += `<span class="${i <= c ? 'star-on' : 'star-off'}">★</span>`;
        }
        html += '</span>';
        return html;
    }

    function formatDateShort(iso) {
        if (!iso) return '-';
        const d = new Date(iso);
        if (isNaN(d.getTime())) return '-';
        return `${d.getMonth() + 1}/${d.getDate()}`;
    }

    function formatDateTime(iso) {
        if (!iso) return '-';
        const d = new Date(iso);
        if (isNaN(d.getTime())) return '-';
        return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    }

    function formatDuration(sec) {
        const s = Math.max(0, Math.round(Number(sec) || 0));
        if (s < 60) return `${s}秒`;
        const m = Math.floor(s / 60);
        const r = s % 60;
        return r > 0 ? `${m}分${r}秒` : `${m}分`;
    }

    function formatSettingsTags(session) {
        const PM = getPM();
        const st = session.settings || {};
        const tags = [];
        if (st.voiceMode === 'en') tags.push('えいご');
        if (st.voiceMode === 'ja') tags.push('にほんご');
        if (st.questionCount) tags.push(`${st.questionCount}問`);
        if (st.questionOrder === 'weak_first') tags.push('にがて優先');
        if (st.questionOrder === 'random') tags.push('ランダム');
        if (st.genre && PM && PM.GENRE_LABELS[st.genre]) tags.push(PM.GENRE_LABELS[st.genre]);
        if (st.spellHint === false) tags.push('おてほんOFF');
        if (st.shortestCount > 0) tags.push(`最短${st.shortestCount}回`);
        if (st.speed === 'slow') tags.push('ゆっくり');
        if (st.speed === 'normal') tags.push('ふつう');
        if (st.speed === 'fast') tags.push('はやい');
        if (st.mode === 'nomiss') tags.push('ノーミス');
        if (st.mode === 'time' && st.time) tags.push(`${st.time}秒`);
        if (st.mode === 'step') tags.push('じゅんばん');
        if (st.mode === 'random') tags.push('シャッフル');
        if (st.hint === false) tags.push('ヒントOFF');
        if (st.hint === true) tags.push('ヒントON');
        if (Array.isArray(st.selectedRows) && st.selectedRows.length > 0) {
            if (st.selectedRows.length >= 10) {
                tags.push('全10行');
            } else {
                const labels = st.selectedRows
                    .map(rk => (PM && PM.ROW_LABELS[rk]) || rk)
                    .map(l => l.replace('行', ''));
                tags.push(`行:${labels.join('・')}`);
            }
        }
        return tags;
    }

    function showToast(msg) {
        const old = document.getElementById('pui-toast');
        if (old) old.remove();
        const el = document.createElement('div');
        el.id = 'pui-toast';
        el.className = 'sup-toast';
        el.textContent = msg;
        document.body.appendChild(el);
        setTimeout(() => {
            if (el.parentNode) el.remove();
        }, 2500);
    }

    // ===== ゲーム内リザルト：コンパクト成長バナー（GEMINI.md準拠・重複CTAなし） =====
    function renderGameResultBanner(containerEl, feedback) {
        if (!containerEl || !feedback) return;
        const { step, nextEval, isNewBestAccuracy, isNewBestScore, accuracyDiff, overcomeItems } = feedback;

        const chips = [];
        if (isNewBestAccuracy || isNewBestScore) {
            chips.push('<span class="gpb-chip gpb-chip-best">🏆 じこベスト！</span>');
        }
        if (accuracyDiff !== null && accuracyDiff > 0) {
            chips.push(`<span class="gpb-chip gpb-chip-up">📈 まえより +${accuracyDiff}%</span>`);
        }
        if (overcomeItems && overcomeItems.length > 0) {
            chips.push(`<span class="gpb-chip gpb-chip-revenge">🔥 リベンジ：${overcomeItems.map(escapeHtml).join('・')}</span>`);
        }

        let statusClass = '';
        let statusText = '';
        let hintLine = '';
        if (feedback.isFullPerfect) {
            statusClass = 'perfect';
            statusText = '👑 ぜんぶ パーフェクト！';
        } else {
            if (feedback.isSessionNoMiss) {
                chips.unshift('<span class="gpb-chip gpb-chip-nomiss">✨ ノーミス！</span>');
            }
            if (nextEval.status === 'perfect') {
                statusClass = 'perfect';
                statusText = '👑 パーフェクト たっせいずみ！';
            } else if (nextEval.master) {
                statusClass = 'pass';
                statusText = '🏅 マスター！';
            } else if (nextEval.effectivePassed) {
                statusClass = 'pass';
                if (nextEval.advancementMode === 'manual') {
                    statusText = '💮 ごうかくスタンプ ずみ！';
                } else {
                    statusText = '✨ つぎへ すすんでOK！';
                }
            } else if (nextEval.advancementMode === 'manual') {
                statusClass = 'manual';
                statusText = '💮 おとなに みせて スタンプをもらおう';
                hintLine = `めやす：${escapeHtml(step.passHintKid)}`;
            } else {
                statusText = 'つぎへ すすむめやす';
                hintLine = escapeHtml(step.passHintKid);
            }
        }

        containerEl.innerHTML = `
            <div class="game-progress-banner">
                <div class="gpb-header">
                    ${renderStarsHtml(nextEval.autoStars, 'gpb-stars')}
                    <span class="gpb-status-text ${statusClass}">${statusText}</span>
                </div>
                ${chips.length > 0 ? `<div class="gpb-badges">${chips.join('')}</div>` : ''}
                ${hintLine ? `<div class="gpb-hint-line">${hintLine}</div>` : ''}
            </div>
        `;
    }

    // ===== テストモード切替バー（ポータルでテストデータ表示中のみ出現） =====
    function renderSampleBar() {
        const PM = getPM();
        if (!PM) return;
        const data = PM.load();
        const existing = document.getElementById('pui-sample-bar');

        if (!data.samplePresetId) {
            if (existing) existing.remove();
            document.body.classList.remove('has-sample-bar');
            return;
        }

        document.body.classList.add('has-sample-bar');
        const presets = PM.getSamplePresets();
        let bar = existing;
        if (!bar) {
            bar = document.createElement('div');
            bar.id = 'pui-sample-bar';
            bar.className = 'pui-sample-bar';
            document.body.appendChild(bar);
        }

        const hasBackup = PM.hasRealDataBackup();
        const btns = presets.map(p => `
            <button type="button" class="pui-sample-btn ${data.samplePresetId === p.id ? 'active' : ''}"
                onclick="ProgressUI.applySamplePreset('${p.id}', false)">${escapeHtml(p.label)}</button>
        `).join('');

        bar.innerHTML = `
            <span class="pui-sample-label">🧪 テスト表示中:</span>
            ${btns}
            <button type="button" class="pui-sample-btn compare" onclick="ProgressUI.openSupporterDashboard('compare')">比較</button>
            <button type="button" class="pui-sample-btn exit" onclick="ProgressUI.exitSampleMode()">${hasBackup ? '実データに戻す' : '終了'}</button>
        `;
    }

    // ===== こども向け「できた！ずかん」モーダル =====
    function openKidModal() {
        const PM = getPM();
        if (!PM) return;
        closeOverlay('kid-zukan-overlay');

        const summary = PM.getSupporterSummary();
        const recId = summary.recommendedStep ? summary.recommendedStep.id : null;

        const roadmapHtml = summary.evaluations.map(ev => {
            const cls = (ev.status === 'perfect' || ev.status === 'master')
                ? 'master'
                : (ev.effectivePassed ? 'passed' : (recId === ev.stepId ? 'recommended' : ''));
            const mark = ev.status === 'perfect'
                ? '👑 パーフェクト'
                : (ev.status === 'master'
                    ? '🏅 マスター'
                    : (ev.effectivePassed ? '🎉 クリア' : (recId === ev.stepId ? '👉 いまここ' : (ev.playCount > 0 ? 'れんしゅう' : 'これから'))));
            return `
                <div class="kid-roadmap-item ${cls}">
                    <div style="font-size:12px; font-weight:800; color:#475569;">${ev.step.number}F ${mark}</div>
                    <div style="font-size:13px; font-weight:800; color:#1E293B;">${escapeHtml(ev.step.title)}</div>
                    <div style="display:flex; align-items:center; justify-content:space-between;">
                        ${renderStarsHtml(ev.autoStars)}
                        <span style="font-size:11px; color:#64748B; font-weight:700;">${ev.playCount > 0 ? `${ev.playCount}かい` : ''}</span>
                    </div>
                </div>
            `;
        }).join('');

        const azHtml = PM.ALPHABET.map(ch => {
            const l = summary.alphabet.letters[ch];
            let cls = '';
            let sub = '';
            if (l.status === 'overcome') { cls = 'overcome'; sub = '克服!'; }
            else if (l.status === 'mastered') { cls = 'mastered'; sub = 'OK'; }
            else if (l.status === 'weak') { cls = 'weak'; sub = '練習'; }
            return `<div class="kid-az-cell ${cls}"><span>${ch}</span>${sub ? `<span class="kid-az-sub">${sub}</span>` : ''}</div>`;
        }).join('');

        const rowHtml = PM.ROW_ORDER.map(rk => {
            const r5 = summary.romaji.step5Rows[rk];
            const r8 = summary.romaji.step8Rows[rk];
            const cleared = r8.cleared;
            const tried = r5.tested > 0 || r8.tested > 0;
            const cls = cleared ? 'cleared' : (tried ? 'tried' : '');
            const mark = cleared ? '💮 クリア' : (tried ? 'れんしゅう' : 'これから');
            return `<div class="kid-row-card ${cls}"><div style="font-size:15px;">${PM.ROW_LABELS[rk]}</div><div style="font-size:11px; margin-top:2px;">${mark}</div></div>`;
        }).join('');

        const overcomeBanner = summary.alphabet.overcomeList.length > 0
            ? `<div style="background:#FEF9C3; border:2px solid #FACC15; border-radius:14px; padding:10px 14px; margin-bottom:14px; font-size:14px; font-weight:800; color:#854D0E;">
                🔥 にがてを くりあ：${summary.alphabet.overcomeList.map(l => escapeHtml(l.char)).join('・')}
               </div>`
            : '';

        const overlay = document.createElement('div');
        overlay.id = 'kid-zukan-overlay';
        overlay.className = 'pui-overlay';
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) closeOverlay('kid-zukan-overlay');
        });
        overlay.innerHTML = `
            <div class="pui-modal" role="dialog" aria-modal="true" aria-label="できたずかん">
                <div class="pui-modal-header kid-theme">
                    <h2 class="pui-modal-title">🏆 できた！ずかん</h2>
                    <button type="button" class="pui-close-btn" onclick="ProgressUI.closeOverlay('kid-zukan-overlay')">とじる</button>
                </div>
                <div class="pui-modal-body">
                    ${overcomeBanner}
                    <div class="kid-section">
                        <h3 class="kid-section-title">🗺️ 8だんの タワー（${summary.passedCount} / ${summary.totalSteps} クリア）</h3>
                        <div class="kid-roadmap">${roadmapHtml}</div>
                    </div>
                    <div class="kid-section">
                        <h3 class="kid-section-title">🔤 A〜Z できたもじ</h3>
                        <div class="kid-az-grid">${azHtml}</div>
                    </div>
                    <div class="kid-section">
                        <h3 class="kid-section-title">⌨️ 50おん ぎょうマップ（8F）</h3>
                        <div class="kid-row-grid">${rowHtml}</div>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(overlay);
    }

    // ===== 補助者ダッシュボード（5タブ） =====
    function openSupporterDashboard(initialTab) {
        if (initialTab) UIState.supporterTab = initialTab;
        let overlay = document.getElementById('supporter-overlay');
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.id = 'supporter-overlay';
            overlay.className = 'pui-overlay';
            overlay.addEventListener('click', (e) => {
                if (e.target === overlay) closeOverlay('supporter-overlay');
            });
            document.body.appendChild(overlay);
        }
        renderSupporterDashboard();
    }

    function renderSupporterDashboard() {
        const PM = getPM();
        const overlay = document.getElementById('supporter-overlay');
        if (!overlay || !PM) return;

        const data = PM.load();
        const summary = PM.getSupporterSummary(data);

        const tabs = [
            { id: 'overview', label: '全体進捗・合格判定' },
            { id: 'analysis', label: '苦手・つまずき分析' },
            { id: 'history', label: 'プレイ履歴' },
            { id: 'compare', label: '🧪 テストデータ比較' },
            { id: 'data', label: '印刷・データ管理' }
        ];

        let tabBody = '';
        if (UIState.supporterTab === 'overview') tabBody = renderOverviewTab(summary);
        else if (UIState.supporterTab === 'analysis') tabBody = renderAnalysisTab(data, summary);
        else if (UIState.supporterTab === 'history') tabBody = renderHistoryTab(data);
        else if (UIState.supporterTab === 'compare') tabBody = renderCompareTab(data);
        else tabBody = renderDataTab(summary);

        const sampleBadge = data.samplePresetId
            ? `<span class="step-badge step-badge-recommended" style="margin-left:6px;">テスト表示中：${escapeHtml(summary.profileName || data.samplePresetId)}</span>`
            : '';

        overlay.innerHTML = `
            <div class="pui-modal pui-modal-wide" role="dialog" aria-modal="true" aria-label="学習補助者ダッシュボード">
                <div class="pui-modal-header">
                    <div>
                        <h2 class="pui-modal-title">👨‍🏫 おとな・せんせい用 ダッシュボード ${sampleBadge}</h2>
                        <div style="font-size:12px; font-weight:700; color:#64748B; margin-top:2px;">
                            現在の段・つまずき傾向・合格判定の切り替え・4パターンテストデータ比較
                        </div>
                    </div>
                    <button type="button" class="pui-close-btn" onclick="ProgressUI.closeOverlay('supporter-overlay')">とじる</button>
                </div>
                <div class="sup-tabs">
                    ${tabs.map(t => `
                        <button type="button" class="sup-tab-btn ${UIState.supporterTab === t.id ? 'active' : ''}"
                            onclick="ProgressUI.switchSupporterTab('${t.id}')">${t.label}</button>
                    `).join('')}
                </div>
                <div class="pui-modal-body">${tabBody}</div>
            </div>
        `;
    }

    function renderOverviewTab(summary) {
        const mode = summary.advancementMode;
        const readingScript = (typeof AlphabetReading !== 'undefined') ? AlphabetReading.getScript() : 'katakana';
        const rowsHtml = summary.evaluations.map(ev => {
            const passText = ev.effectivePassed
                ? (ev.status === 'perfect'
                    ? '<span class="step-badge step-badge-perfect">👑 パーフェクト</span>'
                    : (ev.status === 'master'
                        ? '<span class="step-badge step-badge-master">🏅 マスター</span>'
                        : (mode === 'manual'
                            ? '<span class="step-badge step-badge-stamp">💮 合格</span>'
                            : '<span class="step-badge step-badge-passed">✓ 合格</span>')))
                : (ev.playCount > 0
                    ? '<span class="step-badge step-badge-playing">練習中</span>'
                    : '<span class="step-badge step-badge-empty">未挑戦</span>');
            const latestText = ev.latestSession ? `${ev.latestSession.accuracy}%` : '-';
            const bestText = ev.playCount > 0
                ? (ev.bestAccuracy > 0 ? `${ev.bestAccuracy}%${ev.bestScore !== null ? ` / ${ev.bestScore}点` : ''}` : '旧記録')
                : '-';
            const extraInfo = (ev.stepId === 'roman2' && ev.rowMap)
                ? `<div style="font-size:11px; color:#64748B; font-weight:700;">クリア行: ${ev.clearedRowsCount}/10</div>`
                : '';

            return `
                <tr>
                    <td>
                        <div style="font-weight:800; color:#1E293B;">${ev.step.number}F ${escapeHtml(ev.step.title)}</div>
                        <div style="font-size:11px; color:#64748B;">目安: ${escapeHtml(ev.step.passHintAdult)}</div>
                        ${extraInfo}
                    </td>
                    <td>${passText}</td>
                    <td>
                        ${renderStarsHtml(ev.autoStars)}
                        <div style="font-size:11px; color:#64748B;">${ev.autoPassed ? '自動基準クリア' : '基準未達'}</div>
                    </td>
                    <td>
                        <button type="button" class="sup-stamp-btn ${ev.manualPassed ? 'on' : ''}"
                            onclick="ProgressUI.toggleManualPass('${ev.stepId}', ${!ev.manualPassed})">
                            ${ev.manualPassed ? '💮 スタンプ済' : '＋ スタンプ'}
                        </button>
                    </td>
                    <td style="font-weight:800;">${ev.playCount}回${ev.noMissCount > 0 ? `<div style="font-size:10px; color:#0369A1; font-weight:700;">ノーミス${ev.noMissCount}回</div>` : ''}</td>
                    <td style="font-weight:800;">${latestText}</td>
                    <td style="font-weight:700; color:#475569;">${bestText}</td>
                    <td style="color:#64748B;">${formatDateShort(ev.lastPlayedAt)}</td>
                    <td>
                        <input type="text" class="sup-memo-input" value="${escapeHtml(ev.memo)}"
                            placeholder="指導メモ..."
                            onchange="ProgressUI.saveStepMemo('${ev.stepId}', this.value)">
                    </td>
                </tr>
            `;
        }).join('');

        return `
            <div class="sup-control-bar">
                <div style="display:flex; flex-wrap:wrap; align-items:center; gap:8px;">
                    <span style="font-size:13px; font-weight:800; color:#334155;">合格判定方式：</span>
                    <div class="sup-mode-group">
                        <button type="button" class="sup-mode-btn ${mode === 'auto' ? 'active' : ''}"
                            onclick="ProgressUI.setAdvancementMode('auto')">🤖 アプリ自動判定</button>
                        <button type="button" class="sup-mode-btn ${mode === 'manual' ? 'active' : ''}"
                            onclick="ProgressUI.setAdvancementMode('manual')">💮 補助者スタンプ</button>
                    </div>
                </div>
                <div style="display:flex; flex-wrap:wrap; align-items:center; gap:8px;">
                    <span style="font-size:13px; font-weight:800; color:#334155;">アルファベットのよみ表記：</span>
                    <div class="sup-mode-group">
                        <button type="button" class="sup-mode-btn ${readingScript === 'katakana' ? 'active' : ''}"
                            onclick="ProgressUI.setAlphabetReadingScript('katakana')">カタカナ（基本）</button>
                        <button type="button" class="sup-mode-btn ${readingScript === 'hiragana' ? 'active' : ''}"
                            onclick="ProgressUI.setAlphabetReadingScript('hiragana')">ひらがな（未習得向け）</button>
                    </div>
                </div>
                <div style="display:flex; align-items:center; gap:8px;">
                    <label for="sup-profile-name" style="font-size:13px; font-weight:800; color:#334155;">表示名:</label>
                    <input id="sup-profile-name" type="text" class="sup-input" style="width:160px;"
                        value="${escapeHtml(summary.profileName)}" placeholder="例: たろう"
                        onchange="ProgressUI.saveProfileName(this.value)">
                </div>
            </div>

            <div class="sup-kpi-grid">
                <div class="sup-kpi-card"><div class="sup-kpi-label">到達度（合格）</div><div class="sup-kpi-value">${summary.passedCount} / ${summary.totalSteps}</div></div>
                <div class="sup-kpi-card"><div class="sup-kpi-label">総プレイ回数</div><div class="sup-kpi-value">${summary.totalPlays}回</div></div>
                <div class="sup-kpi-card"><div class="sup-kpi-label">きょうのプレイ</div><div class="sup-kpi-value">${summary.todayPlays}回</div></div>
                <div class="sup-kpi-card"><div class="sup-kpi-label">累計学習時間</div><div class="sup-kpi-value">${formatDuration(summary.totalDurationSec)}</div></div>
            </div>

            <div class="sup-table-wrap">
                <table class="sup-table">
                    <thead>
                        <tr>
                            <th>ステップ</th><th>現在判定</th><th>自動評価</th><th>手動スタンプ</th>
                            <th>回数</th><th>直近</th><th>最高</th><th>最終日</th><th>メモ</th>
                        </tr>
                    </thead>
                    <tbody>${rowsHtml}</tbody>
                </table>
            </div>
        `;
    }

    function renderAnalysisTab(data, summary) {
        const PM = getPM();
        const alpha = PM.getAlphabetAnalytics(data, UIState.alphaFilter);
        const romaji = summary.romaji;

        const adviceHtml = summary.adviceList.map(a => `
            <div class="sup-advice-item ${a.type}">
                <strong>${a.type === 'praise' ? '👏 ' : a.type === 'focus' ? '🔍 ' : '💡 '}${escapeHtml(a.title)}</strong>
                ${escapeHtml(a.text)}
            </div>
        `).join('');

        const alphaFilters = [
            { id: 'all', label: '1F〜4F ぜんぶ' },
            { id: 'abc_b', label: '1F' },
            { id: 'abc_read', label: '2F' },
            { id: 'abc_s', label: '3F' },
            { id: 'abc_upper', label: '4F' }
        ];

        const heatmapHtml = PM.ALPHABET.map(ch => {
            const l = alpha.letters[ch];
            const cls = l.status === 'untested' ? '' : l.status;
            const meta = l.status === 'weak' ? `ミス${l.recentMistakes}` : (l.status === 'overcome' ? '克服!' : (l.status === 'mastered' ? 'OK' : '-'));
            return `
                <div class="sup-hm-cell ${cls}" title="${ch}: 累計出題${l.totalTested} / 累計ミス${l.totalMistakes} / 直近ミス${l.recentMistakes}">
                    <div class="sup-hm-char">${ch}</div>
                    <div class="sup-hm-meta">${meta}</div>
                </div>
            `;
        }).join('');

        const confusionHtml = alpha.confusionAlerts.length > 0
            ? `<div class="sup-pill-row"><span style="font-size:12px; font-weight:800; color:#9A3412;">混同注意ペア:</span>${alpha.confusionAlerts.map(p => `<span class="sup-pill sup-pill-pair">⚠️ ${escapeHtml(p.pair)}</span>`).join('')}</div>`
            : '';

        const weakAlphaHtml = alpha.weakList.length > 0
            ? `<div class="sup-pill-row"><span style="font-size:12px; font-weight:800; color:#991B1B;">いま苦手:</span>${alpha.weakList.slice(0, 10).map(l => `<span class="sup-pill sup-pill-weak">${l.char}（直近ミス${l.recentMistakes}）</span>`).join('')}</div>`
            : '<div style="font-size:12px; color:#64748B; margin-top:6px;">直近でミスが目立つアルファベットはありません。</div>';

        const overcomeAlphaHtml = alpha.overcomeList.length > 0
            ? `<div class="sup-pill-row"><span style="font-size:12px; font-weight:800; color:#854D0E;">克服済み:</span>${alpha.overcomeList.slice(0, 10).map(l => `<span class="sup-pill sup-pill-overcome">✨ ${l.char}（過去ミス${l.totalMistakes}→直近0）</span>`).join('')}</div>`
            : '';

        const vowelHtml = romaji.vowels.map(v => {
            const pct = v.accuracy !== null ? v.accuracy : 0;
            const barCls = pct < 70 ? 'low' : (pct < 85 ? 'mid' : '');
            return `
                <div class="sup-vowel-box">
                    <div class="sup-vowel-key">${v.key}</div>
                    <div class="sup-vowel-pct">${v.total > 0 ? `${pct}%` : '-'}</div>
                    <div class="sup-vowel-bar-bg"><div class="sup-vowel-bar-fill ${barCls}" style="width:${v.total > 0 ? pct : 0}%"></div></div>
                    <div style="font-size:11px; color:#64748B; font-weight:700;">${v.total > 0 ? `${v.total}回 / ミス${v.misses}` : '未挑戦'}</div>
                </div>
            `;
        }).join('');

        const rowTableHtml = PM.ROW_ORDER.map(rk => {
            const r5 = romaji.step5Rows[rk];
            const r8 = romaji.step8Rows[rk];
            const fmt = (r) => r.tested > 0 || r.cleared
                ? `${r.cleared ? '<span class="step-badge step-badge-passed">クリア</span> ' : ''}${r.accuracy !== null ? `${r.accuracy}%` : '-'} <span style="color:#64748B;">(${r.tested}問 / ミス${r.misses})</span>`
                : '<span style="color:#94A3B8;">未挑戦</span>';
            return `<tr><td style="font-weight:800;">${PM.ROW_LABELS[rk]}</td><td>${fmt(r5)}</td><td>${fmt(r8)}</td></tr>`;
        }).join('');

        const puzzleSummaryHtml = romaji.puzzle.sessionCount > 0
            ? `<div style="font-size:13px; color:#334155; background:#FFF7ED; border:1px solid #FED7AA; border-radius:12px; padding:10px 12px; margin-bottom:12px;">
                <strong>🧩 6F もじあつめ パズル：</strong>プレイ ${romaji.puzzle.sessionCount}回 / 最短ゴール ${romaji.puzzle.shortestTotal}回 /
                ジャンル: ${romaji.puzzle.genres.map(g => PM.GENRE_LABELS[g] || g).join('・') || '-'}
                ${romaji.puzzle.topMisses.length > 0 ? `<div class="sup-pill-row"><span style="font-size:12px; font-weight:800; color:#9A3412;">迷った単語:</span>${romaji.puzzle.topMisses.map(m => `<span class="sup-pill sup-pill-weak">${escapeHtml(m.word)} ×${m.count}</span>`).join('')}</div>` : '<div style="font-size:12px; color:#166534; font-weight:700; margin-top:4px;">つづりミスなし！</div>'}
               </div>`
            : '';

        const topMissHtml = romaji.topMisses.length > 0
            ? `<div class="sup-pill-row">${romaji.topMisses.map(m => `<span class="sup-pill sup-pill-weak">${escapeHtml(m.key)} ×${m.count}</span>`).join('')}</div>`
            : '<div style="font-size:12px; color:#64748B;">直近のローマ字ミスデータはまだありません。</div>';

        return `
            <div class="sup-card">
                <h3 class="sup-card-title">💡 指導のヒント・声かけポイント</h3>
                <div class="sup-advice-list">${adviceHtml}</div>
            </div>
            <div class="sup-card">
                <h3 class="sup-card-title">
                    <span>🔤 1F〜4F アルファベット26文字マップ</span>
                    <div style="display:flex; flex-wrap:wrap; gap:4px;">
                        ${alphaFilters.map(f => `<button type="button" class="sup-filter-btn ${UIState.alphaFilter === f.id ? 'active' : ''}" onclick="ProgressUI.setAlphaFilter('${f.id}')">${f.label}</button>`).join('')}
                    </div>
                </h3>
                <div class="sup-legend">
                    <span><span class="sup-legend-dot" style="background:#DCFCE7;border:1px solid #4ADE80;"></span>安定</span>
                    <span><span class="sup-legend-dot" style="background:#FEF08A;border:1px solid #EAB308;"></span>克服!</span>
                    <span><span class="sup-legend-dot" style="background:#FEE2E2;border:1px solid #F87171;"></span>いま苦手</span>
                    <span><span class="sup-legend-dot" style="background:#F1F5F9;border:1px solid #CBD5E1;"></span>未挑戦</span>
                </div>
                <div class="sup-heatmap-grid">${heatmapHtml}</div>
                ${confusionHtml}${weakAlphaHtml}${overcomeAlphaHtml}
            </div>
            <div class="sup-card">
                <h3 class="sup-card-title">⌨️ 5F〜8F ローマ字・パズル・母音・行別マップ</h3>
                ${puzzleSummaryHtml}
                <div style="font-size:12px; font-weight:800; color:#475569; margin-bottom:6px;">母音 A・I・U・E・O 正答率（7F・8F 合算）</div>
                <div class="sup-vowel-grid">${vowelHtml}</div>
                <div style="font-size:12px; font-weight:800; color:#475569; margin:12px 0 6px 0;">10行（あ行〜わ行）の達成度</div>
                <div class="sup-table-wrap">
                    <table class="sup-table" style="min-width:460px;">
                        <thead><tr><th>行</th><th>5F（ローマじ つなぎ）</th><th>8F（ローマじ マスター）</th></tr></thead>
                        <tbody>${rowTableHtml}</tbody>
                    </table>
                </div>
                <div style="font-size:12px; font-weight:800; color:#475569; margin:12px 0 4px 0;">直近のミスが多い文字・単語（5F〜8F）</div>
                ${topMissHtml}
            </div>
        `;
    }

    function renderHistoryTab(data) {
        const PM = getPM();
        const filter = UIState.historyFilter;
        const list = data.sessions.filter(s => filter === 'all' || s.stepId === filter).slice(-50).reverse();

        const filterBtns = [{ id: 'all', label: 'すべて' }].concat(
            PM.STEP_ORDER.map(id => ({ id, label: `${PM.STEPS[id].number}F` }))
        );

        const rowsHtml = list.length > 0
            ? list.map(s => {
                const step = PM.STEPS[s.stepId];
                const tags = formatSettingsTags(s).map(t => `<span class="sup-pill sup-pill-tag">${escapeHtml(t)}</span>`).join(' ');
                const misses = Object.entries(s.itemMistakes || {}).sort((a, b) => b[1] - a[1]).slice(0, 5)
                    .map(([k, c]) => `${escapeHtml(k)}(${c})`).join(', ') || '-';
                return `
                    <tr>
                        <td style="white-space:nowrap; color:#475569;">${formatDateTime(s.timestamp)}</td>
                        <td style="white-space:nowrap; font-weight:800;">${step.number}F ${escapeHtml(step.title)}</td>
                        <td>${tags || '-'}</td>
                        <td style="white-space:nowrap; font-weight:800;">${s.accuracy}%${s.score !== null ? ` / ${s.score}点` : ''}</td>
                        <td style="white-space:nowrap;">${formatDuration(s.durationSec)}</td>
                        <td style="color:#991B1B; font-weight:700;">${misses}</td>
                    </tr>
                `;
            }).join('')
            : '<tr><td colspan="6" style="text-align:center; color:#64748B; padding:24px;">該当するプレイ履歴がありません。</td></tr>';

        return `
            <div style="display:flex; flex-wrap:wrap; gap:6px; margin-bottom:12px;">
                ${filterBtns.map(b => `<button type="button" class="sup-filter-btn ${filter === b.id ? 'active' : ''}" onclick="ProgressUI.setHistoryFilter('${b.id}')">${b.label}</button>`).join('')}
            </div>
            <div class="sup-table-wrap">
                <table class="sup-table">
                    <thead><tr><th>日時</th><th>ステップ</th><th>条件</th><th>正答率 / スコア</th><th>時間</th><th>ミスがあった文字</th></tr></thead>
                    <tbody>${rowsHtml}</tbody>
                </table>
            </div>
        `;
    }

    function renderCompareTab(currentData) {
        const PM = getPM();
        const comparisons = PM.compareSamplePresets();
        const activeId = currentData.samplePresetId;

        const cardsHtml = comparisons.map(({ preset, summary }) => {
            const isActive = activeId === preset.id;
            const towerCells = summary.evaluations.map(ev => {
                const cls = ev.status === 'perfect' ? 'perfect' : (ev.status === 'master' ? 'master' : (ev.effectivePassed ? 'passed' : (ev.playCount > 0 ? 'playing' : '')));
                return `<div class="cmp-tower-cell ${cls}" title="${ev.step.number}F ${escapeHtml(ev.step.title)}">${ev.step.number}F</div>`;
            }).join('');

            const overcomeStr = summary.alphabet.overcomeList.length > 0
                ? summary.alphabet.overcomeList.map(l => l.char).join('・')
                : 'なし';
            const weakStr = summary.alphabet.weakList.length > 0
                ? summary.alphabet.weakList.slice(0, 5).map(l => l.char).join('・')
                : 'なし';
            const weakVowels = summary.romaji.vowels
                .filter(v => v.total >= 5 && v.accuracy !== null && v.accuracy < 80)
                .map(v => `${v.key}(${v.accuracy}%)`).join('・') || 'なし';
            const clearedRows = PM.ROW_ORDER
                .map(rk => summary.romaji.step8Rows[rk])
                .filter(r => r.cleared)
                .map(r => r.label.replace('行', '')).join('・') || '未';

            return `
                <div class="cmp-card ${isActive ? 'active' : ''}">
                    <div class="cmp-head">
                        <div>
                            <h3 class="cmp-title">${escapeHtml(preset.title)} ${isActive ? '<span class="step-badge step-badge-playing">表示中</span>' : ''}</h3>
                            <p class="cmp-desc">${escapeHtml(preset.desc)}</p>
                        </div>
                        <span class="cmp-score-pill">${summary.passedCount} / ${summary.totalSteps}</span>
                    </div>
                    <div class="cmp-tower-strip">${towerCells}</div>
                    <div class="cmp-metrics">
                        <div><strong>こども側：</strong>おすすめ ${summary.recommendedStep ? `${summary.recommendedStep.number}F` : '全クリア!'} ／ 克服：${escapeHtml(overcomeStr)} ／ プレイ ${summary.totalPlays}回</div>
                        <div><strong>達成内訳：</strong>マスター ${summary.masterCount} ／ パーフェクト ${summary.perfectCount}</div>
                        <div><strong>補助者側：</strong>苦手文字：${escapeHtml(weakStr)} ／ 母音弱め：${escapeHtml(weakVowels)}</div>
                        <div><strong>8Fクリア行：</strong>${escapeHtml(clearedRows)}</div>
                    </div>
                    <div class="cmp-actions">
                        <button type="button" class="cmp-btn-primary" onclick="ProgressUI.applySamplePreset('${preset.id}', true)">実際のタワー画面で見る</button>
                        <button type="button" class="cmp-btn-secondary" onclick="ProgressUI.applySamplePresetAndAnalyze('${preset.id}')">分析タブで見る</button>
                    </div>
                </div>
            `;
        }).join('');

        const restoreBtn = activeId
            ? `<button type="button" class="sup-filter-btn active" style="background:#EF4444;border-color:#EF4444;" onclick="ProgressUI.exitSampleMode()">${PM.hasRealDataBackup() ? '実データに戻す' : 'テスト表示を終了'}</button>`
            : '';

        return `
            <div class="cmp-banner" style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:10px;">
                <span>4つの成長段階のテストデータを横並びで比較できます。「実際のタワー画面で見る」を押すと、ポータルのキャラ位置やバッジがどう変化するかそのまま体験できます（元のデータは自動バックアップされます）。</span>
                ${restoreBtn}
            </div>
            <div class="cmp-grid">${cardsHtml}</div>
        `;
    }

    function renderDataTab(summary) {
        const PM = getPM();
        const presetBtns = PM.getSamplePresets().map(p => `
            <button type="button" class="sup-action-btn sample" onclick="ProgressUI.applySamplePreset('${p.id}', false)">
                🧪 ${escapeHtml(p.title)}
            </button>
        `).join('');

        const restoreHtml = (summary.samplePresetId || PM.hasRealDataBackup())
            ? `<button type="button" class="sup-action-btn primary" onclick="ProgressUI.exitSampleMode()">
                ↩️ ${PM.hasRealDataBackup() ? '元の実データに戻す' : 'テスト表示を終了する'}
               </button>`
            : '';

        return `
            <div class="sup-card">
                <h3 class="sup-card-title">🖨️ 共有・バックアップ・データ操作</h3>
                <div class="sup-action-grid">
                    <button type="button" class="sup-action-btn primary" onclick="ProgressUI.printReport()">🖨️ ふりかえりシートを印刷 / PDF</button>
                    <button type="button" class="sup-action-btn" onclick="ProgressUI.copyReportText()">📋 テキスト要約をコピー</button>
                    <button type="button" class="sup-action-btn" onclick="ProgressUI.exportJsonFile()">💾 学習記録を保存 (JSON)</button>
                    <button type="button" class="sup-action-btn" onclick="ProgressUI.triggerImportJson()">📂 学習記録を読み込み (JSON)</button>
                    ${restoreHtml}
                    <button type="button" class="sup-action-btn danger" onclick="ProgressUI.confirmReset()">🗑️ 記録をすべてリセット</button>
                </div>
                <input id="pui-import-file" type="file" accept="application/json,.json" style="display:none;" onchange="ProgressUI.handleImportFile(event)">
                <div style="font-size:12px; color:#64748B;">現在保存されている詳細セッション: <strong>${summary.totalPlays}件</strong></div>
            </div>

            <div class="sup-card">
                <h3 class="sup-card-title">🧪 テスト用データを読み込む（実データは自動バックアップ）</h3>
                <div class="sup-action-grid">${presetBtns}</div>
            </div>

            <div class="sup-card sup-dev-box">
                <details>
                    <summary style="font-size:13px; font-weight:800; color:#334155; cursor:pointer;">🛠️ 開発者向けメモ：会員サイトへの組み込み方法</summary>
                    <pre>ProgressManager.configure({
  userId: 'member_12345',          // 会員ごとに保存キーを分離
  adapter: { load(k) {}, save(k, d) {}, clear(k) {} },
  onSave(data, session) {
    // fetch('/api/typing-progress', { method: 'POST', body: JSON.stringify({ session, data }) });
  }
});</pre>
                </details>
            </div>
        `;
    }

    // ===== 印刷用シート =====
    function buildPrintSheet() {
        const PM = getPM();
        if (!PM) return;
        let container = document.getElementById('print-report-sheet');
        if (!container) {
            container = document.createElement('div');
            container.id = 'print-report-sheet';
            container.className = 'print-only';
            document.body.appendChild(container);
        }

        const summary = PM.getSupporterSummary();
        const name = summary.profileName ? `${escapeHtml(summary.profileName)} さん` : '＿＿＿＿＿＿＿＿＿＿ さん';
        const today = new Date();
        const dateStr = `${today.getFullYear()}年${today.getMonth() + 1}月${today.getDate()}日`;
        const modeLabel = summary.advancementMode === 'manual' ? '補助者の合格スタンプ' : 'アプリ自動判定';

        const stepRows = summary.evaluations.map(ev => {
            const stars = '★'.repeat(ev.autoStars) + '☆'.repeat(3 - ev.autoStars);
            const status = ev.status === 'perfect'
                ? 'パーフェクト'
                : (ev.status === 'master'
                    ? 'マスター'
                    : (ev.effectivePassed ? '合格' : (ev.playCount > 0 ? '練習中' : '未挑戦')));
            const best = ev.playCount > 0 ? `${ev.bestAccuracy}%` : '-';
            return `
                <tr>
                    <td>${ev.step.number}F ${escapeHtml(ev.step.title)}</td>
                    <td style="text-align:center;">${status}</td>
                    <td style="text-align:center;">${stars}</td>
                    <td style="text-align:center;">${ev.playCount}回</td>
                    <td style="text-align:center;">${best}</td>
                    <td>${escapeHtml(ev.memo || '')}</td>
                </tr>
            `;
        }).join('');

        const overcomeStr = summary.alphabet.overcomeList.length > 0 ? summary.alphabet.overcomeList.map(l => escapeHtml(l.char)).join('・') : 'なし';
        const weakStr = summary.alphabet.weakList.length > 0 ? summary.alphabet.weakList.slice(0, 8).map(l => escapeHtml(l.char)).join('・') : 'なし';
        const vowelStr = summary.romaji.vowels.filter(v => v.total > 0).map(v => `${v.key}: ${v.accuracy}%`).join(' / ') || '未挑戦';
        const clearedRowsStr = PM.ROW_ORDER.map(rk => summary.romaji.step8Rows[rk]).filter(r => r.cleared).map(r => r.label).join('・') || 'なし';

        container.innerHTML = `
            <div class="pr-header">
                <div>
                    <h1 class="pr-title">キーボードへのみち ふりかえりシート</h1>
                    <div style="font-size:11pt; font-weight:700; margin-top:4px;">おなまえ：${name}</div>
                </div>
                <div class="pr-meta">発行日：${dateStr}<br>判定方式：${modeLabel}</div>
            </div>
            <div class="pr-kpi">
                <div class="pr-kpi-box"><div class="lbl">合格した段</div><div class="val">${summary.passedCount} / ${summary.totalSteps}</div></div>
                <div class="pr-kpi-box"><div class="lbl">総プレイ回数</div><div class="val">${summary.totalPlays}回</div></div>
                <div class="pr-kpi-box"><div class="lbl">累計時間</div><div class="val">${formatDuration(summary.totalDurationSec)}</div></div>
                <div class="pr-kpi-box"><div class="lbl">次のおすすめ</div><div class="val">${summary.recommendedStep ? `${summary.recommendedStep.number}F` : '全クリア!'}</div></div>
            </div>
            <table class="pr-table">
                <thead><tr><th style="width:28%;">ステップ</th><th style="width:10%;text-align:center;">状態</th><th style="width:11%;text-align:center;">評価</th><th style="width:9%;text-align:center;">回数</th><th style="width:10%;text-align:center;">最高</th><th>メモ</th></tr></thead>
                <tbody>${stepRows}</tbody>
            </table>
            <div class="pr-box">
                <h3>成長とつまずきのまとめ</h3>
                <div style="line-height:1.8; font-size:9.5pt;">
                    <strong>・克服できたアルファベット：</strong>${overcomeStr}<br>
                    <strong>・引き続き確認したい文字：</strong>${weakStr}<br>
                    <strong>・母音（A I U E O）正答率：</strong>${vowelStr}<br>
                    <strong>・8F クリア済みの行：</strong>${clearedRowsStr}
                </div>
            </div>
            <div class="pr-box"><h3>せんせい・おうちの人からのコメント</h3><div class="pr-comment-area"></div></div>
        `;
    }

    // ===== ハンドラ =====
    function refreshHostPortal() {
        renderSampleBar();
        if (typeof root.renderHome === 'function') {
            root.renderHome();
        }
    }

    function closeOverlay(id) {
        const el = document.getElementById(id);
        if (el) el.remove();
    }

    function switchSupporterTab(tab) {
        UIState.supporterTab = tab;
        renderSupporterDashboard();
    }

    function setAlphaFilter(filter) {
        UIState.alphaFilter = filter;
        renderSupporterDashboard();
    }

    function setHistoryFilter(filter) {
        UIState.historyFilter = filter;
        renderSupporterDashboard();
    }

    function setAdvancementMode(mode) {
        const PM = getPM();
        if (!PM) return;
        PM.setAdvancementMode(mode);
        renderSupporterDashboard();
        refreshHostPortal();
        showToast(mode === 'manual' ? '補助者の合格スタンプ判定に切り替えました' : 'アプリ自動判定に切り替えました');
    }

    function toggleManualPass(appId, passed) {
        const PM = getPM();
        if (!PM) return;
        PM.setManualPass(appId, passed);
        renderSupporterDashboard();
        refreshHostPortal();
        showToast(passed ? '合格スタンプを押しました' : '合格スタンプを外しました');
    }

    function saveStepMemo(appId, value) {
        const PM = getPM();
        if (!PM) return;
        PM.setStepMemo(appId, value);
        showToast('メモを保存しました');
    }

    function saveProfileName(value) {
        const PM = getPM();
        if (!PM) return;
        PM.setProfileName(value);
        refreshHostPortal();
        showToast('表示名を保存しました');
    }

    function applySamplePreset(presetId, closeModal) {
        const PM = getPM();
        if (!PM) return;
        PM.loadSamplePreset(presetId);
        if (closeModal) closeOverlay('supporter-overlay');
        else renderSupporterDashboard();
        refreshHostPortal();
        const preset = PM.getSamplePresets().find(p => p.id === presetId);
        showToast(`テストデータ「${preset ? preset.label : presetId}」を表示中`);
    }

    function applySamplePresetAndAnalyze(presetId) {
        const PM = getPM();
        if (!PM) return;
        PM.loadSamplePreset(presetId);
        UIState.supporterTab = 'analysis';
        renderSupporterDashboard();
        refreshHostPortal();
    }

    function exitSampleMode() {
        const PM = getPM();
        if (!PM) return;
        PM.restoreRealDataFromBackup();
        renderSupporterDashboard();
        refreshHostPortal();
        showToast('元のデータに戻しました');
    }

    function printReport() {
        buildPrintSheet();
        window.print();
    }

    function copyReportText() {
        const PM = getPM();
        if (!PM) return;
        const text = PM.buildTextReport();
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
            navigator.clipboard.writeText(text).then(() => showToast('テキスト要約をコピーしました')).catch(() => fallbackCopy(text));
        } else {
            fallbackCopy(text);
        }
    }

    function fallbackCopy(text) {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        try {
            document.execCommand('copy');
            showToast('テキスト要約をコピーしました');
        } catch (e) {
            showToast('コピーできませんでした');
        }
        ta.remove();
    }

    function exportJsonFile() {
        const PM = getPM();
        if (!PM) return;
        const blob = new Blob([PM.exportJSON()], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `typing_unified_progress_${new Date().toISOString().slice(0, 10)}.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        showToast('学習記録を保存しました');
    }

    function triggerImportJson() {
        const input = document.getElementById('pui-import-file');
        if (input) {
            input.value = '';
            input.click();
        }
    }

    function handleImportFile(event) {
        const PM = getPM();
        const file = event && event.target && event.target.files && event.target.files[0];
        if (!file || !PM) return;
        const reader = new FileReader();
        reader.onload = () => {
            const res = PM.importJSON(String(reader.result || ''));
            if (res.ok) {
                renderSupporterDashboard();
                refreshHostPortal();
                showToast('学習記録を読み込みました');
            } else {
                showToast(res.error || '読み込みに失敗しました');
            }
        };
        reader.readAsText(file);
    }

    function setAlphabetReadingScript(script) {
        if (typeof AlphabetReading === 'undefined') return;
        const next = AlphabetReading.setScript(script);
        renderSupporterDashboard();
        if (typeof refreshHostPortal === 'function') refreshHostPortal();
        showToast(next === 'hiragana'
            ? 'よみ表記を「ひらがな」に切り替えました'
            : 'よみ表記を「カタカナ（基本）」に切り替えました');
    }

    function confirmReset() {
        const PM = getPM();
        if (!PM) return;
        if (!window.confirm('すべての学習記録とスタンプ・メモを削除します。よろしいですか？')) return;
        PM.resetAll();
        renderSupporterDashboard();
        refreshHostPortal();
        showToast('記録をリセットしました');
    }

    root.ProgressUI = {
        renderGameResultBanner,
        renderSampleBar,
        openKidModal,
        openSupporterDashboard,
        renderSupporterDashboard,
        closeOverlay,
        switchSupporterTab,
        setAlphaFilter,
        setHistoryFilter,
        setAdvancementMode,
        setAlphabetReadingScript,
        toggleManualPass,
        saveStepMemo,
        saveProfileName,
        applySamplePreset,
        applySamplePresetAndAnalyze,
        exitSampleMode,
        printReport,
        copyReportText,
        exportJsonFile,
        triggerImportJson,
        handleImportFile,
        confirmReset
    };
})(typeof window !== 'undefined' ? window : globalThis);
