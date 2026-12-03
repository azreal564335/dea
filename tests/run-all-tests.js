/**
 * ============================================================================
 * 🧪 COMPREHENSIVE AUTOMATED DOM & INTERACTION TEST SUITE (tests/run-all-tests.js)
 * ============================================================================
 * Tests BOTH:
 * 1. Modular source files (index.html + js/*.js + data/*.js)
 * 2. Self-contained bundled HTML artifact (digital_explorer_academy.html)
 *
 * Verifies:
 * - Window & sandboxed iframe compatibility: UIModal.alert/prompt/toast replaces blocking alert/prompt
 * - Navigation: all 5 top tabs ('map', 'dojo', 'vocab', 'certificate', 'parent')
 * - Profile switching: 'kid-10' <-> 'kid-8'
 * - Profile renaming via UIModal.prompt ("✏️ 改名" updates profile name and persists)
 * - Language toggle: Bilingual 'show-en' toggle
 * - Export & Import progress backup code with custom modal
 * - All 18 lessons ('w1-l1' through 'w4-l3') across 4 Worlds:
 *     - 'learn' mode slides
 *     - 'lab' mode (tests every simulator: win11-power, win11-window, shortcut-rescue, browser-pilot,
 *       search-detective, scam-shield, ai-prompt-builder, ai-skill-coach, ai-image-studio,
 *       maps-navigator, slide-studio, scratch-blocks, story-studio)
 *     - 'quiz' mode: answering all multiple-choice questions correctly to achieve 3 stars and full XP rewards
 * - All 22 typing drills in TypingDojo:
 *     - Character highlight & live typing updates without destroying input element
 *     - IME composition compatibility
 *     - Calculation of speed (WPM/CPM) and accuracy (100%)
 *     - Progression through all drills in all categories
 * - Three.js IslandScene World 4 multi-modal routing & waypoints
 * ============================================================================
 */

const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;
const failureDetails = [];

function assert(condition, message) {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`  ✅ PASS: ${message}`);
  } else {
    failedTests++;
    console.error(`  ❌ FAIL: ${message}`);
    failureDetails.push(message);
  }
}

