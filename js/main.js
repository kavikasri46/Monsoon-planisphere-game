(function (global) {
  const MP = (global.MP = global.MP || {});

  const canvas = document.getElementById('scene');
  const ctx = canvas.getContext('2d');

  // Shared HUD elements
  const tabPhase1 = document.getElementById('tabPhase1');
  const tabPhase2 = document.getElementById('tabPhase2');
  const tabPhase3 = document.getElementById('tabPhase3');
  const tabPhase4 = document.getElementById('tabPhase4');
  const tabPhase5 = document.getElementById('tabPhase5');
  const tabPhase6 = document.getElementById('tabPhase6');
  const tabPhase7 = document.getElementById('tabPhase7');
  const tabPhase8 = document.getElementById('tabPhase8');
  const tabPhase9 = document.getElementById('tabPhase9');
  const tabPhase10 = document.getElementById('tabPhase10');
  const tabPhase11 = document.getElementById('tabPhase11');
  const tabPhase12 = document.getElementById('tabPhase12');
  const tabPhase13 = document.getElementById('tabPhase13');
  const tabPhase14 = document.getElementById('tabPhase14');
  const tabPhase15 = document.getElementById('tabPhase15');
  const tabPhase16 = document.getElementById('tabPhase16');
  const tabPhase17 = document.getElementById('tabPhase17');
  const tabPhase18 = document.getElementById('tabPhase18');
  const tabPhase19 = document.getElementById('tabPhase19');
  const tabPhase20 = document.getElementById('tabPhase20');
  const tabPhase21 = document.getElementById('tabPhase21');
  const tabPhase22 = document.getElementById('tabPhase22');
  const tabPhase23 = document.getElementById('tabPhase23');
  const tabPhase24 = document.getElementById('tabPhase24');
  const tabPhase25 = document.getElementById('tabPhase25');
  const phaseName = document.getElementById('phaseName');
  const whisperHint = document.getElementById('whisperHint');
  const btnHint = document.getElementById('btnHint');
  const btnAudio = document.getElementById('btnAudio');
  const btnReset = document.getElementById('btnReset');
  const iconSoundOn = btnAudio.querySelector('.icon-sound-on');
  const iconSoundOff = btnAudio.querySelector('.icon-sound-off');

  // Phase I overlays & HUD
  const introOverlay = document.getElementById('introOverlay');
  const completeOverlay = document.getElementById('completeOverlay');
  const btnBegin = document.getElementById('btnBegin');
  const btnJumpPhase2 = document.getElementById('btnJumpPhase2');
  const btnJumpPhase3 = document.getElementById('btnJumpPhase3');
  const btnJumpPhase4 = document.getElementById('btnJumpPhase4');
  const btnJumpPhase5 = document.getElementById('btnJumpPhase5');
  const btnJumpPhase6 = document.getElementById('btnJumpPhase6');
  const btnJumpPhase7 = document.getElementById('btnJumpPhase7');
  const btnJumpPhase8 = document.getElementById('btnJumpPhase8');
  const btnJumpPhase9 = document.getElementById('btnJumpPhase9');
  const btnJumpPhase10 = document.getElementById('btnJumpPhase10');
  const btnJumpPhase11 = document.getElementById('btnJumpPhase11');
  const btnJumpPhase12 = document.getElementById('btnJumpPhase12');
  const btnJumpPhase13 = document.getElementById('btnJumpPhase13');
  const btnJumpPhase14 = document.getElementById('btnJumpPhase14');
  const btnJumpPhase15 = document.getElementById('btnJumpPhase15');
  const btnJumpPhase16 = document.getElementById('btnJumpPhase16');
  const btnJumpPhase17 = document.getElementById('btnJumpPhase17');
  const btnJumpPhase18 = document.getElementById('btnJumpPhase18');
  const btnJumpPhase19 = document.getElementById('btnJumpPhase19');
  const btnJumpPhase20 = document.getElementById('btnJumpPhase20');
  const btnJumpPhase21 = document.getElementById('btnJumpPhase21');
  const btnJumpPhase22 = document.getElementById('btnJumpPhase22');
  const btnJumpPhase23 = document.getElementById('btnJumpPhase23');
  const btnJumpPhase24 = document.getElementById('btnJumpPhase24');
  const btnJumpPhase25 = document.getElementById('btnJumpPhase25');
  const btnToPhase2 = document.getElementById('btnToPhase2');
  const btnReplay = document.getElementById('btnReplay');
  const btnLinger = document.getElementById('btnLinger');
  const hudReadout = document.getElementById('hudReadout');
  const statusOuter = document.getElementById('statusOuter');
  const statusInner = document.getElementById('statusInner');
  const outerDeg = document.getElementById('outerDeg');
  const innerDeg = document.getElementById('innerDeg');
  const ursaPips = Array.from(document.querySelectorAll('#ursaPips .pip'));
  const statTime = document.getElementById('statTime');

  // Phase II overlays & HUD
  const introOverlay2 = document.getElementById('introOverlay2');
  const completeOverlay2 = document.getElementById('completeOverlay2');
  const btnBegin2 = document.getElementById('btnBegin2');
  const btnToPhase3 = document.getElementById('btnToPhase3');
  const btnReplay2 = document.getElementById('btnReplay2');
  const btnLinger2 = document.getElementById('btnLinger2');
  const hudReadout2 = document.getElementById('hudReadout2');
  const weirBtns = Array.from(document.querySelectorAll('.weir-btn'));
  const terracePips = Array.from(document.querySelectorAll('#terracePips .tpip'));
  const eqPct = document.getElementById('eqPct');
  const statTime2 = document.getElementById('statTime2');

  // Phase III overlays & HUD
  const introOverlay3 = document.getElementById('introOverlay3');
  const completeOverlay3 = document.getElementById('completeOverlay3');
  const btnBegin3 = document.getElementById('btnBegin3');
  const btnToPhase4 = document.getElementById('btnToPhase4');
  const btnReplay3 = document.getElementById('btnReplay3');
  const btnLinger3 = document.getElementById('btnLinger3');
  const hudReadout3 = document.getElementById('hudReadout3');
  const lipBadge = document.getElementById('lipBadge');
  const depthPct = document.getElementById('depthPct');
  const holdPct = document.getElementById('holdPct');
  const statTime3 = document.getElementById('statTime3');

  // Phase IV overlays & HUD
  const introOverlay4 = document.getElementById('introOverlay4');
  const completeOverlay4 = document.getElementById('completeOverlay4');
  const btnBegin4 = document.getElementById('btnBegin4');
  const btnToPhase5 = document.getElementById('btnToPhase5');
  const btnReplay4 = document.getElementById('btnReplay4');
  const btnRestartCycle = document.getElementById('btnRestartCycle');
  const btnLinger4 = document.getElementById('btnLinger4');
  const hudReadout4 = document.getElementById('hudReadout4');
  const statusMask = document.getElementById('statusMask');
  const statusAxis = document.getElementById('statusAxis');
  const maskDeg = document.getElementById('maskDeg');
  const axisDeg = document.getElementById('axisDeg');
  const cygPips = Array.from(document.querySelectorAll('#cygPips .pip'));
  const statTime4 = document.getElementById('statTime4');

  // Phase V overlays & HUD
  const introOverlay5 = document.getElementById('introOverlay5');
  const completeOverlay5 = document.getElementById('completeOverlay5');
  const btnBegin5 = document.getElementById('btnBegin5');
  const btnToPhase6 = document.getElementById('btnToPhase6');
  const btnReplay5 = document.getElementById('btnReplay5');
  const btnLinger5 = document.getElementById('btnLinger5');
  const hudReadout5 = document.getElementById('hudReadout5');
  const boltPip0 = document.getElementById('boltPip0');
  const boltPip1 = document.getElementById('boltPip1');
  const portalPct = document.getElementById('portalPct');
  const statTime5 = document.getElementById('statTime5');

  // Phase VI overlays & HUD
  const introOverlay6 = document.getElementById('introOverlay6');
  const completeOverlay6 = document.getElementById('completeOverlay6');
  const btnBegin6 = document.getElementById('btnBegin6');
  const btnToPhase7 = document.getElementById('btnToPhase7');
  const btnReplay6 = document.getElementById('btnReplay6');
  const btnLinger6 = document.getElementById('btnLinger6');
  const hudReadout6 = document.getElementById('hudReadout6');
  const btnClutchHud = document.getElementById('btnClutchHud');
  const statusWheelA = document.getElementById('statusWheelA');
  const statusWheelB = document.getElementById('statusWheelB');
  const wheelADeg = document.getElementById('wheelADeg');
  const wheelBDeg = document.getElementById('wheelBDeg');
  const statTime6 = document.getElementById('statTime6');

  // Phase VII overlays & HUD
  const introOverlay7 = document.getElementById('introOverlay7');
  const completeOverlay7 = document.getElementById('completeOverlay7');
  const btnBegin7 = document.getElementById('btnBegin7');
  const btnToPhase8 = document.getElementById('btnToPhase8');
  const btnReplay7 = document.getElementById('btnReplay7');
  const btnLinger7 = document.getElementById('btnLinger7');
  const hudReadout7 = document.getElementById('hudReadout7');
  const surgeTimerBadge = document.getElementById('surgeTimerBadge');
  const surgeDepthPct = document.getElementById('surgeDepthPct');
  const p7Kicker = document.getElementById('p7Kicker');
  const p7Title = document.getElementById('p7Title');
  const p7Quote = document.getElementById('p7Quote');
  const statTime7 = document.getElementById('statTime7');
  const statDepth7 = document.getElementById('statDepth7');

  // Phase VIII overlays & HUD
  const introOverlay8 = document.getElementById('introOverlay8');
  const completeOverlay8 = document.getElementById('completeOverlay8');
  const btnBegin8 = document.getElementById('btnBegin8');
  const btnToPhase9 = document.getElementById('btnToPhase9');
  const btnReplay8 = document.getElementById('btnReplay8');
  const btnLinger8 = document.getElementById('btnLinger8');
  const hudReadout8 = document.getElementById('hudReadout8');
  const clarityPct = document.getElementById('clarityPct');
  const breathPct = document.getElementById('breathPct');
  const p8Kicker = document.getElementById('p8Kicker');
  const p8Title = document.getElementById('p8Title');
  const p8Quote = document.getElementById('p8Quote');
  const statTime8 = document.getElementById('statTime8');
  const statClarity8 = document.getElementById('statClarity8');

  // Phase IX overlays & HUD
  const introOverlay9 = document.getElementById('introOverlay9');
  const completeOverlay9 = document.getElementById('completeOverlay9');
  const btnBegin9 = document.getElementById('btnBegin9');
  const btnToPhase10 = document.getElementById('btnToPhase10');
  const btnReplay9 = document.getElementById('btnReplay9');
  const btnLinger9 = document.getElementById('btnLinger9');
  const hudReadout9 = document.getElementById('hudReadout9');
  const statusHunterL = document.getElementById('statusHunterL');
  const statusHunterR = document.getElementById('statusHunterR');
  const hunterLDeg = document.getElementById('hunterLDeg');
  const hunterRDeg = document.getElementById('hunterRDeg');
  const statTime9 = document.getElementById('statTime9');

  // Phase X overlays & HUD
  const introOverlay10 = document.getElementById('introOverlay10');
  const completeOverlay10 = document.getElementById('completeOverlay10');
  const btnBegin10 = document.getElementById('btnBegin10');
  const btnToPhase11 = document.getElementById('btnToPhase11');
  const btnReplay10 = document.getElementById('btnReplay10');
  const btnLinger10 = document.getElementById('btnLinger10');
  const hudReadout10 = document.getElementById('hudReadout10');
  const p10LeverPct = document.getElementById('p10LeverPct');
  const p10CleanPct = document.getElementById('p10CleanPct');
  const statTime10 = document.getElementById('statTime10');

  // Phase XI overlays & HUD
  const introOverlay11 = document.getElementById('introOverlay11');
  const completeOverlay11 = document.getElementById('completeOverlay11');
  const btnBegin11 = document.getElementById('btnBegin11');
  const btnToPhase12 = document.getElementById('btnToPhase12');
  const btnReplay11 = document.getElementById('btnReplay11');
  const btnLinger11 = document.getElementById('btnLinger11');
  const hudReadout11 = document.getElementById('hudReadout11');
  const mPips = [document.getElementById('mPip0'), document.getElementById('mPip1'), document.getElementById('mPip2')];
  const p11SignalPct = document.getElementById('p11SignalPct');
  const statTime11 = document.getElementById('statTime11');

  // Phase XII overlays & HUD
  const introOverlay12 = document.getElementById('introOverlay12');
  const completeOverlay12 = document.getElementById('completeOverlay12');
  const btnBegin12 = document.getElementById('btnBegin12');
  const btnToPhase13 = document.getElementById('btnToPhase13');
  const btnReplay12 = document.getElementById('btnReplay12');
  const btnLinger12 = document.getElementById('btnLinger12');
  const hudReadout12 = document.getElementById('hudReadout12');
  const statusC12 = document.getElementById('statusC12');
  const statusO12 = document.getElementById('statusO12');
  const c12Deg = document.getElementById('c12Deg');
  const o12Deg = document.getElementById('o12Deg');
  const statTime12 = document.getElementById('statTime12');

  // Phase XIII overlays & HUD
  const introOverlay13 = document.getElementById('introOverlay13');
  const completeOverlay13 = document.getElementById('completeOverlay13');
  const btnBegin13 = document.getElementById('btnBegin13');
  const btnToPhase14 = document.getElementById('btnToPhase14');
  const btnReplay13 = document.getElementById('btnReplay13');
  const btnLinger13 = document.getElementById('btnLinger13');
  const hudReadout13 = document.getElementById('hudReadout13');
  const p13Timer = document.getElementById('p13Timer');
  const p13Depth = document.getElementById('p13Depth');
  const p13Kicker = document.getElementById('p13Kicker');
  const p13Title = document.getElementById('p13Title');
  const p13Quote = document.getElementById('p13Quote');
  const statTime13 = document.getElementById('statTime13');
  const statSealed13 = document.getElementById('statSealed13');

  // Phase XIV overlays & HUD
  const introOverlay14 = document.getElementById('introOverlay14');
  const completeOverlay14 = document.getElementById('completeOverlay14');
  const btnBegin14 = document.getElementById('btnBegin14');
  const btnToPhase15 = document.getElementById('btnToPhase15');
  const btnReplay14 = document.getElementById('btnReplay14');
  const btnLinger14 = document.getElementById('btnLinger14');
  const hudReadout14 = document.getElementById('hudReadout14');
  const sPips = [document.getElementById('sPip0'), document.getElementById('sPip1'), document.getElementById('sPip2')];
  const statTime14 = document.getElementById('statTime14');

  // Phase XV overlays & HUD
  const introOverlay15 = document.getElementById('introOverlay15');
  const completeOverlay15 = document.getElementById('completeOverlay15');
  const btnBegin15 = document.getElementById('btnBegin15');
  const btnToPhase16 = document.getElementById('btnToPhase16');
  const btnReplay15 = document.getElementById('btnReplay15');
  const btnLinger15 = document.getElementById('btnLinger15');
  const hudReadout15 = document.getElementById('hudReadout15');
  const bPips = [document.getElementById('bPip0'), document.getElementById('bPip1'), document.getElementById('bPip2')];
  const p15BeamPct = document.getElementById('p15BeamPct');
  const statTime15 = document.getElementById('statTime15');

  // Phase XVI overlays & HUD
  const introOverlay16 = document.getElementById('introOverlay16');
  const completeOverlay16 = document.getElementById('completeOverlay16');
  const btnBegin16 = document.getElementById('btnBegin16');
  const btnToPhase17 = document.getElementById('btnToPhase17');
  const btnReplay16 = document.getElementById('btnReplay16');
  const btnLinger16 = document.getElementById('btnLinger16');
  const hudReadout16 = document.getElementById('hudReadout16');
  const wPips = [document.getElementById('wPip0'), document.getElementById('wPip1'), document.getElementById('wPip2')];
  const statTime16 = document.getElementById('statTime16');

  // Phase XVII overlays & HUD
  const introOverlay17 = document.getElementById('introOverlay17');
  const completeOverlay17 = document.getElementById('completeOverlay17');
  const btnBegin17 = document.getElementById('btnBegin17');
  const btnToPhase18 = document.getElementById('btnToPhase18');
  const btnReplay17 = document.getElementById('btnReplay17');
  const btnLinger17 = document.getElementById('btnLinger17');
  const hudReadout17 = document.getElementById('hudReadout17');
  const fPips = [document.getElementById('fPip0'), document.getElementById('fPip1'), document.getElementById('fPip2')];
  const statTime17 = document.getElementById('statTime17');

  // Phase XVIII overlays & HUD
  const introOverlay18 = document.getElementById('introOverlay18');
  const completeOverlay18 = document.getElementById('completeOverlay18');
  const btnBegin18 = document.getElementById('btnBegin18');
  const btnToPhase19 = document.getElementById('btnToPhase19');
  const btnReplay18 = document.getElementById('btnReplay18');
  const btnLinger18 = document.getElementById('btnLinger18');
  const hudReadout18 = document.getElementById('hudReadout18');
  const qPips = [document.getElementById('qPip0'), document.getElementById('qPip1'), document.getElementById('qPip2'), document.getElementById('qPip3')];
  const statTime18 = document.getElementById('statTime18');

  // Phase XIX overlays & HUD
  const introOverlay19 = document.getElementById('introOverlay19');
  const completeOverlay19 = document.getElementById('completeOverlay19');
  const btnBegin19 = document.getElementById('btnBegin19');
  const btnToPhase20 = document.getElementById('btnToPhase20');
  const btnReplay19 = document.getElementById('btnReplay19');
  const btnLinger19 = document.getElementById('btnLinger19');
  const hudReadout19 = document.getElementById('hudReadout19');
  const p19Timer = document.getElementById('p19Timer');
  const p19Depth = document.getElementById('p19Depth');
  const p19Kicker = document.getElementById('p19Kicker');
  const p19Title = document.getElementById('p19Title');
  const p19Quote = document.getElementById('p19Quote');
  const statTime19 = document.getElementById('statTime19');
  const statValves19 = document.getElementById('statValves19');

  // Phase XX overlays & HUD
  const introOverlay20 = document.getElementById('introOverlay20');
  const completeOverlay20 = document.getElementById('completeOverlay20');
  const btnBegin20 = document.getElementById('btnBegin20');
  const btnToPhase21 = document.getElementById('btnToPhase21');
  const btnReplay20 = document.getElementById('btnReplay20');
  const btnLinger20 = document.getElementById('btnLinger20');
  const hudReadout20 = document.getElementById('hudReadout20');
  const p20Timer = document.getElementById('p20Timer');
  const p20Levels = document.getElementById('p20Levels');
  const p20Kicker = document.getElementById('p20Kicker');
  const p20Title = document.getElementById('p20Title');
  const p20Quote = document.getElementById('p20Quote');
  const statTime20 = document.getElementById('statTime20');
  const statMid20 = document.getElementById('statMid20');

  // Phase XXI overlays & HUD
  const introOverlay21 = document.getElementById('introOverlay21');
  const completeOverlay21 = document.getElementById('completeOverlay21');
  const btnBegin21 = document.getElementById('btnBegin21');
  const btnToPhase22 = document.getElementById('btnToPhase22');
  const btnReplay21 = document.getElementById('btnReplay21');
  const btnLinger21 = document.getElementById('btnLinger21');
  const hudReadout21 = document.getElementById('hudReadout21');
  const p21Pips = [document.getElementById('p21Pip0'), document.getElementById('p21Pip1'), document.getElementById('p21Pip2')];
  const statTime21 = document.getElementById('statTime21');

  // Phase XXII overlays & HUD
  const introOverlay22 = document.getElementById('introOverlay22');
  const completeOverlay22 = document.getElementById('completeOverlay22');
  const btnBegin22 = document.getElementById('btnBegin22');
  const btnToPhase23 = document.getElementById('btnToPhase23');
  const btnReplay22 = document.getElementById('btnReplay22');
  const btnLinger22 = document.getElementById('btnLinger22');
  const hudReadout22 = document.getElementById('hudReadout22');
  const p22Pips = [document.getElementById('p22Pip0'), document.getElementById('p22Pip1'), document.getElementById('p22Pip2')];
  const p22StabPct = document.getElementById('p22StabPct');
  const statTime22 = document.getElementById('statTime22');

  // Phase XXIII overlays & HUD
  const introOverlay23 = document.getElementById('introOverlay23');
  const completeOverlay23 = document.getElementById('completeOverlay23');
  const btnBegin23 = document.getElementById('btnBegin23');
  const btnToPhase24 = document.getElementById('btnToPhase24');
  const btnReplay23 = document.getElementById('btnReplay23');
  const btnLinger23 = document.getElementById('btnLinger23');
  const hudReadout23 = document.getElementById('hudReadout23');
  const p23Pips = [
    document.getElementById('p23Pip0'),
    document.getElementById('p23Pip1'),
    document.getElementById('p23Pip2'),
    document.getElementById('p23Pip3'),
  ];
  const p23HarmonyPct = document.getElementById('p23HarmonyPct');
  const statTime23 = document.getElementById('statTime23');

  // Phase XXIV overlays & HUD
  const introOverlay24 = document.getElementById('introOverlay24');
  const completeOverlay24 = document.getElementById('completeOverlay24');
  const btnBegin24 = document.getElementById('btnBegin24');
  const btnToPhase25 = document.getElementById('btnToPhase25');
  const btnReplay24 = document.getElementById('btnReplay24');
  const btnLinger24 = document.getElementById('btnLinger24');
  const hudReadout24 = document.getElementById('hudReadout24');
  const p24Pips = [
    document.getElementById('p24Pip0'),
    document.getElementById('p24Pip1'),
    document.getElementById('p24Pip2'),
    document.getElementById('p24Pip3'),
  ];
  const p24SluicePct = document.getElementById('p24SluicePct');
  const statTime24 = document.getElementById('statTime24');

  // Phase XXV overlays & HUD
  const introOverlay25 = document.getElementById('introOverlay25');
  const completeOverlay25 = document.getElementById('completeOverlay25');
  const btnBegin25 = document.getElementById('btnBegin25');
  const btnReplay25 = document.getElementById('btnReplay25');
  const btnLinger25 = document.getElementById('btnLinger25');
  const hudReadout25 = document.getElementById('hudReadout25');
  const p25Pips = [
    document.getElementById('p25Pip0'),
    document.getElementById('p25Pip1'),
    document.getElementById('p25Pip2'),
  ];
  const p25AscentPct = document.getElementById('p25AscentPct');
  const statTime25 = document.getElementById('statTime25');

  const audio = new MP.MonsoonAudio();
  const props = MP.createSceneProps(20261229);

  // Active game chapter: 1 (First Sluice) or 2 (Rising Drizzle)
  let currentPhase = 1;

  // Phase I State
  const state = {
    phase: 'intro', // 'intro' | 'playing' | 'opening' | 'complete'
    time: 0,
    playElapsed: 0,
    celebrationTimer: 0,
    props,
    innerFieldStars: props.innerFieldStars,
    outerAngle: 0,
    innerAngle: 0,
    outerVel: 0,
    innerVel: 0,
    outerLocked: false,
    innerLocked: false,
    sluiceOpen: 0,
    rainVisual: 0.92,
    hintPulse: 0,
    hasDragged: false,
    activeRing: 'outer',
    hoverRing: null,
    dragRing: null,
    dragLastPointerAngle: 0,
    lastOuterTickIdx: 0,
    lastInnerTickIdx: 0,
    ripples: [],
    rippleTimer: 0,
    keysDown: new Set(),
    completeShown: false,
  };

  // Phase II State
  const p2 = MP.Phase2.createState(90821);
  // Phase III State
  const p3 = MP.Phase3.createState(33071);
  // Phase IV State
  const p4 = MP.Phase4.createState(44019);
  MP.Phase4.scramble(p4);
  // Phase V State
  const p5 = MP.Phase5.createState(55091);
  // Phase VI State
  const p6 = MP.Phase6.createState(66103);
  MP.Phase6.scramble(p6);
  // Phase VII State
  const p7 = MP.Phase7.createState(77041);
  // Phase VIII State
  const p8 = MP.Phase8.createState(88109);
  // Phase IX State (supports simultaneous multi-touch pointers!)
  const p9 = MP.Phase9.createState(99017);
  MP.Phase9.scramble(p9);
  const p9Pointers = new Map();
  // Phase X State
  const p10 = MP.Phase10.createState(101010);
  // Phase XI State
  const p11 = MP.Phase11.createState(11047);
  MP.Phase11.reset(p11);
  // Phase XII State
  const p12 = MP.Phase12.createState(12089);
  MP.Phase12.reset(p12);
  // Phase XIII State
  const p13 = MP.Phase13.createState(13097);
  // Phase XIV State
  const p14 = MP.Phase14.createState(14051);
  MP.Phase14.reset(p14);
  // Phase XV State
  const p15 = MP.Phase15.createState(15073);
  MP.Phase15.reset(p15);
  // Phase XVI State
  const p16 = MP.Phase16.createState(16061);
  // Phase XVII State
  const p17 = MP.Phase17.createState(17083);
  // Phase XVIII State
  const p18 = MP.Phase18.createState(18049);
  MP.Phase18.reset(p18);
  // Phase XIX State
  const p19 = MP.Phase19.createState(19067);
  // Phase XX State
  const p20 = MP.Phase20.createState(20099);
  // Phase XXI State
  const p21 = MP.Phase21.createState(21043);
  // Phase XXII State
  const p22 = MP.Phase22.createState(22051);
  MP.Phase22.reset(p22);
  // Phase XXIII State
  const p23 = MP.Phase23.createState(23071);
  MP.Phase23.reset(p23);
  // Phase XXIV State
  const p24 = MP.Phase24.createState(24089);
  MP.Phase24.reset(p24);
  // Phase XXV State
  const p25 = MP.Phase25.createState(25113);
  MP.Phase25.reset(p25);

  let layout1 = MP.computeLayout(window.innerWidth, window.innerHeight);
  let layout2 = MP.Phase2.computeLayout(window.innerWidth, window.innerHeight);
  let layout3 = MP.Phase3.computeLayout(window.innerWidth, window.innerHeight);
  let layout4 = MP.Phase4.computeLayout(window.innerWidth, window.innerHeight);
  let layout5 = MP.Phase5.computeLayout(window.innerWidth, window.innerHeight);
  let layout6 = MP.Phase6.computeLayout(window.innerWidth, window.innerHeight);
  let layout7 = MP.Phase7.computeLayout(window.innerWidth, window.innerHeight);
  let layout8 = MP.Phase8.computeLayout(window.innerWidth, window.innerHeight);
  let layout9 = MP.Phase9.computeLayout(window.innerWidth, window.innerHeight);
  let layout10 = MP.Phase10.computeLayout(window.innerWidth, window.innerHeight);
  let layout11 = MP.Phase11.computeLayout(window.innerWidth, window.innerHeight);
  let layout12 = MP.Phase12.computeLayout(window.innerWidth, window.innerHeight);
  let layout13 = MP.Phase13.computeLayout(window.innerWidth, window.innerHeight);
  let layout14 = MP.Phase14.computeLayout(window.innerWidth, window.innerHeight);
  let layout15 = MP.Phase15.computeLayout(window.innerWidth, window.innerHeight);
  let layout16 = MP.Phase16.computeLayout(window.innerWidth, window.innerHeight);
  let layout17 = MP.Phase17.computeLayout(window.innerWidth, window.innerHeight);
  let layout18 = MP.Phase18.computeLayout(window.innerWidth, window.innerHeight);
  let layout19 = MP.Phase19.computeLayout(window.innerWidth, window.innerHeight);
  let layout20 = MP.Phase20.computeLayout(window.innerWidth, window.innerHeight);
  let layout21 = MP.Phase21.computeLayout(window.innerWidth, window.innerHeight);
  let layout22 = MP.Phase22.computeLayout(window.innerWidth, window.innerHeight);
  let layout23 = MP.Phase23.computeLayout(window.innerWidth, window.innerHeight);
  let layout24 = MP.Phase24.computeLayout(window.innerWidth, window.innerHeight);
  let layout25 = MP.Phase25.computeLayout(window.innerWidth, window.innerHeight);
  let lastFrame = performance.now();

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${m}:${rem < 10 ? '0' : ''}${rem}`;
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    layout1 = MP.computeLayout(w, h);
    layout2 = MP.Phase2.computeLayout(w, h);
    layout3 = MP.Phase3.computeLayout(w, h);
    layout4 = MP.Phase4.computeLayout(w, h);
    layout5 = MP.Phase5.computeLayout(w, h);
    layout6 = MP.Phase6.computeLayout(w, h);
    layout7 = MP.Phase7.computeLayout(w, h);
    layout8 = MP.Phase8.computeLayout(w, h);
    layout9 = MP.Phase9.computeLayout(w, h);
    layout10 = MP.Phase10.computeLayout(w, h);
    layout11 = MP.Phase11.computeLayout(w, h);
    layout12 = MP.Phase12.computeLayout(w, h);
    layout13 = MP.Phase13.computeLayout(w, h);
    layout14 = MP.Phase14.computeLayout(w, h);
    layout15 = MP.Phase15.computeLayout(w, h);
    layout16 = MP.Phase16.computeLayout(w, h);
    layout17 = MP.Phase17.computeLayout(w, h);
    layout18 = MP.Phase18.computeLayout(w, h);
    layout19 = MP.Phase19.computeLayout(w, h);
    layout20 = MP.Phase20.computeLayout(w, h);
    layout21 = MP.Phase21.computeLayout(w, h);
    layout22 = MP.Phase22.computeLayout(w, h);
    layout23 = MP.Phase23.computeLayout(w, h);
    layout24 = MP.Phase24.computeLayout(w, h);
    layout25 = MP.Phase25.computeLayout(w, h);
  }

  // ------------------------------------------------------------------
  // Phase Switching
  // ------------------------------------------------------------------
  function switchToPhase(num, skipIntro = false) {
    currentPhase = num;
    state.keysDown.clear();
    state.dragRing = null;
    p2.draggingLever = false;
    p3.draggingLever = -1;
    p4.dragRing = null;
    p5.wheelDrag = false;
    p6.dragWheel = null;
    p7.wheelDrag = false;
    p8.leverDrag = false;
    p9.dragL = false;
    p9.dragR = false;
    p9Pointers.clear();
    p10.leverDrag = false;
    p11.drag = false;
    p12.dragRing = null;
    p13.dragIdx = -1;
    p14.dragStep = -1;
    p15.dragRing = -1;
    p18.dragRing = -1;
    p22.dragIdx = -1;
    p23.dragIdx = -1;
    p24.dragIdx = -1;
    p25.dragIdx = -1;
    canvas.style.cursor = 'default';

    tabPhase1.classList.toggle('active', num === 1);
    tabPhase1.setAttribute('aria-selected', num === 1 ? 'true' : 'false');
    tabPhase2.classList.toggle('active', num === 2);
    tabPhase2.setAttribute('aria-selected', num === 2 ? 'true' : 'false');
    tabPhase3.classList.toggle('active', num === 3);
    tabPhase3.setAttribute('aria-selected', num === 3 ? 'true' : 'false');
    tabPhase4.classList.toggle('active', num === 4);
    tabPhase4.setAttribute('aria-selected', num === 4 ? 'true' : 'false');
    tabPhase5.classList.toggle('active', num === 5);
    tabPhase5.setAttribute('aria-selected', num === 5 ? 'true' : 'false');
    tabPhase6.classList.toggle('active', num === 6);
    tabPhase6.setAttribute('aria-selected', num === 6 ? 'true' : 'false');
    tabPhase7.classList.toggle('active', num === 7);
    tabPhase7.setAttribute('aria-selected', num === 7 ? 'true' : 'false');
    tabPhase8.classList.toggle('active', num === 8);
    tabPhase8.setAttribute('aria-selected', num === 8 ? 'true' : 'false');
    tabPhase9.classList.toggle('active', num === 9);
    tabPhase9.setAttribute('aria-selected', num === 9 ? 'true' : 'false');
    tabPhase10.classList.toggle('active', num === 10);
    tabPhase10.setAttribute('aria-selected', num === 10 ? 'true' : 'false');
    tabPhase11.classList.toggle('active', num === 11);
    tabPhase11.setAttribute('aria-selected', num === 11 ? 'true' : 'false');
    tabPhase12.classList.toggle('active', num === 12);
    tabPhase12.setAttribute('aria-selected', num === 12 ? 'true' : 'false');
    tabPhase13.classList.toggle('active', num === 13);
    tabPhase13.setAttribute('aria-selected', num === 13 ? 'true' : 'false');
    tabPhase14.classList.toggle('active', num === 14);
    tabPhase14.setAttribute('aria-selected', num === 14 ? 'true' : 'false');
    tabPhase15.classList.toggle('active', num === 15);
    tabPhase15.setAttribute('aria-selected', num === 15 ? 'true' : 'false');
    tabPhase16.classList.toggle('active', num === 16);
    tabPhase16.setAttribute('aria-selected', num === 16 ? 'true' : 'false');
    tabPhase17.classList.toggle('active', num === 17);
    tabPhase17.setAttribute('aria-selected', num === 17 ? 'true' : 'false');
    tabPhase18.classList.toggle('active', num === 18);
    tabPhase18.setAttribute('aria-selected', num === 18 ? 'true' : 'false');
    tabPhase19.classList.toggle('active', num === 19);
    tabPhase19.setAttribute('aria-selected', num === 19 ? 'true' : 'false');
    tabPhase20.classList.toggle('active', num === 20);
    tabPhase20.setAttribute('aria-selected', num === 20 ? 'true' : 'false');
    tabPhase21.classList.toggle('active', num === 21);
    tabPhase21.setAttribute('aria-selected', num === 21 ? 'true' : 'false');
    tabPhase22.classList.toggle('active', num === 22);
    tabPhase22.setAttribute('aria-selected', num === 22 ? 'true' : 'false');
    tabPhase23.classList.toggle('active', num === 23);
    tabPhase23.setAttribute('aria-selected', num === 23 ? 'true' : 'false');
    tabPhase24.classList.toggle('active', num === 24);
    tabPhase24.setAttribute('aria-selected', num === 24 ? 'true' : 'false');
    tabPhase25.classList.toggle('active', num === 25);
    tabPhase25.setAttribute('aria-selected', num === 25 ? 'true' : 'false');

    // Hide all overlays & phase HUD bars first
    introOverlay.hidden = true;
    completeOverlay.hidden = true;
    introOverlay2.hidden = true;
    completeOverlay2.hidden = true;
    introOverlay3.hidden = true;
    completeOverlay3.hidden = true;
    introOverlay4.hidden = true;
    completeOverlay4.hidden = true;
    introOverlay5.hidden = true;
    completeOverlay5.hidden = true;
    introOverlay6.hidden = true;
    completeOverlay6.hidden = true;
    introOverlay7.hidden = true;
    completeOverlay7.hidden = true;
    introOverlay8.hidden = true;
    completeOverlay8.hidden = true;
    introOverlay9.hidden = true;
    completeOverlay9.hidden = true;
    introOverlay10.hidden = true;
    completeOverlay10.hidden = true;
    introOverlay11.hidden = true;
    completeOverlay11.hidden = true;
    introOverlay12.hidden = true;
    completeOverlay12.hidden = true;
    introOverlay13.hidden = true;
    completeOverlay13.hidden = true;
    introOverlay14.hidden = true;
    completeOverlay14.hidden = true;
    introOverlay15.hidden = true;
    completeOverlay15.hidden = true;
    introOverlay16.hidden = true;
    completeOverlay16.hidden = true;
    introOverlay17.hidden = true;
    completeOverlay17.hidden = true;
    introOverlay18.hidden = true;
    completeOverlay18.hidden = true;
    introOverlay19.hidden = true;
    completeOverlay19.hidden = true;
    introOverlay20.hidden = true;
    completeOverlay20.hidden = true;
    introOverlay21.hidden = true;
    completeOverlay21.hidden = true;
    introOverlay22.hidden = true;
    completeOverlay22.hidden = true;
    introOverlay23.hidden = true;
    completeOverlay23.hidden = true;
    introOverlay24.hidden = true;
    completeOverlay24.hidden = true;
    introOverlay25.hidden = true;
    completeOverlay25.hidden = true;
    hudReadout.hidden = true;
    hudReadout2.hidden = true;
    hudReadout3.hidden = true;
    hudReadout4.hidden = true;
    hudReadout5.hidden = true;
    hudReadout6.hidden = true;
    hudReadout7.hidden = true;
    hudReadout8.hidden = true;
    hudReadout9.hidden = true;
    hudReadout10.hidden = true;
    hudReadout11.hidden = true;
    hudReadout12.hidden = true;
    hudReadout13.hidden = true;
    hudReadout14.hidden = true;
    hudReadout15.hidden = true;
    hudReadout16.hidden = true;
    hudReadout17.hidden = true;
    hudReadout18.hidden = true;
    hudReadout19.hidden = true;
    hudReadout20.hidden = true;
    hudReadout21.hidden = true;
    hudReadout22.hidden = true;
    hudReadout23.hidden = true;
    hudReadout24.hidden = true;
    hudReadout25.hidden = true;
    audio.setProximityResonance(0);
    audio.setPortalHum(0);

    if (num === 1) {
      phaseName.textContent = 'The First Sluice';
      btnHint.hidden = false;
      hudReadout.hidden = false;
      hudReadout.classList.toggle('hidden', state.phase === 'intro' && !skipIntro);
      audio.setSluiceFlow(state.sluiceOpen > 0.2 ? 0.9 : 0);
      audio.setRainIntensity(0.28, 2600);
      if (skipIntro) {
        scrambleAngles();
        state.phase = 'playing';
        hudReadout.classList.remove('hidden');
      } else if (state.phase === 'intro') {
        introOverlay.hidden = false;
      }
      updateWhisperText();
    } else if (num === 2) {
      phaseName.textContent = 'The Rising Drizzle';
      btnHint.hidden = true;
      hudReadout2.hidden = false;
      hudReadout2.classList.remove('hidden');
      audio.setRainIntensity(0.45, 3200);
      if (skipIntro) {
        MP.Phase2.reset(p2);
        p2.mode = 'playing';
        audio.init();
      } else if (p2.mode === 'intro') {
        introOverlay2.hidden = false;
      }
      updatePhase2Whisper();
      syncWeirButtons();
    } else if (num === 3) {
      phaseName.textContent = 'Submerged Lever Warning';
      btnHint.hidden = true;
      hudReadout3.hidden = false;
      hudReadout3.classList.remove('hidden');
      audio.setRainIntensity(0.52, 3600);
      if (skipIntro) {
        MP.Phase3.reset(p3);
        p3.mode = 'playing';
        audio.init();
      } else if (p3.mode === 'intro') {
        introOverlay3.hidden = false;
      }
      updatePhase3Whisper();
    } else if (num === 4) {
      phaseName.textContent = 'Alignment of the Swan';
      btnHint.hidden = false;
      hudReadout4.hidden = false;
      hudReadout4.classList.remove('hidden');
      audio.setSluiceFlow(0);
      audio.setRainIntensity(0.24, 2200);
      if (skipIntro) {
        MP.Phase4.scramble(p4);
        p4.mode = 'playing';
        audio.init();
      } else if (p4.mode === 'intro') {
        introOverlay4.hidden = false;
      }
      updatePhase4Whisper();
    } else if (num === 5) {
      phaseName.textContent = 'First Portal Ignition';
      btnHint.hidden = true;
      hudReadout5.hidden = false;
      hudReadout5.classList.remove('hidden');
      audio.setSluiceFlow(0);
      audio.setRainIntensity(0.30, 2600);
      if (skipIntro) {
        MP.Phase5.reset(p5);
        p5.mode = 'playing';
        audio.init();
      } else if (p5.mode === 'intro') {
        introOverlay5.hidden = false;
      }
      updatePhase5Whisper();
    } else if (num === 6) {
      phaseName.textContent = 'Multi-Tiered Cascade';
      btnHint.hidden = true;
      hudReadout6.hidden = false;
      hudReadout6.classList.remove('hidden');
      audio.setRainIntensity(0.42, 3100);
      audio.setSluiceFlow(0.48);
      if (skipIntro) {
        MP.Phase6.scramble(p6);
        p6.mode = 'playing';
        audio.init();
      } else if (p6.mode === 'intro') {
        introOverlay6.hidden = false;
      }
      updatePhase6Whisper();
    } else if (num === 7) {
      phaseName.textContent = 'The Ten Second Surge';
      btnHint.hidden = true;
      hudReadout7.hidden = false;
      hudReadout7.classList.remove('hidden');
      audio.setRainIntensity(0.68, 4000);
      audio.setSluiceFlow(0.8);
      if (skipIntro) {
        MP.Phase7.reset(p7, layout7, audio);
        p7.mode = 'playing';
        audio.init();
      } else if (p7.mode === 'intro') {
        introOverlay7.hidden = false;
      }
      updatePhase7Whisper();
    } else if (num === 8) {
      phaseName.textContent = 'Diving for the Submerged';
      btnHint.hidden = true;
      hudReadout8.hidden = false;
      hudReadout8.classList.remove('hidden');
      audio.setRainIntensity(0.32, 620);
      audio.setSluiceFlow(0.3);
      if (skipIntro) {
        MP.Phase8.reset(p8);
        p8.mode = 'playing';
        audio.init();
      } else if (p8.mode === 'intro') {
        introOverlay8.hidden = false;
      }
      updatePhase8Whisper();
    } else if (num === 9) {
      phaseName.textContent = 'Twin Star Wheels';
      btnHint.hidden = false;
      hudReadout9.hidden = false;
      hudReadout9.classList.remove('hidden');
      audio.setSluiceFlow(0);
      audio.setRainIntensity(0.24, 2400);
      if (skipIntro) {
        MP.Phase9.scramble(p9);
        p9.mode = 'playing';
        audio.init();
      } else if (p9.mode === 'intro') {
        introOverlay9.hidden = false;
      }
      updatePhase9Whisper();
    } else if (num === 10) {
      phaseName.textContent = 'Sluice Gate Release';
      btnHint.hidden = true;
      hudReadout10.hidden = false;
      hudReadout10.classList.remove('hidden');
      audio.setSluiceFlow(0.15);
      audio.setRainIntensity(0.42, 2900);
      if (skipIntro) {
        MP.Phase10.reset(p10);
        p10.mode = 'playing';
        audio.init();
      } else if (p10.mode === 'intro') {
        introOverlay10.hidden = false;
      }
      updatePhase10Whisper();
    } else if (num === 11) {
      phaseName.textContent = 'Churned Mud Runoff';
      btnHint.hidden = true;
      hudReadout11.hidden = false;
      hudReadout11.classList.remove('hidden');
      audio.setSluiceFlow(0.26);
      audio.setRainIntensity(0.48, 3200);
      if (skipIntro) { MP.Phase11.reset(p11); p11.mode = 'playing'; audio.init(); }
      else if (p11.mode === 'intro') introOverlay11.hidden = false;
      updatePhase11Whisper();
    } else if (num === 12) {
      phaseName.textContent = 'Interlocking Cogwheels';
      btnHint.hidden = true;
      hudReadout12.hidden = false;
      hudReadout12.classList.remove('hidden');
      audio.setSluiceFlow(0);
      audio.setRainIntensity(0.28, 2500);
      if (skipIntro) { MP.Phase12.reset(p12); p12.mode = 'playing'; audio.init(); }
      else if (p12.mode === 'intro') introOverlay12.hidden = false;
      updatePhase12Whisper();
    } else if (num === 13) {
      phaseName.textContent = 'The Flood Wall Breach';
      btnHint.hidden = true;
      hudReadout13.hidden = false;
      hudReadout13.classList.remove('hidden');
      audio.setSluiceFlow(0.6);
      audio.setRainIntensity(0.64, 3800);
      if (skipIntro) { MP.Phase13.reset(p13); p13.mode = 'playing'; audio.init(); }
      else if (p13.mode === 'intro') introOverlay13.hidden = false;
      updatePhase13Whisper();
    } else if (num === 14) {
      phaseName.textContent = 'Alignment of the Serpent';
      btnHint.hidden = true;
      hudReadout14.hidden = false;
      hudReadout14.classList.remove('hidden');
      audio.setSluiceFlow(0.32);
      audio.setRainIntensity(0.42, 2900);
      if (skipIntro) { MP.Phase14.reset(p14); p14.mode = 'playing'; audio.init(); }
      else if (p14.mode === 'intro') introOverlay14.hidden = false;
      updatePhase14Whisper();
    } else if (num === 15) {
      phaseName.textContent = 'Mid-Storm Celestial Beam';
      btnHint.hidden = true;
      hudReadout15.hidden = false;
      hudReadout15.classList.remove('hidden');
      audio.setSluiceFlow(0.25);
      audio.setRainIntensity(0.58, 3600);
      if (skipIntro) { MP.Phase15.reset(p15); p15.mode = 'playing'; audio.init(); }
      else if (p15.mode === 'intro') introOverlay15.hidden = false;
      updatePhase15Whisper();
    } else if (num === 16) {
      phaseName.textContent = 'The Great Water Wheel';
      btnHint.hidden = true;
      hudReadout16.hidden = false;
      hudReadout16.classList.remove('hidden');
      audio.setSluiceFlow(0.55);
      audio.setRainIntensity(0.46, 3100);
      if (skipIntro) { MP.Phase16.reset(p16); p16.mode = 'playing'; audio.init(); }
      else if (p16.mode === 'intro') introOverlay16.hidden = false;
      updatePhase16Whisper();
    } else if (num === 17) {
      phaseName.textContent = 'Torrential Flash Flood';
      btnHint.hidden = true;
      hudReadout17.hidden = false;
      hudReadout17.classList.remove('hidden');
      audio.setSluiceFlow(0.85);
      audio.setRainIntensity(0.75, 4200);
      if (skipIntro) { MP.Phase17.reset(p17, layout17); p17.mode = 'playing'; audio.init(); }
      else if (p17.mode === 'intro') introOverlay17.hidden = false;
      updatePhase17Whisper();
    } else if (num === 18) {
      phaseName.textContent = 'Quadruple Constellation Mask';
      btnHint.hidden = true;
      hudReadout18.hidden = false;
      hudReadout18.classList.remove('hidden');
      audio.setSluiceFlow(0.32);
      audio.setRainIntensity(0.45, 3000);
      if (skipIntro) { MP.Phase18.reset(p18); p18.mode = 'playing'; audio.init(); }
      else if (p18.mode === 'intro') introOverlay18.hidden = false;
      updatePhase18Whisper();
    } else if (num === 19) {
      phaseName.textContent = 'The Thunder-Clap Countdown';
      btnHint.hidden = true;
      hudReadout19.hidden = false;
      hudReadout19.classList.remove('hidden');
      audio.setSluiceFlow(0.6);
      audio.setRainIntensity(0.62, 3700);
      if (skipIntro) { MP.Phase19.reset(p19, audio); p19.mode = 'playing'; audio.init(); }
      else if (p19.mode === 'intro') introOverlay19.hidden = false;
      updatePhase19Whisper();
    } else if (num === 20) {
      phaseName.textContent = 'Counter-Balance Sluices';
      btnHint.hidden = true;
      hudReadout20.hidden = false;
      hudReadout20.classList.remove('hidden');
      audio.setSluiceFlow(0.2);
      audio.setRainIntensity(0.48, 3200);
      if (skipIntro) { MP.Phase20.reset(p20); p20.mode = 'playing'; audio.init(); }
      else if (p20.mode === 'intro') introOverlay20.hidden = false;
      updatePhase20Whisper();
    } else if (num === 21) {
      phaseName.textContent = 'The Sunken Observatory';
      btnHint.hidden = true;
      hudReadout21.hidden = false;
      hudReadout21.classList.remove('hidden');
      audio.setSluiceFlow(0.45);
      audio.setRainIntensity(0.52, 3300);
      if (skipIntro) { MP.Phase21.reset(p21); p21.mode = 'playing'; audio.init(); }
      else if (p21.mode === 'intro') introOverlay21.hidden = false;
      updatePhase21Whisper();
    } else if (num === 22) {
      phaseName.textContent = 'Portal Interference';
      btnHint.hidden = true;
      hudReadout22.hidden = false;
      hudReadout22.classList.remove('hidden');
      audio.setSluiceFlow(0.2);
      audio.setRainIntensity(0.68, 3900);
      if (skipIntro) { MP.Phase22.reset(p22); p22.mode = 'playing'; audio.init(); }
      else if (p22.mode === 'intro') introOverlay22.hidden = false;
      updatePhase22Whisper();
    } else if (num === 23) {
      phaseName.textContent = 'The Grand Planisphere';
      btnHint.hidden = true;
      hudReadout23.hidden = false;
      hudReadout23.classList.remove('hidden');
      audio.setSluiceFlow(0.55);
      audio.setRainIntensity(0.88, 4600);
      if (skipIntro) { MP.Phase23.reset(p23); p23.mode = 'playing'; audio.init(); }
      else if (p23.mode === 'intro') introOverlay23.hidden = false;
      updatePhase23Whisper();
    } else if (num === 24) {
      phaseName.textContent = 'Final Constellation Lock';
      btnHint.hidden = true;
      hudReadout24.hidden = false;
      hudReadout24.classList.remove('hidden');
      audio.setSluiceFlow(0.75);
      audio.setRainIntensity(0.62, 3600);
      if (skipIntro) { MP.Phase24.reset(p24); p24.mode = 'playing'; audio.init(); }
      else if (p24.mode === 'intro') introOverlay24.hidden = false;
      updatePhase24Whisper();
    } else {
      phaseName.textContent = 'The Sky Portal Opens';
      btnHint.hidden = true;
      hudReadout25.hidden = false;
      hudReadout25.classList.remove('hidden');
      audio.setSluiceFlow(0.35);
      audio.setRainIntensity(0.5, 3400);
      if (skipIntro) { MP.Phase25.reset(p25); p25.mode = 'playing'; audio.init(); }
      else if (p25.mode === 'intro') introOverlay25.hidden = false;
      updatePhase25Whisper();
    }
  }

  // ------------------------------------------------------------------
  // Phase I Helpers & Controls
  // ------------------------------------------------------------------
  function scrambleAngles() {
    const outerSigns = Math.random() < 0.5 ? 1 : -1;
    const innerSigns = Math.random() < 0.5 ? 1 : -1;
    const outerDegOff = 58 + Math.random() * 92;
    const innerDegOff = 48 + Math.random() * 105;

    state.outerAngle = outerSigns * ((outerDegOff * Math.PI) / 180);
    state.innerAngle = innerSigns * ((innerDegOff * Math.PI) / 180);
    state.outerVel = 0;
    state.innerVel = 0;
    state.outerLocked = false;
    state.innerLocked = false;
    state.sluiceOpen = 0;
    state.celebrationTimer = 0;
    state.playElapsed = 0;
    state.completeShown = false;
    state.activeRing = 'outer';
    state.lastOuterTickIdx = Math.round(state.outerAngle / ((10 * Math.PI) / 180));
    state.lastInnerTickIdx = Math.round(state.innerAngle / ((15 * Math.PI) / 180));
    state.hintPulse = 0;
    audio.quietSluiceWater();
    audio.setRainIntensity(0.28, 2600);
    hudReadout.classList.remove('resonant');
    updateWhisperText();
  }

  function spawnRipple(x, y, maxR, alpha = 0.28, playSound = false) {
    if (state.ripples.length > 42) state.ripples.shift();
    state.ripples.push({
      x, y, r: 1.5,
      maxR: maxR || 20 + Math.random() * 28,
      age: 0,
      life: 1.35 + Math.random() * 0.9,
      alpha,
    });
    if (playSound && currentPhase === 1 && state.phase !== 'intro') {
      const pan = (x / Math.max(1, layout1.w)) * 2 - 1;
      audio.playRaindrop(pan, alpha);
    }
  }

  function hitTestRing(clientX, clientY) {
    const dx = clientX - layout1.cx;
    const dy = clientY - layout1.cy;
    const dist = Math.hypot(dx, dy);
    const R = layout1.R;
    const W = MP.WHEEL;

    if (!state.innerLocked && dist >= R * (W.innerCollarInner * 0.72) && dist <= R * (W.innerCollarOuter * 1.24)) {
      return 'inner';
    }
    if (!state.innerLocked && dist > R * W.innerCollarOuter && dist < R * 0.96) {
      const ptrA = MP.normalizeAngle(Math.atan2(dx, -dy) - state.innerAngle);
      if (Math.abs(ptrA) < 0.14) return 'inner';
    }
    if (!state.outerLocked && dist >= R * (W.innerCollarOuter * 1.05) && dist <= R * 1.15) {
      return 'outer';
    }
    if (state.outerLocked && !state.innerLocked && dist <= R * 1.06) {
      return 'inner';
    }
    return null;
  }

  function updateWhisperText() {
    if (currentPhase !== 1) return;
    if (state.outerLocked && state.innerLocked) {
      whisperHint.textContent = 'The constellation meets its reflection — the first sluice wakes';
      whisperHint.classList.add('aligned');
    } else if (state.outerLocked && !state.innerLocked) {
      whisperHint.textContent = 'Ursa Major aligned — draw the inner sightline north to the sluice';
      whisperHint.classList.add('aligned');
    } else if (!state.outerLocked && state.innerLocked) {
      whisperHint.textContent = 'Sightline anchored north — turn the outer brass wheel to align Ursa Major';
      whisperHint.classList.remove('aligned');
    } else {
      whisperHint.textContent = state.activeRing === 'inner'
        ? 'Turn the inner sightline collar north toward the sluice gate'
        : 'Spin the outer brass wheel to align Ursa Major with its water reflection';
      whisperHint.classList.remove('aligned');
    }
  }

  function updatePhase2Whisper() {
    if (currentPhase !== 2) return;
    if (p2.mode === 'complete') {
      whisperHint.textContent = 'All four terraces hold calm balance beneath the monsoon drizzle';
      whisperHint.classList.add('aligned');
    } else if (p2.allBalanced) {
      whisperHint.textContent = 'Holding calm equilibrium — keep the weirs steady...';
      whisperHint.classList.add('aligned');
    } else if (p2.overflowWarn) {
      whisperHint.textContent = 'A terrace is cresting — select its weir and crank the lever open';
      whisperHint.classList.remove('aligned');
    } else {
      const label = layout2.gates[p2.selectedGate].label;
      whisperHint.textContent = `Weir ${label} engaged — turn the heavy brass lever to balance all four basins`;
      whisperHint.classList.remove('aligned');
    }
  }

  function updatePhase3Whisper() {
    if (currentPhase !== 3) return;
    const anyJam = p3.jammed.some(Boolean);
    if (p3.mode === 'complete') {
      whisperHint.textContent = 'Storm surge drawn safely below the lip — the bronze holds';
      whisperHint.classList.add('aligned');
    } else if (anyJam) {
      whisperHint.textContent = 'Muddy silt jammed a bronze lever — click or pull it free!';
      whisperHint.classList.remove('aligned');
    } else if (p3.waterLevel <= MP.Phase3.SAFE_WATER_MAX) {
      whisperHint.textContent = 'Holding water below the lip — steady through the squall...';
      whisperHint.classList.add('aligned');
    } else if (p3.waterLevel >= MP.Phase3.LIP_TOUCH_LEVEL) {
      whisperHint.textContent = 'Muddy ripples touch the first bronze lever — throw all three open!';
      whisperHint.classList.remove('aligned');
    } else {
      whisperHint.textContent = 'Keep draining below 38% to clear the storm surge warning';
      whisperHint.classList.remove('aligned');
    }
  }

  function updateHUD3() {
    const pct = Math.round(p3.waterLevel * 100);
    const hold = Math.round((p3.safeHoldTimer / MP.Phase3.SAFE_HOLD_SEC) * 100);
    depthPct.textContent = `${pct}%`;
    holdPct.textContent = p3.mode === 'complete' ? 'SAFE' : `${hold}%`;
    const touching = p3.waterLevel >= MP.Phase3.LIP_TOUCH_LEVEL;
    const safe = p3.waterLevel <= MP.Phase3.SAFE_WATER_MAX || p3.mode === 'complete';
    lipBadge.textContent = safe ? 'SAFE' : (touching ? 'LIP TOUCH' : 'RECEDING');
    lipBadge.classList.toggle('warn', !safe && touching);
    lipBadge.classList.toggle('safe', safe);
    hudReadout3.classList.toggle('resonant', safe);
    updatePhase3Whisper();
  }

  function updatePhase4Whisper() {
    if (currentPhase !== 4) return;
    if (p4.maskLocked && p4.axisLocked) {
      whisperHint.textContent = 'Cygnus locks into place — starlight rises through the bronze mask';
      whisperHint.classList.add('aligned');
    } else if (p4.maskLocked && !p4.axisLocked) {
      whisperHint.textContent = 'Bronze mask aligned — rotate the gilded axis to lock Deneb and Albireo';
      whisperHint.classList.add('aligned');
    } else if (!p4.maskLocked && p4.axisLocked) {
      whisperHint.textContent = 'Swan axis anchored — spin the perforated mask until underwater lines align';
      whisperHint.classList.remove('aligned');
    } else {
      whisperHint.textContent = p4.activeRing === 'axis'
        ? 'Align the gilded Swan axis north-to-south'
        : 'Spin the perforated bronze mask to reveal underwater Cygnus';
      whisperHint.classList.remove('aligned');
    }
  }

  function updateHUD4() {
    const mDeg = Math.round((Math.abs(MP.normalizeAngle(p4.maskAngle)) * 180) / Math.PI);
    const aDeg = Math.round((Math.abs(MP.normalizeAngle(p4.axisAngle)) * 180) / Math.PI);
    maskDeg.textContent = p4.maskLocked ? 'LOCK' : `${mDeg}°`;
    axisDeg.textContent = p4.axisLocked ? 'LOCK' : `${aDeg}°`;
    statusMask.classList.toggle('locked', p4.maskLocked);
    statusMask.classList.toggle('active', p4.activeRing === 'mask' && !p4.maskLocked);
    statusAxis.classList.toggle('locked', p4.axisLocked);
    statusAxis.classList.toggle('active', p4.activeRing === 'axis' && !p4.axisLocked);
    hudReadout4.classList.toggle('resonant', p4.maskLocked && p4.axisLocked);
    const lit = p4.maskLocked ? 7 : Math.floor(MP.clamp(1 - mDeg / 78, 0, 1) * 7);
    for (let i = 0; i < cygPips.length; i++) {
      cygPips[i].classList.toggle('lit', p4.maskLocked || i < lit);
    }
    updatePhase4Whisper();
  }

  function updatePhase5Whisper() {
    if (currentPhase !== 5) return;
    if (p5.mode === 'opening' || p5.mode === 'complete') {
      whisperHint.textContent = 'Cyan starlight opens above the pagoda — the first sluice is locked';
      whisperHint.classList.add('aligned');
    } else if (p5.bolts[0] && p5.bolts[1]) {
      whisperHint.textContent = 'Both bolts seated — turn the central brass wheel to ignite the vortex';
      whisperHint.classList.add('aligned');
    } else {
      whisperHint.textContent = 'Lock both heavy sluice bolts inward to awaken the faint vortex overhead';
      whisperHint.classList.remove('aligned');
    }
  }

  function updateHUD5() {
    boltPip0.classList.toggle('balanced', p5.bolts[0]);
    boltPip1.classList.toggle('balanced', p5.bolts[1]);
    portalPct.textContent = p5.mode === 'complete' ? 'OPEN' : `${Math.round(p5.ignition * 100)}%`;
    hudReadout5.classList.toggle('resonant', p5.ignition >= 0.99 || p5.mode === 'complete');
    updatePhase5Whisper();
  }

  function updatePhase6Whisper() {
    if (currentPhase !== 6) return;
    if (p6.mode === 'opening' || p6.mode === 'complete') {
      whisperHint.textContent = 'Both split star wheels reunite — the three-tiered cascade harmonizes';
      whisperHint.classList.add('aligned');
    } else if (!p6.linked) {
      whisperHint.textContent = 'Gear clutch FREE — dial West and East halves independently, then re-LINK';
      whisperHint.classList.remove('aligned');
    } else {
      whisperHint.textContent = 'Ancient bronze gear LINKED — wheels counter-rotate; click clutch to split';
      whisperHint.classList.remove('aligned');
    }
  }

  function updateHUD6() {
    const aDeg = Math.round((Math.abs(MP.normalizeAngle(p6.angleA)) * 180) / Math.PI);
    const bDeg = Math.round((Math.abs(MP.normalizeAngle(p6.angleB)) * 180) / Math.PI);
    wheelADeg.textContent = aDeg <= 4 ? 'LOCK' : `${aDeg}°`;
    wheelBDeg.textContent = bDeg <= 4 ? 'LOCK' : `${bDeg}°`;
    statusWheelA.classList.toggle('locked', aDeg <= 4);
    statusWheelB.classList.toggle('locked', bDeg <= 4);
    btnClutchHud.textContent = p6.linked ? 'LINK' : 'FREE';
    btnClutchHud.classList.toggle('active', p6.linked);
    hudReadout6.classList.toggle('resonant', aDeg <= 4 && bDeg <= 4 && p6.linked);
    updatePhase6Whisper();
  }

  function updatePhase7Whisper() {
    if (currentPhase !== 7) return;
    if (p7.mode === 'won') {
      whisperHint.textContent = 'The surge breaks — the lowest bronze crank wheel gleams again';
      whisperHint.classList.add('aligned');
    } else if (p7.mode === 'failed') {
      whisperHint.textContent = 'The ten-second surge crested over the stone terrace';
      whisperHint.classList.remove('aligned');
    } else if (p7.relief[0] && p7.relief[1]) {
      whisperHint.textContent = 'Both reliefs open — crank the submerged wheel hard below 35%!';
      whisperHint.classList.add('aligned');
    } else {
      whisperHint.textContent = 'Open Relief L & R and spin the submerged wheel before 0.0s!';
      whisperHint.classList.remove('aligned');
    }
  }

  function updateHUD7() {
    surgeTimerBadge.textContent = `${p7.timeLeft.toFixed(1)}s`;
    surgeTimerBadge.classList.toggle('warn', p7.mode === 'playing' && p7.timeLeft < 5.0);
    surgeTimerBadge.classList.toggle('safe', p7.mode === 'won');
    surgeDepthPct.textContent = `${Math.round(p7.surgeDepth * 100)}%`;
    hudReadout7.classList.toggle('resonant', p7.mode === 'won');
    updatePhase7Whisper();
  }

  function updatePhase8Whisper() {
    if (currentPhase !== 8) return;
    if (p8.mode === 'won') {
      whisperHint.textContent = 'Muddy runoff flushed clean — the star alignment burns overhead';
      whisperHint.classList.add('aligned');
    } else if (p8.mode === 'failed') {
      whisperHint.textContent = 'Muddy runoff clouded the stars above the swirling surface';
      whisperHint.classList.remove('aligned');
    } else if (p8.surfacing) {
      whisperHint.textContent = 'Gulping air at the rain-pocked surface...';
      whisperHint.classList.add('aligned');
    } else if (p8.breath < 0.3) {
      whisperHint.textContent = 'Low breath — press SPACE or click AIR to surface!';
      whisperHint.classList.remove('aligned');
    } else {
      whisperHint.textContent = 'Turn the drowned bronze lever to 100% before runoff clouds the stars';
      whisperHint.classList.remove('aligned');
    }
  }

  function updateHUD8() {
    clarityPct.textContent = `${Math.round(p8.clarity * 100)}%`;
    breathPct.textContent = `${Math.round(p8.breath * 100)}%`;
    hudReadout8.classList.toggle('resonant', p8.mode === 'won');
    updatePhase8Whisper();
  }

  function updatePhase9Whisper() {
    if (currentPhase !== 9) return;
    if (p9.mode === 'opening' || p9.mode === 'complete') {
      whisperHint.textContent = 'The Great Hunter stands awake — Orion burns across the rain';
      whisperHint.classList.add('aligned');
    } else {
      whisperHint.textContent = 'Spin West (A/D) & East (←/→) bronze rings together to lock Orion';
      whisperHint.classList.remove('aligned');
    }
  }

  function updateHUD9() {
    const dL = Math.round((Math.abs(MP.normalizeAngle(p9.angleL)) * 180) / Math.PI);
    const dR = Math.round((Math.abs(MP.normalizeAngle(p9.angleR)) * 180) / Math.PI);
    hunterLDeg.textContent = dL <= 4 ? 'LOCK' : `${dL}°`;
    hunterRDeg.textContent = dR <= 4 ? 'LOCK' : `${dR}°`;
    statusHunterL.classList.toggle('locked', dL <= 4);
    statusHunterR.classList.toggle('locked', dR <= 4);
    hudReadout9.classList.toggle('resonant', dL <= 4 && dR <= 4);
    updatePhase9Whisper();
  }

  function updatePhase10Whisper() {
    if (currentPhase !== 10) return;
    if (p10.mode === 'complete') {
      whisperHint.textContent = 'Mud washed free — the submerged mechanism gleams and turns again';
      whisperHint.classList.add('aligned');
    } else if (p10.mode === 'rushing') {
      whisperHint.textContent = 'Floodwater roars down the spillway, clearing the sunken bronze...';
      whisperHint.classList.add('aligned');
    } else if (!p10.pinRemoved) {
      whisperHint.textContent = 'Remove safety PIN 1 to arm the upper emergency lever';
      whisperHint.classList.remove('aligned');
    } else {
      whisperHint.textContent = 'Pull the heavy crimson lever all the way down to release the spillway!';
      whisperHint.classList.remove('aligned');
    }
  }

  function updateHUD10() {
    p10LeverPct.textContent = `${Math.round(p10.leverVal * 100)}%`;
    p10CleanPct.textContent = `${Math.round(p10.rushProgress * 100)}%`;
    hudReadout10.classList.toggle('resonant', p10.mode === 'rushing' || p10.mode === 'complete');
    updatePhase10Whisper();
  }

  function updatePhase11Whisper() {
    if (currentPhase !== 11) return;
    whisperHint.textContent = p11.mode === 'complete'
      ? 'All three submerged markers found by acoustic brass clicker'
      : 'Sweep wheel & listen for fast high chimes — press SPACE / PING to lock';
    whisperHint.classList.toggle('aligned', p11.mode === 'complete');
  }

  function updateHUD11() {
    p11.locked.forEach((ok, i) => mPips[i].classList.toggle('balanced', ok));
    const { dist, idx } = MP.Phase11.closestUnlockedDist(p11);
    const sig = idx === -1 ? 100 : Math.round(MP.clamp(1 - dist / (Math.PI * 0.55), 0, 1) * 100);
    p11SignalPct.textContent = p11.mode === 'complete' ? 'LOCK' : `${sig}%`;
    hudReadout11.classList.toggle('resonant', p11.mode === 'complete');
    updatePhase11Whisper();
  }

  function updatePhase12Whisper() {
    if (currentPhase !== 12) return;
    whisperHint.textContent = p12.mode === 'complete'
      ? 'Center wheel and outer terrace ring aligned at north'
      : 'Turning one wheel spins the other in reverse — counter-rotate both to 0°';
    whisperHint.classList.toggle('aligned', p12.mode === 'complete');
  }

  function updateHUD12() {
    const cD = Math.round((Math.abs(MP.normalizeAngle(p12.angleC)) * 180) / Math.PI);
    const oD = Math.round((Math.abs(MP.normalizeAngle(p12.angleO)) * 180) / Math.PI);
    c12Deg.textContent = cD <= 4 ? 'LOCK' : `${cD}°`;
    o12Deg.textContent = oD <= 4 ? 'LOCK' : `${oD}°`;
    statusC12.classList.toggle('locked', cD <= 4);
    statusO12.classList.toggle('locked', oD <= 4);
    hudReadout12.classList.toggle('resonant', p12.mode === 'complete');
    updatePhase12Whisper();
  }

  function updatePhase13Whisper() {
    if (currentPhase !== 13) return;
    whisperHint.textContent = p13.mode === 'won'
      ? 'All three mid-tier breach levers sealed with seconds to spare'
      : (p13.mode === 'failed' ? 'Water crested over the stone stairs — try again' : 'Throw Levers I, II & III (click or keys 1–3) before water crests!');
    whisperHint.classList.toggle('aligned', p13.mode === 'won');
  }

  function updateHUD13() {
    p13Timer.textContent = `${p13.timeLeft.toFixed(1)}s`;
    p13Timer.classList.toggle('warn', p13.mode === 'playing' && p13.timeLeft < 6);
    p13Timer.classList.toggle('safe', p13.mode === 'won');
    p13Depth.textContent = `${Math.round(p13.waterLevel * 100)}%`;
    hudReadout13.classList.toggle('resonant', p13.mode === 'won');
    updatePhase13Whisper();
  }

  function updatePhase14Whisper() {
    if (currentPhase !== 14) return;
    whisperHint.textContent = p14.mode === 'complete'
      ? 'Serpens glows unbroken across all three flooded paddy steps'
      : 'Slide each flooded paddy step left/right to join the winding Serpent';
    whisperHint.classList.toggle('aligned', p14.mode === 'complete');
  }

  function updateHUD14() {
    p14.offsets.forEach((o, i) => sPips[i].classList.toggle('balanced', Math.abs(o) < MP.Phase14.ALIGN_TOL));
    hudReadout14.classList.toggle('resonant', p14.mode === 'complete');
    updatePhase14Whisper();
  }

  function updatePhase15Whisper() {
    if (currentPhase !== 15) return;
    whisperHint.textContent = p15.mode === 'complete'
      ? 'A radiant cosmic beam pierces the pouring monsoon cloudburst'
      : 'Align all three focusing rings straight north to ignite the sky beam';
    whisperHint.classList.toggle('aligned', p15.mode === 'complete');
  }

  function updateHUD15() {
    p15.locked.forEach((ok, i) => bPips[i].classList.toggle('balanced', ok));
    p15BeamPct.textContent = `${Math.round(p15.beamPower * 100)}%`;
    hudReadout15.classList.toggle('resonant', p15.mode === 'complete');
    updatePhase15Whisper();
  }

  function updatePhase16Whisper() {
    if (currentPhase !== 16) return;
    whisperHint.textContent = p16.mode === 'complete'
      ? 'All three shifting terrace masks locked in harmony'
      : 'Scramble between Levers I–III (keys 1–3) as the glowing mask aligns!';
    whisperHint.classList.toggle('aligned', p16.mode === 'complete');
  }

  function updateHUD16() {
    p16.locked.forEach((ok, i) => wPips[i].classList.toggle('balanced', ok));
    hudReadout16.classList.toggle('resonant', p16.mode === 'complete');
    updatePhase16Whisper();
  }

  function updatePhase17Whisper() {
    if (currentPhase !== 17) return;
    whisperHint.textContent = p17.mode === 'complete'
      ? 'Flood receded — the bottom two terrace tiers breathe again'
      : 'Step across slippery stone platforms (1–3 / click / ←→) above the floodline';
    whisperHint.classList.toggle('aligned', p17.mode === 'complete');
  }

  function updateHUD17() {
    p17.pins.forEach((ok, i) => fPips[i].classList.toggle('balanced', ok));
    hudReadout17.classList.toggle('resonant', p17.mode === 'complete');
    updatePhase17Whisper();
  }

  function updatePhase18Whisper() {
    if (currentPhase !== 18) return;
    whisperHint.textContent = p18.mode === 'complete'
      ? 'Four concentric bronze rings aligned — the emerald basin calms'
      : 'Align all four brass rings north (drag / 1–4 / ←→) before foam climbs';
    whisperHint.classList.toggle('aligned', p18.mode === 'complete');
  }

  function updateHUD18() {
    p18.locked.forEach((ok, i) => qPips[i].classList.toggle('balanced', ok));
    hudReadout18.classList.toggle('resonant', p18.mode === 'complete');
    updatePhase18Whisper();
  }

  function updatePhase19Whisper() {
    if (currentPhase !== 19) return;
    whisperHint.textContent = p19.mode === 'won'
      ? 'Stepwell saved — master valves opened between thunder-claps'
      : (p19.mode === 'failed' ? 'Water reached the master valves — try again' : 'Pull Valves I, II & III (click or 1–3) before 0.0s!');
    whisperHint.classList.toggle('aligned', p19.mode === 'won');
  }

  function updateHUD19() {
    p19Timer.textContent = `${p19.timeLeft.toFixed(1)}s`;
    p19Timer.classList.toggle('warn', p19.mode === 'playing' && p19.timeLeft < 5.0);
    p19Timer.classList.toggle('safe', p19.mode === 'won');
    p19Depth.textContent = `${Math.round(p19.waterLevel * 100)}%`;
    hudReadout19.classList.toggle('resonant', p19.mode === 'won');
    updatePhase19Whisper();
  }

  function updatePhase20Whisper() {
    if (currentPhase !== 20) return;
    whisperHint.textContent = p20.mode === 'won'
      ? 'Upper & middle terraces balanced — all 20 phases complete!'
      : 'Balance Upper (1) & Middle (2) sluices so Middle stays below overflow';
    whisperHint.classList.toggle('aligned', p20.mode === 'won');
  }

  function updateHUD20() {
    p20Timer.textContent = `${p20.timeLeft.toFixed(1)}s`;
    p20Timer.classList.toggle('warn', p20.mode === 'playing' && p20.timeLeft < 6.0);
    p20Timer.classList.toggle('safe', p20.mode === 'won');
    p20Levels.textContent = `${Math.round(p20.levels[0] * 100)}/${Math.round(p20.levels[1] * 100)}`;
    hudReadout20.classList.toggle('resonant', p20.mode === 'won');
    updatePhase20Whisper();
  }

  function updatePhase21Whisper() {
    if (currentPhase !== 21) return;
    whisperHint.textContent = p21.mode === 'complete'
      ? 'All three submerged observatory levers unlocked from above'
      : 'Pry wooden poles I–III (click repeatedly or 1–3) through churning rainwater';
    whisperHint.classList.toggle('aligned', p21.mode === 'complete');
  }

  function updateHUD21() {
    p21.poles.forEach((p, i) => p21Pips[i].classList.toggle('balanced', p >= 1));
    hudReadout21.classList.toggle('resonant', p21.mode === 'complete');
    updatePhase21Whisper();
  }

  function updatePhase22Whisper() {
    if (currentPhase !== 22) return;
    whisperHint.textContent = p22.mode === 'complete'
      ? 'Fractured star masks stabilized — the celestial portal holds steady'
      : 'Align all three fractured shards north (drag / 1–3 / ←→) against storm gusts';
    whisperHint.classList.toggle('aligned', p22.mode === 'complete');
  }

  function updateHUD22() {
    p22.locked.forEach((ok, i) => p22Pips[i].classList.toggle('balanced', ok));
    p22StabPct.textContent = `${Math.round(p22.stability * 100)}%`;
    hudReadout22.classList.toggle('resonant', p22.mode === 'complete');
    updatePhase22Whisper();
  }

  function updatePhase23Whisper() {
    if (currentPhase !== 23) return;
    whisperHint.textContent = p23.mode === 'complete'
      ? 'All twenty-eight brass masks aligned — the hillside astrolabe shines as one'
      : 'Align all four master astrolabe rings north (drag / 1–4 / ←→) through the monsoon';
    whisperHint.classList.toggle('aligned', p23.mode === 'complete');
  }

  function updateHUD23() {
    p23.locked.forEach((ok, i) => p23Pips[i].classList.toggle('balanced', ok));
    p23HarmonyPct.textContent = `${Math.round(p23.harmony * 100)}%`;
    hudReadout23.classList.toggle('resonant', p23.mode === 'complete');
    updatePhase23Whisper();
  }

  function updatePhase24Whisper() {
    if (currentPhase !== 24) return;
    whisperHint.textContent = p24.mode === 'complete'
      ? 'Every tier aligned — glowing constellations burn through open emergency sluices'
      : 'Lock all four constellation tiers north (drag / 1–4 / ←→) through deep floodwater';
    whisperHint.classList.toggle('aligned', p24.mode === 'complete');
  }

  function updateHUD24() {
    p24.locked.forEach((ok, i) => p24Pips[i].classList.toggle('balanced', ok));
    p24SluicePct.textContent = `${Math.round(p24.sluicePower * 100)}%`;
    hudReadout24.classList.toggle('resonant', p24.mode === 'complete');
    updatePhase24Whisper();
  }

  function updatePhase25Whisper() {
    if (currentPhase !== 25) return;
    whisperHint.textContent = p25.mode === 'complete'
      ? 'The sky portal opens — floodwater ascends into the clouds in starlight'
      : 'Align all three celestial conduit rings north (drag / 1–3 / ←→) to open the vortex';
    whisperHint.classList.toggle('aligned', p25.mode === 'complete');
  }

  function updateHUD25() {
    p25.locked.forEach((ok, i) => p25Pips[i].classList.toggle('balanced', ok));
    p25AscentPct.textContent = `${Math.round(p25.ascent * 100)}%`;
    hudReadout25.classList.toggle('resonant', p25.mode === 'complete');
    updatePhase25Whisper();
  }

  function syncWeirButtons() {
    weirBtns.forEach((btn, i) => btn.classList.toggle('active', p2.selectedGate === i));
  }

  function selectGate(idx) {
    if (idx < 0 || idx > 2) return;
    p2.selectedGate = idx;
    p2.hasInteracted = true;
    audio.init();
    audio.playClutchSelect();
    syncWeirButtons();
    updatePhase2Whisper();
  }

  function updateHUD1() {
    const outErrDeg = Math.round((Math.abs(MP.normalizeAngle(state.outerAngle)) * 180) / Math.PI);
    const inErrDeg = Math.round((Math.abs(MP.normalizeAngle(state.innerAngle)) * 180) / Math.PI);
    outerDeg.textContent = state.outerLocked ? 'LOCK' : `${outErrDeg}°`;
    innerDeg.textContent = state.innerLocked ? 'LOCK' : `${inErrDeg}°`;

    statusOuter.classList.toggle('locked', state.outerLocked);
    statusOuter.classList.toggle('active', state.activeRing === 'outer' && !state.outerLocked);
    statusInner.classList.toggle('locked', state.innerLocked);
    statusInner.classList.toggle('active', state.activeRing === 'inner' && !state.innerLocked);

    const closeness = state.outerLocked ? 7 : Math.floor(MP.clamp(1 - outErrDeg / 78, 0, 1) * 7);
    for (let i = 0; i < ursaPips.length; i++) {
      ursaPips[i].classList.toggle('lit', state.outerLocked || i < closeness);
    }
  }

  function updateHUD2() {
    for (let i = 0; i < 4; i++) {
      const lv = p2.levels[i];
      const pip = terracePips[i];
      pip.classList.remove('balanced', 'rising', 'high');
      if (lv >= 0.88) pip.classList.add('high');
      else if (lv >= MP.Phase2.TARGET_MIN && lv <= MP.Phase2.TARGET_MAX) pip.classList.add('balanced');
      else if (lv > MP.Phase2.TARGET_MAX) pip.classList.add('rising');
    }
    const pct = Math.round((p2.equilibriumTimer / MP.Phase2.EQUILIBRIUM_HOLD_SEC) * 100);
    eqPct.textContent = p2.mode === 'complete' ? 'CALM' : `${pct}%`;
    hudReadout2.classList.toggle('resonant', p2.allBalanced || p2.mode === 'complete');
    updatePhase2Whisper();
  }

  // ------------------------------------------------------------------
  // Pointer, Wheel & Keyboard Input
  // ------------------------------------------------------------------
  function onPointerDown(e) {
    audio.init();
    if (currentPhase === 25) {
      if (p25.mode !== 'playing') return;
      const ri = MP.Phase25.hitTest(p25, layout25, e.clientX, e.clientY);
      if (ri !== -1) {
        p25.dragIdx = ri;
        p25.active = ri;
        p25.dragLastAng = Math.atan2(e.clientY - layout25.cy, e.clientX - layout25.cx);
        canvas.setPointerCapture(e.pointerId);
        canvas.style.cursor = 'grabbing';
      }
      return;
    }

    if (currentPhase === 24) {
      if (p24.mode !== 'playing') return;
      const ri = MP.Phase24.hitTest(p24, layout24, e.clientX, e.clientY);
      if (ri !== -1) {
        p24.dragIdx = ri;
        p24.active = ri;
        p24.dragLastAng = Math.atan2(e.clientY - layout24.cy, e.clientX - layout24.cx);
        canvas.setPointerCapture(e.pointerId);
        canvas.style.cursor = 'grabbing';
      }
      return;
    }

    if (currentPhase === 23) {
      if (p23.mode !== 'playing') return;
      const ri = MP.Phase23.hitTest(p23, layout23, e.clientX, e.clientY);
      if (ri !== -1) {
        p23.dragIdx = ri;
        p23.active = ri;
        p23.dragLastAng = Math.atan2(e.clientY - layout23.cy, e.clientX - layout23.cx);
        canvas.setPointerCapture(e.pointerId);
        canvas.style.cursor = 'grabbing';
      }
      return;
    }

    if (currentPhase === 22) {
      if (p22.mode !== 'playing') return;
      const ri = MP.Phase22.hitTest(p22, layout22, e.clientX, e.clientY);
      if (ri !== -1) {
        p22.dragIdx = ri; p22.active = ri;
        p22.dragLastAng = Math.atan2(e.clientY - layout22.cy, e.clientX - layout22.cx);
        canvas.setPointerCapture(e.pointerId); canvas.style.cursor = 'grabbing';
      }
      return;
    }

    if (currentPhase === 21) {
      if (p21.mode !== 'playing') return;
      const idx = MP.Phase21.hitTest(layout21, e.clientX, e.clientY);
      if (idx !== -1) MP.Phase21.pryPole(p21, idx, audio);
      return;
    }

    if (currentPhase === 20) {
      if (p20.mode !== 'playing') return;
      const idx = MP.Phase20.hitTest(layout20, e.clientX, e.clientY);
      if (idx !== -1) MP.Phase20.toggleSluice(p20, idx, audio);
      return;
    }

    if (currentPhase === 19) {
      if (p19.mode !== 'playing') return;
      const idx = MP.Phase19.hitTest(layout19, e.clientX, e.clientY);
      if (idx !== -1) MP.Phase19.pullValve(p19, idx, audio);
      return;
    }

    if (currentPhase === 18) {
      if (p18.mode !== 'playing') return;
      const ri = MP.Phase18.hitTest(p18, layout18, e.clientX, e.clientY);
      if (ri !== -1) {
        p18.dragRing = ri; p18.activeRing = ri; p18.vels[ri] = 0;
        p18.dragLastAng = Math.atan2(e.clientY - layout18.cy, e.clientX - layout18.cx);
        canvas.setPointerCapture(e.pointerId); canvas.style.cursor = 'grabbing';
      }
      return;
    }

    if (currentPhase === 17) {
      if (p17.mode !== 'playing') return;
      const idx = MP.Phase17.hitTest(layout17, e.clientX, e.clientY);
      if (idx !== -1) MP.Phase17.moveToPlatform(p17, idx, audio);
      return;
    }

    if (currentPhase === 16) {
      if (p16.mode !== 'playing') return;
      const idx = MP.Phase16.hitTest(layout16, e.clientX, e.clientY);
      if (idx !== -1) MP.Phase16.triggerLever(p16, idx, audio);
      return;
    }

    if (currentPhase === 15) {
      if (p15.mode !== 'playing') return;
      const ri = MP.Phase15.hitTest(p15, layout15, e.clientX, e.clientY);
      if (ri !== -1) {
        p15.dragRing = ri; p15.activeRing = ri; p15.vels[ri] = 0;
        p15.dragLastAng = Math.atan2((e.clientY - layout15.cy) / 0.58, (e.clientX - layout15.cx) / 1.18);
        canvas.setPointerCapture(e.pointerId); canvas.style.cursor = 'grabbing';
      }
      return;
    }

    if (currentPhase === 14) {
      if (p14.mode !== 'playing') return;
      const si = MP.Phase14.hitTest(layout14, e.clientX, e.clientY);
      if (si !== -1) {
        p14.dragStep = si; p14.activeStep = si;
        p14.dragStartX = e.clientX; p14.dragStartOff = p14.offsets[si];
        canvas.setPointerCapture(e.pointerId); canvas.style.cursor = 'grabbing';
      }
      return;
    }

    if (currentPhase === 13) {
      if (p13.mode !== 'playing') return;
      const idx = MP.Phase13.hitTest(layout13, e.clientX, e.clientY);
      if (idx !== -1) {
        MP.Phase13.pullLever(p13, idx, 1.0, audio); // crisp one-click emergency slam!
        p13.dragIdx = idx;
      }
      return;
    }

    if (currentPhase === 12) {
      if (p12.mode !== 'playing') return;
      const hit = MP.Phase12.hitTest(layout12, e.clientX, e.clientY);
      if (!hit) return;
      p12.dragRing = hit; p12.activeRing = hit; p12.velC = 0; p12.velO = 0;
      p12.dragLastAng = Math.atan2(e.clientY - layout12.cy, e.clientX - layout12.cx);
      canvas.setPointerCapture(e.pointerId); canvas.style.cursor = 'grabbing';
      return;
    }

    if (currentPhase === 11) {
      if (p11.mode !== 'playing') return;
      const hit = MP.Phase11.hitTest(layout11, e.clientX, e.clientY);
      if (hit === 'ping') { MP.Phase11.triggerPing(p11, audio); return; }
      if (hit === 'wheel') {
        p11.drag = true; p11.vel = 0;
        p11.dragLastAng = Math.atan2(e.clientY - layout11.cy, e.clientX - layout11.cx);
        canvas.setPointerCapture(e.pointerId); canvas.style.cursor = 'grabbing';
      }
      return;
    }

    if (currentPhase === 10) {
      if (p10.mode !== 'playing') return;
      const hit = MP.Phase10.hitTest(p10, layout10, e.clientX, e.clientY);
      if (hit === 'pin') {
        MP.Phase10.removePin(p10, audio);
        updateHUD10();
        return;
      }
      if (hit === 'lever' && p10.pinRemoved) {
        p10.leverDrag = true;
        p10.dragStartY = e.clientY;
        p10.dragStartVal = p10.leverVal;
        canvas.setPointerCapture(e.pointerId);
        canvas.style.cursor = 'grabbing';
      }
      return;
    }

    if (currentPhase === 9) {
      if (p9.mode !== 'playing') return;
      const hit = MP.Phase9.hitTest(layout9, e.clientX, e.clientY);
      if (!hit) return;
      const center = hit === 'L' ? layout9.left : layout9.right;
      const ang = Math.atan2(e.clientY - center.y, e.clientX - center.x);
      p9Pointers.set(e.pointerId, { ring: hit, lastAng: ang });
      if (hit === 'L') { p9.dragL = true; p9.velL = 0; }
      else { p9.dragR = true; p9.velR = 0; }
      canvas.setPointerCapture(e.pointerId);
      canvas.style.cursor = 'grabbing';
      return;
    }

    if (currentPhase === 8) {
      if (p8.mode !== 'playing') return;
      const hit = MP.Phase8.hitTest(layout8, e.clientX, e.clientY);
      if (hit === 'air') {
        MP.Phase8.kickSurface(p8, audio);
        return;
      }
      if (hit === 'lever' && !p8.surfacing) {
        p8.leverDrag = true;
        p8.dragStartX = e.clientX;
        p8.dragStartY = e.clientY;
        p8.dragStartVal = p8.leverVal;
        canvas.setPointerCapture(e.pointerId);
        canvas.style.cursor = 'grabbing';
      }
      return;
    }

    if (currentPhase === 7) {
      if (p7.mode !== 'playing') return;
      const hit = MP.Phase7.hitTest(layout7, e.clientX, e.clientY);
      if (hit === 'relief0') {
        MP.Phase7.openRelief(p7, 0, audio);
        return;
      }
      if (hit === 'relief1') {
        MP.Phase7.openRelief(p7, 1, audio);
        return;
      }
      if (hit === 'wheel') {
        p7.wheelDrag = true;
        p7.wheelVel = 0;
        p7.wheelLastAng = Math.atan2(e.clientY - layout7.wheelY, e.clientX - layout7.cx);
        canvas.setPointerCapture(e.pointerId);
        canvas.style.cursor = 'grabbing';
      }
      return;
    }

    if (currentPhase === 6) {
      if (p6.mode !== 'playing') return;
      const hit = MP.Phase6.hitTest(layout6, e.clientX, e.clientY);
      if (hit === 'clutch') {
        MP.Phase6.toggleClutch(p6, audio);
        updateHUD6();
        return;
      }
      if (hit === 'A' || hit === 'B') {
        p6.dragWheel = hit;
        p6.activeWheel = hit;
        p6.hasInteracted = true;
        const w = hit === 'A' ? layout6.wheelA : layout6.wheelB;
        p6.dragLastAngle = Math.atan2(e.clientY - w.y, e.clientX - w.x);
        p6.velA = 0;
        p6.velB = 0;
        canvas.setPointerCapture(e.pointerId);
        canvas.style.cursor = 'grabbing';
      }
      return;
    }

    if (currentPhase === 5) {
      if (p5.mode !== 'playing') return;
      const bi = MP.Phase5.hitTestBolt(p5, layout5, e.clientX, e.clientY);
      if (bi !== -1) {
        MP.Phase5.lockBolt(p5, bi, audio);
        updateHUD5();
        return;
      }
      if (MP.Phase5.hitTestWheel(layout5, e.clientX, e.clientY)) {
        p5.wheelDrag = true;
        p5.wheelVel = 0;
        p5.wheelLastAng = Math.atan2(e.clientY - layout5.wheelY, e.clientX - layout5.cx);
        canvas.setPointerCapture(e.pointerId);
        canvas.style.cursor = 'grabbing';
      }
      return;
    }

    if (currentPhase === 4) {
      if (p4.mode !== 'playing') return;
      const ring = MP.Phase4.hitTestRing(p4, layout4, e.clientX, e.clientY);
      if (!ring) return;
      p4.dragRing = ring;
      p4.activeRing = ring;
      p4.hasDragged = true;
      p4.dragLastAngle = Math.atan2(e.clientY - layout4.cy, e.clientX - layout4.cx);
      if (ring === 'mask') p4.maskVel = 0;
      else p4.axisVel = 0;
      canvas.setPointerCapture(e.pointerId);
      canvas.style.cursor = 'grabbing';
      return;
    }

    if (currentPhase === 3) {
      if (p3.mode !== 'playing') return;
      const li = MP.Phase3.hitTestLever(layout3, e.clientX, e.clientY);
      if (li !== -1) {
        const cleared = MP.Phase3.clearJamOrNudge(p3, li, audio);
        if (!cleared && p3.levers[li] < 0.25) {
          // Gentle tap assist starts throwing a closed lever open smoothly
          MP.Phase3.setLeverValue(p3, li, Math.min(1, p3.levers[li] + 0.14), audio);
        }
        p3.draggingLever = li;
        p3.dragStartX = e.clientX;
        p3.dragStartY = e.clientY;
        p3.dragStartVal = p3.levers[li];
        canvas.setPointerCapture(e.pointerId);
        canvas.style.cursor = 'grabbing';
      }
      return;
    }

    if (currentPhase === 2) {
      if (p2.mode !== 'playing') return;
      const gi = MP.Phase2.hitTestGate(p2, layout2, e.clientX, e.clientY);
      if (gi !== -1) {
        selectGate(gi);
        return;
      }
      if (MP.Phase2.hitTestLever(layout2, e.clientX, e.clientY)) {
        p2.draggingLever = true;
        p2.hasInteracted = true;
        p2.leverVel = 0;
        p2.dragLastAngle = Math.atan2(e.clientY - layout2.leverY, e.clientX - layout2.leverX);
        canvas.setPointerCapture(e.pointerId);
        canvas.style.cursor = 'grabbing';
      }
      return;
    }

    if (state.phase !== 'playing') return;
    const ring = hitTestRing(e.clientX, e.clientY);
    if (!ring) return;
    state.dragRing = ring;
    state.activeRing = ring;
    state.hasDragged = true;
    state.dragLastPointerAngle = Math.atan2(e.clientY - layout1.cy, e.clientX - layout1.cx);
    if (ring === 'outer') state.outerVel = 0;
    else state.innerVel = 0;
    canvas.setPointerCapture(e.pointerId);
    canvas.style.cursor = 'grabbing';
    spawnRipple(e.clientX, e.clientY, 34, 0.3, false);
  }

  function onPointerMove(e) {
    if (currentPhase === 25) {
      if (p25.dragIdx !== -1 && p25.mode === 'playing') {
        const ang = Math.atan2(e.clientY - layout25.cy, e.clientX - layout25.cx);
        const delta = MP.normalizeAngle(ang - p25.dragLastAng);
        p25.dragLastAng = ang;
        p25.angles[p25.dragIdx] += delta;
        return;
      }
      if (p25.mode === 'playing') {
        p25.hoverIdx = MP.Phase25.hitTest(p25, layout25, e.clientX, e.clientY);
        canvas.style.cursor = p25.hoverIdx !== -1 ? 'grab' : 'default';
      }
      return;
    }

    if (currentPhase === 24) {
      if (p24.dragIdx !== -1 && p24.mode === 'playing') {
        const ang = Math.atan2(e.clientY - layout24.cy, e.clientX - layout24.cx);
        const delta = MP.normalizeAngle(ang - p24.dragLastAng);
        p24.dragLastAng = ang;
        p24.angles[p24.dragIdx] += delta;
        return;
      }
      if (p24.mode === 'playing') {
        p24.hoverIdx = MP.Phase24.hitTest(p24, layout24, e.clientX, e.clientY);
        canvas.style.cursor = p24.hoverIdx !== -1 ? 'grab' : 'default';
      }
      return;
    }

    if (currentPhase === 23) {
      if (p23.dragIdx !== -1 && p23.mode === 'playing') {
        const ang = Math.atan2(e.clientY - layout23.cy, e.clientX - layout23.cx);
        const delta = MP.normalizeAngle(ang - p23.dragLastAng);
        p23.dragLastAng = ang;
        p23.angles[p23.dragIdx] += delta;
        return;
      }
      if (p23.mode === 'playing') {
        p23.hoverIdx = MP.Phase23.hitTest(p23, layout23, e.clientX, e.clientY);
        canvas.style.cursor = p23.hoverIdx !== -1 ? 'grab' : 'default';
      }
      return;
    }

    if (currentPhase === 22) {
      if (p22.dragIdx !== -1 && p22.mode === 'playing') {
        const ang = Math.atan2(e.clientY - layout22.cy, e.clientX - layout22.cx);
        const delta = MP.normalizeAngle(ang - p22.dragLastAng);
        p22.dragLastAng = ang; p22.angles[p22.dragIdx] += delta;
        return;
      }
      if (p22.mode === 'playing') {
        p22.hoverIdx = MP.Phase22.hitTest(p22, layout22, e.clientX, e.clientY);
        canvas.style.cursor = p22.hoverIdx !== -1 ? 'grab' : 'default';
      }
      return;
    }

    if (currentPhase === 21) {
      if (p21.mode === 'playing') {
        p21.hoverIdx = MP.Phase21.hitTest(layout21, e.clientX, e.clientY);
        canvas.style.cursor = p21.hoverIdx !== -1 ? 'pointer' : 'default';
      }
      return;
    }

    if (currentPhase === 20) {
      if (p20.mode === 'playing') {
        p20.hoverIdx = MP.Phase20.hitTest(layout20, e.clientX, e.clientY);
        canvas.style.cursor = p20.hoverIdx !== -1 ? 'pointer' : 'default';
      }
      return;
    }

    if (currentPhase === 19) {
      if (p19.mode === 'playing') {
        p19.hoverIdx = MP.Phase19.hitTest(layout19, e.clientX, e.clientY);
        canvas.style.cursor = p19.hoverIdx !== -1 ? 'pointer' : 'default';
      }
      return;
    }

    if (currentPhase === 18) {
      if (p18.dragRing !== -1 && p18.mode === 'playing') {
        const ang = Math.atan2(e.clientY - layout18.cy, e.clientX - layout18.cx);
        const delta = MP.normalizeAngle(ang - p18.dragLastAng);
        p18.dragLastAng = ang; p18.angles[p18.dragRing] += delta; p18.vels[p18.dragRing] = delta * 28;
        return;
      }
      if (p18.mode === 'playing') {
        p18.hoverRing = MP.Phase18.hitTest(p18, layout18, e.clientX, e.clientY);
        canvas.style.cursor = p18.hoverRing !== -1 ? 'grab' : 'default';
      }
      return;
    }

    if (currentPhase === 16) {
      if (p16.mode === 'playing') {
        p16.leverHover = MP.Phase16.hitTest(layout16, e.clientX, e.clientY);
        canvas.style.cursor = p16.leverHover !== -1 ? 'pointer' : 'default';
      }
      return;
    }

    if (currentPhase === 15) {
      if (p15.dragRing !== -1 && p15.mode === 'playing') {
        const ang = Math.atan2((e.clientY - layout15.cy) / 0.58, (e.clientX - layout15.cx) / 1.18);
        const delta = MP.normalizeAngle(ang - p15.dragLastAng);
        p15.dragLastAng = ang; p15.angles[p15.dragRing] += delta; p15.vels[p15.dragRing] = delta * 28;
        return;
      }
      if (p15.mode === 'playing') {
        p15.hoverRing = MP.Phase15.hitTest(p15, layout15, e.clientX, e.clientY);
        canvas.style.cursor = p15.hoverRing !== -1 ? 'grab' : 'default';
      }
      return;
    }

    if (currentPhase === 14) {
      if (p14.dragStep !== -1 && p14.mode === 'playing') {
        p14.offsets[p14.dragStep] = MP.clamp(p14.dragStartOff + (e.clientX - p14.dragStartX), -180, 180);
        return;
      }
      if (p14.mode === 'playing') {
        p14.hoverStep = MP.Phase14.hitTest(layout14, e.clientX, e.clientY);
        canvas.style.cursor = p14.hoverStep !== -1 ? 'ew-resize' : 'default';
      }
      return;
    }

    if (currentPhase === 13) {
      if (p13.mode === 'playing') {
        p13.hoverIdx = MP.Phase13.hitTest(layout13, e.clientX, e.clientY);
        canvas.style.cursor = p13.hoverIdx !== -1 ? 'pointer' : 'default';
      }
      return;
    }

    if (currentPhase === 12) {
      if (p12.dragRing && p12.mode === 'playing') {
        const ang = Math.atan2(e.clientY - layout12.cy, e.clientX - layout12.cx);
        const delta = MP.normalizeAngle(ang - p12.dragLastAng);
        p12.dragLastAng = ang;
        MP.Phase12.turnRing(p12, p12.dragRing, delta);
        return;
      }
      if (p12.mode === 'playing') {
        p12.hoverRing = MP.Phase12.hitTest(layout12, e.clientX, e.clientY);
        canvas.style.cursor = p12.hoverRing ? 'grab' : 'default';
      }
      return;
    }

    if (currentPhase === 11) {
      if (p11.drag && p11.mode === 'playing') {
        const ang = Math.atan2(e.clientY - layout11.cy, e.clientX - layout11.cx);
        const delta = MP.normalizeAngle(ang - p11.dragLastAng);
        p11.dragLastAng = ang; p11.angle += delta; p11.vel = delta * 30;
        return;
      }
      if (p11.mode === 'playing') {
        const hit = MP.Phase11.hitTest(layout11, e.clientX, e.clientY);
        p11.hover = hit === 'wheel';
        canvas.style.cursor = hit === 'ping' ? 'pointer' : (hit === 'wheel' ? 'grab' : 'default');
      }
      return;
    }

    if (currentPhase === 10) {
      if (p10.leverDrag && p10.mode === 'playing') {
        const delta = (e.clientY - p10.dragStartY) / 110;
        MP.Phase10.setLever(p10, p10.dragStartVal + delta, audio);
        return;
      }
      if (p10.mode === 'playing') {
        p10.hoverTarget = MP.Phase10.hitTest(p10, layout10, e.clientX, e.clientY);
        canvas.style.cursor = p10.hoverTarget === 'pin' ? 'pointer' : (p10.hoverTarget === 'lever' && p10.pinRemoved ? 'grab' : 'default');
      }
      return;
    }

    if (currentPhase === 9) {
      const entry = p9Pointers.get(e.pointerId);
      if (entry && p9.mode === 'playing') {
        const center = entry.ring === 'L' ? layout9.left : layout9.right;
        const ang = Math.atan2(e.clientY - center.y, e.clientX - center.x);
        const delta = MP.normalizeAngle(ang - entry.lastAng);
        entry.lastAng = ang;
        if (entry.ring === 'L') { p9.angleL += delta; p9.velL = delta * 30; }
        else { p9.angleR += delta; p9.velR = delta * 30; }
        return;
      }
      if (p9.mode === 'playing' && p9Pointers.size === 0) {
        p9.hoverRing = MP.Phase9.hitTest(layout9, e.clientX, e.clientY);
        canvas.style.cursor = p9.hoverRing ? 'grab' : 'default';
      }
      return;
    }

    if (currentPhase === 8) {
      if (p8.leverDrag && p8.mode === 'playing' && !p8.surfacing) {
        const delta = ((e.clientX - p8.dragStartX) * 0.8 + (e.clientY - p8.dragStartY) * 0.6) / 135;
        MP.Phase8.setLever(p8, p8.dragStartVal + delta, audio);
        return;
      }
      if (p8.mode === 'playing') {
        const hit = MP.Phase8.hitTest(layout8, e.clientX, e.clientY);
        p8.hoverLever = hit === 'lever';
        canvas.style.cursor = hit === 'air' ? 'pointer' : (hit === 'lever' ? 'grab' : 'default');
      }
      return;
    }

    if (currentPhase === 7) {
      if (p7.wheelDrag && p7.mode === 'playing') {
        const ang = Math.atan2(e.clientY - layout7.wheelY, e.clientX - layout7.cx);
        const delta = MP.normalizeAngle(ang - p7.wheelLastAng);
        p7.wheelLastAng = ang;
        p7.wheelAngle += delta;
        p7.wheelVel = delta * 34;
        return;
      }
      if (p7.mode === 'playing') {
        p7.hoverTarget = MP.Phase7.hitTest(layout7, e.clientX, e.clientY);
        canvas.style.cursor = p7.hoverTarget === 'wheel' ? 'grab' : (p7.hoverTarget ? 'pointer' : 'default');
      }
      return;
    }

    if (currentPhase === 6) {
      if (p6.dragWheel && p6.mode === 'playing') {
        const w = p6.dragWheel === 'A' ? layout6.wheelA : layout6.wheelB;
        const ang = Math.atan2(e.clientY - w.y, e.clientX - w.x);
        const delta = MP.normalizeAngle(ang - p6.dragLastAngle);
        p6.dragLastAngle = ang;
        MP.Phase6.applyRotationDelta(p6, p6.dragWheel, delta);
        if (p6.dragWheel === 'A') p6.velA = delta * 26;
        else p6.velB = delta * 26;
        return;
      }
      if (p6.mode === 'playing') {
        p6.hoverTarget = MP.Phase6.hitTest(layout6, e.clientX, e.clientY);
        canvas.style.cursor = p6.hoverTarget === 'clutch' ? 'pointer' : (p6.hoverTarget ? 'grab' : 'default');
      }
      return;
    }

    if (currentPhase === 5) {
      if (p5.wheelDrag && p5.mode === 'playing') {
        const ang = Math.atan2(e.clientY - layout5.wheelY, e.clientX - layout5.cx);
        const delta = MP.normalizeAngle(ang - p5.wheelLastAng);
        p5.wheelLastAng = ang;
        p5.wheelAngle += delta;
        p5.wheelVel = delta * 30;
        return;
      }
      if (p5.mode === 'playing') {
        p5.hoverBolt = MP.Phase5.hitTestBolt(p5, layout5, e.clientX, e.clientY);
        p5.wheelHover = p5.hoverBolt === -1 && MP.Phase5.hitTestWheel(layout5, e.clientX, e.clientY);
        canvas.style.cursor = p5.hoverBolt !== -1 ? 'pointer' : (p5.wheelHover ? 'grab' : 'default');
      }
      return;
    }

    if (currentPhase === 4) {
      if (p4.dragRing && p4.mode === 'playing') {
        const ang = Math.atan2(e.clientY - layout4.cy, e.clientX - layout4.cx);
        const delta = MP.normalizeAngle(ang - p4.dragLastAngle);
        p4.dragLastAngle = ang;
        if (p4.dragRing === 'mask' && !p4.maskLocked) {
          p4.maskAngle += delta;
          p4.maskVel = delta * 34;
        } else if (p4.dragRing === 'axis' && !p4.axisLocked) {
          p4.axisAngle += delta;
          p4.axisVel = delta * 34;
        }
        return;
      }
      if (p4.mode === 'playing') {
        p4.hoverRing = MP.Phase4.hitTestRing(p4, layout4, e.clientX, e.clientY);
        canvas.style.cursor = p4.hoverRing ? 'grab' : 'default';
      }
      return;
    }

    if (currentPhase === 3) {
      if (p3.draggingLever !== -1 && p3.mode === 'playing') {
        const li = p3.draggingLever;
        // Dragging right OR down throws the upright bronze lever open cleanly
        const deltaVal = ((e.clientX - (p3.dragStartX || e.clientX)) * 0.8 + (e.clientY - p3.dragStartY) * 0.6) / 105;
        MP.Phase3.setLeverValue(p3, li, p3.dragStartVal + deltaVal, audio);
        return;
      }
      if (p3.mode === 'playing') {
        p3.hoverLever = MP.Phase3.hitTestLever(layout3, e.clientX, e.clientY);
        canvas.style.cursor = p3.hoverLever !== -1 ? 'grab' : 'default';
      }
      return;
    }

    if (currentPhase === 2) {
      if (p2.draggingLever && p2.mode === 'playing') {
        const ang = Math.atan2(e.clientY - layout2.leverY, e.clientX - layout2.leverX);
        const delta = MP.normalizeAngle(ang - p2.dragLastAngle);
        p2.dragLastAngle = ang;
        p2.leverAngle += delta;
        p2.leverVel = delta * 28;
        return;
      }
      if (p2.mode === 'playing') {
        p2.hoverGate = MP.Phase2.hitTestGate(p2, layout2, e.clientX, e.clientY);
        p2.hoverLever = p2.hoverGate === -1 && MP.Phase2.hitTestLever(layout2, e.clientX, e.clientY);
        canvas.style.cursor = p2.hoverGate !== -1 ? 'pointer' : (p2.hoverLever ? 'grab' : 'default');
      }
      return;
    }

    if (state.dragRing && state.phase === 'playing') {
      const ang = Math.atan2(e.clientY - layout1.cy, e.clientX - layout1.cx);
      const delta = MP.normalizeAngle(ang - state.dragLastPointerAngle);
      state.dragLastPointerAngle = ang;
      if (state.dragRing === 'outer' && !state.outerLocked) {
        state.outerAngle += delta;
        state.outerVel = delta * 36;
      } else if (state.dragRing === 'inner' && !state.innerLocked) {
        state.innerAngle += delta;
        state.innerVel = delta * 36;
      }
      return;
    }

    if (state.phase === 'playing') {
      const hr = hitTestRing(e.clientX, e.clientY);
      state.hoverRing = hr;
      canvas.style.cursor = hr ? 'grab' : 'default';
    } else {
      state.hoverRing = null;
      canvas.style.cursor = 'default';
    }
  }

  function onPointerUp(e) {
    if (p25.dragIdx !== -1) {
      p25.dragIdx = -1;
      if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
      canvas.style.cursor = 'default';
    }
    if (p24.dragIdx !== -1) {
      p24.dragIdx = -1;
      if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
      canvas.style.cursor = 'default';
    }
    if (p23.dragIdx !== -1) {
      p23.dragIdx = -1;
      if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
      canvas.style.cursor = 'default';
    }
    if (p22.dragIdx !== -1) {
      p22.dragIdx = -1;
      if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
      canvas.style.cursor = 'default';
    }
    if (p18.dragRing !== -1) {
      p18.dragRing = -1;
      if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
      canvas.style.cursor = 'default';
    }
    if (p15.dragRing !== -1) {
      p15.dragRing = -1;
      if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
      canvas.style.cursor = 'default';
    }
    if (p14.dragStep !== -1) {
      p14.dragStep = -1;
      if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
      canvas.style.cursor = 'default';
    }
    if (p12.dragRing) {
      p12.dragRing = null;
      if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
      canvas.style.cursor = 'default';
    }
    if (p11.drag) {
      p11.drag = false;
      if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
      canvas.style.cursor = 'default';
    }
    if (p10.leverDrag) {
      p10.leverDrag = false;
      if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
      canvas.style.cursor = 'default';
    }
    if (p9Pointers.has(e.pointerId)) {
      const entry = p9Pointers.get(e.pointerId);
      p9Pointers.delete(e.pointerId);
      if (entry.ring === 'L') p9.dragL = false;
      else p9.dragR = false;
      if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
      canvas.style.cursor = p9.hoverRing ? 'grab' : 'default';
    }
    if (p8.leverDrag) {
      p8.leverDrag = false;
      if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
      canvas.style.cursor = p8.hoverLever ? 'grab' : 'default';
    }
    if (p7.wheelDrag) {
      p7.wheelDrag = false;
      if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
      canvas.style.cursor = p7.hoverTarget ? 'grab' : 'default';
    }
    if (p6.dragWheel) {
      p6.dragWheel = null;
      if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
      canvas.style.cursor = p6.hoverTarget ? 'grab' : 'default';
    }
    if (p5.wheelDrag) {
      p5.wheelDrag = false;
      if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
      canvas.style.cursor = p5.wheelHover ? 'grab' : 'default';
    }
    if (p4.dragRing) {
      p4.dragRing = null;
      if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
      canvas.style.cursor = p4.hoverRing ? 'grab' : 'default';
    }
    if (p3.draggingLever !== -1) {
      p3.draggingLever = -1;
      if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
      canvas.style.cursor = p3.hoverLever !== -1 ? 'grab' : 'default';
    }
    if (p2.draggingLever) {
      p2.draggingLever = false;
      if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
      canvas.style.cursor = p2.hoverLever ? 'grab' : 'default';
    }
    if (state.dragRing) {
      state.dragRing = null;
      if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
      canvas.style.cursor = state.hoverRing ? 'grab' : 'default';
    }
  }

  function onWheel(e) {
    audio.init();
    e.preventDefault();
    if (currentPhase === 18) {
      if (p18.mode === 'playing' && !p18.locked[p18.activeRing]) p18.vels[p18.activeRing] += MP.clamp(e.deltaY, -120, 120) * 0.016;
      return;
    }
    if (currentPhase === 15) {
      if (p15.mode === 'playing' && !p15.locked[p15.activeRing]) p15.vels[p15.activeRing] += MP.clamp(e.deltaY, -120, 120) * 0.015;
      return;
    }
    if (currentPhase === 12) {
      if (p12.mode === 'playing') {
        const r = p12.hoverRing || p12.activeRing;
        MP.Phase12.turnRing(p12, r, MP.clamp(e.deltaY, -120, 120) * 0.0018);
      }
      return;
    }
    if (currentPhase === 11) {
      if (p11.mode === 'playing') p11.vel += MP.clamp(e.deltaY, -120, 120) * 0.015;
      return;
    }
    if (currentPhase === 10) {
      if (p10.mode === 'playing' && p10.pinRemoved) {
        MP.Phase10.setLever(p10, p10.leverVal + MP.clamp(e.deltaY, -120, 120) * 0.0024, audio);
      }
      return;
    }
    if (currentPhase === 9) {
      if (p9.mode !== 'playing') return;
      const target = p9.hoverRing || 'L';
      const nudge = MP.clamp(e.deltaY, -120, 120) * 0.015;
      if (target === 'L') p9.velL += nudge;
      else p9.velR += nudge;
      return;
    }
    if (currentPhase === 8) {
      if (p8.mode !== 'playing' || p8.surfacing) return;
      MP.Phase8.setLever(p8, p8.leverVal + MP.clamp(e.deltaY, -120, 120) * 0.0022, audio);
      return;
    }
    if (currentPhase === 7) {
      if (p7.mode !== 'playing') return;
      p7.wheelVel += MP.clamp(e.deltaY, -120, 120) * 0.032;
      return;
    }
    if (currentPhase === 6) {
      if (p6.mode !== 'playing') return;
      const target = p6.hoverTarget === 'A' || p6.hoverTarget === 'B' ? p6.hoverTarget : p6.activeWheel;
      const nudge = MP.clamp(e.deltaY, -120, 120) * 0.015;
      if (target === 'A') p6.velA += nudge;
      else p6.velB += nudge;
      return;
    }
    if (currentPhase === 5) {
      if (p5.mode !== 'playing') return;
      p5.wheelVel += MP.clamp(e.deltaY, -120, 120) * 0.02;
      return;
    }
    if (currentPhase === 4) {
      if (p4.mode !== 'playing') return;
      const target = p4.hoverRing || p4.activeRing;
      const nudge = MP.clamp(e.deltaY, -120, 120) * 0.0014;
      p4.hasDragged = true;
      if (target === 'mask' && !p4.maskLocked) p4.maskVel += nudge * 12;
      else if (target === 'axis' && !p4.axisLocked) p4.axisVel += nudge * 12;
      return;
    }
    if (currentPhase === 3) {
      if (p3.mode !== 'playing') return;
      const li = p3.hoverLever !== -1 ? p3.hoverLever : p3.selectedLever;
      MP.Phase3.clearJamOrNudge(p3, li, audio);
      MP.Phase3.setLeverValue(p3, li, p3.levers[li] + MP.clamp(e.deltaY, -120, 120) * 0.0018, audio);
      return;
    }
    if (currentPhase === 2) {
      if (p2.mode !== 'playing') return;
      p2.hasInteracted = true;
      p2.leverVel += MP.clamp(e.deltaY, -120, 120) * 0.018;
      return;
    }

    if (state.phase !== 'playing') return;
    const target = state.hoverRing || state.activeRing;
    const nudge = MP.clamp(e.deltaY, -120, 120) * 0.0014;
    state.hasDragged = true;
    if (target === 'outer' && !state.outerLocked) {
      state.outerVel += nudge * 12;
      state.activeRing = 'outer';
    } else if (target === 'inner' && !state.innerLocked) {
      state.innerVel += nudge * 12;
      state.activeRing = 'inner';
    }
  }

  function onKeyDown(e) {
    if (e.key === 'm' || e.key === 'M') {
      toggleAudio();
      return;
    }
    if (e.key === 'r' || e.key === 'R') {
      if (currentPhase === 1 && state.phase !== 'intro') restartPhase1();
      if (currentPhase === 2 && p2.mode !== 'intro') restartPhase2();
      if (currentPhase === 3 && p3.mode !== 'intro') restartPhase3();
      if (currentPhase === 4 && p4.mode !== 'intro') restartPhase4();
      if (currentPhase === 5 && p5.mode !== 'intro') restartPhase5();
      if (currentPhase === 6 && p6.mode !== 'intro') restartPhase6();
      if (currentPhase === 7 && p7.mode !== 'intro') restartPhase7();
      if (currentPhase === 8 && p8.mode !== 'intro') restartPhase8();
      if (currentPhase === 9 && p9.mode !== 'intro') restartPhase9();
      if (currentPhase === 10 && p10.mode !== 'intro') restartPhase10();
      if (currentPhase === 11 && p11.mode !== 'intro') restartPhase11();
      if (currentPhase === 12 && p12.mode !== 'intro') restartPhase12();
      if (currentPhase === 13 && p13.mode !== 'intro') restartPhase13();
      if (currentPhase === 14 && p14.mode !== 'intro') restartPhase14();
      if (currentPhase === 15 && p15.mode !== 'intro') restartPhase15();
      if (currentPhase === 16 && p16.mode !== 'intro') restartPhase16();
      if (currentPhase === 17 && p17.mode !== 'intro') restartPhase17();
      if (currentPhase === 18 && p18.mode !== 'intro') restartPhase18();
      if (currentPhase === 19 && p19.mode !== 'intro') restartPhase19();
      if (currentPhase === 20 && p20.mode !== 'intro') restartPhase20();
      if (currentPhase === 21 && p21.mode !== 'intro') restartPhase21();
      if (currentPhase === 22 && p22.mode !== 'intro') restartPhase22();
      if (currentPhase === 23 && p23.mode !== 'intro') restartPhase23();
      if (currentPhase === 24 && p24.mode !== 'intro') restartPhase24();
      if (currentPhase === 25 && p25.mode !== 'intro') restartPhase25();
      return;
    }

    if (currentPhase === 25) {
      if (p25.mode === 'intro' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); beginPhase25(); return; }
      if (['1', '2', '3'].includes(e.key)) { p25.active = Number(e.key) - 1; return; }
      if (e.key === 'Tab') { e.preventDefault(); p25.active = (p25.active + 1) % 3; return; }
      if (['arrowleft', 'arrowright', 'a', 'd'].includes(e.key.toLowerCase())) {
        e.preventDefault(); audio.init(); state.keysDown.add(e.key.toLowerCase());
      }
      return;
    }

    if (currentPhase === 24) {
      if (p24.mode === 'intro' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); beginPhase24(); return; }
      if (['1', '2', '3', '4'].includes(e.key)) { p24.active = Number(e.key) - 1; return; }
      if (e.key === 'Tab') { e.preventDefault(); p24.active = (p24.active + 1) % 4; return; }
      if (['arrowleft', 'arrowright', 'a', 'd'].includes(e.key.toLowerCase())) {
        e.preventDefault(); audio.init(); state.keysDown.add(e.key.toLowerCase());
      }
      return;
    }

    if (currentPhase === 23) {
      if (p23.mode === 'intro' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); beginPhase23(); return; }
      if (['1', '2', '3', '4'].includes(e.key)) { p23.active = Number(e.key) - 1; return; }
      if (e.key === 'Tab') { e.preventDefault(); p23.active = (p23.active + 1) % 4; return; }
      if (['arrowleft', 'arrowright', 'a', 'd'].includes(e.key.toLowerCase())) {
        e.preventDefault(); audio.init(); state.keysDown.add(e.key.toLowerCase());
      }
      return;
    }

    if (currentPhase === 22) {
      if (p22.mode === 'intro' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); beginPhase22(); return; }
      if (['1', '2', '3'].includes(e.key)) { p22.active = Number(e.key) - 1; return; }
      if (e.key === 'Tab') { e.preventDefault(); p22.active = (p22.active + 1) % 3; return; }
      if (['arrowleft', 'arrowright', 'a', 'd'].includes(e.key.toLowerCase())) {
        e.preventDefault(); audio.init(); state.keysDown.add(e.key.toLowerCase());
      }
      return;
    }

    if (currentPhase === 21) {
      if (p21.mode === 'intro' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); beginPhase21(); return; }
      if (['1', '2', '3'].includes(e.key)) { MP.Phase21.pryPole(p21, Number(e.key) - 1, audio); return; }
      return;
    }

    if (currentPhase === 20) {
      if (p20.mode === 'intro' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); beginPhase20(); return; }
      if (e.key === '1') { MP.Phase20.toggleSluice(p20, 0, audio); return; }
      if (e.key === '2') { MP.Phase20.toggleSluice(p20, 1, audio); return; }
      return;
    }

    if (currentPhase === 19) {
      if (p19.mode === 'intro' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); beginPhase19(); return; }
      if (['1', '2', '3'].includes(e.key)) { MP.Phase19.pullValve(p19, Number(e.key) - 1, audio); return; }
      return;
    }

    if (currentPhase === 18) {
      if (p18.mode === 'intro' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); beginPhase18(); return; }
      if (['1', '2', '3', '4'].includes(e.key)) { p18.activeRing = Number(e.key) - 1; return; }
      if (e.key === 'Tab') { e.preventDefault(); p18.activeRing = (p18.activeRing + 1) % 4; return; }
      if (['arrowleft', 'arrowright', 'a', 'd'].includes(e.key.toLowerCase())) {
        e.preventDefault(); audio.init(); state.keysDown.add(e.key.toLowerCase());
      }
      return;
    }

    if (currentPhase === 17) {
      if (p17.mode === 'intro' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); beginPhase17(); return; }
      if (['1', '2', '3'].includes(e.key)) { MP.Phase17.moveToPlatform(p17, Number(e.key) - 1, audio); return; }
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') { MP.Phase17.moveToPlatform(p17, p17.platIdx - 1, audio); return; }
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') { MP.Phase17.moveToPlatform(p17, p17.platIdx + 1, audio); return; }
      return;
    }

    if (currentPhase === 16) {
      if (p16.mode === 'intro' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); beginPhase16(); return; }
      if (['1', '2', '3'].includes(e.key)) { MP.Phase16.triggerLever(p16, Number(e.key) - 1, audio); return; }
      return;
    }

    if (currentPhase === 15) {
      if (p15.mode === 'intro' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); beginPhase15(); return; }
      if (['1', '2', '3'].includes(e.key)) { p15.activeRing = Number(e.key) - 1; return; }
      if (e.key === 'Tab') { e.preventDefault(); p15.activeRing = (p15.activeRing + 1) % 3; return; }
      if (['arrowleft', 'arrowright', 'a', 'd'].includes(e.key.toLowerCase())) {
        e.preventDefault(); audio.init(); state.keysDown.add(e.key.toLowerCase());
      }
      return;
    }

    if (currentPhase === 14) {
      if (p14.mode === 'intro' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); beginPhase14(); return; }
      if (['1', '2', '3'].includes(e.key)) { p14.activeStep = Number(e.key) - 1; return; }
      if (['arrowleft', 'arrowright', 'a', 'd'].includes(e.key.toLowerCase())) {
        e.preventDefault(); audio.init(); state.keysDown.add(e.key.toLowerCase());
      }
      return;
    }

    if (currentPhase === 13) {
      if (p13.mode === 'intro' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); beginPhase13(); return; }
      if (['1', '2', '3'].includes(e.key)) { MP.Phase13.pullLever(p13, Number(e.key) - 1, 1.0, audio); return; }
      return;
    }

    if (currentPhase === 12) {
      if (p12.mode === 'intro' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); beginPhase12(); return; }
      if (e.key === 'Tab') { e.preventDefault(); p12.activeRing = p12.activeRing === 'C' ? 'O' : 'C'; return; }
      if (['arrowleft', 'arrowright', 'a', 'd'].includes(e.key.toLowerCase())) {
        e.preventDefault(); audio.init(); state.keysDown.add(e.key.toLowerCase());
      }
      return;
    }

    if (currentPhase === 11) {
      if (p11.mode === 'intro' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); beginPhase11(); return; }
      if (e.key === ' ') { e.preventDefault(); MP.Phase11.triggerPing(p11, audio); return; }
      if (['arrowleft', 'arrowright', 'a', 'd'].includes(e.key.toLowerCase())) {
        e.preventDefault(); audio.init(); state.keysDown.add(e.key.toLowerCase());
      }
      return;
    }

    if (currentPhase === 10) {
      if (p10.mode === 'intro' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        beginPhase10();
        return;
      }
      if (e.key === '1' || e.key === ' ') {
        e.preventDefault();
        MP.Phase10.removePin(p10, audio);
        updateHUD10();
        return;
      }
      if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'a', 'd', 'w', 's'].includes(e.key.toLowerCase())) {
        e.preventDefault();
        audio.init();
        state.keysDown.add(e.key.toLowerCase());
      }
      return;
    }

    if (currentPhase === 9) {
      if (e.key === 'h' || e.key === 'H') { triggerHint(); return; }
      if (p9.mode === 'intro' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        beginPhase9();
        return;
      }
      if (['arrowleft', 'arrowright', 'a', 'd'].includes(e.key.toLowerCase())) {
        e.preventDefault();
        audio.init();
        state.keysDown.add(e.key.toLowerCase());
      }
      return;
    }

    if (currentPhase === 8) {
      if (p8.mode === 'intro' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        beginPhase8();
        return;
      }
      if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        MP.Phase8.kickSurface(p8, audio);
        return;
      }
      if (['arrowleft', 'arrowright', 'arrowdown', 'a', 'd', 's'].includes(e.key.toLowerCase())) {
        e.preventDefault();
        audio.init();
        state.keysDown.add(e.key.toLowerCase());
      }
      return;
    }

    if (currentPhase === 7) {
      if (p7.mode === 'intro' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        beginPhase7();
        return;
      }
      if (e.key === '1') {
        MP.Phase7.openRelief(p7, 0, audio);
        return;
      }
      if (e.key === '2') {
        MP.Phase7.openRelief(p7, 1, audio);
        return;
      }
      if (['arrowleft', 'arrowright', 'arrowdown', 'a', 'd', ' '].includes(e.key.toLowerCase())) {
        e.preventDefault();
        audio.init();
        state.keysDown.add(e.key.toLowerCase());
      }
      return;
    }

    if (currentPhase === 6) {
      if (p6.mode === 'intro' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        beginPhase6();
        return;
      }
      if (e.key === 'c' || e.key === 'C' || e.key === ' ') {
        e.preventDefault();
        MP.Phase6.toggleClutch(p6, audio);
        updateHUD6();
        return;
      }
      if (e.key === 'Tab') {
        e.preventDefault();
        p6.activeWheel = p6.activeWheel === 'A' ? 'B' : 'A';
        return;
      }
      if (['arrowleft', 'arrowright', 'a', 'd'].includes(e.key.toLowerCase())) {
        e.preventDefault();
        audio.init();
        state.keysDown.add(e.key.toLowerCase());
      }
      return;
    }

    if (currentPhase === 5) {
      if (p5.mode === 'intro' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        beginPhase5();
        return;
      }
      if (e.key === '1') {
        MP.Phase5.lockBolt(p5, 0, audio);
        return;
      }
      if (e.key === '2') {
        MP.Phase5.lockBolt(p5, 1, audio);
        return;
      }
      if (['arrowleft', 'arrowright', 'a', 'd'].includes(e.key.toLowerCase())) {
        e.preventDefault();
        audio.init();
        state.keysDown.add(e.key.toLowerCase());
      }
      return;
    }

    if (currentPhase === 4) {
      if (e.key === 'h' || e.key === 'H') {
        triggerHint();
        return;
      }
      if (p4.mode === 'intro' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        beginPhase4();
        return;
      }
      if (e.key === 'Tab' || e.key === ' ') {
        e.preventDefault();
        if (!p4.maskLocked && !p4.axisLocked) p4.activeRing = p4.activeRing === 'mask' ? 'axis' : 'mask';
        else if (p4.maskLocked && !p4.axisLocked) p4.activeRing = 'axis';
        else if (p4.axisLocked && !p4.maskLocked) p4.activeRing = 'mask';
        updatePhase4Whisper();
        return;
      }
      if (['arrowleft', 'arrowright', 'a', 'd'].includes(e.key.toLowerCase())) {
        e.preventDefault();
        audio.init();
        p4.hasDragged = true;
        state.keysDown.add(e.key.toLowerCase());
      }
      return;
    }

    if (currentPhase === 3) {
      if (p3.mode === 'intro' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        beginPhase3();
        return;
      }
      if (e.key === '1' || e.key === '2' || e.key === '3') {
        MP.Phase3.clearJamOrNudge(p3, Number(e.key) - 1, audio);
        return;
      }
      if (e.key === 'Tab') {
        e.preventDefault();
        p3.selectedLever = (p3.selectedLever + 1) % 3;
        return;
      }
      if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'a', 'd', 'w', 's'].includes(e.key.toLowerCase())) {
        e.preventDefault();
        audio.init();
        state.keysDown.add(e.key.toLowerCase());
      }
      return;
    }

    if (currentPhase === 2) {
      if (p2.mode === 'intro' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        beginPhase2();
        return;
      }
      if (e.key === '1' || e.key === '2' || e.key === '3') {
        selectGate(Number(e.key) - 1);
        return;
      }
      if (e.key === 'Tab') {
        e.preventDefault();
        selectGate((p2.selectedGate + 1) % 3);
        return;
      }
      if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'a', 'd', 'w', 's'].includes(e.key.toLowerCase())) {
        e.preventDefault();
        audio.init();
        state.keysDown.add(e.key.toLowerCase());
      }
      return;
    }

    if (e.key === 'h' || e.key === 'H') {
      triggerHint();
      return;
    }
    if (state.phase === 'intro' && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      beginPhase1();
      return;
    }
    if (state.phase !== 'playing') return;

    if (e.key === 'Tab' || e.key === ' ') {
      e.preventDefault();
      if (!state.outerLocked && !state.innerLocked) {
        state.activeRing = state.activeRing === 'outer' ? 'inner' : 'outer';
      } else if (state.outerLocked && !state.innerLocked) {
        state.activeRing = 'inner';
      } else if (state.innerLocked && !state.outerLocked) {
        state.activeRing = 'outer';
      }
      updateWhisperText();
      return;
    }

    if (['arrowleft', 'arrowright', 'a', 'd'].includes(e.key.toLowerCase())) {
      e.preventDefault();
      audio.init();
      state.hasDragged = true;
      state.keysDown.add(e.key.toLowerCase());
    }
  }

  function onKeyUp(e) {
    state.keysDown.delete(e.key.toLowerCase());
  }

  // ------------------------------------------------------------------
  // Button Actions
  // ------------------------------------------------------------------
  function toggleAudio() {
    audio.init();
    const next = !audio.muted;
    audio.setMuted(next);
    iconSoundOn.hidden = next;
    iconSoundOff.hidden = !next;
  }

  function triggerHint() {
    audio.init();
    if (currentPhase === 1 && state.phase === 'playing') {
      state.hintPulse = 1.0;
    } else if (currentPhase === 4 && p4.mode === 'playing') {
      p4.hintPulse = 1.0;
    } else if (currentPhase === 9 && p9.mode === 'playing') {
      p9.hintPulse = 1.0;
    } else {
      return;
    }
    btnHint.classList.add('active');
    setTimeout(() => btnHint.classList.remove('active'), 1600);
  }

  function beginPhase1() {
    audio.init();
    state.phase = 'playing';
    introOverlay.classList.add('fading');
    setTimeout(() => {
      introOverlay.hidden = true;
      introOverlay.classList.remove('fading');
    }, 680);
    hudReadout.classList.remove('hidden');
    updateWhisperText();
  }

  function beginPhase2() {
    audio.init();
    p2.mode = 'playing';
    introOverlay2.classList.add('fading');
    setTimeout(() => {
      introOverlay2.hidden = true;
      introOverlay2.classList.remove('fading');
    }, 680);
    syncWeirButtons();
    updatePhase2Whisper();
  }

  function beginPhase3() {
    audio.init();
    p3.mode = 'playing';
    introOverlay3.classList.add('fading');
    setTimeout(() => {
      introOverlay3.hidden = true;
      introOverlay3.classList.remove('fading');
    }, 680);
    audio.playDistantThunder(0.7);
    updatePhase3Whisper();
  }

  function beginPhase4() {
    audio.init();
    p4.mode = 'playing';
    introOverlay4.classList.add('fading');
    setTimeout(() => {
      introOverlay4.hidden = true;
      introOverlay4.classList.remove('fading');
    }, 680);
    updatePhase4Whisper();
  }

  function beginPhase5() {
    audio.init();
    p5.mode = 'playing';
    introOverlay5.classList.add('fading');
    setTimeout(() => {
      introOverlay5.hidden = true;
      introOverlay5.classList.remove('fading');
    }, 680);
    updatePhase5Whisper();
  }

  function beginPhase6() {
    audio.init();
    p6.mode = 'playing';
    introOverlay6.classList.add('fading');
    setTimeout(() => {
      introOverlay6.hidden = true;
      introOverlay6.classList.remove('fading');
    }, 680);
    updatePhase6Whisper();
  }

  function beginPhase7() {
    audio.init();
    MP.Phase7.reset(p7, layout7, audio);
    p7.mode = 'playing';
    introOverlay7.classList.add('fading');
    setTimeout(() => {
      introOverlay7.hidden = true;
      introOverlay7.classList.remove('fading');
    }, 520);
    updatePhase7Whisper();
  }

  function beginPhase8() {
    audio.init();
    MP.Phase8.reset(p8);
    p8.mode = 'playing';
    introOverlay8.classList.add('fading');
    setTimeout(() => {
      introOverlay8.hidden = true;
      introOverlay8.classList.remove('fading');
    }, 580);
    audio.playBubbleBurst();
    updatePhase8Whisper();
  }

  function beginPhase9() {
    audio.init();
    p9.mode = 'playing';
    introOverlay9.classList.add('fading');
    setTimeout(() => {
      introOverlay9.hidden = true;
      introOverlay9.classList.remove('fading');
    }, 580);
    updatePhase9Whisper();
  }

  function beginPhase10() {
    audio.init();
    MP.Phase10.reset(p10);
    p10.mode = 'playing';
    introOverlay10.classList.add('fading');
    setTimeout(() => {
      introOverlay10.hidden = true;
      introOverlay10.classList.remove('fading');
    }, 580);
    updatePhase10Whisper();
  }

  function beginPhase11() {
    audio.init();
    MP.Phase11.reset(p11);
    p11.mode = 'playing';
    introOverlay11.classList.add('fading');
    setTimeout(() => { introOverlay11.hidden = true; introOverlay11.classList.remove('fading'); }, 520);
    updatePhase11Whisper();
  }

  function beginPhase12() {
    audio.init();
    MP.Phase12.reset(p12);
    p12.mode = 'playing';
    introOverlay12.classList.add('fading');
    setTimeout(() => { introOverlay12.hidden = true; introOverlay12.classList.remove('fading'); }, 520);
    updatePhase12Whisper();
  }

  function beginPhase13() {
    audio.init();
    MP.Phase13.reset(p13);
    p13.mode = 'playing';
    introOverlay13.classList.add('fading');
    setTimeout(() => { introOverlay13.hidden = true; introOverlay13.classList.remove('fading'); }, 520);
    updatePhase13Whisper();
  }

  function beginPhase14() {
    audio.init();
    MP.Phase14.reset(p14);
    p14.mode = 'playing';
    introOverlay14.classList.add('fading');
    setTimeout(() => { introOverlay14.hidden = true; introOverlay14.classList.remove('fading'); }, 520);
    updatePhase14Whisper();
  }

  function beginPhase15() {
    audio.init();
    MP.Phase15.reset(p15);
    p15.mode = 'playing';
    introOverlay15.classList.add('fading');
    setTimeout(() => { introOverlay15.hidden = true; introOverlay15.classList.remove('fading'); }, 520);
    updatePhase15Whisper();
  }

  function beginPhase16() {
    audio.init();
    MP.Phase16.reset(p16);
    p16.mode = 'playing';
    introOverlay16.classList.add('fading');
    setTimeout(() => { introOverlay16.hidden = true; introOverlay16.classList.remove('fading'); }, 520);
    updatePhase16Whisper();
  }

  function beginPhase17() {
    audio.init();
    MP.Phase17.reset(p17, layout17);
    p17.mode = 'playing';
    introOverlay17.classList.add('fading');
    setTimeout(() => { introOverlay17.hidden = true; introOverlay17.classList.remove('fading'); }, 520);
    updatePhase17Whisper();
  }

  function beginPhase18() {
    audio.init();
    MP.Phase18.reset(p18);
    p18.mode = 'playing';
    introOverlay18.classList.add('fading');
    setTimeout(() => { introOverlay18.hidden = true; introOverlay18.classList.remove('fading'); }, 520);
    updatePhase18Whisper();
  }

  function beginPhase19() {
    audio.init();
    MP.Phase19.reset(p19, audio);
    p19.mode = 'playing';
    introOverlay19.classList.add('fading');
    setTimeout(() => { introOverlay19.hidden = true; introOverlay19.classList.remove('fading'); }, 520);
    updatePhase19Whisper();
  }

  function beginPhase20() {
    audio.init();
    MP.Phase20.reset(p20);
    p20.mode = 'playing';
    introOverlay20.classList.add('fading');
    setTimeout(() => { introOverlay20.hidden = true; introOverlay20.classList.remove('fading'); }, 520);
    updatePhase20Whisper();
  }

  function beginPhase21() {
    audio.init();
    MP.Phase21.reset(p21);
    p21.mode = 'playing';
    introOverlay21.classList.add('fading');
    setTimeout(() => { introOverlay21.hidden = true; introOverlay21.classList.remove('fading'); }, 520);
    updatePhase21Whisper();
  }

  function beginPhase22() {
    audio.init();
    MP.Phase22.reset(p22);
    p22.mode = 'playing';
    introOverlay22.classList.add('fading');
    setTimeout(() => { introOverlay22.hidden = true; introOverlay22.classList.remove('fading'); }, 520);
    updatePhase22Whisper();
  }

  function beginPhase23() {
    audio.init();
    MP.Phase23.reset(p23);
    p23.mode = 'playing';
    introOverlay23.classList.add('fading');
    setTimeout(() => { introOverlay23.hidden = true; introOverlay23.classList.remove('fading'); }, 520);
    updatePhase23Whisper();
  }

  function beginPhase24() {
    audio.init();
    MP.Phase24.reset(p24);
    p24.mode = 'playing';
    introOverlay24.classList.add('fading');
    setTimeout(() => { introOverlay24.hidden = true; introOverlay24.classList.remove('fading'); }, 520);
    updatePhase24Whisper();
  }

  function beginPhase25() {
    audio.init();
    MP.Phase25.reset(p25);
    p25.mode = 'playing';
    introOverlay25.classList.add('fading');
    setTimeout(() => { introOverlay25.hidden = true; introOverlay25.classList.remove('fading'); }, 520);
    updatePhase25Whisper();
  }

  function restartPhase1() {
    audio.init();
    completeOverlay.hidden = true;
    introOverlay.hidden = true;
    scrambleAngles();
    state.phase = 'playing';
    hudReadout.classList.remove('hidden');
  }

  function restartPhase2() {
    audio.init();
    completeOverlay2.hidden = true;
    introOverlay2.hidden = true;
    MP.Phase2.reset(p2);
    p2.mode = 'playing';
    syncWeirButtons();
    updatePhase2Whisper();
  }

  function restartPhase3() {
    audio.init();
    completeOverlay3.hidden = true;
    introOverlay3.hidden = true;
    MP.Phase3.reset(p3);
    p3.mode = 'playing';
    updatePhase3Whisper();
  }

  function restartPhase4() {
    audio.init();
    completeOverlay4.hidden = true;
    introOverlay4.hidden = true;
    MP.Phase4.scramble(p4);
    p4.mode = 'playing';
    updatePhase4Whisper();
  }

  function restartPhase5() {
    audio.init();
    completeOverlay5.hidden = true;
    introOverlay5.hidden = true;
    MP.Phase5.reset(p5);
    p5.mode = 'playing';
    updatePhase5Whisper();
  }

  function restartPhase6() {
    audio.init();
    completeOverlay6.hidden = true;
    introOverlay6.hidden = true;
    MP.Phase6.scramble(p6);
    p6.mode = 'playing';
    updatePhase6Whisper();
  }

  function restartPhase7() {
    audio.init();
    completeOverlay7.hidden = true;
    introOverlay7.hidden = true;
    MP.Phase7.reset(p7, layout7, audio);
    p7.mode = 'playing';
    updatePhase7Whisper();
  }

  function restartPhase8() {
    audio.init();
    completeOverlay8.hidden = true;
    introOverlay8.hidden = true;
    MP.Phase8.reset(p8);
    p8.mode = 'playing';
    updatePhase8Whisper();
  }

  function restartPhase9() {
    audio.init();
    completeOverlay9.hidden = true;
    introOverlay9.hidden = true;
    MP.Phase9.scramble(p9);
    p9.mode = 'playing';
    updatePhase9Whisper();
  }

  function restartPhase10() {
    audio.init();
    completeOverlay10.hidden = true;
    introOverlay10.hidden = true;
    MP.Phase10.reset(p10);
    p10.mode = 'playing';
    updatePhase10Whisper();
  }

  function restartPhase11() {
    audio.init();
    completeOverlay11.hidden = true;
    introOverlay11.hidden = true;
    MP.Phase11.reset(p11);
    p11.mode = 'playing';
    updatePhase11Whisper();
  }

  function restartPhase12() {
    audio.init();
    completeOverlay12.hidden = true;
    introOverlay12.hidden = true;
    MP.Phase12.reset(p12);
    p12.mode = 'playing';
    updatePhase12Whisper();
  }

  function restartPhase13() {
    audio.init();
    completeOverlay13.hidden = true;
    introOverlay13.hidden = true;
    MP.Phase13.reset(p13);
    p13.mode = 'playing';
    updatePhase13Whisper();
  }

  function restartPhase14() {
    audio.init();
    completeOverlay14.hidden = true;
    introOverlay14.hidden = true;
    MP.Phase14.reset(p14);
    p14.mode = 'playing';
    updatePhase14Whisper();
  }

  function restartPhase15() {
    audio.init();
    completeOverlay15.hidden = true;
    introOverlay15.hidden = true;
    MP.Phase15.reset(p15);
    p15.mode = 'playing';
    updatePhase15Whisper();
  }

  function restartPhase16() {
    audio.init();
    completeOverlay16.hidden = true;
    introOverlay16.hidden = true;
    MP.Phase16.reset(p16);
    p16.mode = 'playing';
    updatePhase16Whisper();
  }

  function restartPhase17() {
    audio.init();
    completeOverlay17.hidden = true;
    introOverlay17.hidden = true;
    MP.Phase17.reset(p17, layout17);
    p17.mode = 'playing';
    updatePhase17Whisper();
  }

  function restartPhase18() {
    audio.init();
    completeOverlay18.hidden = true;
    introOverlay18.hidden = true;
    MP.Phase18.reset(p18);
    p18.mode = 'playing';
    updatePhase18Whisper();
  }

  function restartPhase19() {
    audio.init();
    completeOverlay19.hidden = true;
    introOverlay19.hidden = true;
    MP.Phase19.reset(p19, audio);
    p19.mode = 'playing';
    updatePhase19Whisper();
  }

  function restartPhase20() {
    audio.init();
    completeOverlay20.hidden = true;
    introOverlay20.hidden = true;
    MP.Phase20.reset(p20);
    p20.mode = 'playing';
    updatePhase20Whisper();
  }

  function restartPhase21() {
    audio.init();
    completeOverlay21.hidden = true;
    introOverlay21.hidden = true;
    MP.Phase21.reset(p21);
    p21.mode = 'playing';
    updatePhase21Whisper();
  }

  function restartPhase22() {
    audio.init();
    completeOverlay22.hidden = true;
    introOverlay22.hidden = true;
    MP.Phase22.reset(p22);
    p22.mode = 'playing';
    updatePhase22Whisper();
  }

  function restartPhase23() {
    audio.init();
    completeOverlay23.hidden = true;
    introOverlay23.hidden = true;
    MP.Phase23.reset(p23);
    p23.mode = 'playing';
    updatePhase23Whisper();
  }

  function restartPhase24() {
    audio.init();
    completeOverlay24.hidden = true;
    introOverlay24.hidden = true;
    MP.Phase24.reset(p24);
    p24.mode = 'playing';
    updatePhase24Whisper();
  }

  function restartPhase25() {
    audio.init();
    completeOverlay25.hidden = true;
    introOverlay25.hidden = true;
    MP.Phase25.reset(p25);
    p25.mode = 'playing';
    updatePhase25Whisper();
  }

  // ------------------------------------------------------------------
  // Phase I Simulation Step
  // ------------------------------------------------------------------
  function stepPhase1(dt) {
    state.time += dt;
    if (state.phase === 'playing') state.playElapsed += dt;
    if (state.hintPulse > 0) state.hintPulse = Math.max(0, state.hintPulse - dt * 0.28);

    state.rippleTimer -= dt;
    const rippleRate = state.phase === 'opening' || state.phase === 'complete' ? 0.14 : 0.22;
    if (state.rippleTimer <= 0) {
      state.rippleTimer = rippleRate * (0.65 + Math.random() * 0.75);
      const rx = 40 + Math.random() * (layout1.w - 80);
      const ry = layout1.sluiceY + 14 + Math.random() * (layout1.h - layout1.sluiceY - 40);
      spawnRipple(rx, ry, 18 + Math.random() * 34, 0.24 + Math.random() * 0.16, Math.random() < 0.34);
    }

    for (let i = state.ripples.length - 1; i >= 0; i--) {
      const rp = state.ripples[i];
      rp.age += dt;
      const p = rp.age / rp.life;
      rp.r = MP.lerp(1.5, rp.maxR, 1 - Math.pow(1 - p, 2));
      if (rp.age >= rp.life) state.ripples.splice(i, 1);
    }

    if (state.phase === 'playing') {
      let kDir = 0;
      if (state.keysDown.has('arrowleft') || state.keysDown.has('a')) kDir -= 1;
      if (state.keysDown.has('arrowright') || state.keysDown.has('d')) kDir += 1;
      if (kDir !== 0) {
        const accel = 2.6 * dt;
        if (state.activeRing === 'outer' && !state.outerLocked) state.outerVel += kDir * accel;
        else if (state.activeRing === 'inner' && !state.innerLocked) state.innerVel += kDir * accel;
      }
    }

    const damp = Math.exp(-5.4 * dt);
    if (!state.outerLocked && state.dragRing !== 'outer') {
      state.outerAngle += state.outerVel * dt;
      state.outerVel *= damp;
      if (Math.abs(state.outerVel) < 0.002) state.outerVel = 0;
    }
    if (!state.innerLocked && state.dragRing !== 'inner') {
      state.innerAngle += state.innerVel * dt;
      state.innerVel *= damp;
      if (Math.abs(state.innerVel) < 0.002) state.innerVel = 0;
    }

    const outerTickIdx = Math.round(state.outerAngle / ((10 * Math.PI) / 180));
    if (outerTickIdx !== state.lastOuterTickIdx) {
      state.lastOuterTickIdx = outerTickIdx;
      audio.playBrassTick(Math.abs(state.outerVel) * 0.5, false);
    }
    const innerTickIdx = Math.round(state.innerAngle / ((15 * Math.PI) / 180));
    if (innerTickIdx !== state.lastInnerTickIdx) {
      state.lastInnerTickIdx = innerTickIdx;
      audio.playBrassTick(Math.abs(state.innerVel) * 0.5, true);
    }

    if (state.phase === 'playing') {
      const W = MP.WHEEL;
      const outErr = MP.normalizeAngle(state.outerAngle);
      const inErr = MP.normalizeAngle(state.innerAngle);

      if (!state.outerLocked) {
        if (Math.abs(outErr) < W.outerMagnetRad && state.dragRing !== 'outer') {
          state.outerAngle -= outErr * Math.min(1, dt * 7.5);
        }
        if (Math.abs(outErr) < W.outerSnapRad && Math.abs(state.outerVel) < 1.8) {
          state.outerAngle = 0;
          state.outerVel = 0;
          state.outerLocked = true;
          if (state.dragRing === 'outer') state.dragRing = null;
          if (!state.innerLocked) state.activeRing = 'inner';
          audio.playRingLock('outer');
          MP.URSA_STARS.forEach((_, i) => setTimeout(() => audio.playStarIgnite(i), i * 75));
          spawnRipple(layout1.cx, layout1.cy, layout1.R * 1.65, 0.42, false);
          updateWhisperText();
        }
      }

      if (!state.innerLocked) {
        if (Math.abs(inErr) < W.innerMagnetRad && state.dragRing !== 'inner') {
          state.innerAngle -= inErr * Math.min(1, dt * 7.5);
        }
        if (Math.abs(inErr) < W.innerSnapRad && Math.abs(state.innerVel) < 1.8) {
          state.innerAngle = 0;
          state.innerVel = 0;
          state.innerLocked = true;
          if (state.dragRing === 'inner') state.dragRing = null;
          if (!state.outerLocked) state.activeRing = 'outer';
          audio.playRingLock('inner');
          spawnRipple(layout1.cx, layout1.cy, layout1.R * 1.45, 0.36, false);
          updateWhisperText();
        }
      }

      const outProx = state.outerLocked ? 0 : MP.clamp(1 - Math.abs(outErr) / (Math.PI * 0.28), 0, 1);
      const inProx = state.innerLocked ? 0 : MP.clamp(1 - Math.abs(inErr) / (Math.PI * 0.24), 0, 1);
      audio.setProximityResonance(Math.max(outProx, inProx));

      if (state.outerLocked && state.innerLocked) {
        state.phase = 'opening';
        state.celebrationTimer = 0;
        hudReadout.classList.add('resonant');
        audio.setProximityResonance(0);
        audio.playSluiceOpen();
        updateWhisperText();
        spawnRipple(layout1.cx, layout1.cy, layout1.R * 2.2, 0.45, false);
        statTime.textContent = formatTime(state.playElapsed);
      }
    }

    if (state.phase === 'opening' || state.phase === 'complete') {
      state.celebrationTimer += dt;
      state.sluiceOpen = MP.clamp(state.sluiceOpen + dt * 0.32, 0, 1);
      state.rainVisual = MP.lerp(state.rainVisual, 0.72, dt * 0.6);
      if (state.phase === 'opening' && !state.completeShown && state.celebrationTimer > 3.6) {
        state.completeShown = true;
        completeOverlay.hidden = false;
      }
    }

    if (state.phase === 'intro') {
      state.outerAngle += Math.sin(state.time * 0.35) * 0.0005;
      state.innerAngle -= Math.cos(state.time * 0.28) * 0.0004;
    }

    updateHUD1();
  }

  function frame(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastFrame) / 1000));
    lastFrame = now;

    if (currentPhase === 1) {
      stepPhase1(dt);
      MP.renderScene(ctx, state, layout1);
    } else if (currentPhase === 2) {
      MP.Phase2.step(p2, dt, layout2, audio, state.keysDown, () => {
        statTime2.textContent = formatTime(p2.playElapsed);
        completeOverlay2.hidden = false;
      });
      updateHUD2();
      MP.Phase2.render(ctx, p2, layout2);
    } else if (currentPhase === 3) {
      MP.Phase3.step(p3, dt, layout3, audio, state.keysDown, () => {
        statTime3.textContent = formatTime(p3.playElapsed);
        completeOverlay3.hidden = false;
      });
      updateHUD3();
      MP.Phase3.render(ctx, p3, layout3);
    } else if (currentPhase === 4) {
      MP.Phase4.step(p4, dt, layout4, audio, state.keysDown, () => {
        statTime4.textContent = formatTime(p4.playElapsed);
        completeOverlay4.hidden = false;
      });
      updateHUD4();
      MP.Phase4.render(ctx, p4, layout4);
    } else if (currentPhase === 5) {
      MP.Phase5.step(p5, dt, layout5, audio, state.keysDown, () => {
        statTime5.textContent = formatTime(p5.playElapsed);
        completeOverlay5.hidden = false;
      });
      updateHUD5();
      MP.Phase5.render(ctx, p5, layout5);
    } else if (currentPhase === 6) {
      MP.Phase6.step(p6, dt, layout6, audio, state.keysDown, () => {
        statTime6.textContent = formatTime(p6.playElapsed);
        completeOverlay6.hidden = false;
      });
      updateHUD6();
      MP.Phase6.render(ctx, p6, layout6);
    } else if (currentPhase === 7) {
      MP.Phase7.step(
        p7, dt, layout7, audio, state.keysDown,
        () => {
          p7Kicker.textContent = 'SURGE BROKEN';
          p7Title.textContent = 'Wheel Recovered';
          p7Quote.innerHTML = '&ldquo;Even beneath thunder and black foam,<br />the lowest bronze remembers how to turn.&rdquo;';
          statTime7.textContent = `${p7.timeLeft.toFixed(1)}s`;
          statDepth7.textContent = `${Math.round(p7.surgeDepth * 100)}%`;
          btnReplay7.textContent = 'Face the Surge Again';
          completeOverlay7.hidden = false;
        },
        () => {
          p7Kicker.textContent = 'SURGE CRESTED';
          p7Title.textContent = 'Terrace Overwhelmed';
          p7Quote.innerHTML = '&ldquo;The storm took the tenth second.<br />Open both reliefs and spin hard against the weight.&rdquo;';
          statTime7.textContent = '0.0s';
          statDepth7.textContent = '100%';
          btnReplay7.textContent = 'Brace Again';
          completeOverlay7.hidden = false;
        }
      );
      updateHUD7();
      MP.Phase7.render(ctx, p7, layout7);
    } else if (currentPhase === 8) {
      MP.Phase8.step(
        p8, dt, layout8, audio, state.keysDown,
        () => {
          p8Kicker.textContent = 'RUNOFF FLUSHED';
          p8Title.textContent = 'Stars Preserved';
          p8Quote.innerHTML = '&ldquo;Silt swirls down into the stone dark;<br />above the breaking surface, the stars burn clean.&rdquo;';
          statTime8.textContent = formatTime(p8.playElapsed);
          statClarity8.textContent = `${Math.round(p8.clarity * 100)}%`;
          btnReplay8.textContent = 'Dive Again';
          completeOverlay8.hidden = false;
        },
        () => {
          p8Kicker.textContent = 'STARS CLOUDED';
          p8Title.textContent = 'Runoff Reached the Sky';
          p8Quote.innerHTML = '&ldquo;Mud crossed the mirror before the grate opened.<br />Dive again and throw the lever wide.&rdquo;';
          statTime8.textContent = formatTime(p8.playElapsed);
          statClarity8.textContent = '0%';
          btnReplay8.textContent = 'Dive Again';
          completeOverlay8.hidden = false;
        }
      );
      updateHUD8();
      MP.Phase8.render(ctx, p8, layout8);
    } else if (currentPhase === 9) {
      MP.Phase9.step(p9, dt, layout9, audio, state.keysDown, () => {
        statTime9.textContent = formatTime(p9.playElapsed);
        completeOverlay9.hidden = false;
      });
      updateHUD9();
      MP.Phase9.render(ctx, p9, layout9);
    } else if (currentPhase === 10) {
      MP.Phase10.step(p10, dt, layout10, audio, state.keysDown, () => {
        statTime10.textContent = formatTime(p10.playElapsed);
        completeOverlay10.hidden = false;
      });
      updateHUD10();
      MP.Phase10.render(ctx, p10, layout10);
    } else if (currentPhase === 11) {
      MP.Phase11.step(p11, dt, layout11, audio, state.keysDown, () => {
        statTime11.textContent = formatTime(p11.playElapsed);
        completeOverlay11.hidden = false;
      });
      updateHUD11();
      MP.Phase11.render(ctx, p11, layout11);
    } else if (currentPhase === 12) {
      MP.Phase12.step(p12, dt, layout12, audio, state.keysDown, () => {
        statTime12.textContent = formatTime(p12.playElapsed);
        completeOverlay12.hidden = false;
      });
      updateHUD12();
      MP.Phase12.render(ctx, p12, layout12);
    } else if (currentPhase === 13) {
      MP.Phase13.step(
        p13, dt, layout13, audio, state.keysDown,
        () => {
          p13Kicker.textContent = 'BREACH SEALED'; p13Title.textContent = 'Stairs Held';
          p13Quote.innerHTML = '&ldquo;All three mid-tier locks bit home<br />before the dark wave cleared the landing.&rdquo;';
          statTime13.textContent = `${p13.timeLeft.toFixed(1)}s`; statSealed13.textContent = '3 / 3';
          btnReplay13.textContent = 'Seal Again'; completeOverlay13.hidden = false;
        },
        () => {
          p13Kicker.textContent = 'STAIRS FLOODED'; p13Title.textContent = 'Breach Crested';
          p13Quote.innerHTML = '&ldquo;Water reached the mid-tier levers.<br />Throw all three with keys 1–3 right away.&rdquo;';
          statTime13.textContent = '0.0s'; statSealed13.textContent = `${p13.levers.filter(v => v >= 0.98).length} / 3`;
          btnReplay13.textContent = 'Brace Again'; completeOverlay13.hidden = false;
        }
      );
      updateHUD13();
      MP.Phase13.render(ctx, p13, layout13);
    } else if (currentPhase === 14) {
      MP.Phase14.step(p14, dt, layout14, audio, state.keysDown, () => {
        statTime14.textContent = formatTime(p14.playElapsed);
        completeOverlay14.hidden = false;
      });
      updateHUD14();
      MP.Phase14.render(ctx, p14, layout14);
    } else if (currentPhase === 15) {
      MP.Phase15.step(p15, dt, layout15, audio, state.keysDown, () => {
        statTime15.textContent = formatTime(p15.playElapsed);
        completeOverlay15.hidden = false;
      });
      updateHUD15();
      MP.Phase15.render(ctx, p15, layout15);
    } else if (currentPhase === 16) {
      MP.Phase16.step(p16, dt, layout16, audio, state.keysDown, () => {
        statTime16.textContent = formatTime(p16.playElapsed);
        completeOverlay16.hidden = false;
      });
      updateHUD16();
      MP.Phase16.render(ctx, p16, layout16);
    } else if (currentPhase === 17) {
      MP.Phase17.step(p17, dt, layout17, audio, state.keysDown, () => {
        statTime17.textContent = formatTime(p17.playElapsed);
        completeOverlay17.hidden = false;
      });
      updateHUD17();
      MP.Phase17.render(ctx, p17, layout17);
    } else if (currentPhase === 18) {
      MP.Phase18.step(p18, dt, layout18, audio, state.keysDown, () => {
        statTime18.textContent = formatTime(p18.playElapsed);
        completeOverlay18.hidden = false;
      });
      updateHUD18();
      MP.Phase18.render(ctx, p18, layout18);
    } else if (currentPhase === 19) {
      MP.Phase19.step(
        p19, dt, layout19, audio, state.keysDown,
        () => {
          p19Kicker.textContent = 'VALVES OPEN'; p19Title.textContent = 'Stepwell Saved';
          p19Quote.innerHTML = '&ldquo;Between thunder-claps the ancient stone held;<br />every master valve answered in bronze.&rdquo;';
          statTime19.textContent = `${p19.timeLeft.toFixed(1)}s`; statValves19.textContent = '3 / 3';
          btnReplay19.textContent = 'Brace Again'; completeOverlay19.hidden = false;
        },
        () => {
          p19Kicker.textContent = 'STEPWELL FLOODED'; p19Title.textContent = 'Countdown Expired';
          p19Quote.innerHTML = '&ldquo;Rising lines touched the master valves.<br />Throw all three right away with keys 1–3.&rdquo;';
          statTime19.textContent = '0.0s'; statValves19.textContent = `${p19.valves.filter(Boolean).length} / 3`;
          btnReplay19.textContent = 'Retry'; completeOverlay19.hidden = false;
        }
      );
      updateHUD19();
      MP.Phase19.render(ctx, p19, layout19);
    } else if (currentPhase === 20) {
      MP.Phase20.step(
        p20, dt, layout20, audio, state.keysDown,
        () => {
          p20Kicker.textContent = 'MONSOON PLANISPHERE · XX / XX'; p20Title.textContent = 'All Twenty Phases Complete';
          p20Quote.innerHTML = '&ldquo;From first brass star wheel to twentieth sluice,<br />you carried the entire monsoon home to the stars.&rdquo;';
          statTime20.textContent = `${p20.timeLeft.toFixed(1)}s`; statMid20.textContent = `${Math.round(p20.levels[1] * 100)}%`;
          btnReplay20.textContent = 'Race Again'; completeOverlay20.hidden = false;
        },
        () => {
          p20Kicker.textContent = 'COUNTER-BALANCE BROKEN'; p20Title.textContent = 'Middle Tier Flooded';
          p20Quote.innerHTML = '&ldquo;Open the Middle Sluice before Upper overwhelms it.<br />Juggle 1 &amp; 2 against the clock.&rdquo;';
          statTime20.textContent = '0.0s'; statMid20.textContent = `${Math.round(p20.levels[1] * 100)}%`;
          btnReplay20.textContent = 'Retry'; completeOverlay20.hidden = false;
        }
      );
      updateHUD20();
      MP.Phase20.render(ctx, p20, layout20);
    } else if (currentPhase === 21) {
      MP.Phase21.step(p21, dt, layout21, audio, state.keysDown, () => {
        statTime21.textContent = formatTime(p21.playElapsed);
        completeOverlay21.hidden = false;
      });
      updateHUD21();
      MP.Phase21.render(ctx, p21, layout21);
    } else if (currentPhase === 22) {
      MP.Phase22.step(p22, dt, layout22, audio, state.keysDown, () => {
        statTime22.textContent = formatTime(p22.playElapsed);
        completeOverlay22.hidden = false;
      });
      updateHUD22();
      MP.Phase22.render(ctx, p22, layout22);
    } else if (currentPhase === 23) {
      MP.Phase23.step(p23, dt, layout23, audio, state.keysDown, () => {
        statTime23.textContent = formatTime(p23.playElapsed);
        completeOverlay23.hidden = false;
      });
      updateHUD23();
      MP.Phase23.render(ctx, p23, layout23);
    } else if (currentPhase === 24) {
      MP.Phase24.step(p24, dt, layout24, audio, state.keysDown, () => {
        statTime24.textContent = formatTime(p24.playElapsed);
        completeOverlay24.hidden = false;
      });
      updateHUD24();
      MP.Phase24.render(ctx, p24, layout24);
    } else {
      MP.Phase25.step(p25, dt, layout25, audio, state.keysDown, () => {
        statTime25.textContent = formatTime(p25.playElapsed);
        completeOverlay25.hidden = false;
      });
      updateHUD25();
      MP.Phase25.render(ctx, p25, layout25);
    }

    requestAnimationFrame(frame);
  }

  // Event bindings
  window.addEventListener('resize', resize);
  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('pointercancel', onPointerUp);
  canvas.addEventListener('wheel', onWheel, { passive: false });
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  tabPhase1.addEventListener('click', () => switchToPhase(1));
  tabPhase2.addEventListener('click', () => switchToPhase(2));
  tabPhase3.addEventListener('click', () => switchToPhase(3));
  tabPhase4.addEventListener('click', () => switchToPhase(4));
  tabPhase5.addEventListener('click', () => switchToPhase(5));
  tabPhase6.addEventListener('click', () => switchToPhase(6));
  tabPhase7.addEventListener('click', () => switchToPhase(7));
  tabPhase8.addEventListener('click', () => switchToPhase(8));
  tabPhase9.addEventListener('click', () => switchToPhase(9));
  tabPhase10.addEventListener('click', () => switchToPhase(10));
  tabPhase11.addEventListener('click', () => switchToPhase(11));
  tabPhase12.addEventListener('click', () => switchToPhase(12));
  tabPhase13.addEventListener('click', () => switchToPhase(13));
  tabPhase14.addEventListener('click', () => switchToPhase(14));
  tabPhase15.addEventListener('click', () => switchToPhase(15));
  tabPhase16.addEventListener('click', () => switchToPhase(16));
  tabPhase17.addEventListener('click', () => switchToPhase(17));
  tabPhase18.addEventListener('click', () => switchToPhase(18));
  tabPhase19.addEventListener('click', () => switchToPhase(19));
  tabPhase20.addEventListener('click', () => switchToPhase(20));
  tabPhase21.addEventListener('click', () => switchToPhase(21));
  tabPhase22.addEventListener('click', () => switchToPhase(22));
  tabPhase23.addEventListener('click', () => switchToPhase(23));
  tabPhase24.addEventListener('click', () => switchToPhase(24));
  tabPhase25.addEventListener('click', () => switchToPhase(25));
  btnBegin.addEventListener('click', beginPhase1);
  btnJumpPhase2.addEventListener('click', () => switchToPhase(2, false));
  btnJumpPhase3.addEventListener('click', () => switchToPhase(3, false));
  btnJumpPhase4.addEventListener('click', () => switchToPhase(4, false));
  btnJumpPhase5.addEventListener('click', () => switchToPhase(5, false));
  btnJumpPhase6.addEventListener('click', () => switchToPhase(6, false));
  btnJumpPhase7.addEventListener('click', () => switchToPhase(7, false));
  btnJumpPhase8.addEventListener('click', () => switchToPhase(8, false));
  btnJumpPhase9.addEventListener('click', () => switchToPhase(9, false));
  btnJumpPhase10.addEventListener('click', () => switchToPhase(10, false));
  btnJumpPhase11.addEventListener('click', () => switchToPhase(11, false));
  btnJumpPhase12.addEventListener('click', () => switchToPhase(12, false));
  btnJumpPhase13.addEventListener('click', () => switchToPhase(13, false));
  btnJumpPhase14.addEventListener('click', () => switchToPhase(14, false));
  btnJumpPhase15.addEventListener('click', () => switchToPhase(15, false));
  btnJumpPhase16.addEventListener('click', () => switchToPhase(16, false));
  btnJumpPhase17.addEventListener('click', () => switchToPhase(17, false));
  btnJumpPhase18.addEventListener('click', () => switchToPhase(18, false));
  btnJumpPhase19.addEventListener('click', () => switchToPhase(19, false));
  btnJumpPhase20.addEventListener('click', () => switchToPhase(20, false));
  btnJumpPhase21.addEventListener('click', () => switchToPhase(21, false));
  btnJumpPhase22.addEventListener('click', () => switchToPhase(22, false));
  btnJumpPhase23.addEventListener('click', () => switchToPhase(23, false));
  btnJumpPhase24.addEventListener('click', () => switchToPhase(24, false));
  btnJumpPhase25.addEventListener('click', () => switchToPhase(25, false));
  btnToPhase2.addEventListener('click', () => switchToPhase(2, false));
  btnToPhase3.addEventListener('click', () => switchToPhase(3, false));
  btnToPhase4.addEventListener('click', () => switchToPhase(4, false));
  btnToPhase5.addEventListener('click', () => switchToPhase(5, false));
  btnToPhase6.addEventListener('click', () => switchToPhase(6, false));
  btnToPhase7.addEventListener('click', () => switchToPhase(7, false));
  btnToPhase8.addEventListener('click', () => switchToPhase(8, false));
  btnToPhase9.addEventListener('click', () => switchToPhase(9, false));
  btnToPhase10.addEventListener('click', () => switchToPhase(10, false));
  btnToPhase11.addEventListener('click', () => switchToPhase(11, false));
  btnToPhase12.addEventListener('click', () => switchToPhase(12, false));
  btnToPhase13.addEventListener('click', () => switchToPhase(13, false));
  btnToPhase14.addEventListener('click', () => switchToPhase(14, false));
  btnToPhase15.addEventListener('click', () => switchToPhase(15, false));
  btnToPhase16.addEventListener('click', () => switchToPhase(16, false));
  btnToPhase17.addEventListener('click', () => switchToPhase(17, false));
  btnToPhase18.addEventListener('click', () => switchToPhase(18, false));
  btnToPhase19.addEventListener('click', () => switchToPhase(19, false));
  btnToPhase20.addEventListener('click', () => switchToPhase(20, false));
  btnToPhase21.addEventListener('click', () => switchToPhase(21, false));
  btnToPhase22.addEventListener('click', () => switchToPhase(22, false));
  btnToPhase23.addEventListener('click', () => switchToPhase(23, false));
  btnToPhase24.addEventListener('click', () => switchToPhase(24, false));
  btnToPhase25.addEventListener('click', () => switchToPhase(25, false));
  btnBegin2.addEventListener('click', beginPhase2);
  btnBegin3.addEventListener('click', beginPhase3);
  btnBegin4.addEventListener('click', beginPhase4);
  btnBegin5.addEventListener('click', beginPhase5);
  btnBegin6.addEventListener('click', beginPhase6);
  btnBegin7.addEventListener('click', beginPhase7);
  btnBegin8.addEventListener('click', beginPhase8);
  btnBegin9.addEventListener('click', beginPhase9);
  btnBegin10.addEventListener('click', beginPhase10);
  btnBegin11.addEventListener('click', beginPhase11);
  btnBegin12.addEventListener('click', beginPhase12);
  btnBegin13.addEventListener('click', beginPhase13);
  btnBegin14.addEventListener('click', beginPhase14);
  btnBegin15.addEventListener('click', beginPhase15);
  btnBegin16.addEventListener('click', beginPhase16);
  btnBegin17.addEventListener('click', beginPhase17);
  btnBegin18.addEventListener('click', beginPhase18);
  btnBegin19.addEventListener('click', beginPhase19);
  btnBegin20.addEventListener('click', beginPhase20);
  btnBegin21.addEventListener('click', beginPhase21);
  btnBegin22.addEventListener('click', beginPhase22);
  btnBegin23.addEventListener('click', beginPhase23);
  btnBegin24.addEventListener('click', beginPhase24);
  btnBegin25.addEventListener('click', beginPhase25);
  btnReplay.addEventListener('click', restartPhase1);
  btnReplay2.addEventListener('click', restartPhase2);
  btnReplay3.addEventListener('click', restartPhase3);
  btnReplay4.addEventListener('click', restartPhase4);
  btnReplay5.addEventListener('click', restartPhase5);
  btnReplay6.addEventListener('click', restartPhase6);
  btnReplay7.addEventListener('click', restartPhase7);
  btnReplay8.addEventListener('click', restartPhase8);
  btnReplay9.addEventListener('click', restartPhase9);
  btnReplay10.addEventListener('click', restartPhase10);
  btnReplay11.addEventListener('click', restartPhase11);
  btnReplay12.addEventListener('click', restartPhase12);
  btnReplay13.addEventListener('click', restartPhase13);
  btnReplay14.addEventListener('click', restartPhase14);
  btnReplay15.addEventListener('click', restartPhase15);
  btnReplay16.addEventListener('click', restartPhase16);
  btnReplay17.addEventListener('click', restartPhase17);
  btnReplay18.addEventListener('click', restartPhase18);
  btnReplay19.addEventListener('click', restartPhase19);
  btnReplay20.addEventListener('click', restartPhase20);
  btnReplay21.addEventListener('click', restartPhase21);
  btnReplay22.addEventListener('click', restartPhase22);
  btnReplay23.addEventListener('click', restartPhase23);
  btnReplay24.addEventListener('click', restartPhase24);
  btnReplay25.addEventListener('click', restartPhase25);
  btnClutchHud.addEventListener('click', () => {
    if (currentPhase === 6 && p6.mode === 'playing') {
      audio.init();
      MP.Phase6.toggleClutch(p6, audio);
      updateHUD6();
    }
  });
  btnRestartCycle.addEventListener('click', () => switchToPhase(1, true));
  btnLinger.addEventListener('click', () => {
    completeOverlay.hidden = true;
    state.phase = 'complete';
  });
  btnLinger2.addEventListener('click', () => {
    completeOverlay2.hidden = true;
  });
  btnLinger3.addEventListener('click', () => {
    completeOverlay3.hidden = true;
  });
  btnLinger4.addEventListener('click', () => {
    completeOverlay4.hidden = true;
  });
  btnLinger5.addEventListener('click', () => {
    completeOverlay5.hidden = true;
  });
  btnLinger6.addEventListener('click', () => {
    completeOverlay6.hidden = true;
  });
  btnLinger7.addEventListener('click', () => {
    completeOverlay7.hidden = true;
  });
  btnLinger8.addEventListener('click', () => {
    completeOverlay8.hidden = true;
  });
  btnLinger9.addEventListener('click', () => {
    completeOverlay9.hidden = true;
  });
  btnLinger10.addEventListener('click', () => {
    completeOverlay10.hidden = true;
  });
  btnLinger11.addEventListener('click', () => {
    completeOverlay11.hidden = true;
  });
  btnLinger12.addEventListener('click', () => {
    completeOverlay12.hidden = true;
  });
  btnLinger13.addEventListener('click', () => {
    completeOverlay13.hidden = true;
  });
  btnLinger14.addEventListener('click', () => {
    completeOverlay14.hidden = true;
  });
  btnLinger15.addEventListener('click', () => {
    completeOverlay15.hidden = true;
  });
  btnLinger16.addEventListener('click', () => {
    completeOverlay16.hidden = true;
  });
  btnLinger17.addEventListener('click', () => {
    completeOverlay17.hidden = true;
  });
  btnLinger18.addEventListener('click', () => {
    completeOverlay18.hidden = true;
  });
  btnLinger19.addEventListener('click', () => {
    completeOverlay19.hidden = true;
  });
  btnLinger20.addEventListener('click', () => {
    completeOverlay20.hidden = true;
  });
  btnLinger21.addEventListener('click', () => {
    completeOverlay21.hidden = true;
  });
  btnLinger22.addEventListener('click', () => {
    completeOverlay22.hidden = true;
  });
  btnLinger23.addEventListener('click', () => {
    completeOverlay23.hidden = true;
  });
  btnLinger24.addEventListener('click', () => {
    completeOverlay24.hidden = true;
  });
  btnLinger25.addEventListener('click', () => {
    completeOverlay25.hidden = true;
  });
  btnHint.addEventListener('click', triggerHint);
  btnAudio.addEventListener('click', toggleAudio);
  btnReset.addEventListener('click', () => {
    if (currentPhase === 1) restartPhase1();
    else if (currentPhase === 2) restartPhase2();
    else if (currentPhase === 3) restartPhase3();
    else if (currentPhase === 4) restartPhase4();
    else if (currentPhase === 5) restartPhase5();
    else if (currentPhase === 6) restartPhase6();
    else if (currentPhase === 7) restartPhase7();
    else if (currentPhase === 8) restartPhase8();
    else if (currentPhase === 9) restartPhase9();
    else if (currentPhase === 10) restartPhase10();
    else if (currentPhase === 11) restartPhase11();
    else if (currentPhase === 12) restartPhase12();
    else if (currentPhase === 13) restartPhase13();
    else if (currentPhase === 14) restartPhase14();
    else if (currentPhase === 15) restartPhase15();
    else if (currentPhase === 16) restartPhase16();
    else if (currentPhase === 17) restartPhase17();
    else if (currentPhase === 18) restartPhase18();
    else if (currentPhase === 19) restartPhase19();
    else if (currentPhase === 20) restartPhase20();
    else if (currentPhase === 21) restartPhase21();
    else if (currentPhase === 22) restartPhase22();
    else if (currentPhase === 23) restartPhase23();
    else if (currentPhase === 24) restartPhase24();
    else restartPhase25();
  });
  weirBtns.forEach((btn) => {
    btn.addEventListener('click', () => selectGate(Number(btn.dataset.gate)));
  });

  // Boot into Phase I with Phase II one click away
  hudReadout.classList.add('hidden');
  resize();
  scrambleAngles();
  requestAnimationFrame(frame);
})(window);
