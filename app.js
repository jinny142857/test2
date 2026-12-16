(function () {
  'use strict';

  var CONTENT = window.PROMISE_CONTENT;
  if (!CONTENT || !Array.isArray(CONTENT.values)) {
    return;
  }

  // 학교 상징색 CSS 변수 적용
  if (CONTENT.schoolColor) {
    document.documentElement.style.setProperty('--school-accent', CONTENT.schoolColor);
  }

  var stageEl = document.getElementById('stage');
  var progressEl = document.getElementById('taskbar-progress');
  var trayEl = document.getElementById('badge-tray');
  var modalRootEl = document.getElementById('modal-root');

  function formatTodayKorean() {
    var now = new Date();
    var y = now.getFullYear();
    var m = now.getMonth() + 1;
    var d = now.getDate();
    return y + '년 ' + m + '월 ' + d + '일';
  }

  // 메모리 전용 상태 (어디에도 저장하거나 전송하지 않음)
  function createInitialState() {
    return {
      screen: 'start',
      valueIndex: 0,
      earnedBadges: CONTENT.values.map(function () {
        return false;
      }),
      checkedPromises: CONTENT.values.map(function (v) {
        return v.promises.map(function () {
          return false;
        });
      }),
      missionSelected: null,
      missionSolved: false,
      studentGrade: '',
      studentClass: '',
      studentNumber: '',
      studentName: '',
      pledgeText: CONTENT.defaultPledgeText || '',
      signatureDataUrl: '',
      hasSignatureStroke: false,
      formError: '',
      dateText: formatTodayKorean(),
    };
  }

  function formatStudentIdentity() {
    return (
      state.studentGrade +
      '학년 ' +
      state.studentClass +
      '반 ' +
      state.studentNumber +
      '번 ' +
      state.studentName
    );
  }

  var state = createInitialState();

  function escapeHtml(text) {
    return String(text == null ? '' : text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // 비어 있는 만화·미션은 자동으로 건너뛰고 있는 단계만 순서대로 반환
  function getActiveStepsForValue(value) {
    var steps = [];
    if (Array.isArray(value.comicPanels) && value.comicPanels.length > 0) {
      steps.push('comic');
    }
    steps.push('explain');
    if (
      value.mission &&
      value.mission.question &&
      Array.isArray(value.mission.options) &&
      value.mission.options.length > 0
    ) {
      steps.push('mission');
    }
    steps.push('promise');
    return steps;
  }

  function getStepLabel(step) {
    if (step === 'comic') return '4컷 만화';
    if (step === 'explain') return '가치 설명';
    if (step === 'mission') return '상황 미션';
    if (step === 'promise') return '약속 체크';
    return '';
  }

  function windowControlsHtml() {
    return (
      '<div class="window-controls" aria-hidden="true">' +
      '<span class="win-ctrl">_</span>' +
      '<span class="win-ctrl">□</span>' +
      '<span class="win-ctrl">×</span>' +
      '</div>'
    );
  }

  function getPromiseText(promiseItem) {
    if (promiseItem && typeof promiseItem === 'object') {
      return promiseItem.text || '';
    }
    return String(promiseItem || '');
  }

  function getPromiseSource(promiseItem) {
    if (promiseItem && typeof promiseItem === 'object') {
      return promiseItem.source || '';
    }
    return '';
  }

  function renderAiCreditHtml(isAiGenerated, customText) {
    if (!isAiGenerated) return '';
    return '<p class="ai-credit">' + escapeHtml(customText || CONTENT.aiCreditText || '생성형 AI로 제작') + '</p>';
  }

  function renderEmblemHtml(boxClass, imgClass) {
    var emblem = CONTENT.schoolEmblem || { label: '교표', imageUrl: '', isAiGenerated: false };
    var visual = emblem.imageUrl
      ? '<img class="' + imgClass + '" src="' + escapeHtml(emblem.imageUrl) + '" alt="' + escapeHtml(emblem.label || '교표') + '" />'
      : '<div class="placeholder-box ' + boxClass + '">' + escapeHtml(emblem.label || '교표') + '</div>';
    return '<div class="emblem-slot-wrap">' + visual + renderAiCreditHtml(emblem.isAiGenerated) + '</div>';
  }

  function renderBadgeBoxHtml(value, isEarned, isLarge, showCredit) {
    var badge = value.badge || { label: value.name + ' 배지', imageUrl: '', isAiGenerated: false };
    var hasImg = Boolean(badge.imageUrl);
    var cls =
      (isLarge ? 'badge-box-lg' : 'badge-visual') +
      (hasImg ? ' has-img' : '') +
      (isEarned ? ' is-earned-visual' : ' is-locked');
    var inner = hasImg
      ? '<img src="' + escapeHtml(badge.imageUrl) + '" alt="' + escapeHtml(badge.label) + '" />'
      : '<span>' + escapeHtml(badge.label) + '</span>';
    var creditText = CONTENT.badgeCreditText || CONTENT.aiCreditText || '배지 그림: 생성형 AI로 제작';
    return (
      '<div class="emblem-slot-wrap">' +
      '<div class="' + cls + '">' + inner + '</div>' +
      (showCredit ? renderAiCreditHtml(badge.isAiGenerated, creditText) : '') +
      '</div>'
    );
  }

  // 상단 작업표시줄 & 배지 트레이 렌더링 (미획득 배지는 흑백)
  function renderTaskbar() {
    var earnedCount = state.earnedBadges.filter(Boolean).length;
    var progressLabel = '여권 준비';
    if (state.screen === 'comic' || state.screen === 'explain' || state.screen === 'mission' || state.screen === 'promise') {
      var val = CONTENT.values[state.valueIndex];
      progressLabel = (state.valueIndex + 1) + ' / ' + CONTENT.values.length + ' · ' + val.name + ' · ' + getStepLabel(state.screen);
    } else if (state.screen === 'loading') {
      progressLabel = '다짐서 준비 중';
    } else if (state.screen === 'sign') {
      progressLabel = '다짐서 작성 (' + earnedCount + '/5)';
    } else if (state.screen === 'certificate') {
      progressLabel = '다짐서 완성!';
    }
    progressEl.textContent = progressLabel;

    var trayHtml = CONTENT.values
      .map(function (val, idx) {
        var isEarned = state.earnedBadges[idx];
        var cls = 'tray-badge ' + (isEarned ? 'is-earned' : 'is-locked');
        var style = isEarned ? ' style="--badge-bg:' + escapeHtml(val.windowColor) + ';"' : '';
        var thumb = val.badge && val.badge.imageUrl
          ? '<img class="tray-badge-thumb" src="' + escapeHtml(val.badge.imageUrl) + '" alt="" />'
          : '';
        return (
          '<div class="' + cls + '"' + style + ' title="' + escapeHtml(val.badge ? val.badge.label : val.name) + (isEarned ? ' (획득)' : ' (미획득)') + '">' +
          thumb +
          '<span>' + escapeHtml(val.name) + '</span>' +
          '</div>'
        );
      })
      .join('');

    trayEl.innerHTML = trayHtml;
  }

  // 0. 시작 화면
  function renderStartScreen() {
    var anyBadgeAi = CONTENT.values.some(function (v) {
      return v.badge && v.badge.isAiGenerated;
    });

    var badgesHtml = CONTENT.values
      .map(function (val, idx) {
        var isEarned = state.earnedBadges[idx];
        return (
          '<div class="badge-card ' + (isEarned ? 'is-earned' : 'is-locked') + '" style="--badge-bg:' + escapeHtml(val.windowColor) + ';">' +
          renderBadgeBoxHtml(val, isEarned, false, false) +
          '<div class="badge-name">' + escapeHtml(val.name) + '</div>' +
          '</div>'
        );
      })
      .join('');

    stageEl.innerHTML =
      '<section class="retro-window" style="--win-color:#93D5FF;" aria-label="시작 화면">' +
      '  <div class="window-titlebar">' +
      '    <div class="window-title-left"><span>' + escapeHtml(CONTENT.schoolName) + ' · ' + escapeHtml(CONTENT.appTitle) + '</span></div>' +
           windowControlsHtml() +
      '  </div>' +
      '  <div class="window-body">' +
      '    <div class="guideline-banner">' + escapeHtml(CONTENT.guidelineNotice) + '</div>' +
      '    <div class="start-hero">' +
             renderEmblemHtml('emblem-box', 'emblem-img') +
      '      <div class="start-copy">' +
      '        <div class="school-kicker">' + escapeHtml(CONTENT.schoolName) + ' 디지털 여권</div>' +
      '        <h1 class="hero-title">' + escapeHtml(CONTENT.appTitle) + '</h1>' +
      '        <p class="hero-subtitle">5가지 핵심 가치를 하나씩 살펴보고 약속을 체크해 배지 5개를 모으면 나만의 다짐서 상장을 받을 수 있어요.</p>' +
      '      </div>' +
      '    </div>' +
      '    <div>' +
      '      <div class="start-badges-preview" aria-label="5대 핵심 가치 배지 미리보기">' +
               badgesHtml +
      '      </div>' +
             renderAiCreditHtml(anyBadgeAi, CONTENT.badgeCreditText) +
      '    </div>' +
      '    <div class="action-row is-center">' +
      '      <button type="button" id="btn-start" class="retro-btn is-primary">여권 탐험 시작하기 →</button>' +
      '    </div>' +
      '  </div>' +
      '</section>';

    document.getElementById('btn-start').addEventListener('click', function () {
      state.valueIndex = 0;
      var steps = getActiveStepsForValue(CONTENT.values[0]);
      state.screen = steps[0];
      render();
    });
  }

  function goNextInValueFlow() {
    var value = CONTENT.values[state.valueIndex];
    var steps = getActiveStepsForValue(value);
    var pos = steps.indexOf(state.screen);
    if (pos >= 0 && pos < steps.length - 1) {
      state.screen = steps[pos + 1];
      render();
    }
  }

  function goPrevInValueFlow() {
    var value = CONTENT.values[state.valueIndex];
    var steps = getActiveStepsForValue(value);
    var pos = steps.indexOf(state.screen);
    if (pos > 0) {
      state.screen = steps[pos - 1];
      render();
    } else if (state.valueIndex > 0) {
      state.valueIndex -= 1;
      var prevValue = CONTENT.values[state.valueIndex];
      var prevSteps = getActiveStepsForValue(prevValue);
      state.screen = prevSteps[prevSteps.length - 1];
      render();
    } else {
      state.screen = 'start';
      render();
    }
  }

  // 1-1. 4컷 만화 화면 (데이터 입력 시 자동 표시)
  function renderComicScreen(value) {
    var steps = getActiveStepsForValue(value);
    var nextLabel = getStepLabel(steps[steps.indexOf('comic') + 1]);
    var panels = value.comicPanels.slice(0, 4);
    var panelsHtml = panels
      .map(function (panel, idx) {
        return (
          '<div class="comic-panel">' +
          '<img src="' + escapeHtml(panel.imageUrl) + '" alt="' + escapeHtml(panel.alt || (value.name + ' 만화 ' + (idx + 1) + '컷')) + '" />' +
          '</div>'
        );
      })
      .join('');

    stageEl.innerHTML =
      '<section class="retro-window" style="--win-color:' + escapeHtml(value.windowColor) + '; --value-accent:' + escapeHtml(value.windowColor) + ';">' +
      '  <div class="window-titlebar">' +
      '    <div class="window-title-left"><span>' + (state.valueIndex + 1) + '. ' + escapeHtml(value.name) + ' - 4컷 만화</span></div>' +
           windowControlsHtml() +
      '  </div>' +
      '  <div class="window-body">' +
      '    <div class="comic-grid">' + panelsHtml + '</div>' +
           renderAiCreditHtml(value.comicIsAiGenerated) +
      '    <div class="action-row is-between">' +
      '      <button type="button" id="btn-prev" class="retro-btn">← 이전</button>' +
      '      <button type="button" id="btn-next" class="retro-btn is-primary">다음: ' + escapeHtml(nextLabel) + ' →</button>' +
      '    </div>' +
      '  </div>' +
      '</section>';

    document.getElementById('btn-prev').addEventListener('click', goPrevInValueFlow);
    document.getElementById('btn-next').addEventListener('click', goNextInValueFlow);
  }

  // 1-2. 가치 설명 화면
  function renderExplainScreen(value) {
    var steps = getActiveStepsForValue(value);
    var nextStep = steps[steps.indexOf('explain') + 1];
    var nextLabel = getStepLabel(nextStep);
    var isEarned = state.earnedBadges[state.valueIndex];
    var audioHtml = '';
    if (value.audio && value.audio.url) {
      audioHtml =
        '<div>' +
        '<audio controls src="' + escapeHtml(value.audio.url) + '" style="max-width:100%;"></audio>' +
        renderAiCreditHtml(value.audio.isAiGenerated) +
        '</div>';
    }

    stageEl.innerHTML =
      '<section class="retro-window" style="--win-color:' + escapeHtml(value.windowColor) + '; --value-accent:' + escapeHtml(value.windowColor) + ';">' +
      '  <div class="window-titlebar">' +
      '    <div class="window-title-left"><span>' + (state.valueIndex + 1) + '. ' + escapeHtml(value.name) + ' - 가치 알아보기</span></div>' +
           windowControlsHtml() +
      '  </div>' +
      '  <div class="window-body">' +
      '    <div class="step-header">' +
      '      <div>' +
      '        <div class="step-kicker">핵심 가치 ' + (state.valueIndex + 1) + ' / ' + CONTENT.values.length + '</div>' +
      '        <h2 class="step-heading">' + escapeHtml(value.name) + '</h2>' +
      '      </div>' +
      '    </div>' +
      '    <div class="explain-grid">' +
      '      <div class="explain-badge-panel">' +
               renderBadgeBoxHtml(value, isEarned, true, true) +
      '      </div>' +
      '      <div class="explain-card">' +
      '        <p class="explain-text">' + escapeHtml(value.description) + '</p>' +
               audioHtml +
      '      </div>' +
      '    </div>' +
      '    <div class="action-row is-between">' +
      '      <button type="button" id="btn-prev" class="retro-btn">← 이전</button>' +
      '      <button type="button" id="btn-next" class="retro-btn is-primary">다음: ' + escapeHtml(nextLabel) + ' →</button>' +
      '    </div>' +
      '  </div>' +
      '</section>';

    document.getElementById('btn-prev').addEventListener('click', goPrevInValueFlow);
    document.getElementById('btn-next').addEventListener('click', goNextInValueFlow);
  }

  // 1-3. 상황 미션 화면 (데이터 입력 시 자동 표시)
  function renderMissionScreen(value) {
    var mission = value.mission;
    var optionsHtml = mission.options
      .map(function (opt, idx) {
        var cls = 'mission-option';
        if (state.missionSelected === idx) {
          cls += idx === mission.correctIndex ? ' is-correct' : ' is-wrong';
        }
        return (
          '<button type="button" class="' + cls + '" data-opt="' + idx + '">' +
          (idx + 1) + '. ' + escapeHtml(opt) +
          '</button>'
        );
      })
      .join('');

    var feedbackHtml = '';
    if (state.missionSelected !== null) {
      var isCorrect = state.missionSelected === mission.correctIndex;
      feedbackHtml =
        '<p class="mission-feedback">' +
        (isCorrect ? '정답이에요! ' : '다시 한 번 생각해 볼까요? ') +
        escapeHtml(mission.feedback || '') +
        '</p>';
    }

    var missionImgHtml = '';
    if (mission.imageUrl) {
      missionImgHtml =
        '<div class="emblem-slot-wrap">' +
        '<img src="' + escapeHtml(mission.imageUrl) + '" alt="' + escapeHtml(value.name + ' 미션 그림') + '" style="max-height:140px; border:2px solid #111827;" />' +
        renderAiCreditHtml(mission.imageIsAiGenerated) +
        '</div>';
    }

    stageEl.innerHTML =
      '<section class="retro-window" style="--win-color:' + escapeHtml(value.windowColor) + '; --value-accent:' + escapeHtml(value.windowColor) + ';">' +
      '  <div class="window-titlebar">' +
      '    <div class="window-title-left"><span>' + (state.valueIndex + 1) + '. ' + escapeHtml(value.name) + ' - 상황 미션</span></div>' +
           windowControlsHtml() +
      '  </div>' +
      '  <div class="window-body">' +
      '    <div class="mission-box">' +
             missionImgHtml +
      '      <p class="mission-question">' + escapeHtml(mission.question) + '</p>' +
      '      <div class="mission-options">' + optionsHtml + '</div>' +
             feedbackHtml +
      '    </div>' +
      '    <div class="action-row is-between">' +
      '      <button type="button" id="btn-prev" class="retro-btn">← 이전</button>' +
      '      <button type="button" id="btn-next" class="retro-btn is-primary"' + (state.missionSolved ? '' : ' disabled') + '>다음: 약속 체크 →</button>' +
      '    </div>' +
      '  </div>' +
      '</section>';

    var optBtns = stageEl.querySelectorAll('.mission-option');
    optBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var idx = Number(btn.getAttribute('data-opt'));
        state.missionSelected = idx;
        if (idx === mission.correctIndex) {
          state.missionSolved = true;
        }
        render();
      });
    });

    document.getElementById('btn-prev').addEventListener('click', goPrevInValueFlow);
    document.getElementById('btn-next').addEventListener('click', function () {
      state.missionSelected = null;
      state.missionSolved = false;
      goNextInValueFlow();
    });
  }

  // 1-4. 약속 체크 화면 (가치당 3개)
  function renderPromiseScreen(value) {
    var checks = state.checkedPromises[state.valueIndex];
    var allChecked = checks.every(Boolean);

    var listHtml = value.promises
      .map(function (promiseItem, idx) {
        var isChecked = checks[idx];
        var pText = getPromiseText(promiseItem);
        var pSource = getPromiseSource(promiseItem);
        var sourceHtml = pSource ? '<span class="promise-source">' + escapeHtml(pSource) + '</span>' : '';
        return (
          '<button type="button" class="promise-item ' + (isChecked ? 'is-checked' : '') + '" data-pidx="' + idx + '" aria-pressed="' + (isChecked ? 'true' : 'false') + '">' +
          '  <span class="check-box" aria-hidden="true">' + (isChecked ? '✓' : '') + '</span>' +
          '  <span class="promise-content">' +
          '    <span>' + (idx + 1) + '. ' + escapeHtml(pText) + '</span>' +
               sourceHtml +
          '  </span>' +
          '</button>'
        );
      })
      .join('');

    stageEl.innerHTML =
      '<section class="retro-window" style="--win-color:' + escapeHtml(value.windowColor) + '; --value-accent:' + escapeHtml(value.windowColor) + ';">' +
      '  <div class="window-titlebar">' +
      '    <div class="window-title-left"><span>' + (state.valueIndex + 1) + '. ' + escapeHtml(value.name) + ' - 약속 체크</span></div>' +
           windowControlsHtml() +
      '  </div>' +
      '  <div class="window-body">' +
      '    <div class="step-header">' +
      '      <div>' +
      '        <div class="step-kicker">' + escapeHtml(value.name) + ' 약속 3가지를 읽고 모두 눌러 체크해요</div>' +
      '        <h2 class="step-heading">나의 ' + escapeHtml(value.name) + ' 약속</h2>' +
      '      </div>' +
      '    </div>' +
      '    <div class="promise-list">' + listHtml + '</div>' +
      '    <div class="action-row is-between">' +
      '      <button type="button" id="btn-prev" class="retro-btn">← 이전</button>' +
      '      <button type="button" id="btn-earn" class="retro-btn is-primary"' + (allChecked ? '' : ' disabled') + '>약속 완료! 배지 받기 ★</button>' +
      '    </div>' +
      '  </div>' +
      '</section>';

    stageEl.querySelectorAll('.promise-item').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var idx = Number(btn.getAttribute('data-pidx'));
        state.checkedPromises[state.valueIndex][idx] = !state.checkedPromises[state.valueIndex][idx];
        render();
      });
    });

    document.getElementById('btn-prev').addEventListener('click', goPrevInValueFlow);
    document.getElementById('btn-earn').addEventListener('click', function () {
      state.earnedBadges[state.valueIndex] = true;
      renderTaskbar();
      showBadgeModal(value);
    });
  }

  // 1-5. 배지 획득 축하 팝업 모달
  function showBadgeModal(value) {
    var isLast = state.valueIndex === CONTENT.values.length - 1;
    var earnedList = CONTENT.values
      .filter(function (_, idx) {
        return state.earnedBadges[idx];
      })
      .map(function (v) {
        return v.name;
      })
      .join(' · ');

    modalRootEl.innerHTML =
      '<div class="modal-window" style="--value-accent:' + escapeHtml(value.windowColor) + ';">' +
      '  <div class="window-titlebar" style="--win-color:' + escapeHtml(value.windowColor) + ';">' +
      '    <div class="window-title-left"><span id="modal-title">badge.exe</span></div>' +
           windowControlsHtml() +
      '  </div>' +
      '  <div class="modal-body">' +
      '    <h2 class="modal-headline">★ 배지를 모았어요! ★</h2>' +
      '    <div class="modal-badge-pop">' +
             renderBadgeBoxHtml(value, true, true, true) +
      '    </div>' +
      '    <p class="modal-sub">모은 배지: ' + escapeHtml(earnedList) + '</p>' +
      '    <button type="button" id="btn-modal-ok" class="retro-btn is-primary">' +
             (isLast ? '다짐서 만들러 가기 →' : '확인 (다음 가치로) →') +
      '    </button>' +
      '  </div>' +
      '</div>';

    modalRootEl.classList.remove('hidden');
    var okBtn = document.getElementById('btn-modal-ok');
    okBtn.focus();

    okBtn.addEventListener('click', function () {
      modalRootEl.classList.add('hidden');
      modalRootEl.innerHTML = '';

      if (isLast) {
        startLoadingToSign();
      } else {
        state.valueIndex += 1;
        state.missionSelected = null;
        state.missionSolved = false;
        var nextSteps = getActiveStepsForValue(CONTENT.values[state.valueIndex]);
        state.screen = nextSteps[0];
        render();
      }
    });
  }

  // 다짐서 로딩 전환 화면
  function startLoadingToSign() {
    state.screen = 'loading';
    renderTaskbar();

    var filled = 2;
    function drawLoading() {
      var blocks = '';
      for (var i = 0; i < 10; i++) {
        blocks += '<div class="pixel-block ' + (i < filled ? 'is-filled' : '') + '"></div>';
      }
      stageEl.innerHTML =
        '<section class="retro-window is-compact" style="--win-color:#FFB8D9; max-width:560px;">' +
        '  <div class="window-titlebar">' +
        '    <div class="window-title-left"><span>loading....</span></div>' +
             windowControlsHtml() +
        '  </div>' +
        '  <div class="loading-wrap">' +
        '    <p class="loading-text">다짐서 만드는 중 ' + (filled * 10) + '%</p>' +
        '    <div class="pixel-progress-track" aria-hidden="true">' + blocks + '</div>' +
        '  </div>' +
        '</section>';
    }

    drawLoading();
    var timer = window.setInterval(function () {
      filled += 2;
      if (filled >= 10) {
        filled = 10;
        drawLoading();
        window.clearInterval(timer);
        window.setTimeout(function () {
          state.screen = 'sign';
          render();
        }, 220);
      } else {
        drawLoading();
      }
    }, 180);
  }

  // 2. 다짐서 작성 화면 (이름 · 다짐 문구 · 손글씨 서명 패드 · 날짜)
  function renderSignScreen() {
    var suggestions = Array.isArray(CONTENT.pledgeSuggestions) ? CONTENT.pledgeSuggestions : [];
    var chipsHtml = suggestions
      .map(function (s, idx) {
        var active = state.pledgeText === s;
        return (
          '<button type="button" class="chip-btn ' + (active ? 'is-active' : '') + '" data-sidx="' + idx + '">' +
          '추천 문구 ' + (idx + 1) +
          '</button>'
        );
      })
      .join('');

    var errorHtml =
      '<span id="form-error" style="color:#b91c1c; font-size:16px; font-weight:700;">' +
      escapeHtml(state.formError) +
      '</span>';

    stageEl.innerHTML =
      '<section class="retro-window" style="--win-color:#93D5FF;">' +
      '  <div class="window-titlebar">' +
      '    <div class="window-title-left"><span>다짐서 작성하기 - ' + escapeHtml(CONTENT.schoolName) + '</span></div>' +
           windowControlsHtml() +
      '  </div>' +
      '  <div class="window-body">' +
      '    <div class="sign-grid">' +
      '      <div class="form-col">' +
      '        <div class="student-info-grid">' +
      '          <div class="student-mini-field">' +
      '            <label class="field-label" for="input-grade">학년</label>' +
      '            <input id="input-grade" class="retro-input" type="text" inputmode="numeric" maxlength="2" placeholder="예: 4" value="' + escapeHtml(state.studentGrade) + '" />' +
      '          </div>' +
      '          <div class="student-mini-field">' +
      '            <label class="field-label" for="input-class">반</label>' +
      '            <input id="input-class" class="retro-input" type="text" inputmode="numeric" maxlength="2" placeholder="예: 2" value="' + escapeHtml(state.studentClass) + '" />' +
      '          </div>' +
      '          <div class="student-mini-field">' +
      '            <label class="field-label" for="input-number">번호</label>' +
      '            <input id="input-number" class="retro-input" type="text" inputmode="numeric" maxlength="2" placeholder="예: 15" value="' + escapeHtml(state.studentNumber) + '" />' +
      '          </div>' +
      '          <div class="student-mini-field">' +
      '            <label class="field-label" for="input-name">이름</label>' +
      '            <input id="input-name" class="retro-input" type="text" maxlength="20" placeholder="홍길동" value="' + escapeHtml(state.studentName) + '" />' +
      '          </div>' +
      '        </div>' +
      '        <div class="field-group" style="flex:1; min-height:0;">' +
      '          <label class="field-label" for="input-pledge">나의 다짐 문구</label>' +
      '          <div class="chip-row">' + chipsHtml + '</div>' +
      '          <textarea id="input-pledge" class="retro-textarea" maxlength="100">' + escapeHtml(state.pledgeText) + '</textarea>' +
      '        </div>' +
      '        <div class="date-line">작성 날짜: <strong>' + escapeHtml(state.dateText) + '</strong></div>' +
      '      </div>' +
      '      <div class="sig-col">' +
      '        <div class="sig-header">' +
      '          <span class="field-label">손글씨 서명 (디벗 펜 또는 손가락)</span>' +
      '          <button type="button" id="btn-clear-sig" class="chip-btn">서명 지우기</button>' +
      '        </div>' +
      '        <div class="sig-canvas-wrap">' +
      '          <canvas id="sig-canvas" class="sig-canvas"></canvas>' +
      '          <div id="sig-hint" class="sig-hint' + (state.hasSignatureStroke ? ' hidden' : '') + '">여기에 서명해 주세요</div>' +
      '        </div>' +
      '      </div>' +
      '    </div>' +
      '    <div class="action-row is-between">' +
             errorHtml +
      '      <button type="button" id="btn-make-cert" class="retro-btn is-primary">내 다짐서 완성하기 →</button>' +
      '    </div>' +
      '  </div>' +
      '</section>';

    var gradeInput = document.getElementById('input-grade');
    var classInput = document.getElementById('input-class');
    var numberInput = document.getElementById('input-number');
    var nameInput = document.getElementById('input-name');
    var pledgeInput = document.getElementById('input-pledge');
    var canvas = document.getElementById('sig-canvas');
    var hintEl = document.getElementById('sig-hint');
    var formErrorEl = document.getElementById('form-error');

    function clearFormError() {
      if (state.formError) {
        state.formError = '';
        if (formErrorEl) formErrorEl.textContent = '';
      }
    }

    function bindNumericField(inputEl, key) {
      inputEl.addEventListener('input', function () {
        var digits = inputEl.value.replace(/[^0-9]/g, '');
        if (inputEl.value !== digits) {
          inputEl.value = digits;
        }
        state[key] = digits;
        clearFormError();
      });
    }

    bindNumericField(gradeInput, 'studentGrade');
    bindNumericField(classInput, 'studentClass');
    bindNumericField(numberInput, 'studentNumber');

    nameInput.addEventListener('input', function () {
      state.studentName = nameInput.value;
      clearFormError();
    });

    pledgeInput.addEventListener('input', function () {
      state.pledgeText = pledgeInput.value;
    });

    stageEl.querySelectorAll('.chip-btn[data-sidx]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var idx = Number(btn.getAttribute('data-sidx'));
        state.pledgeText = suggestions[idx] || '';
        pledgeInput.value = state.pledgeText;
        stageEl.querySelectorAll('.chip-btn[data-sidx]').forEach(function (b) {
          b.classList.remove('is-active');
        });
        btn.classList.add('is-active');
      });
    });

    // 서명 캔버스 초기화 및 포인터 드로잉
    var ctx = canvas.getContext('2d');
    var dpr = Math.max(window.devicePixelRatio || 1, 2);

    function resizeSigCanvas(restore) {
      var rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#111827';
      ctx.lineWidth = 3.2;

      if (restore && state.signatureDataUrl) {
        var prevImg = new Image();
        prevImg.onload = function () {
          ctx.drawImage(prevImg, 0, 0, rect.width, rect.height);
        };
        prevImg.src = state.signatureDataUrl;
      }
    }

    resizeSigCanvas(true);

    var drawing = false;
    var lastX = 0;
    var lastY = 0;

    function getPos(ev) {
      var rect = canvas.getBoundingClientRect();
      return {
        x: ev.clientX - rect.left,
        y: ev.clientY - rect.top,
      };
    }

    canvas.addEventListener('pointerdown', function (ev) {
      ev.preventDefault();
      canvas.setPointerCapture(ev.pointerId);
      drawing = true;
      var pos = getPos(ev);
      lastX = pos.x;
      lastY = pos.y;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, 1.5, 0, Math.PI * 2);
      ctx.fillStyle = '#111827';
      ctx.fill();
      state.hasSignatureStroke = true;
      hintEl.classList.add('hidden');
      if (state.formError) {
        state.formError = '';
        if (formErrorEl) formErrorEl.textContent = '';
      }
    });

    canvas.addEventListener('pointermove', function (ev) {
      if (!drawing) return;
      ev.preventDefault();
      var pos = getPos(ev);
      ctx.beginPath();
      ctx.moveTo(lastX, lastY);
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
      lastX = pos.x;
      lastY = pos.y;
    });

    function endStroke() {
      if (!drawing) return;
      drawing = false;
      state.signatureDataUrl = canvas.toDataURL('image/png');
    }

    canvas.addEventListener('pointerup', endStroke);
    canvas.addEventListener('pointercancel', endStroke);

    document.getElementById('btn-clear-sig').addEventListener('click', function () {
      var rect = canvas.getBoundingClientRect();
      ctx.clearRect(0, 0, rect.width, rect.height);
      state.signatureDataUrl = '';
      state.hasSignatureStroke = false;
      hintEl.classList.remove('hidden');
    });

    document.getElementById('btn-make-cert').addEventListener('click', function () {
      var trimmedGrade = state.studentGrade.trim();
      var trimmedClass = state.studentClass.trim();
      var trimmedNumber = state.studentNumber.trim();
      var trimmedName = state.studentName.trim();
      if (!trimmedGrade || !trimmedClass || !trimmedNumber || !trimmedName) {
        state.formError = '학년, 반, 번호, 이름을 모두 입력해 주세요.';
        render();
        return;
      }
      if (!state.hasSignatureStroke) {
        state.formError = '서명 칸에 서명을 그려 주세요.';
        render();
        return;
      }
      state.studentGrade = trimmedGrade;
      state.studentClass = trimmedClass;
      state.studentNumber = trimmedNumber;
      state.studentName = trimmedName;
      state.pledgeText = (state.pledgeText || CONTENT.defaultPledgeText).trim();
      state.signatureDataUrl = canvas.toDataURL('image/png');
      state.formError = '';
      state.screen = 'certificate';
      render();
    });
  }

  // 3. Y2K 레트로 상장형 다짐서 화면 (출처 없이 15개 약속 전체 + 배지 5개 + 이름·서명 + PNG 내려받기)
  function renderCertificateScreen() {
    var emblem = CONTENT.schoolEmblem || { label: '교표', imageUrl: '', isAiGenerated: false };
    var emblemVisual = emblem.imageUrl
      ? '<div class="cert-emblem"><img src="' + escapeHtml(emblem.imageUrl) + '" alt="' + escapeHtml(emblem.label) + '" /></div>'
      : '<div class="cert-emblem">' + escapeHtml(emblem.label || '교표') + '</div>';
    var emblemHtml =
      '<div class="emblem-slot-wrap">' +
      emblemVisual +
      renderAiCreditHtml(emblem.isAiGenerated) +
      '</div>';

    var anyBadgeAi = CONTENT.values.some(function (v) {
      return v.badge && v.badge.isAiGenerated;
    });

    var badgesHtml = CONTENT.values
      .map(function (val) {
        var b = val.badge || { label: val.name + ' 배지', imageUrl: '', isAiGenerated: false };
        var img = b.imageUrl ? '<img src="' + escapeHtml(b.imageUrl) + '" alt="' + escapeHtml(b.label) + '" />' : '';
        return (
          '<span class="cert-badge-mini" style="background:' + escapeHtml(val.windowColor) + ';">' +
          img +
          '<span>' + escapeHtml(val.name) + '</span>' +
          '</span>'
        );
      })
      .join('');

    var columnsHtml = CONTENT.values
      .map(function (val) {
        var items = val.promises
          .map(function (p) {
            return '<li><span aria-hidden="true">✓</span><span>' + escapeHtml(getPromiseText(p)) + '</span></li>';
          })
          .join('');
        return (
          '<div class="cert-value-col">' +
          '  <div class="cert-value-head" style="--col-color:' + escapeHtml(val.windowColor) + ';">' + escapeHtml(val.name) + '</div>' +
          '  <ul class="cert-value-list">' + items + '</ul>' +
          '</div>'
        );
      })
      .join('');

    stageEl.innerHTML =
      '<section class="retro-window" style="--win-color:#FFF099;">' +
      '  <div class="window-titlebar">' +
      '    <div class="window-title-left"><span>' + escapeHtml(CONTENT.schoolName) + ' · ' + escapeHtml(CONTENT.appTitle) + ' 다짐서</span></div>' +
           windowControlsHtml() +
      '  </div>' +
      '  <div class="cert-body">' +
      '    <div class="cert-sheet">' +
      '      <div class="cert-top">' +
      '        <div class="cert-title-wrap">' +
                 emblemHtml +
      '          <div>' +
      '            <div class="cert-school">' + escapeHtml(CONTENT.schoolName) + '</div>' +
      '            <h2 class="cert-heading">' + escapeHtml(CONTENT.appTitle) + ' 다짐서</h2>' +
      '          </div>' +
      '        </div>' +
      '        <div class="cert-badges-block">' +
      '          <div class="cert-badges" aria-label="모은 배지 5개">' + badgesHtml + '</div>' +
                 renderAiCreditHtml(anyBadgeAi, CONTENT.badgeCreditText) +
      '        </div>' +
      '      </div>' +
      '      <div class="cert-promises-grid" aria-label="핵심 가치별 15개 약속">' + columnsHtml + '</div>' +
      '      <div class="cert-bottom">' +
      '        <div class="cert-pledge-info">' +
      '          <p class="cert-pledge-text">“' + escapeHtml(state.pledgeText) + '”</p>' +
      '          <div class="cert-meta">' + escapeHtml(state.dateText) + ' · ' + escapeHtml(CONTENT.schoolName) + '</div>' +
      '        </div>' +
      '        <div class="cert-sign-box">' +
      '          <span class="cert-student-name">약속한 사람: ' + escapeHtml(formatStudentIdentity()) + '</span>' +
      '          <img class="cert-sig-img" src="' + state.signatureDataUrl + '" alt="학생 서명" />' +
      '        </div>' +
      '      </div>' +
      '    </div>' +
      '    <div class="action-row is-between">' +
      '      <button type="button" id="btn-reset" class="retro-btn">처음부터 다시하기</button>' +
      '      <div style="display:flex; gap:10px;">' +
      '        <button type="button" id="btn-edit-sign" class="retro-btn is-sky">← 정보·서명 고치기</button>' +
      '        <button type="button" id="btn-download-png" class="retro-btn is-primary">PNG로 내려받기 ↓</button>' +
      '      </div>' +
      '    </div>' +
      '  </div>' +
      '</section>';

    document.getElementById('btn-edit-sign').addEventListener('click', function () {
      state.screen = 'sign';
      render();
    });

    document.getElementById('btn-reset').addEventListener('click', function () {
      state = createInitialState();
      render();
    });

    document.getElementById('btn-download-png').addEventListener('click', exportCertificatePng);
  }

  // Canvas 2D 기반 Y2K 레트로 상장형 다짐서 PNG 생성 및 다운로드
  function loadOptionalImage(src) {
    return new Promise(function (resolve) {
      if (!src) {
        resolve(null);
        return;
      }
      var img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = function () {
        resolve(img);
      };
      img.onerror = function () {
        resolve(null);
      };
      img.src = src;
    });
  }

  function wrapLines(ctx, text, maxWidth) {
    var chars = String(text || '').split('');
    var lines = [];
    var current = '';
    for (var i = 0; i < chars.length; i++) {
      var test = current + chars[i];
      if (ctx.measureText(test).width > maxWidth && current.length > 0) {
        lines.push(current);
        current = chars[i];
      } else {
        current = test;
      }
    }
    if (current) {
      lines.push(current);
    }
    return lines;
  }

  function exportCertificatePng() {
    var fontWait = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();

    var emblemUrl = CONTENT.schoolEmblem && CONTENT.schoolEmblem.imageUrl ? CONTENT.schoolEmblem.imageUrl : '';
    var badgePromises = CONTENT.values.map(function (v) {
      return loadOptionalImage(v.badge && v.badge.imageUrl ? v.badge.imageUrl : '');
    });

    Promise.all([
      fontWait,
      loadOptionalImage(emblemUrl),
      loadOptionalImage(state.signatureDataUrl),
      Promise.all(badgePromises),
    ]).then(function (results) {
      var emblemImg = results[1];
      var sigImg = results[2];
      var badgeImgs = results[3];

      var W = 1600;
      var H = 1120;
      var canvas = document.createElement('canvas');
      canvas.width = W;
      canvas.height = H;
      var ctx = canvas.getContext('2d');
      var pixelFont = "'DungGeunMo', 'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif";

      // 1. 파스텔 핑크 모눈 배경
      ctx.fillStyle = '#FFD9E8';
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(244, 143, 181, 0.45)';
      ctx.lineWidth = 2;
      for (var gx = 0; gx <= W; gx += 32) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, H);
        ctx.stroke();
      }
      for (var gy = 0; gy <= H; gy += 32) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(W, gy);
        ctx.stroke();
      }

      // 2. 메인 레트로 창 + 하드 섀도우
      var winX = 56;
      var winY = 48;
      var winW = W - 112;
      var winH = H - 96;

      ctx.fillStyle = '#111827';
      ctx.fillRect(winX + 10, winY + 10, winW, winH);

      ctx.fillStyle = '#FFFDF7';
      ctx.fillRect(winX, winY, winW, winH);
      ctx.strokeStyle = '#111827';
      ctx.lineWidth = 5;
      ctx.strokeRect(winX, winY, winW, winH);

      // 창 제목 표시줄
      var barH = 66;
      ctx.fillStyle = '#FFF099';
      ctx.fillRect(winX, winY, winW, barH);
      ctx.strokeRect(winX, winY, winW, barH);

      ctx.fillStyle = '#111827';
      ctx.font = 'bold 28px ' + pixelFont;
      ctx.textBaseline = 'middle';
      ctx.fillText('promise.exe - ' + CONTENT.schoolName + ' ' + CONTENT.appTitle + ' 다짐서', winX + 24, winY + barH / 2);

      // 창 조절 장식 버튼
      var ctrlLabels = ['_', '□', '×'];
      for (var c = 0; c < 3; c++) {
        var bx = winX + winW - 140 + c * 40;
        var by = winY + 15;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(bx, by, 32, 32);
        ctx.lineWidth = 3;
        ctx.strokeRect(bx, by, 32, 32);
        ctx.font = 'bold 20px ' + pixelFont;
        ctx.textAlign = 'center';
        ctx.fillText(ctrlLabels[c], bx + 16, by + 17);
      }
      ctx.textAlign = 'left';

      // 3. 상단 학교 정보 + 교표 자리 + 모은 배지 5개
      var headY = winY + barH + 28;
      var embX = winX + 36;
      var embSize = 104;

      ctx.fillStyle = emblemImg ? '#FFFFFF' : '#D1D5DB';
      ctx.fillRect(embX, headY, embSize, embSize);
      ctx.lineWidth = 4;
      ctx.strokeRect(embX, headY, embSize, embSize);
      if (emblemImg) {
        ctx.drawImage(emblemImg, embX + 6, headY + 6, embSize - 12, embSize - 12);
      } else {
        ctx.fillStyle = '#1F2937';
        ctx.font = 'bold 24px ' + pixelFont;
        ctx.textAlign = 'center';
        ctx.fillText(CONTENT.schoolEmblem.label || '교표', embX + embSize / 2, headY + embSize / 2);
        ctx.textAlign = 'left';
      }
      if (CONTENT.schoolEmblem && CONTENT.schoolEmblem.isAiGenerated) {
        ctx.fillStyle = '#6B7280';
        ctx.font = '14px ' + pixelFont;
        ctx.textAlign = 'center';
        ctx.fillText(CONTENT.aiCreditText || '생성형 AI로 제작', embX + embSize / 2, headY + embSize + 16);
        ctx.textAlign = 'left';
      }

      ctx.fillStyle = '#4B5563';
      ctx.font = '26px ' + pixelFont;
      ctx.fillText(CONTENT.schoolName, embX + embSize + 26, headY + 26);

      ctx.fillStyle = '#111827';
      ctx.font = 'bold 42px ' + pixelFont;
      ctx.fillText(CONTENT.appTitle + ' 다짐서', embX + embSize + 26, headY + 76);

      // 모은 배지 5개
      var badgeStartX = winX + winW - 36 - 5 * 116 + 12;
      for (var b = 0; b < CONTENT.values.length; b++) {
        var val = CONTENT.values[b];
        var px = badgeStartX + b * 116;
        var py = headY + 8;
        ctx.fillStyle = val.windowColor || CONTENT.schoolColor;
        ctx.fillRect(px, py, 104, 88);
        ctx.lineWidth = 3;
        ctx.strokeRect(px, py, 104, 88);

        if (badgeImgs[b]) {
          ctx.drawImage(badgeImgs[b], px + 22, py + 6, 60, 60);
          ctx.fillStyle = '#111827';
          ctx.font = 'bold 17px ' + pixelFont;
          ctx.textAlign = 'center';
          ctx.fillText(val.name, px + 52, py + 76);
        } else {
          ctx.fillStyle = '#111827';
          ctx.font = 'bold 20px ' + pixelFont;
          ctx.textAlign = 'center';
          ctx.fillText(val.name, px + 52, py + 34);
          ctx.font = '16px ' + pixelFont;
          ctx.fillText('배지', px + 52, py + 62);
        }
        ctx.textAlign = 'left';
      }

      var anyBadgeAi = CONTENT.values.some(function (v) {
        return v.badge && v.badge.isAiGenerated;
      });
      if (anyBadgeAi) {
        ctx.fillStyle = '#6B7280';
        ctx.font = '14px ' + pixelFont;
        ctx.textAlign = 'right';
        ctx.fillText(CONTENT.badgeCreditText || '배지 그림: 생성형 AI로 제작', winX + winW - 36, headY + 114);
        ctx.textAlign = 'left';
      }

      // 구분선
      var divY = headY + embSize + 28;
      ctx.beginPath();
      ctx.moveTo(winX + 36, divY);
      ctx.lineTo(winX + winW - 36, divY);
      ctx.lineWidth = 3;
      ctx.stroke();

      // 4. 5대 핵심 가치 × 약속 3개 = 총 15개 약속 카드 그리드 (출처 없이 문장만)
      var gridX = winX + 36;
      var gridY = divY + 24;
      var gridW = winW - 72;
      var colGap = 16;
      var colW = (gridW - colGap * 4) / 5;
      var colH = 510;

      for (var vIdx = 0; vIdx < CONTENT.values.length; vIdx++) {
        var vObj = CONTENT.values[vIdx];
        var cx = gridX + vIdx * (colW + colGap);

        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(cx, gridY, colW, colH);
        ctx.lineWidth = 3;
        ctx.strokeRect(cx, gridY, colW, colH);

        // 열 헤더
        ctx.fillStyle = vObj.windowColor || '#93D5FF';
        ctx.fillRect(cx, gridY, colW, 54);
        ctx.strokeRect(cx, gridY, colW, 54);

        ctx.fillStyle = '#111827';
        ctx.font = 'bold 24px ' + pixelFont;
        ctx.textAlign = 'center';
        ctx.fillText((vIdx + 1) + '. ' + vObj.name, cx + colW / 2, gridY + 28);
        ctx.textAlign = 'left';

        // 약속 3개
        var pY = gridY + 72;
        var slotH = (colH - 64) / 3;
        ctx.font = '18px ' + pixelFont;
        ctx.textBaseline = 'top';

        for (var pIdx = 0; pIdx < vObj.promises.length; pIdx++) {
          var pText = '✓ ' + getPromiseText(vObj.promises[pIdx]);
          var lines = wrapLines(ctx, pText, colW - 24);
          var lineY = pY + pIdx * slotH;
          for (var l = 0; l < lines.length && l < 5; l++) {
            ctx.fillStyle = '#111827';
            ctx.fillText(lines[l], cx + 12, lineY + l * 26);
          }
        }
        ctx.textBaseline = 'middle';
      }

      // 5. 하단 다짐 문구 · 날짜 · 학생 이름 · 서명
      var footY = gridY + colH + 24;
      ctx.beginPath();
      ctx.moveTo(winX + 36, footY);
      ctx.lineTo(winX + winW - 36, footY);
      ctx.lineWidth = 3;
      ctx.stroke();

      var pledgeBoxY = footY + 24;
      ctx.fillStyle = '#111827';
      ctx.font = 'bold 24px ' + pixelFont;
      var pledgeLines = wrapLines(ctx, '“' + state.pledgeText + '”', 780);
      for (var pl = 0; pl < pledgeLines.length && pl < 2; pl++) {
        ctx.fillText(pledgeLines[pl], winX + 36, pledgeBoxY + 18 + pl * 32);
      }

      ctx.fillStyle = '#4B5563';
      ctx.font = '22px ' + pixelFont;
      ctx.fillText(state.dateText + '  ·  ' + CONTENT.schoolName, winX + 36, pledgeBoxY + 96);

      // 서명 영역
      var sigW = 240;
      var sigH = 92;
      var sigX = winX + winW - 36 - sigW;
      var sigY = pledgeBoxY + 10;

      ctx.fillStyle = '#111827';
      ctx.font = 'bold 25px ' + pixelFont;
      ctx.textAlign = 'right';
      ctx.fillText('약속한 사람: ' + formatStudentIdentity(), sigX - 20, sigY + sigH / 2);
      ctx.textAlign = 'left';

      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(sigX, sigY, sigW, sigH);
      ctx.lineWidth = 3;
      ctx.strokeRect(sigX, sigY, sigW, sigH);
      if (sigImg) {
        ctx.drawImage(sigImg, sigX + 6, sigY + 6, sigW - 12, sigH - 12);
      }

      // PNG 내려받기 트리거
      var safeName = state.studentName.replace(/[\\/:*?"<>|]/g, '') || '학생';
      var fileName =
        CONTENT.schoolName +
        '_AI에듀테크_활용약속_다짐서_' +
        state.studentGrade +
        '학년_' +
        state.studentClass +
        '반_' +
        state.studentNumber +
        '번_' +
        safeName +
        '.png';
      var link = document.createElement('a');
      link.download = fileName;
      link.href = canvas.toDataURL('image/png');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    });
  }

  function render() {
    renderTaskbar();
    var value = CONTENT.values[state.valueIndex];

    if (state.screen === 'start') {
      renderStartScreen();
    } else if (state.screen === 'comic') {
      renderComicScreen(value);
    } else if (state.screen === 'explain') {
      renderExplainScreen(value);
    } else if (state.screen === 'mission') {
      renderMissionScreen(value);
    } else if (state.screen === 'promise') {
      renderPromiseScreen(value);
    } else if (state.screen === 'sign') {
      renderSignScreen();
    } else if (state.screen === 'certificate') {
      renderCertificateScreen();
    }
  }

  render();
})();