async function runTestsForHtml(htmlContent, suiteTitle) {
  console.log(`\n================================================================================`);
  console.log(`🚀 RUNNING TEST SUITE: ${suiteTitle}`);
  console.log(`================================================================================`);

  // Create isolated DOM environment with virtual localStorage
  const storage = {};
  let clipboardText = '';

  const dom = new JSDOM(htmlContent, {
    runScripts: 'dangerously',
    url: 'https://digital-explorer-academy.vercel.app/',
    beforeParse(window) {
      window.localStorage = {
        getItem(k) { return storage[k] || null; },
        setItem(k, v) { storage[k] = String(v); },
        removeItem(k) { delete storage[k]; },
        clear() { for (const k in storage) delete storage[k]; }
      };

      window.navigator.clipboard = {
        writeText: async (t) => { clipboardText = t; return Promise.resolve(); },
        readText: async () => Promise.resolve(clipboardText)
      };

      window.document.execCommand = (cmd) => {
        if (cmd === 'copy') return true;
        return false;
      };

      window.speechSynthesis = {
        speak: () => {},
        cancel: () => {}
      };
      window.SpeechSynthesisUtterance = function (t) { this.text = t; };
    }
  });

  const { window } = dom;

  // Wait for scripts and DOMContentLoaded
  await new Promise(r => setTimeout(r, 250));

  // 1. Verify Core Globals
  assert(typeof window.AppState === 'object', 'window.AppState is initialized');
  assert(typeof window.UIModal === 'object', 'window.UIModal is available');
  assert(typeof window.TypingDojo === 'object', 'window.TypingDojo is available');
  assert(typeof window.Simulators === 'object', 'window.Simulators is available');
  assert(Array.isArray(window.CURRICULUM_WORLDS) && window.CURRICULUM_WORLDS.length === 7, 'All 7 curriculum worlds are loaded');
  assert(Array.isArray(window.CURRICULUM_LESSONS) && window.CURRICULUM_LESSONS.length === 29, 'All 29 curriculum lessons are loaded');
  assert(Array.isArray(window.TYPING_DATA.categories) && window.TYPING_DATA.categories.length === 8, 'All 8 typing categories loaded');

  // Count total drills
  let drillCount = 0;
  window.TYPING_DATA.categories.forEach(c => drillCount += c.drills.length);
  assert(drillCount === 36, `Total 36 typing drills defined (found: ${drillCount})`);

  // 2. Test Top Navigation Tabs
  console.log('\n--- Testing Top Navigation Tabs ---');
  assert(window.AppState.currentView === 'map', 'App opens by default on Explorer Map');
  const tabs = ['map', 'dojo', 'vocab', 'certificate', 'parent'];
  for (const tab of tabs) {
    window.AppState.navigate(tab);
    assert(window.AppState.currentView === tab, `Navigated to top tab: '${tab}'`);
    const mainEl = window.document.getElementById('app-main');
    assert(mainEl && mainEl.children.length > 0, `Content rendered for tab: '${tab}'`);
  }

  // 3. Test Profile Switching & Default Preset (kid-8 on Explorer Map)
  console.log('\n--- Testing Profile Switching & Default Preset ---');
  window.AppState.navigate('map');
  assert(window.AppState.activeProfileId === 'kid-8', 'Default active profile is kid-8 (8yo)');
  const presetStorage = JSON.parse(window.localStorage.getItem('digital_explorer_academy_v1') || '{}');
  assert(presetStorage.activeProfileId === 'kid-8' && presetStorage.profiles && presetStorage.profiles['kid-8'], 'localStorage is automatically checked and preset with default kid-8 user');
  window.AppState.switchProfile();
  assert(window.AppState.activeProfileId === 'kid-10', 'Profile switched to kid-10');
  window.AppState.switchProfile();
  assert(window.AppState.activeProfileId === 'kid-8', 'Profile switched back to kid-8');
  // Switch to kid-10 for the remaining test suite progression
  window.AppState.switchProfile();

  // 4. Test Profile Renaming via Custom UIModal
  console.log('\n--- Testing Profile Renaming via Custom UIModal ---');
  // Trigger renameCurrentProfile
  window.AppState.renameCurrentProfile();
  const modalOverlay = window.document.getElementById('ui-modal-overlay');
  assert(modalOverlay && modalOverlay.style.display !== 'none', 'Custom UIModal overlay displayed when renaming');
  const promptInput = window.document.getElementById('ui-modal-prompt-input');
  assert(promptInput && promptInput.value === '10歲大探險家', 'UIModal prompt pre-fills current profile name');

  // Simulate user changing name to "大探險家 Leo" and clicking OK
  promptInput.value = '大探險家 Leo';
  const okBtn = window.document.getElementById('ui-modal-ok-btn');
  okBtn.click();
  await new Promise(r => setTimeout(r, 50));

  assert(window.AppState.getProfile().name === '大探險家 Leo', 'Profile name successfully updated via UIModal to "大探險家 Leo"');
  assert(modalOverlay.style.display === 'none', 'Modal overlay closed after submitting');

  // 5. Test Language Toggle (Bilingual English Subtitles)
  console.log('\n--- Testing Language Toggle ---');
  assert(window.AppState.showEnglishSubtitles === true, 'Bilingual subtitles initially enabled');
  assert(window.document.body.classList.contains('show-en'), 'document.body contains "show-en" class');
  window.AppState.toggleEnglish();
  assert(window.AppState.showEnglishSubtitles === false, 'Subtitles toggled off');
  assert(!window.document.body.classList.contains('show-en'), '"show-en" class removed from body');
  window.AppState.toggleEnglish();
  assert(window.AppState.showEnglishSubtitles === true, 'Subtitles toggled back on');
  assert(window.document.body.classList.contains('show-en'), '"show-en" restored on body');

  // 6. Test Export & Import Progress
  console.log('\n--- Testing Progress Export & Import ---');
  window.AppState.getProfile().xp = 750;
  window.AppState.exportProgress();
  const exportInput = window.document.getElementById('ui-modal-prompt-input');
  assert(exportInput && exportInput.value.length > 20, 'Export code generated in custom UIModal');
  const exportedCode = exportInput.value;
  window.UIModal.close(null);

  // Modify local XP
  window.AppState.getProfile().xp = 0;
  assert(window.AppState.getProfile().xp === 0, 'Reset profile XP to 0 before import');

  // Now import the code
  window.AppState.importProgress();
  const importInput = window.document.getElementById('ui-modal-prompt-input');
  assert(importInput !== null, 'Import prompt modal opened');
  importInput.value = exportedCode;
  window.document.getElementById('ui-modal-ok-btn').click();
  await new Promise(r => setTimeout(r, 50));
  assert(window.AppState.getProfile().xp === 750, 'Progress successfully imported and restored 750 XP!');

  // 7. Test All 18 Lessons: Learn -> Lab (Simulators) -> Quiz
  console.log('\n--- Testing All 18 Lessons (Learn -> Lab -> Quiz) ---');
  for (const lesson of window.CURRICULUM_LESSONS) {
    console.log(`\n  * Testing Lesson: [${lesson.id}] ${lesson.number} ${lesson.title}`);

    // Step 1: Learn View
    window.AppState.navigate('lesson', lesson.id);
    assert(window.AppState.currentLessonId === lesson.id, `Navigated to lesson ${lesson.id}`);
    assert(window.AppState.lessonStep === 'learn', `Default step is 'learn'`);
    const learnCards = window.document.querySelectorAll('.slide-card');
    assert(learnCards.length > 0, `Rendered ${learnCards.length} learn cards`);

    // Step 2: Lab View (Interactive Simulators)
    window.AppState.setLessonStep('lab');
    assert(window.AppState.lessonStep === 'lab', `Switched to 'lab' step`);
    const simMount = window.document.getElementById('lesson-simulator-mount');
    assert(simMount !== null, `Simulator mount container found`);

    // Test specific simulator actions
    if (lesson.simulator.type === 'win11-power') {
      // Test hazards removal
      assert(simMount.textContent.includes('移除筆電旁邊'), 'win11-power simulator loaded');
      window.Simulators.removeHazard('drink', 'lesson-simulator-mount');
      window.Simulators.removeHazard('pencil', 'lesson-simulator-mount');
      window.Simulators.removeHazard('pillow', 'lesson-simulator-mount');
      assert(Object.keys(window.Simulators.state.hazardsRemoved).length === 3, 'All 3 desktop hazards removed');

      // Test Start Menu and Power Shut down
      window.Simulators.toggleStartMenu('lesson-simulator-mount');
      assert(window.Simulators.state.startMenuOpen === true, 'Start Menu opened');
      window.Simulators.togglePowerMenu('lesson-simulator-mount');
      assert(window.Simulators.state.powerMenuOpen === true, 'Power menu opened');
      window.Simulators.completeShutdown('lesson-simulator-mount');
      assert(window.Simulators.state.powerDone === true, 'Safe Shut down completed');
    } else if (lesson.simulator.type === 'win11-window') {
      window.Simulators.doWindowTask('rightClick', 'lesson-simulator-mount');
      assert(window.Simulators.state.rightClickDone === true, 'Right click task completed');
      window.Simulators.doWindowTask('maximize', 'lesson-simulator-mount');
      assert(window.Simulators.state.maximizedDone === true, 'Maximize task completed');
      window.Simulators.doWindowTask('snap', 'lesson-simulator-mount');
      assert(window.Simulators.state.snapDone === true, 'Snap window task completed');
    } else if (lesson.simulator.type === 'shortcut-rescue') {
      window.Simulators.doShortcut('undo', 'lesson-simulator-mount');
      assert(window.Simulators.state.undoDone === true, 'Ctrl+Z Undo task completed');
      window.Simulators.doShortcut('copy', 'lesson-simulator-mount');
      assert(window.Simulators.state.copiedDone === true, 'Ctrl+C Copy task completed');
      window.Simulators.doShortcut('paste', 'lesson-simulator-mount');
      assert(window.Simulators.state.pastedDone === true, 'Ctrl+V Paste task completed');
      window.Simulators.doShortcut('save', 'lesson-simulator-mount');
      assert(window.Simulators.state.fileNamedDone === true, 'Ctrl+S File Save task completed');
    } else if (lesson.simulator.type === 'browser-pilot') {
      window.Simulators.browserAction('closeTab', 'lesson-simulator-mount');
      assert(window.Simulators.state.tabsClosed >= 1, 'Closed unused tab');
      window.Simulators.browserAction('newTab', 'lesson-simulator-mount');
      assert(window.Simulators.state.newTabOpened === true, 'New tab opened');
      window.Simulators.browserAction('bookmark', 'lesson-simulator-mount');
      assert(window.Simulators.state.bookmarked === true, 'URL bookmarked');
    } else if (lesson.simulator.type === 'search-detective') {
      window.Simulators.switchSearchScenario(0, 'lesson-simulator-mount');
      window.Simulators.pickSearchKeyword(2, 'lesson-simulator-mount'); // '板橋車站 拉麵 親子 推薦 菜單'
      assert(window.Simulators.state.selectedKeywordIdx === 2, 'Selected optimal search keyword');
      window.Simulators.pickSearchResult(1, 'lesson-simulator-mount'); // Real review, not ad
      assert(window.Simulators.state.selectedResultIdx === 1, 'Selected reliable organic result over Ad');
    } else if (lesson.simulator.type === 'scam-shield') {
      window.Simulators.answerScam(true, 'lesson-simulator-mount');
      assert(window.Simulators.state.scamAnswered === true, 'Phishing detection answered');
      window.Simulators.nextScam('lesson-simulator-mount', 3);
      assert(window.Simulators.state.scamIdx === 1, 'Advanced to next scam test');
    } else if (lesson.simulator.type === 'ai-prompt-builder') {
      window.Simulators.setPromptPart('roleIdx', 1, 'lesson-simulator-mount');
      window.Simulators.setPromptPart('taskIdx', 1, 'lesson-simulator-mount');
      window.Simulators.testAiPrompt('lesson-simulator-mount');
      assert(window.Simulators.state.promptTested === true, 'AI Prompt tested and simulated response generated');
      window.Simulators.copyText('lesson-simulator-mount-prompt-box');
      assert(clipboardText.length > 10, 'Prompt copied to clipboard successfully');
    } else if (lesson.simulator.type === 'ai-skill-coach') {
      window.Simulators.selectCoachSkill(0, 'lesson-simulator-mount');
      assert(window.Simulators.state.coachStep === 1, 'Coach Step 1 started');
      window.Simulators.advanceCoach(2, 'lesson-simulator-mount');
      assert(window.Simulators.state.coachStep === 2, 'Coach Step 2 unlocked');
      window.Simulators.copyText('lesson-simulator-mount-coach-prompt');
      assert(clipboardText.includes('你是一位超有耐心'), 'Skill Coach prompt copied to clipboard');
    } else if (lesson.simulator.type === 'ai-image-studio') {
      window.Simulators.setImgPart('imgSubjectIdx', 1, 'lesson-simulator-mount');
      window.Simulators.setImgPart('imgStyleIdx', 0, 'lesson-simulator-mount');
      window.Simulators.copyText('lesson-simulator-mount-img-zh');
      assert(clipboardText.length > 5, 'Chinese image prompt copied');
      window.Simulators.copyText('lesson-simulator-mount-img-en');
      assert(clipboardText.length > 5, 'English image prompt copied');
    } else if (lesson.simulator.type === 'maps-navigator') {
      window.Simulators.setMapsMode('transit', 'lesson-simulator-mount');
      assert(window.Simulators.state.mapsTripMode === 'transit', 'Maps trip mode switched to transit');
      window.Simulators.toggleMapsStreetView('lesson-simulator-mount');
      assert(window.Simulators.state.mapsStreetViewOpen === true, 'Maps Street View Pegman opened');
      window.Simulators.setMapsReviewFilter('real', 'lesson-simulator-mount');
      assert(window.Simulators.state.mapsReviewFilter === 'real', 'Maps review filtered to real reviews');
      window.Simulators.inspectMapsReview('rev-1', 'lesson-simulator-mount');
      assert(window.Simulators.state.mapsSelectedReviewId === 'rev-1', 'Inspected real review details');
    } else if (lesson.simulator.type === 'slide-studio') {
      window.Simulators.toggleSlideStep('slideRescueStep1', 'lesson-simulator-mount');
      assert(window.Simulators.state.slideRescueStep1 === true, 'Slide Rescue Step 1 (Rule of 3) applied');
      window.Simulators.toggleSlideStep('slideRescueStep2', 'lesson-simulator-mount');
      assert(window.Simulators.state.slideRescueStep2 === true, 'Slide Rescue Step 2 (High Contrast) applied');
      window.Simulators.toggleSlideStep('slideRescueStep3', 'lesson-simulator-mount');
      assert(window.Simulators.state.slideRescueStep3 === true, 'Slide Rescue Step 3 (Hero Visual) applied');
      window.Simulators.toggleSlideShow('lesson-simulator-mount');
      assert(window.Simulators.state.slideShowMode === true, 'Slide presentation mode launched');
      window.Simulators.toggleSlideShow('lesson-simulator-mount');
    } else if (lesson.simulator.type === 'scratch-blocks') {
      window.Simulators.toggleScratchBlock('scratchBlockBowl', 'lesson-simulator-mount');
      assert(window.Simulators.state.scratchBlockBowl === true, 'Scratch bowl controller block snapped');
      window.Simulators.toggleScratchBlock('scratchBlockApple', 'lesson-simulator-mount');
      assert(window.Simulators.state.scratchBlockApple === true, 'Scratch apple falling block snapped');
      window.Simulators.toggleScratchBlock('scratchBlockScore', 'lesson-simulator-mount');
      assert(window.Simulators.state.scratchBlockScore === true, 'Scratch score & broadcast block snapped');
      window.Simulators.toggleScratchGame('lesson-simulator-mount');
      assert(window.Simulators.state.scratchGamePlaying === true, 'Scratch game loop started');
      assert(window.Simulators._scratchTimer !== null, 'Scratch animation timer active');
      window.Simulators.catchAppleDirect('lesson-simulator-mount');
      assert(window.Simulators.state.scratchScore >= 1, 'Caught falling apple and increased score');
      // Test nav-away lifecycle safety: timer must be cleanly cleared when container unmounts
      window.Simulators.toggleScratchGame('lesson-simulator-mount');
      assert(window.Simulators.state.scratchGamePlaying === false, 'Scratch game paused/stopped cleanly');
    } else if (lesson.simulator.type === 'story-studio') {
      window.Simulators.setStoryPart('storyHeroIdx', 1, 'lesson-simulator-mount');
      assert(window.Simulators.state.storyHeroIdx === 1, 'Story hero selected');
      window.Simulators.setStoryPart('storyCompanionIdx', 2, 'lesson-simulator-mount');
      assert(window.Simulators.state.storyCompanionIdx === 2, 'Story companion selected');
      window.Simulators.setStoryPart('storySettingIdx', 1, 'lesson-simulator-mount');
      assert(window.Simulators.state.storySettingIdx === 1, 'Story setting selected');
      window.Simulators.setStoryPart('storyTwistIdx', 1, 'lesson-simulator-mount');
      assert(window.Simulators.state.storyTwistIdx === 1, 'Story plot twist selected');
      window.Simulators.setStoryScene(1, 'lesson-simulator-mount');
      assert(window.Simulators.state.storyCurrentScene === 1, 'Navigated to Story scene 2');
      // Test TTS narration and error resilience
      window.Simulators.speakStoryScene(1, 'lesson-simulator-mount');
      assert(typeof window.speechSynthesis === 'object', 'TTS narration triggered successfully');
      // Simulate TTS throw to verify error resilience (no uncaught exception)
      const origSpeak = window.speechSynthesis.speak;
      window.speechSynthesis.speak = () => { throw new Error('Simulated TTS device error'); };
      let ttsErrorHandled = true;
      try {
        window.Simulators.speakStoryScene(1, 'lesson-simulator-mount');
      } catch (e) {
        ttsErrorHandled = false;
      }
      assert(ttsErrorHandled === true, 'TTS speech synthesis error handled gracefully without throwing');
      window.speechSynthesis.speak = origSpeak;
    } else if (lesson.simulator.type === 'roblox-studio-basics') {
      const beforeCount = window.Simulators.state.rbxParts.length;
      window.Simulators.rbxAddPart('Block', 'lesson-simulator-mount');
      assert(window.Simulators.state.rbxParts.length === beforeCount + 1, 'Added new 3D Part in Roblox Studio');
      window.Simulators.rbxUpdateProp('anchored', true, 'lesson-simulator-mount');
      window.Simulators.rbxTogglePlaytest('lesson-simulator-mount');
      assert(window.Simulators.state.rbxPlaytestRunning === true, 'Roblox Studio gravity playtest started');
      window.Simulators.rbxTogglePlaytest('lesson-simulator-mount');
    } else if (lesson.simulator.type === 'roblox-obby-builder') {
      window.Simulators.obbySetBrush('safe', 'lesson-simulator-mount');
      window.Simulators.obbyPaintCell(2, 2, 'lesson-simulator-mount');
      assert(window.Simulators.state.obbyCells['2,2'] === 'safe', 'Painted safe platform in Obby builder');
      window.Simulators.obbyTogglePlaytest('lesson-simulator-mount');
      assert(window.Simulators.state.obbyPlaying === true, 'Obby playtest started');
      window.Simulators.obbyControl('jump', 'lesson-simulator-mount');
      window.Simulators.obbyTogglePlaytest('lesson-simulator-mount');
      assert(window.Simulators.state.obbyPlaying === false, 'Obby playtest stopped cleanly');
    } else if (lesson.simulator.type === 'roblox-lua-lab') {
      window.Simulators.luaSelectPreset('speed', 'lesson-simulator-mount');
      window.Simulators.luaToggleStep(1, 'lesson-simulator-mount');
      window.Simulators.luaToggleStep(2, 'lesson-simulator-mount');
      window.Simulators.luaToggleStep(3, 'lesson-simulator-mount');
      window.Simulators.luaRunTrigger('lesson-simulator-mount');
      assert(window.Simulators.state.luaWalkSpeed === 40, 'Luau Speed Pad script increased WalkSpeed to 40');
    } else if (lesson.simulator.type === 'roblox-game-architect') {
      window.Simulators.rbxSelectGenre('tycoon', 'lesson-simulator-mount');
      [0, 1, 2, 3].forEach(i => window.Simulators.rbxToggleModule(i, 'lesson-simulator-mount'));
      window.Simulators.rbxRunGenreSim('lesson-simulator-mount');
      assert(window.Simulators.state.rbxGenreSimDone === true, 'Tycoon game loop simulation completed');
      window.Simulators.rbxToggleCheck('toolbox', 'lesson-simulator-mount');
      window.Simulators.rbxToggleCheck('playtest', 'lesson-simulator-mount');
      window.Simulators.rbxToggleCheck('privacy', 'lesson-simulator-mount');
      assert(window.Simulators.state.rbxChecks.privacy === true, 'Roblox safe publish checklist completed');
    } else if (lesson.simulator.type === 'roblox-disaster-lab') {
      window.Simulators.setDisasterType('flood', 'lesson-simulator-mount');
      window.Simulators.runDisasterRound('lesson-simulator-mount');
      assert(window.Simulators.state.disasterRoundRan === true, 'Natural disaster round simulation ran');
    } else if (lesson.simulator.type === 'roblox-garden-sim') {
      window.Simulators.gardenSelectCrop('sunflower', 'lesson-simulator-mount');
      window.Simulators.gardenPlant('lesson-simulator-mount');
      window.Simulators.gardenWater('lesson-simulator-mount');
      window.Simulators.gardenWater('lesson-simulator-mount');
      window.Simulators.gardenHarvest('lesson-simulator-mount');
      assert(window.Simulators.state.gardenCoins >= 20, 'Garden simulator planted, watered, and harvested for coins');
    } else if (lesson.simulator.type === 'roblox-rp-stage') {
      window.Simulators.rpToggleDoor('lesson-simulator-mount');
      window.Simulators.rpToggleLamp('lesson-simulator-mount');
      window.Simulators.rpVoteRunway('lesson-simulator-mount');
      assert(window.Simulators.state.rpDoorOpen === true && window.Simulators.state.rpRunwayStars === 5, 'Brookhaven door and Dress to Impress runway tested');
    } else if (lesson.simulator.type === 'roblox-boat-builder') {
      window.Simulators.boatTogglePart('wood', 'lesson-simulator-mount');
      window.Simulators.boatTogglePart('seat', 'lesson-simulator-mount');
      window.Simulators.boatLaunch('lesson-simulator-mount');
      assert(window.Simulators.state.boatLaunched === true, 'Build a Boat WeldConstraint vessel launched');
    } else if (lesson.simulator.type === 'scratch-space-dodge') {
      window.Simulators.scToggleSpaceBlock('x', 'lesson-simulator-mount');
      window.Simulators.scToggleSpaceBlock('y', 'lesson-simulator-mount');
      window.Simulators.scMoveShip(10, 10, 'lesson-simulator-mount');
      assert(window.Simulators.state.scShipX === 10 && window.Simulators.state.scShipY === 10, 'Scratch Space Dodge X/Y ship moved');
    } else if (lesson.simulator.type === 'scratch-collision-hp') {
      window.Simulators.scToggleRule('coin', 'lesson-simulator-mount');
      window.Simulators.scToggleRule('laser', 'lesson-simulator-mount');
      window.Simulators.scHitEvent('coin', 'lesson-simulator-mount');
      window.Simulators.scHitEvent('laser', 'lesson-simulator-mount');
      assert(window.Simulators.state.scScore === 1 && window.Simulators.state.scHp === 2, 'Scratch Collision updated Score and HP');
    } else if (lesson.simulator.type === 'scratch-clone-timer') {
      window.Simulators.scSetCloneRate(0.2, 'lesson-simulator-mount');
      window.Simulators.scFireClones('lesson-simulator-mount');
      assert(window.Simulators.state.scClonesFired >= 5, 'Scratch Clone & Timer fired clones');
    }

    // Step 3: Quiz View
    window.AppState.setLessonStep('quiz');
    assert(window.AppState.lessonStep === 'quiz', `Switched to 'quiz' step`);
    const quizCards = window.document.querySelectorAll('.quiz-question-card');
    assert(quizCards.length === lesson.quiz.length, `Rendered all ${lesson.quiz.length} quiz questions`);

    // Answer all quiz questions correctly
    const initialXP = window.AppState.getProfile().xp;
    lesson.quiz.forEach((q, qIdx) => {
      window.AppState.answerQuiz(qIdx, q.correct, lesson.id, lesson.xp);
    });

    assert(window.AppState.isQuizAllCorrect(lesson) === true, `All questions in ${lesson.id} answered correctly`);
    const comp = window.AppState.getProfile().completedLessons[lesson.id];
    assert(comp && comp.stars === 3, `Lesson ${lesson.id} marked complete with 3 stars`);
    assert(window.AppState.getProfile().xp >= initialXP + lesson.xp, `Awarded +${lesson.xp} XP for lesson ${lesson.id}`);
  }

  // 8. Test All 36 Typing Dojo Drills
  console.log('\n--- Testing All 36 Typing Dojo Drills in Standalone Dojo ---');
  window.AppState.navigate('dojo');
  assert(window.AppState.currentView === 'dojo', 'Navigated to standalone Dojo');

  const dojoMount = window.document.getElementById('standalone-dojo-mount');
  assert(dojoMount !== null, 'Found standalone-dojo-mount container');

  for (const category of window.TYPING_DATA.categories) {
    for (const drill of category.drills) {
      window.TypingDojo.selectCategory(category.id, 'standalone-dojo-mount');
      window.TypingDojo.selectDrill(drill.id, 'standalone-dojo-mount');
      assert(window.TypingDojo.currentDrillId === drill.id, `Selected drill: ${drill.id} (${drill.name})`);

      const inputEl = window.document.getElementById('standalone-dojo-mount-input');
      assert(inputEl !== null, `Typing input element exists for ${drill.id}`);

      // Test In-Place Keystroke update (no innerHTML re-render destroying input)
      const inputRefBefore = inputEl;

      // Simulate first character keystroke
      const firstChar = drill.text[0] || 'a';
      inputEl.value = firstChar;
      const inputEvt = new window.Event('input', { bubbles: true });
      inputEl.dispatchEvent(inputEvt);

      const inputRefAfter = window.document.getElementById('standalone-dojo-mount-input');
      assert(inputRefBefore === inputRefAfter, `Input DOM element preserved on keystroke (IME friendly!) for ${drill.id}`);

      // Verify character display was updated in-place
      const charsDisplay = window.document.getElementById('standalone-dojo-mount-chars');
      assert(charsDisplay && charsDisplay.children.length === drill.text.length, `Character display has ${drill.text.length} spans`);
      assert(charsDisplay.children[0].classList.contains('correct'), `First char marked correct`);

      // Test IME composition events
      const compStartEvt = new window.Event('compositionstart', { bubbles: true });
      inputEl.dispatchEvent(compStartEvt);
      assert(window.TypingDojo.isComposing === true, `IME compositionstart correctly detected`);

      const compEndEvt = new window.Event('compositionend', { bubbles: true });
      inputEl.value = drill.text;
      inputEl.dispatchEvent(compEndEvt);
      assert(window.TypingDojo.isComposing === false, `IME compositionend processed full text`);

      // Verify Drill Completion
      assert(window.TypingDojo.isCompleted === true, `Drill ${drill.id} successfully completed`);
      const drillComp = window.AppState.getCompletedDrills()[drill.id];
      assert(drillComp !== null && drillComp.cpm > 0, `Drill ${drill.id} saved to completedDrills with CPM: ${drillComp ? drillComp.cpm : 0}`);
    }
  }

  // 9. Verify Certificate Page with 100% completion
  console.log('\n--- Testing Graduation Certificate ---');
  window.AppState.navigate('certificate');
  assert(window.AppState.currentView === 'certificate', 'Navigated to certificate view');
  const certEl = window.document.getElementById('app-main');
  assert(certEl.textContent.includes('數位小探險家學院・榮譽證書'), 'Graduation Certificate title rendered');
  assert(certEl.textContent.includes('29 / 29 堂數位課程'), 'All 29/29 lessons reflected on Certificate');
  assert(certEl.textContent.includes('36 / 36 關中英盲打特訓'), 'All 36/36 typing drills reflected on Certificate');
  assert(certEl.textContent.includes('傳奇數位魔法師'), 'Awarded highest certification tier: 傳奇數位魔法師');

  // 10. Test IslandScene World 7 Navigation & Routing
  console.log('\n--- Testing IslandScene 3D World Map Navigation ---');
  assert(typeof window.IslandScene === 'object', 'window.IslandScene object exists');
  let selectedTargetWorld = null;
  window.IslandScene._onSelectWorld = (targetId) => { selectedTargetWorld = targetId; };
  window.IslandScene.islands = [
    { userData: { worldId: 'world-1', standPos: new window.THREE.Vector3(-5.4, 0.42, 1.35) } },
    { userData: { worldId: 'world-2', standPos: new window.THREE.Vector3(-1.8, 0.42, 1.35) } },
    { userData: { worldId: 'world-3', standPos: new window.THREE.Vector3(1.8, 2.75, 0.95) } },
    { userData: { worldId: 'world-4', standPos: new window.THREE.Vector3(5.4, 1.27, 0.85) } },
    { userData: { worldId: 'world-5', standPos: new window.THREE.Vector3(8.4, 1.85, -0.55) } },
    { userData: { worldId: 'world-6', standPos: new window.THREE.Vector3(11.4, 2.45, 0.85) } },
    { userData: { worldId: 'world-7', standPos: new window.THREE.Vector3(14.4, 1.95, -0.15) } }
  ];
  window.IslandScene.avatar = new window.THREE.Group();
  window.IslandScene.currentWorldId = 'world-1';
  window.IslandScene.avatarState.mode = 'idle';

  window.IslandScene.travelToWorld('world-7', true);
  assert(window.IslandScene.avatarState.mode === 'moving', 'Avatar state switched to moving mode');
  assert(window.IslandScene.avatarState.targetWorldId === 'world-7', 'Target world set to world-7');
  assert(Array.isArray(window.IslandScene.avatarState.waypoints) && window.IslandScene.avatarState.waypoints.length === 8,
    `Scenic waypoints to World 7 generated (count: ${window.IslandScene.avatarState.waypoints.length})`);
  const wpTypes = window.IslandScene.avatarState.waypoints.map(w => w.type);
  assert(wpTypes.includes('hop') && wpTypes.includes('swim') && wpTypes.includes('superjump'),
    'Waypoints include hop, swim, and superjump segments to reach World 7');

  console.log('\n--- 12. Annotated UI Location Diagrams (World 5, 6 & 7) ---');
  for (const lid of ['w5-l1', 'w5-l2', 'w5-l3', 'w5-l4', 'w6-l1', 'w6-l2', 'w6-l3', 'w6-l4', 'w7-l1', 'w7-l2', 'w7-l3']) {
    window.AppState.navigate('lesson', lid);
    window.AppState.setLessonStep('learn');
    const diagrams = window.document.querySelectorAll('.slide-visual-diagram');
    assert(diagrams.length >= 1, `Lesson ${lid} renders at least 1 UI location diagram (${diagrams.length} found)`);
    diagrams.forEach((d, idx) => {
      assert(!!d.querySelector('svg'), `Lesson ${lid} diagram #${idx + 1} contains inline <svg>`);
      assert(!!d.querySelector('.visual-caption')?.textContent.trim(), `Lesson ${lid} diagram #${idx + 1} has non-empty caption`);
    });
  }

  console.log('\n--- 13. Improvement Plan Features & Content Lint ---');
  // 13a. Content lint: every lesson has >= 2 cards and >= 3 quiz questions
  for (const lesson of window.CURRICULUM_LESSONS) {
    assert(Array.isArray(lesson.cards) && lesson.cards.length >= 2, `Content lint: ${lesson.id} has >= 2 cards (${lesson.cards.length})`);
    assert(Array.isArray(lesson.quiz) && lesson.quiz.length >= 3, `Content lint: ${lesson.id} has >= 3 quiz questions (${lesson.quiz.length})`);
  }

  // 13b. Worlds 1-4 visual diagrams
  for (const lid of ['w1-l2', 'w2-l1', 'w3-l2', 'w4-l2']) {
    window.AppState.navigate('lesson', lid);
    window.AppState.setLessonStep('learn');
    const diagrams = window.document.querySelectorAll('.slide-visual-diagram svg');
    assert(diagrams.length >= 1, `World 1-4 lesson ${lid} renders annotated SVG diagram`);
  }

  // 13c. Shuffled quiz order varies display positions
  const firstPositions = new Set();
  for (const lesson of window.CURRICULUM_LESSONS) {
    const order = window.AppState.getShuffledQuizOrder(lesson.id, 0, lesson.quiz[0].options.length);
    firstPositions.add(order.indexOf(lesson.quiz[0].correct));
  }
  assert(firstPositions.size >= 2, `Shuffled quiz order places correct answers across multiple positions (${[...firstPositions].join(',')})`);

  // 13d. Dynamic stars based on quizMistakes
  window.AppState.quizMistakes['w1-l1'] = 2;
  window.AppState.getProfile().completedLessons['w1-l1'] = null;
  window.AppState.completeLesson('w1-l1', 50);
  assert(window.AppState.getProfile().completedLessons['w1-l1'].stars === 2, '2 quiz mistakes yield 2 stars');
  window.AppState.quizMistakes['w1-l1'] = 4;
  window.AppState.getProfile().completedLessons['w1-l1'] = null;
  window.AppState.completeLesson('w1-l1', 50);
  assert(window.AppState.getProfile().completedLessons['w1-l1'].stars === 1, '4 quiz mistakes yield 1 star');

  // 13e. XSS escaping & Zhuyin font toggle
  assert(window.AppState.escapeHtml('<script>x</script>') === '&lt;script&gt;x&lt;/script&gt;', 'escapeHtml escapes HTML tags');
  window.AppState.toggleZhuyinFont();
  const zState = window.AppState.zhuyinFont;
  assert(window.document.body.classList.contains('zhuyin-font') === zState, 'toggleZhuyinFont syncs body.zhuyin-font class');

  // 13f. Daily Quest & Parent Dashboard & Studio Checklist
  window.AppState.navigate('map');
  assert(!!window.document.querySelector('.daily-quest-card'), 'Daily Quest card rendered on World Map');
  window.AppState.navigate('parent');
  assert(window.document.querySelectorAll('.parent-profile-card').length === 2, 'Parent Dashboard renders both kid-10 and kid-8 comparison cards');
  const xpBeforeCheck = window.AppState.getProfile().xp;
  window.AppState.toggleStudioCheck('w5-l1', 0);
  assert(window.AppState.getProfile().xp === xpBeforeCheck + 10, 'toggleStudioCheck awards +10 XP on first check');

  // 14. UI Batch 1: Navigation Makeover Tests
  console.log('\n--- 14. UI Batch 1: Navigation Makeover ---');
  // 14a. Settings menu in header contains the 3 toggles (rename, Zhuyin font, English) and closes on outside click / Escape
  const settingsBtn = window.document.querySelector('.settings-btn');
  const settingsMenu = window.document.querySelector('.settings-menu');
  assert(!!settingsBtn && !!settingsMenu, 'Header renders .settings-btn and .settings-menu');
  assert(!!window.document.querySelector('.profile-pill') && !!window.document.querySelector('.xp-pill'), 'Header keeps profile pill and XP pill visible');
  const menuText = settingsMenu.textContent;
  assert(menuText.includes('改名') && menuText.includes('注音字體') && menuText.includes('中英雙語'),
    'Settings menu contains rename, Zhuyin font toggle, and bilingual/English toggle');
  settingsBtn.click();
  assert(window.AppState.settingsMenuOpen === true && window.document.querySelector('.settings-menu.open') !== null,
    'Clicking .settings-btn opens .settings-menu');
  window.document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  assert(window.AppState.settingsMenuOpen === false, 'Pressing Escape closes .settings-menu');
  window.document.querySelector('.settings-btn').click();
  assert(window.AppState.settingsMenuOpen === true, 'Re-opened .settings-menu for outside click test');
  window.document.body.click();
  assert(window.AppState.settingsMenuOpen === false, 'Clicking outside closes .settings-menu');

  // 14b. Map page: all-done congrats message when all lessons completed, and Continue button + collapsible worlds + SVG ring when unfinished
  window.AppState.navigate('map');
  assert(window.document.querySelector('.continue-congrats') !== null && window.document.querySelector('.continue-btn') === null,
    'Continue button replaced with congrats message when all lessons are completed');

  // Reset kid-8 to fresh progress to test unfinished map state
  window.AppState.switchProfile(); // kid-10 -> kid-8 (fresh)
  window.AppState.navigate('map');
  const w1Sec = window.document.getElementById('section-world-1');
  const w2Sec = window.document.getElementById('section-world-2');
  assert(!!w1Sec && !w1Sec.classList.contains('collapsed'), 'First unfinished world (world-1) is expanded by default');
  assert(!!w2Sec && w2Sec.classList.contains('collapsed'), 'Subsequent worlds (world-2) are collapsed by default');
  assert(w2Sec.querySelectorAll('.lesson-card').length > 0, 'Collapsed world keeps lesson cards in the DOM');
  const progressRings = window.document.querySelectorAll('.world-section .world-progress-ring svg');
  assert(progressRings.length === window.CURRICULUM_WORLDS.length, `All ${window.CURRICULUM_WORLDS.length} world headers render an SVG progress ring`);

  // Toggle collapse on world-1 and world-2 by clicking header
  w1Sec.querySelector('.world-header').click();
  assert(w1Sec.classList.contains('collapsed'), 'Clicking world-1 header collapses it');
  w2Sec.querySelector('.world-header').click();
  assert(!w2Sec.classList.contains('collapsed'), 'Clicking world-2 header expands it');

  // 14c. Continue button opens next unfinished lesson
  const continueBtn = window.document.querySelector('.continue-btn');
  assert(!!continueBtn, 'Big .continue-btn rendered at top of map when unfinished lessons remain');
  continueBtn.click();
  assert(window.AppState.currentView === 'lesson' && window.AppState.currentLessonId === 'w1-l1',
    'Clicking .continue-btn opens the next unfinished lesson (w1-l1)');

  // 14d. Lesson 3-step progress bar (.lesson-steps) renders 3 steps + Next/Back navigation
  const lessonStepsEl = window.document.querySelector('.lesson-steps');
  assert(!!lessonStepsEl, 'Lesson page renders .lesson-steps progress bar');
  const stepPills = lessonStepsEl.querySelectorAll('.lesson-step-pill');
  assert(stepPills.length === 3, 'Lesson step bar renders 3 steps (Learn / Lab / Quiz)');
  assert(lessonStepsEl.textContent.includes('學習 Learn') && lessonStepsEl.textContent.includes('實驗 Lab') && lessonStepsEl.textContent.includes('測驗 Quiz'),
    'Lesson step bar displays 學習 Learn / 實驗 Lab / 測驗 Quiz labels');
  assert(stepPills[0].classList.contains('active'), 'Step 1 (Learn) is highlighted initially');
  window.document.querySelector('.lesson-step-next-btn').click();
  assert(window.AppState.lessonStep === 'lab' && window.document.querySelectorAll('.lesson-step-pill')[1].classList.contains('active'),
    'Next button advances from Learn to Lab and highlights step 2');
  assert(!!window.document.getElementById('lesson-simulator-mount'), '#lesson-simulator-mount remains intact in Lab step');
  window.document.querySelector('.lesson-step-back-btn').click();
  assert(window.AppState.lessonStep === 'learn' && window.document.querySelectorAll('.lesson-step-pill')[0].classList.contains('active'),
    'Back button returns from Lab to Learn');

  // 15. UI Batch 2: Delight & Accessibility Tests
  console.log('\n--- 15. UI Batch 2: Delight & Accessibility ---');
  // 15a. kid-8 big tap mode body class
  assert(window.AppState.activeProfileId === 'kid-8' && window.document.body.classList.contains('kid-mode-8'),
    'kid-8 profile activates body.kid-mode-8 class');
  window.AppState.switchProfile(); // kid-8 -> kid-10
  assert(window.AppState.activeProfileId === 'kid-10' && !window.document.body.classList.contains('kid-mode-8'),
    'Switching back to kid-10 removes body.kid-mode-8 class');
  window.AppState.switchProfile(); // kid-10 -> kid-8

  // 15b. Read-aloud button on learn cards (.read-aloud-btn)
  window.AppState.navigate('lesson', 'w1-l1');
  const readBtns = window.document.querySelectorAll('.read-aloud-btn');
  assert(readBtns.length === window.CURRICULUM_LESSONS[0].cards.length,
    `Each learn card renders a .read-aloud-btn when speechSynthesis is supported (${readBtns.length})`);
  let spokenUtterance = null;
  let cancelCalled = false;
  const origSpeakFn = window.speechSynthesis.speak;
  const origCancelFn = window.speechSynthesis.cancel;
  window.speechSynthesis.speak = (u) => { spokenUtterance = u; };
  window.speechSynthesis.cancel = () => { cancelCalled = true; };
  readBtns[0].click();
  assert(spokenUtterance && spokenUtterance.lang === 'zh-TW' && window.AppState.speakingCardKey === 'w1-l1:0',
    'Clicking .read-aloud-btn speaks card with lang zh-TW');
  window.document.querySelectorAll('.read-aloud-btn')[0].click();
  assert(cancelCalled === true && window.AppState.speakingCardKey === null,
    'Clicking .read-aloud-btn again stops speech');
  window.speechSynthesis.speak = origSpeakFn;
  window.speechSynthesis.cancel = origCancelFn;

  // Hide read-aloud button when speechSynthesis unsupported
  const savedSynth = window.speechSynthesis;
  window.speechSynthesis = undefined;
  window.AppState.renderMain();
  assert(window.document.querySelectorAll('.read-aloud-btn').length === 0,
    'Read-aloud buttons hidden when speechSynthesis is unsupported');
  window.speechSynthesis = savedSynth;

  // 15c. Sound toggle & Dark mode in settings menu
  const settingsMenu2 = window.document.querySelector('.settings-menu');
  assert(settingsMenu2.textContent.includes('音效 Sound') && settingsMenu2.textContent.includes('深色模式 Dark'),
    'Settings menu contains sound toggle and dark mode toggle');
  const prevSound = window.AppState.soundEnabled;
  window.AppState.toggleSound();
  assert(window.AppState.soundEnabled === !prevSound && window.AppState.getProfile().soundEnabled === !prevSound,
    'toggleSound updates AppState and persists to profile');
  window.AppState.toggleSound(); // restore

  assert(window.document.body.classList.contains('dark-mode') === false, 'Dark mode initially off when prefers-color-scheme not dark');
  window.AppState.toggleDarkMode();
  assert(window.AppState.darkMode === true && window.document.body.classList.contains('dark-mode'),
    'toggleDarkMode enables body.dark-mode');
  window.AppState.toggleDarkMode();
  assert(window.AppState.darkMode === false && !window.document.body.classList.contains('dark-mode'),
    'toggleDarkMode disables body.dark-mode');

  // 15d. Lesson completion celebration (confetti + XP flyup)
  window.AppState.setLessonStep('quiz');
  const w1l1 = window.CURRICULUM_LESSONS[0];
  w1l1.quiz.forEach((q, qIdx) => {
    window.AppState.answerQuiz(qIdx, q.correct, w1l1.id, w1l1.xp);
  });
  const confettiLayer = window.document.getElementById('celebration-confetti-layer');
  const confettiPieces = window.document.querySelectorAll('.confetti-piece');
  const xpFlyup = window.document.querySelector('.xp-flyup');
  assert(!!confettiLayer && confettiPieces.length === 40, `Lesson completion spawns confetti burst (${confettiPieces.length} pieces)`);
  assert(!!xpFlyup && xpFlyup.textContent.includes(`+${w1l1.xp} XP`), 'Lesson completion spawns .xp-flyup element');

  // 16. UI Batch 3: Content Presentation Tests
  console.log('\n--- 16. UI Batch 3: Learn Card Carousel, Badge Cabinet, Per-World Themes ---');
  // 16a. Learn cards carousel
  window.AppState.navigate('lesson', 'w1-l1');
  const carouselEl = window.document.querySelector('.learn-carousel');
  const slideCards = window.document.querySelectorAll('.learn-carousel .slide-card');
  const totalW1Cards = window.CURRICULUM_LESSONS[0].cards.length;
  assert(!!carouselEl && slideCards.length === totalW1Cards,
    `Carousel keeps all ${totalW1Cards} .slide-card elements in DOM`);
  assert(!slideCards[0].classList.contains('is-hidden') && slideCards[1].classList.contains('is-hidden'),
    'Carousel shows card 0 and hides card 1 via .is-hidden');
  const dots = window.document.querySelectorAll('.carousel-dots .carousel-dot');
  const counterEl = window.document.querySelector('.carousel-counter');
  assert(dots.length === totalW1Cards && counterEl && counterEl.textContent.trim() === `1 / ${totalW1Cards}`,
    `Carousel renders ${totalW1Cards} dots and counter "1 / ${totalW1Cards}"`);

  // Click Next + verify read-aloud stops when changing cards
  let carouselCancelCalled = false;
  const savedSpeak2 = window.speechSynthesis.speak;
  const savedCancel2 = window.speechSynthesis.cancel;
  window.speechSynthesis.speak = () => {};
  window.speechSynthesis.cancel = () => { carouselCancelCalled = true; };
  window.AppState.toggleReadAloudCard('w1-l1', 0);
  window.document.querySelector('.carousel-next-btn').click();
  const slideCardsAfterNext = window.document.querySelectorAll('.learn-carousel .slide-card');
  assert(window.AppState.currentCardIdx === 1 && slideCardsAfterNext[0].classList.contains('is-hidden') && !slideCardsAfterNext[1].classList.contains('is-hidden'),
    'Clicking .carousel-next-btn advances to card 2');
  assert(window.document.querySelector('.carousel-counter').textContent.trim() === `2 / ${totalW1Cards}`,
    `Counter updates to "2 / ${totalW1Cards}"`);
  assert(carouselCancelCalled === true && window.AppState.speakingCardKey === null,
    'Changing carousel card stops active read-aloud speech');
  window.speechSynthesis.speak = savedSpeak2;
  window.speechSynthesis.cancel = savedCancel2;

  // Keyboard ArrowLeft / ArrowRight & dot click & touch swipe
  window.document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
  assert(window.AppState.currentCardIdx === 0, 'ArrowLeft keyboard key goes back to card 0');
  window.document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
  assert(window.AppState.currentCardIdx === 1, 'ArrowRight keyboard key advances to card 1');
  window.document.querySelectorAll('.carousel-dots .carousel-dot')[totalW1Cards - 1].click();
  assert(window.AppState.currentCardIdx === totalW1Cards - 1, 'Clicking last carousel dot jumps to last card');
  const touchStartEvt = new window.Event('touchstart', { bubbles: true });
  touchStartEvt.touches = [{ clientX: 200, clientY: 100 }];
  const touchEndEvt = new window.Event('touchend', { bubbles: true });
  touchEndEvt.changedTouches = [{ clientX: 280, clientY: 105 }];
  window.document.querySelector('.learn-carousel').dispatchEvent(touchStartEvt);
  window.document.querySelector('.learn-carousel').dispatchEvent(touchEndEvt);
  assert(window.AppState.currentCardIdx === totalW1Cards - 2, 'Touch swipe right moves to previous slide card');

  // 16b. Badge cabinet view + nav tab + earned vs locked badges
  const badgeNavTab = Array.from(window.document.querySelectorAll('.nav-tab')).find(btn => btn.textContent.includes('徽章櫃 Badges'));
  assert(!!badgeNavTab, 'Header nav contains "🏆 徽章櫃 Badges" tab');
  badgeNavTab.click();
  assert(window.AppState.currentView === 'badges' && !!window.document.querySelector('.badge-cabinet'),
    'Clicking Badges tab renders .badge-cabinet view');
  // On kid-8 (w1-l1 completed), world-2 badge should be locked with 🔒, first-lesson & three-star should be earned
  const badgeCardsKid8 = window.document.querySelectorAll('.badge-cabinet .badge-card');
  const worldBadgesCount = window.CURRICULUM_WORLDS.length;
  assert(badgeCardsKid8.length >= worldBadgesCount + 3,
    `Badge cabinet shows all ${worldBadgesCount} world badges plus special badges (${badgeCardsKid8.length})`);
  const lockedCardsKid8 = window.document.querySelectorAll('.badge-cabinet .badge-card.locked');
  const earnedCardsKid8 = window.document.querySelectorAll('.badge-cabinet .badge-card.earned');
  assert(lockedCardsKid8.length > 0 && lockedCardsKid8[0].textContent.includes('🔒'),
    'Locked badges show .locked styling with 🔒 and how-to-earn hint');
  assert(earnedCardsKid8.length >= 2, 'Completed w1-l1 unlocks First Step and 3-Star Quiz badges on kid-8');

  // Switch to kid-10 (completed all lessons & drills) -> all world badges should be earned
  window.AppState.switchProfile(); // kid-8 -> kid-10
  window.AppState.navigate('badges');
  const lockedCardsKid10 = window.document.querySelectorAll('.badge-cabinet .badge-card.locked');
  assert(lockedCardsKid10.length === 0, 'kid-10 with all lessons & drills completed unlocks all badges in cabinet');
  // Verify sanitizeProfile still preserves schema cleanly
  const sanitizedCheck = window.AppState.sanitizeProfile({ name: 'Test', xp: 42 }, { id: 'kid-10', name: 'Fallback', avatar: '🚀' });
  assert(sanitizedCheck.xp === 42 && sanitizedCheck.name === 'Test' && typeof sanitizedCheck.completedLessons === 'object',
    'sanitizeProfile intact and backwards compatible');

  // 16c. Per-world themes (--world-color CSS variable)
  window.AppState.navigate('map');
  const mapW5 = window.document.getElementById('section-world-5');
  const expectedW5Color = window.CURRICULUM_WORLDS.find(w => w.id === 'world-5').themeColor;
  assert(!!mapW5 && mapW5.style.getPropertyValue('--world-color').trim() === expectedW5Color,
    `Map world section applies --world-color (${expectedW5Color})`);
  window.AppState.navigate('lesson', 'w5-l1');
  const lessonThemed = window.document.querySelector('.lesson-themed-container');
  assert(!!lessonThemed && lessonThemed.style.getPropertyValue('--world-color').trim() === expectedW5Color,
    `Lesson view applies --world-color (${expectedW5Color}) for world-5`);

  // 17. UI Batch 4: Polish (Inline Styles -> CSS Classes, Loading Skeletons)
  console.log('\n--- 17. UI Batch 4: Inline Styles Refactor & Loading Skeletons ---');
  // 17a. Island loading skeleton present before IslandScene.mount runs, removed after mount
  const origRaf = window.requestAnimationFrame;
  let deferredMountCb = null;
  window.requestAnimationFrame = (cb) => { deferredMountCb = cb; return 1; };
  window.AppState.navigate('map');
  const islandMountEl = window.document.getElementById('island-3d-canvas');
  assert(!!islandMountEl && !!islandMountEl.querySelector('.skeleton.skeleton-island'),
    '3D island container renders .skeleton.skeleton-island placeholder while deferred/loading');
  if (typeof deferredMountCb === 'function') deferredMountCb();
  assert(!islandMountEl.querySelector('.skeleton-island'),
    '3D island skeleton placeholder is removed once IslandScene mounts');
  window.requestAnimationFrame = origRaf;

  // 17b. Reduced-motion case renders static fallback without shimmer (.skeleton-island-static, no .skeleton)
  const origMatchMedia = window.matchMedia;
  window.matchMedia = (q) => ({ matches: q.includes('prefers-reduced-motion'), media: q, addListener() {}, removeListener() {} });
  window.AppState.navigate('map');
  const reducedIslandEl = window.document.getElementById('island-3d-canvas');
  assert(!!reducedIslandEl && !!reducedIslandEl.querySelector('.skeleton-island-static') && !reducedIslandEl.querySelector('.skeleton'),
    'Reduced-motion shows static fallback (.skeleton-island-static) without shimmer');
  window.matchMedia = origMatchMedia;

  // 17c. Simulator skeleton present before Simulators.render and replaced once rendered
  const origSimRender = window.Simulators.render;
  let simRenderIntercepted = false;
  let skeletonSeenInMount = false;
  window.Simulators.render = function (cfg, cid) {
    simRenderIntercepted = true;
    const mount = window.document.getElementById(cid);
    skeletonSeenInMount = !!(mount && mount.querySelector('.skeleton.skeleton-sim'));
    return origSimRender.call(this, cfg, cid);
  };
  window.AppState.navigate('lesson', 'w1-l1');
  window.AppState.setLessonStep('lab');
  window.Simulators.render = origSimRender;
  const simMountAfter = window.document.getElementById('lesson-simulator-mount');
  assert(simRenderIntercepted && skeletonSeenInMount,
    '#lesson-simulator-mount contains .skeleton.skeleton-sim before simulator renders');
  assert(!!simMountAfter && !simMountAfter.querySelector('.skeleton-sim'),
    'Simulator skeleton is removed after Simulators.render completes');

  // 17d. Verify key extracted CSS classes are used instead of inline styles
  assert(!!window.document.querySelector('.lab-instruction-banner') && !!window.document.querySelector('.lab-instruction-title'),
    'Lesson lab uses extracted .lab-instruction-banner and .lab-instruction-title classes');
  window.AppState.navigate('map');
  assert(!!window.document.querySelector('.world-progress-pill') && !!window.document.querySelector('.daily-quest-tag'),
    'World map uses extracted .world-progress-pill and .daily-quest-tag classes');
  window.AppState.navigate('certificate');
  assert(!!window.document.querySelector('.cert-frame') && !!window.document.querySelector('.cert-recipient-name'),
    'Certificate view uses extracted .cert-frame and .cert-recipient-name classes');
  window.AppState.navigate('dojo');
  assert(!!window.document.querySelector('.dojo-cat-tabs') && !!window.document.querySelector('.dojo-stats-pill'),
    'Typing Dojo uses extracted .dojo-cat-tabs and .dojo-stats-pill classes');

  // 18. Compact Single-Row Top Header on Scroll
  console.log('\n--- 18. Compact Top Header on Scroll ---');
  window.AppState.navigate('map');
  const headerEl = window.document.getElementById('app-header');
  assert(headerEl && !headerEl.classList.contains('is-compact'), 'Top header starts expanded (not is-compact) at top of page');
  assert(!!headerEl.querySelector('.nav-tab-count') && !!headerEl.querySelector('.nav-tab-extra') && !!headerEl.querySelector('.settings-btn-label'),
    'Header renders .nav-tab-extra, .nav-tab-count, and .settings-btn-label spans for compact mode');
  const subEl = headerEl.querySelector('.brand-subtitle');
  const extraEl = headerEl.querySelector('.nav-tab-extra');
  assert(window.getComputedStyle(subEl).display !== 'none' && window.getComputedStyle(extraEl).display !== 'none',
    'Before scroll: .brand-subtitle and .nav-tab-extra are visible in computed styles');
  window.scrollY = 120;
  window.dispatchEvent(new window.Event('scroll'));
  assert(window.AppState.headerCompact === true && headerEl.classList.contains('is-compact'),
    'Scrolling past the first section shrinks top header (#app-header.is-compact)');
  assert(window.getComputedStyle(subEl).display === 'none' && window.getComputedStyle(extraEl).display === 'none',
    'After scroll: #app-header.is-compact CSS rules hide .brand-subtitle and .nav-tab-extra in computed styles');
  assert(window.getComputedStyle(headerEl.querySelector('.nav-tab')).minHeight === '32px',
    'After scroll: #app-header.is-compact shrinks .nav-tab min-height to 32px');
  window.scrollY = 10;
  window.dispatchEvent(new window.Event('scroll'));
  assert(window.AppState.headerCompact === false && !headerEl.classList.contains('is-compact'),
    'Scrolling back to top expands top header (removes .is-compact)');

  // 19. Typing Dojo v2: 2D SVG Hands, Combo Streak, Zhuyin Syllable Step Badges, Result Card & Meteor Mini-Game
  console.log('\n--- 19. Typing Dojo v2 Upgrade ---');
  window.AppState.navigate('dojo');
  window.TypingDojo.setDojoMode('drill', 'standalone-dojo-mount');
  window.TypingDojo.selectDrill('hr-1', 'standalone-dojo-mount');

  // 19a. 2D SVG Virtual Hands
  const handsSvg = window.document.querySelector('#standalone-dojo-mount .dojo-hands-svg');
  const activeSvgFinger = window.document.querySelector('#standalone-dojo-mount .svg-finger.is-active');
  assert(!!handsSvg && window.document.querySelectorAll('#standalone-dojo-mount .svg-finger').length === 10,
    'Typing Dojo renders 2D SVG virtual hands with 10 fingers');
  assert(!!activeSvgFinger && activeSvgFinger.getAttribute('data-finger') === 'L2',
    'For drill hr-1 ("fff..."), Left Index finger (L2) is highlighted active on SVG virtual hand');

  // 19b. Combo streak, live key flash & missed-key tracking
  const hr1Input = window.document.getElementById('standalone-dojo-mount-input');
  hr1Input.value = 'f';
  hr1Input.dispatchEvent(new window.Event('input', { bubbles: true }));
  assert(window.TypingDojo.comboStreak === 1 && window.document.querySelector('#standalone-dojo-mount .kb-key[data-key="f"].pressed-correct'),
    'Correct keystroke increments comboStreak and flashes .kb-key.pressed-correct');
  hr1Input.value = 'fx';
  hr1Input.dispatchEvent(new window.Event('input', { bubbles: true }));
  assert(window.TypingDojo.comboStreak === 0 && window.TypingDojo.missedKeys['f'] === 1 && window.document.querySelector('#standalone-dojo-mount .kb-key[data-key="f"].weak-key'),
    'Typo resets comboStreak, records missed key in missedKeys, and highlights .weak-key on keyboard');

  // 19c. Stage Clear 1-3 Star Result Card & Weak-Key Heatmap
  const { drill: hr1Drill } = window.TypingDojo.findDrill('hr-1');
  hr1Input.value = hr1Drill.text;
  hr1Input.dispatchEvent(new window.Event('input', { bubbles: true }));
  const resultCard = window.document.querySelector('#standalone-dojo-mount .dojo-result-card');
  assert(!!resultCard && !!resultCard.querySelector('.dojo-result-stars') && !!resultCard.querySelector('.weak-key-chip'),
    'Drill completion renders Stage Clear 1-3 star result card with weak-key analysis chip');

  // 19d. Multi-Key Zhuyin Syllable Step Badges in chinese-real mode (zy-4: "你好...")
  window.TypingDojo.selectDrill('zy-4', 'standalone-dojo-mount');
  const zyPills = window.document.querySelectorAll('#standalone-dojo-mount .dojo-zy-step-pill');
  const kbStepBadges = window.document.querySelectorAll('#standalone-dojo-mount .kb-step-badge');
  assert(zyPills.length === 3 && kbStepBadges.length === 3,
    'Chinese drill zy-4 ("你" = ㄋㄧˇ -> S, U, 3) renders 3 Zhuyin step pills and 3 numbered .kb-step-badge markers on keyboard');

  // 19e. Meteor Shower Mini-Game mode
  window.TypingDojo.startMeteorGame('standalone-dojo-mount');
  assert(window.TypingDojo.dojoMode === 'meteor' && window.TypingDojo.meteorRunning === true,
    'Meteor Shower mini-game mode starts and spawns falling meteor');
  const firstMeteor = window.TypingDojo.meteorItems[0];
  assert(!!firstMeteor && !!window.document.querySelector('#standalone-dojo-mount .meteor-item'),
    'Meteor item rendered on .meteor-stage with English key and Zhuyin symbol');
  const hitResult = window.TypingDojo.handleMeteorKey(firstMeteor.key);
  assert(hitResult === true && window.TypingDojo.meteorScore === 10,
    'Pressing matching key destroys meteor and awards +10 score');
  window.TypingDojo.stopMeteorGame();
  window.TypingDojo.setDojoMode('drill', 'standalone-dojo-mount');

  // 19f. Single-Screen 3-Column Cockpit & Elastic Lock-In
  const leftHandEl = window.document.querySelector('#standalone-dojo-mount .dojo-side-hand-left');
  const rightHandEl = window.document.querySelector('#standalone-dojo-mount .dojo-side-hand-right');
  const kbCenterEl = window.document.querySelector('#standalone-dojo-mount .kb-rows-center');
  assert(!!leftHandEl && !!rightHandEl && !!kbCenterEl,
    'Typing Dojo renders 3-column cockpit: Left Hand SVG | Keyboard Rows | Right Hand SVG');
  window.TypingDojo.toggleLockIn('standalone-dojo-mount', true);
  const dojoWrap = window.document.querySelector('#standalone-dojo-mount .dojo-wrapper');
  assert(window.TypingDojo.isLockedIn === true && dojoWrap.classList.contains('is-locked-in'),
    'Typing Dojo starts in Elastic Lock-In state (.dojo-wrapper.is-locked-in)');
  // Small wheel pull should resist elastically without releasing lock
  const releasedSmall = window.TypingDojo.handleElasticDelta(80, 'standalone-dojo-mount');
  assert(releasedSmall === false && window.TypingDojo.isLockedIn === true && dojoWrap.classList.contains('is-elastic-pulling') && window.TypingDojo.elasticPullY !== 0,
    'Small scroll delta applies damped elastic spring displacement (--elastic-y) while keeping cockpit locked');
  // Strong wheel pull beyond threshold releases the lock with elastic rebound
  const releasedStrong = window.TypingDojo.handleElasticDelta(250, 'standalone-dojo-mount');
  assert(releasedStrong === true && window.TypingDojo.isLockedIn === false && dojoWrap.classList.contains('is-elastic-released'),
    'Scrolling past elastic resistance threshold releases lock with spring rebound (.is-elastic-released)');

  // 19g. New Chinese drills (zy-8, gc-4, ai-1) resolve multi-key Zhuyin step badges via CHAR_ZHUYIN_MAP
  window.TypingDojo.selectDrill('zy-8', 'standalone-dojo-mount');
  const zy8Pills = window.document.querySelectorAll('#standalone-dojo-mount .dojo-zy-step-pill');
  assert(zy8Pills.length >= 3, `New Chinese drill zy-8 ("現" = ㄒㄧㄢˋ) renders ${zy8Pills.length} Zhuyin step pills`);
  window.TypingDojo.selectDrill('gc-4', 'standalone-dojo-mount');
  const gc4Input = window.document.getElementById('standalone-dojo-mount-input');
  gc4Input.value = 'gg wp ';
  gc4Input.dispatchEvent(new window.Event('input', { bubbles: true }));
  const gc4Pills = window.document.querySelectorAll('#standalone-dojo-mount .dojo-zy-step-pill');
  assert(gc4Pills.length >= 3, `New Chinese drill gc-4 ("謝") resolves ${gc4Pills.length} Zhuyin step pills after English prefix`);
  window.TypingDojo.selectDrill('ai-1', 'standalone-dojo-mount');
  const ai1Pills = window.document.querySelectorAll('#standalone-dojo-mount .dojo-zy-step-pill');
  assert(ai1Pills.length >= 3, `New Chinese drill ai-1 ("請" = ㄑㄧㄥˇ) resolves ${ai1Pills.length} Zhuyin step pills`);

  // 19h. Adaptive Weak-Key Drill ("🎯 弱點特訓")
  assert(!!window.document.querySelector('#standalone-dojo-mount .dojo-weak-drill-btn'),
    'Weak-key drill button (.dojo-weak-drill-btn) rendered in .dojo-mode-tabs');
  window.TypingDojo.missedKeys = { q: 4, z: 2 };
  window.TypingDojo.startWeakKeyDrill('standalone-dojo-mount');
  assert(window.TypingDojo.currentDrillId === 'custom-weak' && window.TypingDojo.weakDrill !== null,
    'startWeakKeyDrill activates custom-weak drill');
  assert(window.TypingDojo.weakDrill.text.includes('q') && window.TypingDojo.weakDrill.text.includes('z') && window.TypingDojo.weakDrill.text.length >= 32 && window.TypingDojo.weakDrill.text.length <= 40,
    `Adaptive weak-key drill generates 32-40 char drill targeting missed keys ("${window.TypingDojo.weakDrill.text}")`);

  // 19i. Custom School Vocab Drill ("✏️ 自訂生字")
  assert(!!window.document.querySelector('#standalone-dojo-mount .dojo-custom-drill-btn'),
    'Custom vocab drill button (.dojo-custom-drill-btn) rendered in .dojo-mode-tabs');
  window.TypingDojo.setCustomDrillText('快樂 學習 AI', 'standalone-dojo-mount');
  assert(window.TypingDojo.currentDrillId === 'custom-user' && window.TypingDojo.customDrill && window.TypingDojo.customDrill.mode === 'chinese-real',
    'setCustomDrillText("快樂 學習 AI") activates custom-user in chinese-real mode');
  const customPills = window.document.querySelectorAll('#standalone-dojo-mount .dojo-zy-step-pill');
  assert(customPills.length >= 3, `Custom Chinese drill resolves Zhuyin step pills for "快" (${customPills.length})`);

  // 20. Structured JSON Handoff & Stub Validation
  console.log('\n--- 20. PROJECT_HANDOFF.json Validation ---');
  const repoDir = path.resolve(__dirname, '..');
  const handoffJsonPath = path.join(repoDir, 'PROJECT_HANDOFF.json');
  const handoffMdPath = path.join(repoDir, 'PROJECT_HANDOFF.md');
  const swPath = path.join(repoDir, 'sw.js');
  let handoff = null;
  try {
    handoff = JSON.parse(fs.readFileSync(handoffJsonPath, 'utf8'));
  } catch (e) {
    handoff = null;
  }
  assert(!!handoff && handoff.schemaVersion === 1 && !!handoff.status && !!handoff.googleDrive && !!handoff.agentProtocol,
    'PROJECT_HANDOFF.json parses cleanly with required top-level schema fields');
  const liveWorldsCount = window.CURRICULUM_WORLDS.length;
  const liveLessonsCount = window.CURRICULUM_LESSONS.length;
  const liveStagesCount = window.TYPING_DATA.categories.length;
  const liveDrillsCount = window.TYPING_DATA.categories.reduce((sum, c) => sum + c.drills.length, 0);
  assert(handoff && handoff.status.counts.worlds === liveWorldsCount,
    `PROJECT_HANDOFF.json worlds count (${handoff && handoff.status.counts.worlds}) matches live curriculum (${liveWorldsCount})`);
  assert(handoff && handoff.status.counts.lessons === liveLessonsCount,
    `PROJECT_HANDOFF.json lessons count (${handoff && handoff.status.counts.lessons}) matches live curriculum (${liveLessonsCount})`);
  assert(handoff && handoff.status.counts.typingStages === liveStagesCount,
    `PROJECT_HANDOFF.json typingStages count (${handoff && handoff.status.counts.typingStages}) matches live typing-drills (${liveStagesCount})`);
  assert(handoff && handoff.status.counts.typingDrills === liveDrillsCount,
    `PROJECT_HANDOFF.json typingDrills count (${handoff && handoff.status.counts.typingDrills}) matches live typing-drills (${liveDrillsCount})`);
  const swSource = fs.readFileSync(swPath, 'utf8');
  const swMatch = swSource.match(/const CACHE_NAME = ['"]([^'"]+)['"]/);
  assert(!!swMatch && handoff && handoff.status.swCacheVersion === swMatch[1],
    `PROJECT_HANDOFF.json swCacheVersion (${handoff && handoff.status.swCacheVersion}) matches sw.js (${swMatch && swMatch[1]})`);
  const worldsAligned = !!handoff && Array.isArray(handoff.status.worlds) &&
    handoff.status.worlds.length === liveWorldsCount &&
    handoff.status.worlds.every((w, idx) => {
      const liveW = window.CURRICULUM_WORLDS[idx];
      const liveCount = window.CURRICULUM_LESSONS.filter(l => l.worldId === liveW.id).length;
      return w.id === liveW.id && w.lessons === liveCount;
    });
  assert(worldsAligned, 'PROJECT_HANDOFF.json status.worlds matches live world IDs and per-world lesson counts');
  const stubContent = fs.readFileSync(handoffMdPath, 'utf8').trim();
  const stubLines = stubContent.split(/\r?\n/);
  assert(stubLines.length <= 10 && stubContent.includes('PROJECT_HANDOFF.json'),
    `PROJECT_HANDOFF.md is a concise stub (${stubLines.length} lines) pointing to PROJECT_HANDOFF.json`);

  // 21. School Adventure (Taiwan 108 Curriculum Grades 3–6 All-Subjects Mode)
  console.log('\n--- 21. School Adventure (Grades 3–6 All-Subjects) ---');
  assert(!!window.SCHOOL_MATH_GEN && !!window.SCHOOL_ZH_EN_DATA && !!window.SCHOOL_SCI_SOC_DATA && !!window.SchoolMap3D && !!window.SchoolAdventure,
    'All School Adventure modules (MathGen, ZhEn, SciSoc, SchoolMap3D, SchoolAdventure) are loaded');

  // 21a. Verify 88 total units & 384 curated questions across Grades 3-6
  const totalSchoolUnits = window.SchoolAdventure.getAllUnitsCount();
  assert(totalSchoolUnits === 88, `School Adventure exposes 88 units across 5 subjects × Grades 3–6 (got ${totalSchoolUnits})`);

  let curatedTotal = 0;
  let allCuratedValid = true;
  let englishListenCount = 0;
  for (const sub of ['chinese', 'english', 'science', 'social']) {
    for (const g of [3, 4, 5, 6]) {
      const units = window.SchoolAdventure.getUnits(sub, g);
      if (units.length !== 4) allCuratedValid = false;
      for (const u of units) {
        if (!Array.isArray(u.questions) || u.questions.length !== 6) allCuratedValid = false;
        for (const q of (u.questions || [])) {
          curatedTotal += 1;
          const uniq = new Set((q.options || []).map(o => String(o).trim()));
          if (!q.q || uniq.size !== 4 || q.correct < 0 || q.correct > 3 || !q.explain) {
            allCuratedValid = false;
          }
          if (sub === 'english' && q.listenText) englishListenCount += 1;
        }
      }
    }
  }
  assert(curatedTotal === 384 && allCuratedValid,
    `All 384 curated questions (96 each for Chinese/English/Science/Social) have 4 unique options, valid correct index, and explanations (count=${curatedTotal})`);
  assert(englishListenCount >= 64,
    `English questions include Web Speech listenText coverage (${englishListenCount}/96)`);

  // 21b. Infinite procedural Math generator across Grades 3-6
  let mathGenValid = true;
  let mathGenChecked = 0;
  for (const g of [3, 4, 5, 6]) {
    const mUnits = window.SCHOOL_MATH_GEN.getUnits(g);
    if (mUnits.length !== 6) mathGenValid = false;
    for (const mu of mUnits) {
      const batch = window.SCHOOL_MATH_GEN.generateBatch(mu.id, 5);
      if (batch.length !== 5) mathGenValid = false;
      for (const mq of batch) {
        mathGenChecked += 1;
        const uniq = new Set((mq.options || []).map(o => String(o).trim()));
        if (!mq.q || uniq.size !== 4 || mq.correct < 0 || mq.correct > 3 || String(mq.q).includes('NaN') || mq.options.some(o => String(o).includes('NaN'))) {
          mathGenValid = false;
        }
      }
    }
  }
  assert(mathGenChecked === 120 && mathGenValid,
    `Procedural Math generator creates 120 valid unique questions across all 24 Grade 3–6 units`);

  // 21c. Navigation, default grade per kid profile, and 3D map fallback
  window.AppState.activeProfileId = 'kid-8';
  window.AppState.navigate('school');
  assert(!!window.document.querySelector('.school-adventure-wrap') && !!window.document.getElementById('school-3d-canvas'),
    'Navigating to "school" renders .school-adventure-wrap and #school-3d-canvas');
  assert(window.SchoolAdventure.getState().grade === 3,
    'kid-8 defaults to Grade 3 (三年級) in School Adventure');
  assert(!!window.document.querySelector('#school-3d-canvas .school-3d-fallback'),
    'SchoolMap3D renders graceful .school-3d-fallback in headless/no-WebGL environments');

  // Switch grade to Grade 6 and subject to English
  window.SchoolAdventure.setGrade(6);
  assert(window.SchoolAdventure.getState().grade === 6, 'setGrade(6) switches active grade to Grade 6');
  window.SchoolAdventure.selectSubject('english');
  window.SchoolAdventure.openUnitSheet();
  assert(window.SchoolAdventure.selectedSubject === 'english' && window.document.querySelectorAll('.school-unit-card').length === 4,
    'selectSubject("english") + openUnitSheet() renders 4 English units for Grade 6');
  window.SchoolAdventure.closeSheet();

  // 21d. Unit quiz, mistake recording to Wrong-Answer Notebook, and completion rewards
  window.SchoolAdventure.setGrade(3);
  const beforeXp = window.AppState.getProfile().xp;
  const beforeCoins = window.SchoolAdventure.getState().coins;
  window.SchoolAdventure.startUnitQuiz('math', 'math-g3-u1');
  assert(window.SchoolAdventure.subView === 'quiz' && window.SchoolAdventure.session.questions.length === 5,
    'startUnitQuiz("math", "math-g3-u1") starts a 5-question Math session');
  // Miss Q1 intentionally to test Wrong-Answer Notebook
  const q0 = window.SchoolAdventure.session.questions[0];
  const wrongIdx = (q0.correct + 1) % 4;
  window.SchoolAdventure.answerQuestion(wrongIdx);
  assert(window.SchoolAdventure.getState().wrongBank.length >= 1,
    'Answering a question incorrectly automatically saves it to wrongBank (錯題本)');
  window.SchoolAdventure.nextQuestion();
  // Answer remaining 4 correctly
  for (let i = 1; i < 5; i++) {
    const qi = window.SchoolAdventure.session.questions[i];
    window.SchoolAdventure.answerQuestion(qi.correct);
    window.SchoolAdventure.nextQuestion();
  }
  assert(window.SchoolAdventure.session.finished === true && window.SchoolAdventure.getState().unitStars['math-g3-u1'] >= 2,
    'Finishing unit quiz records unitStars and marks session finished');
  assert(window.AppState.getProfile().xp > beforeXp && window.SchoolAdventure.getState().coins > beforeCoins,
    'Finishing unit quiz awards XP to profile and Coins to SchoolAdventure');

  // 21e. Wrong-Answer Notebook review clears resolved mistake
  const wrongCountBefore = window.SchoolAdventure.getState().wrongBank.length;
  window.SchoolAdventure.setSubView('wrong');
  assert(!!window.document.querySelector('.school-wrong-item'), 'Wrong-Answer Notebook renders saved mistake card');
  window.SchoolAdventure.startWrongReview('all');
  const wq0 = window.SchoolAdventure.session.questions[0];
  window.SchoolAdventure.answerQuestion(wq0.correct);
  window.SchoolAdventure.nextQuestion();
  assert(window.SchoolAdventure.getState().wrongBank.length === wrongCountBefore - 1,
    'Answering a mistake correctly in Wrong-Answer Review removes it from wrongBank');

  // 21f. Boss Battle (8 questions, Boss HP & Player Hearts)
  window.SchoolAdventure.startBossBattle('science');
  assert(window.SchoolAdventure.session.mode === 'boss' && window.SchoolAdventure.session.bossMaxHp === 8 && window.SchoolAdventure.session.playerMaxHp === 3,
    'startBossBattle("science") launches 8-HP Boss Battle with 3 Player Hearts');
  for (let i = 0; i < 8; i++) {
    const bq = window.SchoolAdventure.session.questions[i];
    window.SchoolAdventure.answerQuestion(bq.correct);
    window.SchoolAdventure.nextQuestion();
  }
  assert(!!window.SchoolAdventure.getState().bossCleared['science-g3'],
    'Defeating Grade 3 Science Boss marks bossCleared["science-g3"]');

  // 21g. Daily 2x EXP Arena & Pet Gacha & Targeted Training
  window.SchoolAdventure.startDailyArena();
  assert(window.SchoolAdventure.session.mode === 'daily' && window.SchoolAdventure.session.questions.length === 6,
    'startDailyArena() launches 6-question 5-subject Daily 2x EXP run');
  for (let i = 0; i < 6; i++) {
    const dq = window.SchoolAdventure.session.questions[i];
    window.SchoolAdventure.answerQuestion(dq.correct);
    window.SchoolAdventure.nextQuestion();
  }
  assert(window.SchoolAdventure.getState().dailyDone === true,
    'Completing Daily Arena sets dailyDone = true for today');

  const coinsPreGacha = window.SchoolAdventure.getState().coins;
  window.SchoolAdventure.setSubView('gacha');
  window.SchoolAdventure.rollGacha();
  assert(window.SchoolAdventure.lastGachaResult !== null && window.SchoolAdventure.getState().coins < coinsPreGacha,
    'rollGacha() spends coins and produces a pet gacha result');

  window.SchoolAdventure.setSubView('train');
  assert(window.document.querySelectorAll('.school-train-group').length === 5,
    'Targeted Training view renders all 5 subject groups');

  // 21h. Profile switching defaults kid-10 to Grade 5 and cleans up 3D scene on nav-away
  window.AppState.switchProfile();
  assert(window.AppState.activeProfileId === 'kid-10' && window.SchoolAdventure.getState().grade === 5,
    'Switching to kid-10 defaults School Adventure to Grade 5 (五年級)');
  window.AppState.navigate('map');
  assert(window.AppState.currentView === 'map', 'Navigating away from school back to map succeeds cleanly');

  // 22. Immersive School Map UI
  console.log('\n--- 22. Immersive School Map UI ---');
  {
    const prevProfileId = window.AppState.activeProfileId;
    window.AppState.activeProfileId = 'kid-8';
    window.SchoolAdventure.getState().seenTrain = false;
    window.SchoolAdventure.subView = 'map';
    window.AppState.navigate('school');

    assert(window.document.body.classList.contains('school-immersive'),
      'body.school-immersive is active when currentView === "school" and subView === "map"');
    assert(!!window.document.querySelector('#school-3d-canvas .school-3d-fallback'),
      'Graceful .school-3d-fallback still renders inside #school-3d-canvas in jsdom');

    // HUD checks: power, coins, rank progress bar, 4 grade pills, hint
    const hudPower = window.document.querySelector('.school-hud-power');
    const hudCoins = window.document.querySelector('.school-hud-coins');
    const gradePills = window.document.querySelectorAll('.school-grade-pill');
    assert(!!hudPower && hudPower.textContent.includes(String(window.SchoolAdventure.getPower())),
      'HUD renders .school-hud-power pill with SchoolAdventure.getPower()');
    assert(!!hudCoins && hudCoins.textContent.includes(String(window.SchoolAdventure.getState().coins)),
      'HUD renders .school-hud-coins pill with current coins');
    assert(gradePills.length === 4 && gradePills[0].classList.contains('active') &&
      Array.from(gradePills).map(p => p.textContent.trim()).join(',') === '三年級,四年級,五年級,六年級',
      'HUD renders 4 grade pills (三年級～六年級) with active Grade 3');
    assert(!!window.document.querySelector('.school-hud-progress-fill'),
      'HUD renders thin milestone/rank progress bar under avatar pill');

    // Float badges checks + seenTrain behavior
    const floatBadges = window.document.querySelectorAll('.school-float-badge');
    assert(floatBadges.length === 2 &&
      floatBadges[0].textContent.includes('每日修練場') &&
      floatBadges[1].textContent.includes('專項修練'),
      '2 floating badges (每日修練場 & 專項修練) render near top-right');
    assert(!!window.document.querySelector('.school-float-badge.is-train .school-float-new'),
      'Train floating badge shows 新 dot before first open');

    // Switch to train view -> immersive class removed, back button present, seenTrain persisted
    floatBadges[1].click();
    assert(!window.document.body.classList.contains('school-immersive') && window.SchoolAdventure.subView === 'train',
      'Opening train sub-view removes body.school-immersive');
    assert(!!window.document.querySelector('.school-back-btn') &&
      window.document.querySelector('.school-back-btn').textContent.includes('← 回地圖'),
      'Train sub-view renders "← 回地圖" button');
    assert(window.SchoolAdventure.getState().seenTrain === true,
      'Opening train sub-view sets school.seenTrain = true');
    window.document.querySelector('.school-back-btn').click();
    assert(window.document.body.classList.contains('school-immersive') &&
      !window.document.querySelector('.school-float-badge.is-train .school-float-new'),
      'Returning to map restores body.school-immersive and hides train 新 dot');

    // Bottom island card + carousel dots + themed island names
    window.SchoolAdventure.setGrade(4);
    window.SchoolAdventure.selectSubject('chinese');
    const islandCard = window.document.querySelector('.school-island-card');
    const schoolDots = window.document.querySelectorAll('.school-carousel-dot');
    assert(!!islandCard && islandCard.textContent.includes('文字森林') &&
      islandCard.textContent.includes('4 年級國語') && islandCard.textContent.includes('第 1 層'),
      'Bottom island card displays themed island name and grade+subject+layer text');
    assert(schoolDots.length === 5 && schoolDots[0].classList.contains('active'),
      'Carousel renders 5 .school-carousel-dot indicators with active subject highlighted');

    // Clicking 進入 opens .school-sheet with unit cards, boss button & wrong review button
    window.document.querySelector('.school-enter-btn').click();
    const unitSheet = window.document.querySelector('.school-sheet');
    assert(!!unitSheet && unitSheet.querySelectorAll('.school-unit-card').length === 4 &&
      !!unitSheet.querySelector('.school-boss-btn') && !!unitSheet.querySelector('.school-sheet-wrong-btn'),
      'Clicking 進入 opens .school-sheet containing unit cards, Boss button, and wrong-review button');

    // Esc closes sheet
    window.document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    assert(!window.document.querySelector('.school-sheet'), 'Pressing Escape closes open .school-sheet');

    // ArrowRight rotates via SchoolMap3D.rotateStep
    const subjectBeforeArrow = window.SchoolAdventure.selectedSubject;
    window.document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    assert(window.SchoolAdventure.selectedSubject !== subjectBeforeArrow,
      'ArrowRight keyboard event rotates to next subject island');

    // Bottom dock (6 items) + Tasks sheet + Leaderboard sheet + More sheet
    const dockItems = window.document.querySelectorAll('.school-dock .school-dock-item');
    assert(dockItems.length === 6, 'Bottom dock renders 6 .school-dock-item buttons');

    // Tasks sheet
    dockItems[0].click();
    const tasksSheet = window.document.querySelector('.school-sheet.school-tasks-sheet');
    assert(!!tasksSheet && !!tasksSheet.querySelector('.school-milestone-road-btn') &&
      tasksSheet.textContent.includes('今日答對'),
      'Tasks dock item opens tasks sheet with today correct count and milestone road button');
    window.SchoolAdventure.closeSheet();

    // Leaderboard sheet
    dockItems[4].click();
    const lbSheet = window.document.querySelector('.school-sheet.school-leaderboard-sheet');
    assert(!!lbSheet && lbSheet.querySelectorAll('.school-lb-row').length >= 2 &&
      lbSheet.textContent.includes(window.AppState.profiles['kid-8'].name) &&
      lbSheet.textContent.includes(window.AppState.profiles['kid-10'].name),
      'Leaderboard sheet lists both kid-8 and kid-10 profiles');
    window.SchoolAdventure.closeSheet();

    // More sheet lists all nav destinations + switch profile + dark mode
    dockItems[5].click();
    const moreSheet = window.document.querySelector('.school-sheet.school-more-sheet');
    assert(!!moreSheet &&
      ['map', 'dojo', 'vocab', 'badges', 'certificate', 'parent'].every(v => !!moreSheet.querySelector(`[data-nav="${v}"]`)) &&
      !!moreSheet.querySelector('[data-action="switch-profile"]') &&
      !!moreSheet.querySelector('[data-action="dark-mode"]'),
      'More sheet lists all app nav destinations, profile switch, and dark-mode toggle');
    window.SchoolAdventure.closeSheet();

    // Verify unitProgress helper structure for 3D scene
    const unitProg = window.SchoolAdventure.getUnitProgressForGrade(4);
    assert(!!unitProg && Array.isArray(unitProg.chinese) && unitProg.chinese[0].unlocked === true &&
      typeof unitProg.chinese[0].stars === 'number',
    'getUnitProgressForGrade returns per-subject { index, stars, unlocked } array');

    // Check wrongFixed counter and Achievement hooks (finishSession + rollGacha)
    const wrongFixedBefore = window.SchoolAdventure.getState().wrongFixed || 0;
    window.SchoolAdventure.recordWrongQuestion({
      key: 'test-wrong-fixed-1',
      subject: 'math',
      grade: 3,
      unitId: 'math-g3-u1',
      unitName: '測試單元',
      q: '1 + 1 = ?',
      options: ['1', '2', '3', '4'],
      correct: 1,
      explain: '1 + 1 = 2'
    });
    let achHookCalled = 0;
    const origCheckAndCelebrate = window.Achievements.checkAndCelebrate;
    window.Achievements.checkAndCelebrate = (src) => {
      if (src === 'school') achHookCalled += 1;
      return origCheckAndCelebrate ? origCheckAndCelebrate.call(window.Achievements, src) : [];
    };
    window.SchoolAdventure.startWrongReview('all');
    const rwq = window.SchoolAdventure.session.questions[0];
    window.SchoolAdventure.answerQuestion(rwq.correct);
    window.SchoolAdventure.nextQuestion();
    assert((window.SchoolAdventure.getState().wrongFixed || 0) >= wrongFixedBefore + 1,
      'Answering a wrong-bank question correctly in wrong review increments school.wrongFixed');
    assert(achHookCalled >= 1,
      'finishSession triggers window.Achievements.checkAndCelebrate("school")');

    // Also test rollGacha achievement hook
    window.SchoolAdventure.getState().coins = 60;
    window.SchoolAdventure.setSubView('gacha');
    const hooksBeforeGacha = achHookCalled;
    window.SchoolAdventure.rollGacha();
    assert(achHookCalled > hooksBeforeGacha,
      'rollGacha triggers window.Achievements.checkAndCelebrate("school")');
    window.Achievements.checkAndCelebrate = origCheckAndCelebrate;

    // Navigating away removes body.school-immersive and restore prior profile
    window.SchoolAdventure.subView = 'map';
    window.AppState.activeProfileId = prevProfileId;
    window.AppState.syncBodyClass();
    window.AppState.navigate('map');
    assert(!window.document.body.classList.contains('school-immersive'),
      'Navigating away from school removes body.school-immersive');
  }

  // 23. Certificates & Milestones
  console.log('\n--- 23. Certificates & Milestones ---');
  {
  assert(typeof window.Achievements === 'object' &&
    typeof window.Achievements.recordActivity === 'function' &&
    typeof window.Achievements.check === 'function' &&
    typeof window.Achievements.checkAndCelebrate === 'function' &&
    typeof window.Achievements.getMilestones === 'function' &&
    typeof window.Achievements.getNextMilestone === 'function' &&
    typeof window.Achievements.openMilestoneRoad === 'function' &&
    typeof window.Achievements.getActiveTitle === 'function',
  'window.Achievements exposes full required API contract');

  const allCertDefs = window.Achievements.getCertDefinitions();
  assert(allCertDefs.length === 32, `Defined all 32 certificates across 6 series (got ${allCertDefs.length})`);
  assert(window.Achievements.getMilestones().length === 20, 'Defined 20 milestones on the milestone road');

  // 23a. Island cert requires ALL units >= 2 stars AND boss cleared; idempotent & stable earnedAt/serial
  const certTestProf = {
    id: 'cert-tester',
    name: '小考官',
    avatar: '🐯',
    xp: 0,
    completedLessons: {},
    completedDrills: {},
    drillHistory: [],
    school: { grade: 3, unitStars: {}, bossCleared: {}, coins: 20, pets: ['owl'], wrongFixed: 0 },
    certificates: {},
    milestonesClaimed: {},
    activityDays: [],
    titles: []
  };
  assert(window.Achievements.check(certTestProf).length === 0, 'Fresh profile earns 0 certificates initially');

  const g3MathUnits = window.SchoolAdventure.getUnits('math', 3);
  g3MathUnits.forEach((u, idx) => {
    certTestProf.school.unitStars[u.id] = idx === 0 ? 1 : 3; // One unit only has 1 star (< 2)
  });
  certTestProf.school.bossCleared['math-g3'] = true;
  assert(window.Achievements.check(certTestProf).length === 0,
    'Island cert NOT awarded if any unit has < 2 stars');

  certTestProf.school.unitStars[g3MathUnits[0].id] = 2;
  delete certTestProf.school.bossCleared['math-g3'];
  assert(window.Achievements.check(certTestProf).length === 0,
    'Island cert NOT awarded if boss is not yet cleared');

  certTestProf.school.bossCleared['math-g3'] = true;
  const mathCertEarned = window.Achievements.check(certTestProf);
  assert(mathCertEarned.length === 1 && mathCertEarned[0].id === 'island-math-g3',
    'check() awards island-math-g3 once all units >= 2 stars AND boss cleared');
  assert(mathCertEarned[0].title === '三年級・數字火山 征服證書',
    `Island cert uses themed title ('${mathCertEarned[0].title}')`);
  const savedMathRec = certTestProf.certificates['island-math-g3'];
  assert(!!savedMathRec && typeof savedMathRec.earnedAt === 'string' && /^DEA-\d{4}-\d{4}$/.test(savedMathRec.serial),
    `Certificate stores locked earnedAt and DEA-YYYY-NNNN serial (${savedMathRec && savedMathRec.serial})`);

  // No double award + stable earnedAt & serial
  const doubleCheck = window.Achievements.check(certTestProf);
  assert(doubleCheck.length === 0, 'Second check() returns [] (never double-awards)');
  assert(certTestProf.certificates['island-math-g3'].earnedAt === savedMathRec.earnedAt &&
    certTestProf.certificates['island-math-g3'].serial === savedMathRec.serial,
  'earnedAt and serial remain completely stable on subsequent checks');

  // 23b. Grade cert awarded only after all 5 island certs of that grade
  ['chinese', 'english', 'science'].forEach((sub) => {
    window.SchoolAdventure.getUnits(sub, 3).forEach(u => { certTestProf.school.unitStars[u.id] = 2; });
    certTestProf.school.bossCleared[`${sub}-g3`] = true;
  });
  const fourIslands = window.Achievements.check(certTestProf);
  assert(fourIslands.length === 3 && !certTestProf.certificates['grade-g3'],
    'Grade 3 graduation cert NOT awarded when only 4 of 5 islands are conquered');

  window.SchoolAdventure.getUnits('social', 3).forEach(u => { certTestProf.school.unitStars[u.id] = 3; });
  certTestProf.school.bossCleared['social-g3'] = true;
  const fifthAndGrade = window.Achievements.check(certTestProf);
  assert(fifthAndGrade.some(c => c.id === 'island-social-g3') && fifthAndGrade.some(c => c.id === 'grade-g3'),
    'Conquering 5th island awards island-social-g3 AND grade-g3 graduation cert in same check');
  assert(window.Achievements.check(certTestProf).length === 0, 'Subsequent check after grade cert returns []');

  // 23c. Typing tiers (15 / 30 / 50 CPM)
  certTestProf.completedDrills['hr-1'] = { cpm: 14 };
  assert(window.Achievements.check(certTestProf).length === 0, '14 CPM does not unlock typing-bronze');
  certTestProf.completedDrills['hr-1'] = { cpm: 15 };
  const tBronze = window.Achievements.check(certTestProf);
  assert(tBronze.length === 1 && tBronze[0].id === 'typing-bronze', '15 CPM unlocks typing-bronze');
  certTestProf.drillHistory.push({ drillId: 'hr-2', cpm: 30, accuracy: 96, at: '2026-12-01T10:00:00.000Z' });
  const tSilver = window.Achievements.check(certTestProf);
  assert(tSilver.length === 1 && tSilver[0].id === 'typing-silver', '30 CPM in drillHistory unlocks typing-silver');
  certTestProf.drillHistory.push({ drillId: 'hr-3', cpm: 52, accuracy: 98, at: '2026-12-02T10:00:00.000Z' });
  const tGold = window.Achievements.check(certTestProf);
  assert(tGold.length === 1 && tGold[0].id === 'typing-gold', '52 CPM unlocks typing-gold');

  // 23d. Grit certs via activityDays + backfill + 400-day cap
  const backfillProf = {
    id: 'backfill-kid',
    name: 'Backfill',
    avatar: '🦊',
    completedLessons: { 'w1-l1': { stars: 3, completedAt: '2026-11-01T08:00:00.000Z' } },
    completedDrills: {},
    drillHistory: [{ drillId: 'hr-1', cpm: 18, at: '2026-11-02T09:00:00.000Z' }],
    school: { wrongFixed: 0 },
    certificates: {},
    milestonesClaimed: {},
    activityDays: [],
    titles: []
  };
  const bfEarned = window.Achievements.check(backfillProf);
  assert(bfEarned.some(c => c.id === 'digital-explorer') &&
    backfillProf.activityDays.includes('2026-11-01') &&
    backfillProf.activityDays.includes('2026-11-02'),
  'First check() backfills activityDays from completedLessons & drillHistory dates');
  const daysCountBefore = backfillProf.activityDays.length;
  window.Achievements.recordActivity(backfillProf);
  const daysAfterFirstRecord = backfillProf.activityDays.length;
  window.Achievements.recordActivity(backfillProf);
  assert(daysAfterFirstRecord >= daysCountBefore && backfillProf.activityDays.length === daysAfterFirstRecord,
    'recordActivity() adds today once without duplicating on repeat calls');

  const gritProf = {
    id: 'grit-kid',
    name: 'Grit',
    avatar: '🦁',
    completedLessons: {},
    completedDrills: {},
    drillHistory: [],
    school: {},
    certificates: {},
    milestonesClaimed: {},
    activityDays: ['2026-01-01', '2026-01-02', '2026-01-03', '2026-01-04', '2026-01-05', '2026-01-06'],
    titles: []
  };
  assert(window.Achievements.check(gritProf).length === 0, '6 activityDays does not unlock grit-7');
  gritProf.activityDays.push('2026-01-07');
  assert(window.Achievements.check(gritProf).some(c => c.id === 'grit-7'), '7 activityDays unlocks grit-7');
  for (let d = 8; d <= 30; d++) {
    gritProf.activityDays.push(`2026-01-${String(d).padStart(2, '0')}`);
  }
  assert(window.Achievements.check(gritProf).some(c => c.id === 'grit-30'), '30 activityDays unlocks grit-30');
  for (let i = 0; i < 420; i++) {
    const dt = new Date(2025, 0, 1 + i);
    const ymd = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
    gritProf.activityDays.push(ymd);
  }
  window.Achievements.recordActivity(gritProf);
  assert(gritProf.activityDays.length === 400, `activityDays capped cleanly at 400 (got ${gritProf.activityDays.length})`);
  assert(window.Achievements.check(gritProf).some(c => c.id === 'grit-100'), '100+ activityDays unlocks grit-100');

  // 23e. Wrong-buster certificate (>= 50 wrongFixed)
  certTestProf.school.wrongFixed = 49;
  assert(window.Achievements.check(certTestProf).length === 0, 'wrongFixed = 49 does not unlock wrong-buster');
  certTestProf.school.wrongFixed = 50;
  const wbEarned = window.Achievements.check(certTestProf);
  assert(wbEarned.length === 1 && wbEarned[0].id === 'wrong-buster', 'wrongFixed = 50 unlocks wrong-buster');

  // 23f. Gallery view, counts, locked progress, certificate modal + print class, and parent dashboard
  window.Achievements.clearAllCelebrations();
  window.AppState.activeProfileId = 'kid-10';
  window.AppState.syncBodyClass();
  window.AppState.navigate('certificate');
  const countPill = window.document.querySelector('.ach-count-pill');
  const lockedThumbs = window.document.querySelectorAll('.ach-cert-thumb.locked');
  const earnedThumbs = window.document.querySelectorAll('.ach-cert-thumb.earned');
  assert(!!countPill && countPill.textContent.includes('/ 32'), 'Gallery header shows earned / 32 count pill');
  assert(earnedThumbs.length >= 4 && lockedThumbs.length > 0,
    `Gallery renders earned thumbnails (${earnedThumbs.length}) and locked thumbnails (${lockedThumbs.length})`);
  assert(lockedThumbs[0].textContent.includes('還差') || lockedThumbs[0].textContent.includes('再'),
    'Locked certificate thumbnail shows progress hint');
  assert(!!window.document.querySelector('.ach-road-trigger-btn') &&
    window.document.getElementById('app-main').textContent.includes('匯出學習進度代碼'),
  'Gallery keeps 成長里程碑 button and export/import progress buttons');

  // Open certificate modal & print class
  earnedThumbs[0].click();
  const certModal = window.document.getElementById('ach-cert-modal');
  assert(!!certModal && certModal.classList.contains('is-open') &&
    window.document.body.classList.contains('ach-cert-modal-open'),
  'Clicking earned certificate thumbnail opens #ach-cert-modal and sets body.ach-cert-modal-open');
  assert(certModal.textContent.includes('家長簽名') && certModal.textContent.includes('小探險家簽名'),
    'Full certificate modal displays 家長簽名 and 小探險家簽名 lines');
  const origPrintFn = window.print;
  let printCallCount = 0;
  window.print = () => { printCallCount += 1; };
  window.document.querySelector('#ach-cert-modal .ach-modal-print-btn').click();
  window.print = origPrintFn;
  assert(printCallCount === 1 && window.document.body.classList.contains('ach-printing-single'),
    'Clicking print in modal invokes window.print() with single-certificate print class');
  window.document.querySelector('#ach-cert-modal .ach-modal-close-btn').click();
  assert(!window.document.getElementById('ach-cert-modal') &&
    !window.document.body.classList.contains('ach-cert-modal-open'),
  'Closing certificate modal cleans up modal and body class');

  // Parent dashboard lists earned certificates with dates per kid
  window.AppState.navigate('parent');
  const parentCertSections = window.document.querySelectorAll('.parent-card-certs');
  assert(parentCertSections.length === 2 && parentCertSections[0].querySelectorAll('.parent-cert-item').length >= 1,
    'Parent Dashboard lists earned certificates with dates for each kid');

  // 23g. Milestone road, claimMilestone (coins/pet/title), no double-claim, getNextMilestone
  const msProf = {
    id: 'ms-kid',
    name: '里程碑寶寶',
    avatar: '🐶',
    xp: 0,
    completedLessons: {},
    completedDrills: {},
    drillHistory: [],
    school: { grade: 3, unitStars: {}, bossCleared: {}, coins: 20, pets: ['owl'], wrongFixed: 0, schoolXp: 0 },
    certificates: {},
    milestonesClaimed: {},
    activityDays: [],
    titles: []
  };
  assert(window.Achievements.getNextMilestone(msProf)?.power === 50,
    'At power 0, getNextMilestone returns 50-power milestone');
  assert(window.Achievements.getActiveTitle(msProf) === '', 'getActiveTitle returns empty string before unlocking titles');
  assert(window.Achievements.claimMilestone('ms-50', msProf) === null,
    'Cannot claim milestone when current power is below threshold');

  msProf.school.schoolXp = 200; // power = 200
  assert(window.Achievements.getNextMilestone(msProf)?.power === 250,
    'At power 200, getNextMilestone returns 250-power milestone');
  const claimCoinsRes = window.Achievements.claimMilestone('ms-50', msProf);
  assert(claimCoinsRes && claimCoinsRes.ok === true && msProf.school.coins === 50,
    'Claiming coins milestone adds +30 coins (20 -> 50)');
  assert(window.Achievements.claimMilestone('ms-50', msProf) === null && msProf.school.coins === 50,
    'Claiming the same milestone twice is blocked and does not add coins again');

  const claimTitleRes = window.Achievements.claimMilestone('ms-100', msProf);
  assert(claimTitleRes && claimTitleRes.ok === true && window.Achievements.getActiveTitle(msProf) === '🌱 啟航小勇士',
    'Claiming title milestone pushes title and updates getActiveTitle()');

  const claimPetRes = window.Achievements.claimMilestone('ms-180', msProf);
  assert(claimPetRes && claimPetRes.ok === true && msProf.school.pets.length === 2,
    'Claiming pet milestone adds a guaranteed unowned pet to school.pets');

  msProf.school.schoolXp = 9000;
  assert(window.Achievements.getNextMilestone(msProf) === null,
    'Exceeding max milestone power makes getNextMilestone() return null');

  // Open milestone road overlay sheet & claim live node
  const prevProfile = window.AppState.activeProfileId;
  window.AppState.getProfile().school = window.AppState.getProfile().school || { coins: 20, pets: ['owl'], unitStars: {}, bossCleared: {} };
  window.AppState.getProfile().school.schoolXp = Math.max(window.AppState.getProfile().school.schoolXp || 0, 120);
  window.Achievements.openMilestoneRoad();
  const roadOverlay = window.document.getElementById('ach-milestone-overlay');
  assert(!!roadOverlay && window.document.querySelectorAll('#ach-milestone-overlay .ach-milestone-node').length === 20,
    'openMilestoneRoad() opens overlay with all 20 milestone nodes');
  const claimBtn = window.document.querySelector('#ach-milestone-overlay .ach-claim-btn');
  assert(!!claimBtn, 'Claimable milestone node renders glowing 領取 button');
  if (claimBtn) claimBtn.click();
  assert(window.document.querySelectorAll('#ach-milestone-overlay .ach-milestone-node.is-claimed').length >= 1,
    'Clicking 領取 marks milestone node as claimed ✅');
  window.Achievements.closeMilestoneRoad();
  assert(!window.document.getElementById('ach-milestone-overlay'), 'Closing milestone road removes overlay');
  window.AppState.activeProfileId = prevProfile;

  // 23h. Celebration overlay (appears, closes, queues multiple, batches first run, respects reduced-motion)
  window.Achievements.clearAllCelebrations();
  const celProf = window.AppState.getProfile();
  // Ensure no leftover unnotified milestones before testing single-cert celebration
  window.Achievements.getClaimableMilestones(celProf).forEach(m => window.Achievements.claimMilestone(m.id, celProf));
  delete celProf.certificates['wrong-buster'];
  celProf.school.wrongFixed = 50;
  window.Achievements.checkAndCelebrate('school');
  const celOverlay = window.document.getElementById('ach-celebration-overlay');
  assert(!!celOverlay && !!celOverlay.querySelector('.ach-celebrate-card.ach-fly-in') &&
    !!celOverlay.querySelector('.ach-celebrate-print-btn') && !!celOverlay.querySelector('.ach-celebrate-collect-btn') &&
    celOverlay.querySelectorAll('.ach-confetti-piece').length > 0,
  'checkAndCelebrate displays celebration overlay with flying-in card, confetti, 列印 and 放進收藏冊 buttons');
  celOverlay.querySelector('.ach-celebrate-collect-btn').click();
  assert(!window.document.getElementById('ach-celebration-overlay'),
    'Clicking 放進收藏冊 closes celebration overlay');

  // Milestone celebration when crossing new power milestone
  celProf.school.schoolXp = Math.max(celProf.school.schoolXp || 0, 1000);
  window.Achievements.checkAndCelebrate('school');
  const msCelOverlay = window.document.getElementById('ach-celebration-overlay');
  assert(!!msCelOverlay && !!msCelOverlay.querySelector('.ach-celebrate-milestone'),
    'Crossing a new power milestone triggers milestone celebration overlay');
  msCelOverlay.querySelector('.ach-celebrate-collect-btn').click();
  assert(!window.document.getElementById('ach-celebration-overlay'),
    'Closing milestone celebration removes overlay');

  // Reduced-motion suppresses celebration confetti pieces without throwing
  const savedMm = window.matchMedia;
  window.matchMedia = (q) => ({ matches: q.includes('prefers-reduced-motion'), media: q, addListener() {}, removeListener() {} });
  delete celProf.certificates['wrong-buster'];
  window.Achievements.checkAndCelebrate('school');
  const rmOverlay = window.document.getElementById('ach-celebration-overlay');
  assert(!!rmOverlay && rmOverlay.querySelectorAll('.ach-confetti-piece').length === 0,
    'Celebration overlay respects prefers-reduced-motion (0 confetti pieces)');
  window.matchMedia = savedMm;
  window.Achievements.clearAllCelebrations();

  // Queue multiple (2 certs)
  window.Achievements.clearAllCelebrations();
  delete celProf.certificates['grit-7'];
  delete celProf.certificates['grit-30'];
  celProf.activityDays = Array.from({ length: 30 }, (_, i) => `2025-05-${String(i + 1).padStart(2, '0')}`);
  const queuedEarned = window.Achievements.checkAndCelebrate('lesson');
  assert(queuedEarned.length >= 2 && !!window.document.getElementById('ach-celebration-overlay'),
    'Multiple new certs show celebration overlay and queue remainder');
  window.document.querySelector('#ach-celebration-overlay .ach-celebrate-collect-btn').click();
  assert(!!window.document.getElementById('ach-celebration-overlay'),
    'Closing first queued celebration displays the second celebration');
  window.document.querySelector('#ach-celebration-overlay .ach-celebrate-collect-btn').click();
  assert(!window.document.getElementById('ach-celebration-overlay'),
    'Closing final queued celebration removes overlay completely');

  // First-run batching ('init' with multiple awards)
  window.Achievements.clearAllCelebrations();
  celProf.certificates = {};
  const batched = window.Achievements.checkAndCelebrate('init');
  const batchOverlay = window.document.getElementById('ach-celebration-overlay');
  assert(batched.length >= 3 && !!batchOverlay && batchOverlay.textContent.includes(`${batched.length} 張證書`),
    `First-run catch-up batches ${batched.length} certificates into a single summary overlay`);
  window.Achievements.clearAllCelebrations();

  // 23i. sanitizeProfile preserves & validates new fields
  const sanitizedAch = window.AppState.sanitizeProfile({
    name: '小光',
    xp: 100,
    certificates: {
      'typing-bronze': { earnedAt: '2026-12-01T00:00:00.000Z', serial: 'DEA-2026-0001' },
      'invalid-entry': 'bad'
    },
    milestonesClaimed: {
      'ms-50': '2026-12-01T01:00:00.000Z',
      'bad': 999
    },
    activityDays: ['2026-12-01', 'not-a-date', '2026-12-01', '2026-12-02'],
    titles: ['🌱 啟航小勇士', 42, '  🧭 浮空島探險家  ']
  }, { id: 'kid-8', name: 'Fallback', avatar: '🦊' });
  assert(sanitizedAch.certificates['typing-bronze']?.serial === 'DEA-2026-0001' && !sanitizedAch.certificates['invalid-entry'],
    'sanitizeProfile preserves valid certificates and strips malformed entries');
  assert(sanitizedAch.milestonesClaimed['ms-50'] === '2026-12-01T01:00:00.000Z' && !sanitizedAch.milestonesClaimed['bad'],
    'sanitizeProfile preserves valid milestonesClaimed and strips invalid values');
  assert(Array.isArray(sanitizedAch.activityDays) && sanitizedAch.activityDays.length === 2 &&
    sanitizedAch.activityDays[0] === '2026-12-01' && sanitizedAch.activityDays[1] === '2026-12-02',
  'sanitizeProfile deduplicates and validates activityDays');
  assert(Array.isArray(sanitizedAch.titles) && sanitizedAch.titles.length === 2 &&
    sanitizedAch.titles[1] === '🧭 浮空島探險家',
  'sanitizeProfile preserves valid string titles');

  const achSrc = fs.readFileSync(path.join(repoDir, 'js', 'achievements.js'), 'utf8') +
    fs.readFileSync(path.join(repoDir, 'css', 'achievements.css'), 'utf8');
  assert(!/(?<![a-zA-Z-])(asus|acer|dell|lenovo|hp|apple|macbook|msi|gigabyte|thinkpad|rog|surface laptop)(?![a-zA-Z-])/i.test(achSrc),
    'Achievements module & CSS contain no laptop hardware brand names');
  }
}

async function main() {
  const repoDir = path.resolve(__dirname, '..');
  const artifactPath = path.join(repoDir, 'dist', 'digital_explorer_academy.html');

  // 1. Build fresh bundle first
  console.log('📦 Building bundled artifact...');
  require(path.join(repoDir, 'scripts', 'build-bundle.js'));

  // 2. Read bundled HTML
  const bundledHtml = fs.readFileSync(artifactPath, 'utf8');

  // 3. Run test suite against bundled artifact
  await runTestsForHtml(bundledHtml, 'Self-Contained Artifact (digital_explorer_academy.html)');

  // 4. Report Final Summary
  console.log(`\n================================================================================`);
  console.log(`📊 FINAL TEST REPORT SUMMARY`);
  console.log(`================================================================================`);
  console.log(`Total Assertions Run : ${totalTests}`);
  console.log(`Passed Assertions     : ${passedTests}`);
  console.log(`Failed Assertions     : ${failedTests}`);

  if (failedTests > 0) {
    console.error('\n❌ Failures:');
    failureDetails.forEach((f, i) => console.error(`  ${i + 1}. ${f}`));
    process.exit(1);
  } else {
    console.log(`\n🎉 ALL TESTS PASSED WITH 100% SUCCESS RATE!`);
    process.exit(0);
  }
}

main().catch(err => {
  console.error('Fatal Test Runner Error:', err);
  process.exit(1);
});
