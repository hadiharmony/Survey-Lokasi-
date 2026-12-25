import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { WALL_PRESETS, FABRIC_PRESETS, VenetianColorCombo, ZebraFamilyId } from "../types/gorden";
import {
  DEFAULT_VENETIAN_EXTRAS,
  DayLight,
  MonsoonVisualModel,
  OutdoorWeather,
  PvcStripTint,
  VenetianComboPattern,
  WindowVisualizerProps,
  shadeColor,
} from "./visualizer/types";
import {
  AwningScene,
  HnhScene,
  JipprollScene,
  KanopiScene,
  PvcStripScene,
  SkylightScene,
} from "./visualizer/OutdoorScenes";
import {
  InteriorScene,
  MonsoonOutdoorScene,
} from "./visualizer/InteriorScenes";

export type { WindowVisualizerProps };

export function WindowVisualizer({
  widthCm,
  heightCm,
  mountType,
  product,
  curtainStyle,
  pleatRatio,
  includeSheer,
  sheerProduct,
  includeRail,
  includeBoxCover,
  slatWidthMm,
  zebraFamily,
  isMonsoon,
  isRollerOutdoor,
  outdoorOperation,
  onChangeOutdoorOperation,
  monsoonModel,
  onChangeMonsoonModel,
  monsoonBackingCount,
  isPvcStrip,
  pvcStripModel,
  onChangePvcStripModel,
  pvcStripCount,
  pvcStripIncludeCoverPlate,
  pvcStripIncludeBottomCover,
  isSkylight,
  skylightModel,
  onChangeSkylightModel,
  skylightBackingCount,
  skylightIsMotorized,
  isJipproll,
  jipprollModel,
  onChangeJipprollModel,
  jipprollIsMotorized,
  isHnh,
  hnhShape,
  onChangeHnhShape,
  hnhProfileLabel,
  hnhHasMeshTop,
  hnhSideDepthCm,
  hnhHasPipes,
  isAwning,
  awningValanceStyle,
  onChangeAwningValanceStyle,
  awningStriped,
  onChangeAwningStriped,
  awningHasBoxCover,
  awningIsMotorized,
  isKanopi,
  kanopiKind,
  kanopiLipatModel,
  onChangeKanopiLipatModel,
  kanopiPermanenModel,
  onChangeKanopiPermanenModel,
  kanopiFrameLabel,
  kanopiPipingWhite,
  onChangeKanopiPipingWhite,
  kanopiSideHeightCm,
  kanopiSlopeDepthCm,
  venetianColorCombo,
  onChangeVenetianColorCombo,
  fabricColorOverride,
  onChangeFabricColor,
}: WindowVisualizerProps) {
  const [wallHex, setWallHex] = useState(WALL_PRESETS[0].hex);
  const [localFabricHex, setLocalFabricHex] = useState<string | null>(null);
  const [lightMode, setLightMode] = useState<DayLight>('siang');
  const [weatherMode, setWeatherMode] = useState<OutdoorWeather>('hujan');
  const [coldRoomOn, setColdRoomOn] = useState(true);
  const [stripTint, setStripTint] = useState<PvcStripTint>('clear');
  const [localPvcStripModel, setLocalPvcStripModel] = useState<'reguler' | 'magnetic'>('reguler');
  const [localSkylightModel, setLocalSkylightModel] = useState<'flat' | 'roman'>('flat');
  const [localJipprollModel, setLocalJipprollModel] = useState<'110' | '120'>('110');
  const [localHnhShape, setLocalHnhShape] = useState<'straight' | 'l_type' | 'u_type'>('u_type');
  const [localAwningValance, setLocalAwningValance] = useState<'wave' | 'straight'>('wave');
  const [localAwningStriped, setLocalAwningStriped] = useState(false);
  const [localKanopiLipatModel, setLocalKanopiLipatModel] = useState<'lengkung' | 'standart'>('standart');
  const [localKanopiPermanenModel, setLocalKanopiPermanenModel] = useState<1 | 2 | 3 | 4 | 5 | 6>(1);
  const [localKanopiPiping, setLocalKanopiPiping] = useState(true);
  const [localMonsoonModel, setLocalMonsoonModel] = useState<MonsoonVisualModel>('roman');
  const [localOutdoorOp, setLocalOutdoorOp] = useState<'manual_crank' | 'motorized'>('manual_crank');
  const [openness, setOpenness] = useState(35); // 0 = tertutup penuh, 100 = terbuka penuh
  // -90° = tutup kiri/bawah, 0° = bilah lurus terbuka penuh, +90° = tutup kanan/atas
  const [slatTilt, setSlatTilt] = useState(-70);
  // 0 = kain tertutup rapat, 100 = posisi terbuka (sheer / lipat) khusus Zebra/Venus/Ares
  const [fabricOpen, setFabricOpen] = useState(55);
  const [localVenetianCombo, setLocalVenetianCombo] =
    useState<VenetianColorCombo>('standard');
  const [venetianPattern, setVenetianPattern] = useState<VenetianComboPattern>('blok');
  const [extraSlatColors, setExtraSlatColors] =
    useState<[string, string, string, string]>(DEFAULT_VENETIAN_EXTRAS);
  const [activeSlotIdx, setActiveSlotIdx] = useState(0);

  const activeAwningValance: 'wave' | 'straight' =
    awningValanceStyle !== undefined ? awningValanceStyle : localAwningValance;
  const setAwningValance = (s: 'wave' | 'straight') => {
    setLocalAwningValance(s);
    if (onChangeAwningValanceStyle) onChangeAwningValanceStyle(s);
  };
  const activeAwningStriped =
    awningStriped !== undefined ? awningStriped : localAwningStriped;
  const setAwningStriped = (v: boolean) => {
    setLocalAwningStriped(v);
    if (onChangeAwningStriped) onChangeAwningStriped(v);
  };
  const activeKanopiKind: 'lipat' | 'permanen' = kanopiKind || 'lipat';
  const activeKanopiLipatModel: 'lengkung' | 'standart' =
    kanopiLipatModel !== undefined ? kanopiLipatModel : localKanopiLipatModel;
  const setKanopiLipatModel = (m: 'lengkung' | 'standart') => {
    setLocalKanopiLipatModel(m);
    if (onChangeKanopiLipatModel) onChangeKanopiLipatModel(m);
  };
  const activeKanopiPermanenModel: 1 | 2 | 3 | 4 | 5 | 6 =
    kanopiPermanenModel !== undefined ? kanopiPermanenModel : localKanopiPermanenModel;
  const setKanopiPermanenModel = (m: 1 | 2 | 3 | 4 | 5 | 6) => {
    setLocalKanopiPermanenModel(m);
    if (onChangeKanopiPermanenModel) onChangeKanopiPermanenModel(m);
  };
  const activeKanopiPiping =
    kanopiPipingWhite !== undefined ? kanopiPipingWhite : localKanopiPiping;
  const setKanopiPiping = (v: boolean) => {
    setLocalKanopiPiping(v);
    if (onChangeKanopiPipingWhite) onChangeKanopiPipingWhite(v);
  };
  const activeSkylightModel: 'flat' | 'roman' =
    skylightModel !== undefined ? skylightModel : localSkylightModel;
  const setSkylightModel = (model: 'flat' | 'roman') => {
    setLocalSkylightModel(model);
    if (onChangeSkylightModel) onChangeSkylightModel(model);
  };

  const activeJipprollModel: '110' | '120' =
    jipprollModel !== undefined ? jipprollModel : localJipprollModel;
  const setJipprollModel = (model: '110' | '120') => {
    setLocalJipprollModel(model);
    if (onChangeJipprollModel) onChangeJipprollModel(model);
  };

  const activeHnhShape: 'straight' | 'l_type' | 'u_type' =
    hnhShape !== undefined ? hnhShape : localHnhShape;
  const setHnhShape = (shape: 'straight' | 'l_type' | 'u_type') => {
    setLocalHnhShape(shape);
    if (onChangeHnhShape) onChangeHnhShape(shape);
  };

  const activePvcStripModel: 'reguler' | 'magnetic' =
    pvcStripModel !== undefined ? pvcStripModel : localPvcStripModel;
  const setPvcStripModel = (model: 'reguler' | 'magnetic') => {
    if (onChangePvcStripModel) onChangePvcStripModel(model);
    else setLocalPvcStripModel(model);
  };

  const activeMonsoonModel: MonsoonVisualModel =
    monsoonModel !== undefined ? monsoonModel : localMonsoonModel;
  const activeOutdoorOp: 'manual_crank' | 'motorized' =
    outdoorOperation !== undefined ? outdoorOperation : localOutdoorOp;
  const setOutdoorOp = (op: 'manual_crank' | 'motorized') => {
    setLocalOutdoorOp(op);
    if (onChangeOutdoorOperation) onChangeOutdoorOperation(op);
  };
  const setMonsoonModel = (model: MonsoonVisualModel) => {
    if (onChangeMonsoonModel) onChangeMonsoonModel(model);
    else setLocalMonsoonModel(model);
  };

  const activeFabricOverride =
    onChangeFabricColor !== undefined ? fabricColorOverride ?? null : localFabricHex;
  const setFabricColor = (hex: string | null) => {
    if (onChangeFabricColor) onChangeFabricColor(hex);
    else setLocalFabricHex(hex);
  };

  const activeVenetianCombo: VenetianColorCombo =
    venetianColorCombo !== undefined ? venetianColorCombo : localVenetianCombo;
  const setVenetianCombo = (combo: VenetianColorCombo) => {
    if (onChangeVenetianColorCombo) onChangeVenetianColorCombo(combo);
    else setLocalVenetianCombo(combo);
    if (combo === 'standard') setActiveSlotIdx(0);
    else if (combo === 'combo_3' && activeSlotIdx > 2) setActiveSlotIdx(0);
  };

  const safeW = Math.max(40, Math.min(600, Number(widthCm) || 180));
  const safeH = Math.max(40, Math.min(400, Number(heightCm) || 220));

  // Scale window cleanly inside SVG canvas (viewBox 420 x 285)
  const canvasW = 420;
  const canvasH = 285;
  const maxWinW = 306;
  const maxWinH = 208;
  const ratio = safeW / safeH;

  let winW = maxWinW;
  let winH = winW / ratio;
  if (winH > maxWinH) {
    winH = maxWinH;
    winW = winH * ratio;
  }

  const winX = (canvasW - winW) / 2;
  const winY = 38 + (maxWinH - winH) / 2;

  const isCurtain = product.category === 'gorden' || product.category === 'vitrase';
  const coverPadX = mountType === 'outside' ? 14 : 0;
  const coverPadTop = mountType === 'outside' ? 16 : 0;
  const coverPadBottom = mountType === 'outside' ? (isCurtain ? 24 : 8) : 0;

  const covX = winX - coverPadX;
  const covY = winY - coverPadTop;
  const covW = winW + coverPadX * 2;
  const covH = winH + coverPadTop + coverPadBottom;

  const skyFill =
    lightMode === 'siang'
      ? ['#CBE0EC', '#EAF3F7']
      : lightMode === 'sore'
      ? ['#E6B98A', '#F6DEC1']
      : ['#1E2A3A', '#314258'];

  const wallAmbient = lightMode === 'malam' ? 0.72 : lightMode === 'sore' ? 0.94 : 1;

  // Curtain open fraction per side (tight gathered stack ~6% per side at 100%)
  const openFrac = openness / 100;
  const panelW = Math.max(covW * 0.06, (covW / 2) * (1 - openFrac * 0.88));
  const foldCount = Math.max(3, Math.round(pleatRatio * (panelW / 22) + 2));
  const baseColor = activeFabricOverride || product.colorHex || '#4B5056';
  const darkFold = shadeColor(baseColor, -34);
  const lightFold = shadeColor(baseColor, 24);
  const sheerHex = sheerProduct?.colorHex || '#F3EFE6';

  const isVertical = product.category === 'vertical';
  const isVenetian = product.category === 'venetian';
  const isZebraCategory = product.category === 'zebra';
  const isHorizontalBlind = product.category === 'wooden' || isVenetian;
  const hasTiltControl = isVertical || isHorizontalBlind;
  const effectiveZebraFamily: ZebraFamilyId =
    zebraFamily ||
    (product.name.toLowerCase().includes('venus')
      ? 'venus'
      : product.name.toLowerCase().includes('ares')
      ? 'ares'
      : 'zebra');
  const fabricOpenFrac = fabricOpen / 100;
  const zebraMechanismLabel =
    effectiveZebraFamily === 'venus'
      ? 'Putar Bilah Sheer Venus'
      : effectiveZebraFamily === 'ares'
      ? 'Lipat Panel Ares'
      : 'Geser Lapisan Zebra';
  const zebraStatusLabel =
    fabricOpen <= 10
      ? 'Posisi Tertutup'
      : fabricOpen >= 90
      ? effectiveZebraFamily === 'ares'
        ? 'Posisi Terbuka'
        : 'Terbuka Sheer'
      : effectiveZebraFamily === 'ares'
      ? 'Setengah Lipat'
      : 'Semi Terang';

  // Venetian multi-color slat palette (1, 3, or 5 colors)
  const venetianColorCount = isVenetian
    ? activeVenetianCombo === 'combo_5'
      ? 5
      : activeVenetianCombo === 'combo_3'
      ? 3
      : 1
    : 1;
  const slatPalette = Array.from({ length: venetianColorCount }, (_, idx) =>
    idx === 0 ? baseColor : extraSlatColors[idx - 1]
  );
  const safeActiveSlotIdx =
    isVenetian && activeSlotIdx < slatPalette.length ? activeSlotIdx : 0;
  const activeSlotColor = slatPalette[safeActiveSlotIdx] || baseColor;
  const hasCustomExtras = extraSlatColors.some(
    (c, idx) => c.toLowerCase() !== DEFAULT_VENETIAN_EXTRAS[idx].toLowerCase()
  );

  const updateActiveSlotColor = (hex: string) => {
    if (safeActiveSlotIdx === 0) {
      setFabricColor(hex);
      return;
    }
    setExtraSlatColors((prev) => {
      const next: [string, string, string, string] = [...prev] as [
        string,
        string,
        string,
        string
      ];
      next[safeActiveSlotIdx - 1] = hex;
      return next;
    });
  };

  // Tilt physics: -90° closed (left/down), 0° flat open (edge-on), +90° closed (right/up)
  const tiltRad = (slatTilt * Math.PI) / 180;
  const closedFactor = Math.abs(Math.sin(tiltRad));
  const tiltDir = Math.sin(tiltRad); // negative = left/down, positive = right/up

  const tiltStatusLabel = (() => {
    if (Math.abs(slatTilt) <= 5) return 'Terbuka Lurus';
    if (Math.abs(slatTilt) >= 85) {
      if (isVertical) return slatTilt < 0 ? 'Tutup Kiri' : 'Tutup Kanan';
      return slatTilt < 0 ? 'Tutup Bawah' : 'Tutup Atas';
    }
    if (isVertical) return slatTilt < 0 ? 'Serong Kiri' : 'Serong Kanan';
    return slatTilt < 0 ? 'Miring Bawah' : 'Miring Atas';
  })();

  // Shading tuned for directional rotation
  const slatLight = shadeColor(baseColor, 26);
  const slatMid = baseColor;
  const slatDark = shadeColor(baseColor, -30);
  const slatDeep = shadeColor(baseColor, -48);
  const tapeColor = shadeColor(baseColor, -52);
  const paletteShades = slatPalette.map((hex) => ({
    hex,
    light: shadeColor(hex, 26),
    dark: shadeColor(hex, -30),
    deep: shadeColor(hex, -48),
    edge: shadeColor(hex, -20),
  }));

  return (
    <div className="w-full bg-white border border-[#E2E5EC] rounded-lg overflow-hidden">
      <div className="px-4 sm:px-5 py-3 border-b border-[#E2E5EC] flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-[#141921]">
            {isKanopi
              ? activeKanopiKind === 'lipat'
                ? `Simulasi Kanopi Lipat ${
                    activeKanopiLipatModel === 'lengkung' ? 'Lengkung' : 'Standart'
                  }`
                : `Simulasi Kanopi Permanen (Model ${activeKanopiPermanenModel})`
              : isAwning
              ? 'Simulasi Awning Retractable'
              : isHnh
              ? 'Simulasi Rel H&H (RS / Hotel)'
              : isJipproll
              ? `Simulasi Jipproll ${activeJipprollModel}`
              : isSkylight
              ? 'Simulasi Atap Kaca Skylight'
              : isPvcStrip
              ? 'Simulasi Pintu Ruang Pendingin'
              : isRollerOutdoor
              ? 'Simulasi Roller Outdoor'
              : isMonsoon
              ? 'Simulasi Outdoor Teras'
              : 'Simulasi Visual Jendela'}
          </h3>
          <p className="text-xs text-[#525B6B] tabular-nums">
            {isKanopi
              ? activeKanopiKind === 'lipat'
                ? `Lebar ${Math.max(100, Number(widthCm) || 300)} × Depan ${Math.max(60, Number(heightCm) || 120)} cm · Dickson / Mehler`
                : `L ${Math.max(100, Number(widthCm) || 250)} cm · ${
                    kanopiFrameLabel || 'Alumunium'
                  } · ${activeKanopiPermanenModel >= 5 ? 'Model Kubah' : 'Rangka Permanen'}`
              : isAwning
              ? `Lebar ${Math.max(100, Number(widthCm) || 300)} × Proyeksi ${Math.max(100, Number(heightCm) || 200)} cm · ${
                  awningIsMotorized ? 'Motorized (Remote)' : 'Manual Hand Crank'
                }${awningHasBoxCover ? ' · Cover Box' : ''}`
              : isHnh
              ? `${hnhProfileLabel || 'H&H Track'} · Model ${
                  activeHnhShape === 'u_type'
                    ? 'U Type (2 sudut)'
                    : activeHnhShape === 'l_type'
                    ? 'L Type (1 sudut)'
                    : 'Lurus (--)'
                } · ${hnhHasMeshTop ? 'Kain RS (Jaring Atas)' : 'Kain Gorden Ekonomis'}`
              : isJipproll
              ? `Proporsi ${safeW} × ${safeH} cm · Frame Keliling ${
                  activeJipprollModel === '120' ? '120 mm' : '110 mm'
                } · ${jipprollIsMotorized ? 'Motorized' : 'Manual'}`
              : isSkylight
              ? `Lebar ${safeW} × Panjang ${safeH} cm · Model ${
                  activeSkylightModel === 'roman' ? 'Roman' : 'Flat'
                }${
                  activeSkylightModel === 'roman' && skylightBackingCount
                    ? ` · ${skylightBackingCount} backing bar`
                    : ''
                } · ${skylightIsMotorized ? 'Motorized' : 'Manual Spring'}`
              : isPvcStrip
              ? `Proporsi ${safeW} × ${safeH} cm · ${
                  activePvcStripModel === 'magnetic' ? 'Magnetic 35cm' : 'Reguler 20cm'
                } · ${pvcStripCount || (activePvcStripModel === 'magnetic' ? Math.max(1, Math.ceil(safeW / 35)) : Math.max(1, Math.ceil(safeW / 15)))} daun`
              : isRollerOutdoor
              ? `Proporsi ${safeW} × ${safeH} cm · Serge Ferrari · ${
                  activeOutdoorOp === 'motorized' ? 'Motorized (Remote)' : 'Manual Hand Crank'
                }`
              : isMonsoon
              ? `Proporsi ${safeW} × ${safeH} cm · Model ${
                  activeMonsoonModel === 'roman' ? 'Roman' : 'Roller'
                } · Kawat Sling`
              : `Proporsi ${safeW} × ${safeH} cm · ${
                  mountType === 'inside' ? 'Dalam Kusen' : 'Luar Kusen'
                }`}
          </p>
        </div>

        <div className="flex items-center gap-1 p-0.5 bg-[#EEF0F4] rounded-md">
          {(['siang', 'sore', 'malam'] as DayLight[]).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setLightMode(mode)}
              className={`px-2.5 py-1 text-xs font-medium rounded transition-colors capitalize whitespace-nowrap ${
                lightMode === mode
                  ? 'bg-white text-[#141921] shadow-xs'
                  : 'text-[#525B6B] hover:text-[#141921]'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      <div className="relative w-full" style={{ backgroundColor: wallHex }}>
        {isKanopi ? (
          <KanopiScene
            canvasW={canvasW}
            canvasH={canvasH}
            widthCm={widthCm}
            heightCm={heightCm}
            activeKanopiKind={activeKanopiKind}
            activeKanopiLipatModel={activeKanopiLipatModel}
            activeKanopiPermanenModel={activeKanopiPermanenModel}
            activeKanopiPiping={activeKanopiPiping}
            activeFabricOverride={activeFabricOverride}
            kanopiSideHeightCm={kanopiSideHeightCm}
            kanopiSlopeDepthCm={kanopiSlopeDepthCm}
            openness={openness}
            lightMode={lightMode}
            wallAmbient={wallAmbient}
          />
        ) : isAwning ? (
          <AwningScene
            canvasW={canvasW}
            canvasH={canvasH}
            widthCm={widthCm}
            heightCm={heightCm}
            activeAwningStriped={activeAwningStriped}
            activeAwningValance={activeAwningValance}
            activeFabricOverride={activeFabricOverride}
            awningHasBoxCover={awningHasBoxCover}
            awningIsMotorized={awningIsMotorized}
            openness={openness}
            lightMode={lightMode}
            wallAmbient={wallAmbient}
          />
        ) : isHnh ? (
          <HnhScene
            canvasW={canvasW}
            canvasH={canvasH}
            safeW={safeW}
            activeHnhShape={activeHnhShape}
            baseColor={baseColor}
            hnhHasMeshTop={hnhHasMeshTop}
            hnhHasPipes={hnhHasPipes}
            hnhSideDepthCm={hnhSideDepthCm}
            openness={openness}
            lightMode={lightMode}
            wallAmbient={wallAmbient}
          />
        ) : isJipproll ? (
          <JipprollScene
            canvasW={canvasW}
            canvasH={canvasH}
            safeW={safeW}
            safeH={safeH}
            activeJipprollModel={activeJipprollModel}
            baseColor={baseColor}
            jipprollIsMotorized={jipprollIsMotorized}
            openness={openness}
            lightMode={lightMode}
            wallAmbient={wallAmbient}
          />
        ) : isSkylight ? (
          <SkylightScene
            canvasW={canvasW}
            canvasH={canvasH}
            widthCm={widthCm}
            heightCm={heightCm}
            safeW={safeW}
            safeH={safeH}
            activeSkylightModel={activeSkylightModel}
            baseColor={baseColor}
            skylightBackingCount={skylightBackingCount}
            skylightIsMotorized={skylightIsMotorized}
            openness={openness}
            lightMode={lightMode}
            wallAmbient={wallAmbient}
          />
        ) : isPvcStrip ? (
          <PvcStripScene
            canvasW={canvasW}
            canvasH={canvasH}
            safeW={safeW}
            safeH={safeH}
            activePvcStripModel={activePvcStripModel}
            openFrac={openFrac}
            pvcStripCount={pvcStripCount}
            pvcStripIncludeCoverPlate={pvcStripIncludeCoverPlate}
            pvcStripIncludeBottomCover={pvcStripIncludeBottomCover}
            coldRoomOn={coldRoomOn}
            stripTint={stripTint}
            openness={openness}
            wallAmbient={wallAmbient}
          />
        ) : isMonsoon || isRollerOutdoor ? (
          <MonsoonOutdoorScene
            canvasW={canvasW}
            canvasH={canvasH}
            safeW={safeW}
            safeH={safeH}
            activeMonsoonModel={activeMonsoonModel}
            activeOutdoorOp={activeOutdoorOp}
            baseColor={baseColor}
            isRollerOutdoor={isRollerOutdoor}
            monsoonBackingCount={monsoonBackingCount}
            openFrac={openFrac}
            openness={openness}
            product={product}
            lightMode={lightMode}
            weatherMode={weatherMode}
            wallAmbient={wallAmbient}
            wallHex={wallHex}
          />
        ) : (
          <InteriorScene
            canvasW={canvasW}
            canvasH={canvasH}
            safeW={safeW}
            safeH={safeH}
            winX={winX}
            winY={winY}
            winW={winW}
            winH={winH}
            covX={covX}
            covY={covY}
            covW={covW}
            covH={covH}
            skyFill={skyFill}
            wallAmbient={wallAmbient}
            wallHex={wallHex}
            lightMode={lightMode}
            openness={openness}
            openFrac={openFrac}
            panelW={panelW}
            foldCount={foldCount}
            baseColor={baseColor}
            darkFold={darkFold}
            lightFold={lightFold}
            sheerHex={sheerHex}
            product={product}
            curtainStyle={curtainStyle}
            includeSheer={includeSheer}
            includeRail={includeRail}
            includeBoxCover={includeBoxCover}
            isCurtain={isCurtain}
            isVertical={isVertical}
            isVenetian={isVenetian}
            isZebraCategory={isZebraCategory}
            isHorizontalBlind={isHorizontalBlind}
            effectiveZebraFamily={effectiveZebraFamily}
            fabricOpenFrac={fabricOpenFrac}
            closedFactor={closedFactor}
            tiltDir={tiltDir}
            slatTilt={slatTilt}
            slatWidthMm={slatWidthMm}
            slatLight={slatLight}
            slatMid={slatMid}
            slatDark={slatDark}
            slatDeep={slatDeep}
            tapeColor={tapeColor}
            venetianColorCount={venetianColorCount}
            venetianPattern={venetianPattern}
            slatPalette={slatPalette}
            paletteShades={paletteShades}
          />
        )}
      </div>

      {/* Controls footer: fabric color, wall swatches & openness */}
      <div className="px-4 sm:px-5 py-3.5 border-t border-[#E2E5EC] bg-[#FAFBFC] space-y-3">
        {/* Controls khusus Kanopi Lipat & Permanen */}
        {isKanopi ? (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#E2E5EC]">
              {activeKanopiKind === 'lipat' ? (
                <div className="flex items-center gap-1 p-0.5 bg-[#EEF0F4] rounded-md">
                  {(
                    [
                      { id: 'lengkung', label: 'Lipat Lengkung' },
                      { id: 'standart', label: 'Lipat Standart' },
                    ] as { id: 'lengkung' | 'standart'; label: string }[]
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setKanopiLipatModel(opt.id)}
                      className={`px-2.5 py-1 text-[11px] font-medium rounded transition-colors whitespace-nowrap ${
                        activeKanopiLipatModel === opt.id
                          ? 'bg-white text-[#141921] shadow-xs'
                          : 'text-[#525B6B] hover:text-[#141921]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-1 p-0.5 bg-[#EEF0F4] rounded-md">
                  {([1, 2, 3, 4, 5, 6] as (1 | 2 | 3 | 4 | 5 | 6)[]).map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setKanopiPermanenModel(num)}
                      className={`px-2 py-1 text-[11px] font-medium rounded transition-colors whitespace-nowrap ${
                        activeKanopiPermanenModel === num
                          ? 'bg-white text-[#141921] shadow-xs'
                          : 'text-[#525B6B] hover:text-[#141921]'
                      }`}
                    >
                      M{num}
                    </button>
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={() => setKanopiPiping(!activeKanopiPiping)}
                className={`px-2.5 py-1 text-[11px] font-medium rounded border transition-colors whitespace-nowrap ${
                  activeKanopiPiping
                    ? 'border-[#1E5C53] bg-[#1E5C53]/8 text-[#1E5C53]'
                    : 'border-[#E2E5EC] bg-white text-[#525B6B]'
                }`}
              >
                {activeKanopiPiping ? 'Lis Putih: Aktif' : 'Lis Putih: Mati'}
              </button>
            </div>

            {activeKanopiKind === 'lipat' && (
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between text-[11px] mb-1">
                  <span className="font-medium text-[#525B6B]">Posisi Lipatan Kanopi</span>
                  <span className="font-mono font-semibold text-[#141921] tabular-nums">
                    {openness <= 10
                      ? 'Terbuka Penuh'
                      : openness >= 90
                      ? 'Tertutup / Terlipat'
                      : openness >= 40 && openness <= 60
                      ? '½ Terbuka'
                      : `${100 - openness}% Terbuka`}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={openness}
                  onChange={(e) => setOpenness(Number(e.target.value))}
                  className="w-full accent-[#1E5C53] h-1.5 bg-[#DCE0E7] rounded-lg cursor-pointer"
                  aria-label="Posisi lipatan Kanopi Lipat"
                />
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-medium text-[#525B6B] mr-1">Warna Kanvas:</span>
                {[
                  { hex: '#008C6A', label: 'Hijau SharpPoint' },
                  { hex: '#1E5C53', label: 'Hijau Botol' },
                  { hex: '#88343B', label: 'Marun' },
                  { hex: '#1F3A52', label: 'Navy' },
                  { hex: '#262B30', label: 'Hitam' },
                  { hex: '#5D4037', label: 'Cokelat' },
                  { hex: '#B48E6D', label: 'Krem' },
                ].map((c) => (
                  <button
                    key={c.hex}
                    type="button"
                    onClick={() => setFabricColor(c.hex)}
                    title={c.label}
                    aria-label={`Pilih warna kanvas ${c.label}`}
                    className={`w-5 h-5 rounded-full border transition-transform ${
                      (activeFabricOverride || '#008C6A').toLowerCase() === c.hex.toLowerCase()
                        ? 'border-[#1E5C53] ring-2 ring-[#1E5C53]/35 scale-110'
                        : 'border-[#CBD2DC] hover:scale-105'
                    }`}
                    style={{ backgroundColor: c.hex }}
                  />
                ))}
              </div>
              {activeFabricOverride && (
                <button
                  type="button"
                  onClick={() => setFabricColor(null)}
                  className="inline-flex items-center gap-1 text-[11px] text-[#525B6B] hover:text-[#141921]"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset
                </button>
              )}
            </div>
          </div>
        ) : isAwning ? (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#E2E5EC]">
              <div className="flex items-center gap-1 p-0.5 bg-[#EEF0F4] rounded-md">
                {(
                  [
                    { id: 'wave', label: 'Gelombang' },
                    { id: 'straight', label: 'Lurus' },
                  ] as { id: 'wave' | 'straight'; label: string }[]
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setAwningValance(opt.id)}
                    className={`px-2.5 py-1 text-[11px] font-medium rounded transition-colors whitespace-nowrap ${
                      activeAwningValance === opt.id
                        ? 'bg-white text-[#141921] shadow-xs'
                        : 'text-[#525B6B] hover:text-[#141921]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1 p-0.5 bg-[#EEF0F4] rounded-md">
                {[
                  { val: false, label: 'Polos' },
                  { val: true, label: 'Garis-garis' },
                ].map((opt) => (
                  <button
                    key={String(opt.val)}
                    type="button"
                    onClick={() => setAwningStriped(opt.val)}
                    className={`px-2.5 py-1 text-[11px] font-medium rounded transition-colors whitespace-nowrap ${
                      activeAwningStriped === opt.val
                        ? 'bg-white text-[#141921] shadow-xs'
                        : 'text-[#525B6B] hover:text-[#141921]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between text-[11px] mb-1">
                <span className="font-medium text-[#525B6B]">Ekstensi / Bukaan Awning</span>
                <span className="font-mono font-semibold text-[#141921] tabular-nums">
                  {openness <= 5
                    ? 'Terbentang Penuh (100%)'
                    : openness >= 95
                    ? 'Tergulung Rapat'
                    : `${100 - openness}% Terbentang`}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={openness}
                onChange={(e) => setOpenness(Number(e.target.value))}
                className="w-full accent-[#1E5C53] h-1.5 bg-[#DCE0E7] rounded-lg cursor-pointer"
                aria-label="Ekstensi atau bukaan Awning"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-medium text-[#525B6B] mr-1">Warna Kanvas:</span>
                {[
                  { hex: '#EAB308', label: 'Kuning Kafe' },
                  { hex: '#262B30', label: 'Hitam' },
                  { hex: '#64748B', label: 'Abu-Abu' },
                  { hex: '#1E5C53', label: 'Hijau Botol' },
                  { hex: '#88343B', label: 'Marun' },
                  { hex: '#1F3A52', label: 'Navy' },
                  { hex: '#B48E6D', label: 'Terracotta' },
                ].map((c) => (
                  <button
                    key={c.hex}
                    type="button"
                    onClick={() => setFabricColor(c.hex)}
                    title={c.label}
                    aria-label={`Pilih warna kanvas ${c.label}`}
                    className={`w-5 h-5 rounded-full border transition-transform ${
                      (activeFabricOverride || '#EAB308').toLowerCase() === c.hex.toLowerCase()
                        ? 'border-[#1E5C53] ring-2 ring-[#1E5C53]/35 scale-110'
                        : 'border-[#CBD2DC] hover:scale-105'
                    }`}
                    style={{ backgroundColor: c.hex }}
                  />
                ))}
              </div>
              {activeFabricOverride && (
                <button
                  type="button"
                  onClick={() => setFabricColor(null)}
                  className="inline-flex items-center gap-1 text-[11px] text-[#525B6B] hover:text-[#141921]"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset
                </button>
              )}
            </div>
          </div>
        ) : isHnh ? (
          /* Controls khusus Hospital & Hotel Track (H&H) */
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#E2E5EC]">
              <div className="flex items-center gap-1 p-0.5 bg-[#EEF0F4] rounded-md">
                {(
                  [
                    { id: 'straight', label: 'Lurus (--)' },
                    { id: 'l_type', label: 'L Type' },
                    { id: 'u_type', label: 'U Type' },
                  ] as { id: 'straight' | 'l_type' | 'u_type'; label: string }[]
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setHnhShape(opt.id)}
                    className={`px-2.5 py-1 text-[11px] font-medium rounded transition-colors whitespace-nowrap ${
                      activeHnhShape === opt.id
                        ? 'bg-white text-[#141921] shadow-xs'
                        : 'text-[#525B6B] hover:text-[#141921]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <span className="text-[11px] text-[#525B6B]">
                {hnhHasPipes ? 'Gantung Connecting Pipe' : 'Tempel Plafon/Dinding'}
              </span>
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between text-[11px] mb-1">
                <span className="font-medium text-[#525B6B]">Bukaan Gorden Sekat (Geser)</span>
                <span className="font-mono font-semibold text-[#141921] tabular-nums">
                  {openness === 0
                    ? 'Tertutup Penuh (0%)'
                    : openness >= 80
                    ? 'Tersibak (Terbuka)'
                    : `${openness}% Terbuka`}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={85}
                value={Math.min(85, openness)}
                onChange={(e) => setOpenness(Number(e.target.value))}
                className="w-full accent-[#1E5C53] h-1.5 bg-[#DCE0E7] rounded-lg cursor-pointer"
                aria-label="Persentase bukaan gorden sekat H&H"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-medium text-[#525B6B] mr-1">Warna Kain:</span>
                {['#E9C9B3', '#C9DED8', '#D6E4F0', '#E8E3D9', '#8E99A2', '#6B8B83'].map((hex) => {
                  const selected = baseColor.toLowerCase() === hex.toLowerCase();
                  return (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => setFabricColor(hex)}
                      className={`w-5 h-5 rounded-full border transition-transform ${
                        selected
                          ? 'ring-2 ring-offset-1 ring-[#1E5C53] border-white scale-110'
                          : 'border-black/15 hover:scale-105'
                      }`}
                      style={{ backgroundColor: hex }}
                      aria-label={`Warna kain ${hex}`}
                    />
                  );
                })}
              </div>
              {activeFabricOverride && (
                <button
                  type="button"
                  onClick={() => setFabricColor(null)}
                  className="inline-flex items-center gap-1 text-[11px] text-[#525B6B] hover:text-[#141921]"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset
                </button>
              )}
            </div>
          </div>
        ) : isJipproll ? (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#E2E5EC]">
              <div className="flex items-center gap-1 p-0.5 bg-[#EEF0F4] rounded-md">
                {(
                  [
                    { id: '110', label: 'Jipproll 110' },
                    { id: '120', label: 'Jipproll 120' },
                  ] as { id: '110' | '120'; label: string }[]
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setJipprollModel(opt.id)}
                    className={`px-2.5 py-1 text-[11px] font-medium rounded transition-colors whitespace-nowrap ${
                      activeJipprollModel === opt.id
                        ? 'bg-white text-[#141921] shadow-xs'
                        : 'text-[#525B6B] hover:text-[#141921]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <span className="text-[11px] text-[#525B6B]">
                Roller dalam frame keliling · {jipprollIsMotorized ? 'Motorized' : 'Manual'}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between text-[11px] mb-1">
                  <span className="font-medium text-[#525B6B]">Bukaan Jipproll (Naik / Turun)</span>
                  <span className="font-mono font-semibold text-[#141921] tabular-nums">
                    {openness === 0
                      ? 'Tertutup Penuh (0%)'
                      : openness >= 95
                      ? 'Terbuka Penuh (100%)'
                      : `${openness}% Terbuka`}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={openness}
                  onChange={(e) => setOpenness(Number(e.target.value))}
                  className="w-full accent-[#1E5C53] h-1.5 bg-[#DCE0E7] rounded-lg cursor-pointer"
                  aria-label="Persentase bukaan Jipproll"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-medium text-[#525B6B] mr-1">Warna Kain:</span>
                {FABRIC_PRESETS.slice(0, 7).map((preset) => {
                  const selected = baseColor.toLowerCase() === preset.hex.toLowerCase();
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setFabricColor(preset.hex)}
                      title={preset.name}
                      className={`w-5 h-5 rounded-full border transition-transform ${
                        selected
                          ? 'ring-2 ring-offset-1 ring-[#1E5C53] border-white scale-110'
                          : 'border-black/15 hover:scale-105'
                      }`}
                      style={{ backgroundColor: preset.hex }}
                      aria-label={`Warna kain ${preset.name}`}
                    />
                  );
                })}
              </div>
              {activeFabricOverride && (
                <button
                  type="button"
                  onClick={() => setFabricColor(null)}
                  className="inline-flex items-center gap-1 text-[11px] text-[#525B6B] hover:text-[#141921]"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset
                </button>
              )}
            </div>
          </div>
        ) : isSkylight ? (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#E2E5EC]">
              <div className="flex items-center gap-1 p-0.5 bg-[#EEF0F4] rounded-md">
                {(
                  [
                    { id: 'flat', label: 'Skylight Flat' },
                    { id: 'roman', label: 'Skylight Roman' },
                  ] as { id: 'flat' | 'roman'; label: string }[]
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSkylightModel(opt.id)}
                    className={`px-2.5 py-1 text-[11px] font-medium rounded transition-colors whitespace-nowrap ${
                      activeSkylightModel === opt.id
                        ? 'bg-white text-[#141921] shadow-xs'
                        : 'text-[#525B6B] hover:text-[#141921]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <span className="text-[11px] text-[#525B6B]">
                {activeSkylightModel === 'roman'
                  ? 'Lipatan lengkung (Backing Bar SLR 60–100 cm)'
                  : 'Kain tarik datar + Double Wire sling'}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between text-[11px] mb-1">
                  <span className="font-medium text-[#525B6B]">Bukaan Atap Skylight</span>
                  <span className="font-mono font-semibold text-[#141921] tabular-nums">
                    {openness === 0
                      ? 'Tertutup Penuh (0%)'
                      : openness >= 95
                      ? 'Terbuka Penuh (100%)'
                      : `${openness}% Terbuka`}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={openness}
                  onChange={(e) => setOpenness(Number(e.target.value))}
                  className="w-full accent-[#1E5C53] h-1.5 bg-[#DCE0E7] rounded-lg cursor-pointer"
                  aria-label="Persentase bukaan atap skylight"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-medium text-[#525B6B] mr-1">Warna Kain:</span>
                {FABRIC_PRESETS.slice(0, 7).map((preset) => {
                  const selected = baseColor.toLowerCase() === preset.hex.toLowerCase();
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setFabricColor(preset.hex)}
                      title={preset.name}
                      className={`w-5 h-5 rounded-full border transition-transform ${
                        selected
                          ? 'ring-2 ring-offset-1 ring-[#1E5C53] border-white scale-110'
                          : 'border-black/15 hover:scale-105'
                      }`}
                      style={{ backgroundColor: preset.hex }}
                      aria-label={`Warna kain ${preset.name}`}
                    />
                  );
                })}
              </div>
              {activeFabricOverride && (
                <button
                  type="button"
                  onClick={() => setFabricColor(null)}
                  className="inline-flex items-center gap-1 text-[11px] text-[#525B6B] hover:text-[#141921]"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset
                </button>
              )}
            </div>
          </div>
        ) : isPvcStrip ? (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#E2E5EC]">
              <div className="flex items-center gap-1 p-0.5 bg-[#EEF0F4] rounded-md">
                {(
                  [
                    { id: 'reguler', label: 'Reguler (20 cm)' },
                    { id: 'magnetic', label: 'Magnetic (35 cm)' },
                  ] as { id: 'reguler' | 'magnetic'; label: string }[]
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPvcStripModel(opt.id)}
                    className={`px-2.5 py-1 text-[11px] font-medium rounded transition-colors whitespace-nowrap ${
                      activePvcStripModel === opt.id
                        ? 'bg-white text-[#141921] shadow-xs'
                        : 'text-[#525B6B] hover:text-[#141921]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1 p-0.5 bg-[#EEF0F4] rounded-md">
                {[
                  { val: true, label: 'Ruang Pendingin' },
                  { val: false, label: 'Normal' },
                ].map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => setColdRoomOn(opt.val)}
                    className={`px-2 py-1 text-[11px] font-medium rounded transition-colors whitespace-nowrap ${
                      coldRoomOn === opt.val
                        ? 'bg-white text-[#141921] shadow-xs'
                        : 'text-[#525B6B] hover:text-[#141921]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
              <div>
                <span className="block text-[11px] font-medium text-[#525B6B] mb-1.5">
                  Tipe Warna Strip PVC
                </span>
                <div className="flex items-center gap-1.5">
                  {(
                    [
                      { id: 'clear', label: 'Clear', swatch: '#E2EFF5' },
                      { id: 'cool_blue', label: 'Biru Dingin', swatch: '#99D5F0' },
                      { id: 'amber', label: 'Amber', swatch: '#F0BE73' },
                    ] as { id: PvcStripTint; label: string; swatch: string }[]
                  ).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setStripTint(t.id)}
                      className={`inline-flex items-center gap-1.5 px-2 py-1 text-[11px] font-medium rounded border transition-colors ${
                        stripTint === t.id
                          ? 'bg-white border-[#1E5C53] text-[#141921]'
                          : 'bg-white/70 border-[#D4D8E1] text-[#525B6B]'
                      }`}
                    >
                      <span
                        className="w-3 h-3 rounded-full border border-black/15"
                        style={{ backgroundColor: t.swatch }}
                      />
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-[11px] font-medium text-[#525B6B] mb-1">
                  <span>Simulasi Lewat / Singkap Tirai</span>
                  <span className="font-mono tabular-nums text-[#141921]">{openness}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={openness}
                  onChange={(e) => setOpenness(Number(e.target.value))}
                  className="w-full accent-[#1E5C53] h-1.5 bg-[#DCE0E7] rounded-lg cursor-pointer"
                  aria-label="Persentase tirai PVC strip tersingkap"
                />
              </div>
            </div>
          </div>
        ) : (
        <>
        {/* Model & Cuaca Outdoor (khusus Monsoon Blinds & Roller Outdoor) */}
        {(isMonsoon || isRollerOutdoor) && (
          <div className="pb-2.5 border-b border-[#E2E5EC] space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              {isRollerOutdoor ? (
                <div className="flex items-center gap-1 p-0.5 bg-[#EEF0F4] rounded-md">
                  {(
                    [
                      { id: 'manual_crank', label: 'Manual (Hand Crank)' },
                      { id: 'motorized', label: 'Motorized (Remote)' },
                    ] as { id: 'manual_crank' | 'motorized'; label: string }[]
                  ).map((op) => (
                    <button
                      key={op.id}
                      type="button"
                      onClick={() => setOutdoorOp(op.id)}
                      className={`px-2 py-1 text-[11px] font-medium rounded transition-colors whitespace-nowrap ${
                        activeOutdoorOp === op.id
                          ? 'bg-white text-[#141921] shadow-xs'
                          : 'text-[#525B6B] hover:text-[#141921]'
                      }`}
                    >
                      {op.label}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="flex items-center gap-1 p-0.5 bg-[#EEF0F4] rounded-md">
                  {(
                    [
                      { id: 'roman', label: 'Model Roman' },
                      { id: 'roller', label: 'Model Roller' },
                    ] as { id: MonsoonVisualModel; label: string }[]
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setMonsoonModel(opt.id)}
                      className={`px-2.5 py-1 text-[11px] font-medium rounded transition-colors whitespace-nowrap ${
                        activeMonsoonModel === opt.id
                          ? 'bg-white text-[#141921] shadow-xs'
                          : 'text-[#525B6B] hover:text-[#141921]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}

              <div className="flex items-center gap-1 p-0.5 bg-[#EEF0F4] rounded-md">
                {(
                  [
                    { id: 'cerah', label: 'Cerah' },
                    { id: 'hujan', label: 'Hujan Tampias' },
                  ] as { id: OutdoorWeather; label: string }[]
                ).map((w) => (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => setWeatherMode(w.id)}
                    className={`px-2 py-1 text-[11px] font-medium rounded transition-colors whitespace-nowrap ${
                      weatherMode === w.id
                        ? 'bg-white text-[#141921] shadow-xs'
                        : 'text-[#525B6B] hover:text-[#141921]'
                    }`}
                  >
                    {w.label}
                  </button>
                ))}
              </div>
            </div>
            <p className="text-[11px] text-[#525B6B]">
              {isRollerOutdoor
                ? activeOutdoorOp === 'motorized'
                  ? 'Motorized System: kain mesh Serge Ferrari dengan motor tubular, receiver & remote control + kawat sling penahan angin.'
                  : 'Manual Hand Crank: kain mesh Serge Ferrari dengan Control Unit & tongkat engkol (Hal. 3) + kawat sling penahan angin.'
                : activeMonsoonModel === 'roman'
                ? 'PVC Clear lipat horizontal dengan Backing Bar (BR), Pully (P), Ring U/W/D & kawat sling (LW) penahan angin.'
                : 'PVC Clear 0,6mm gulung pada Tube dengan Chain/Crank & kawat sling samping penahan angin.'}
            </p>
          </div>
        )}

        {/* Kombinasi Warna Slat (khusus Venetian Blinds) */}
        {isVenetian && (
          <div className="pb-2.5 border-b border-[#E2E5EC] space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-medium text-[#525B6B]">
                Kombinasi Warna Slat
              </span>
              <div className="flex items-center gap-1 p-0.5 bg-[#EEF0F4] rounded-md">
                {(
                  [
                    { id: 'standard', label: '1 Warna' },
                    { id: 'combo_3', label: '3 Warna' },
                    { id: 'combo_5', label: '5 Warna' },
                  ] as { id: VenetianColorCombo; label: string }[]
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setVenetianCombo(opt.id)}
                    className={`px-2 py-0.5 text-[11px] font-medium rounded transition-colors whitespace-nowrap ${
                      activeVenetianCombo === opt.id
                        ? 'bg-white text-[#141921] shadow-xs'
                        : 'text-[#525B6B] hover:text-[#141921]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {venetianColorCount > 1 && (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {slatPalette.map((hex, idx) => {
                    const isSelected = safeActiveSlotIdx === idx;
                    return (
                      <button
                        key={`slot-${idx}`}
                        type="button"
                        onClick={() => setActiveSlotIdx(idx)}
                        className={`inline-flex items-center gap-1.5 px-2 py-1 text-[11px] font-medium rounded-md border transition-colors ${
                          isSelected
                            ? 'bg-white border-[#1E5C53] text-[#141921] ring-1 ring-[#1E5C53]/30'
                            : 'bg-white/70 border-[#D4D8E1] text-[#525B6B] hover:border-[#1E5C53]'
                        }`}
                        title={`Atur warna slot ${idx + 1}`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0"
                          style={{ backgroundColor: hex }}
                        />
                        <span>#{idx + 1}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-1 p-0.5 bg-[#EEF0F4] rounded-md">
                  {(
                    [
                      { id: 'blok', label: 'Blok' },
                      { id: 'selang', label: 'Selang' },
                    ] as { id: VenetianComboPattern; label: string }[]
                  ).map((pat) => (
                    <button
                      key={pat.id}
                      type="button"
                      onClick={() => setVenetianPattern(pat.id)}
                      className={`px-2 py-0.5 text-[10.5px] font-medium rounded transition-colors whitespace-nowrap ${
                        venetianPattern === pat.id
                          ? 'bg-white text-[#141921] shadow-xs'
                          : 'text-[#525B6B] hover:text-[#141921]'
                      }`}
                    >
                      {pat.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Warna Kain / Slat */}
        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-[11px] font-medium text-[#525B6B]">
              {isRollerOutdoor
                ? 'Warna Kain Serge Ferrari'
                : isMonsoon
                ? 'Warna Lis Dickson (Anti-UV)'
                : isVenetian && venetianColorCount > 1
                ? `Warna Slat #${safeActiveSlotIdx + 1}`
                : `Warna ${isCurtain ? 'Kain Gorden' : 'Bahan / Slat Blinds'}`}
              <span className="font-mono text-[#141921] ml-1.5 uppercase">
                {activeSlotColor}
              </span>
            </span>
            {(activeFabricOverride || (isVenetian && hasCustomExtras)) && (
              <button
                type="button"
                onClick={() => {
                  setFabricColor(null);
                  if (isVenetian) setExtraSlatColors(DEFAULT_VENETIAN_EXTRAS);
                }}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-[#1E5C53] hover:underline"
              >
                <RotateCcw className="w-3 h-3" />
                Reset warna
              </button>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {FABRIC_PRESETS.map((fabric) => {
              const selected = activeSlotColor.toLowerCase() === fabric.hex.toLowerCase();
              return (
                <button
                  key={fabric.id}
                  type="button"
                  title={fabric.name}
                  aria-label={`Warna ${fabric.name}`}
                  onClick={() => updateActiveSlotColor(fabric.hex)}
                  className={`w-6 h-6 rounded-full border transition-transform ${
                    selected
                      ? 'border-[#1E5C53] ring-2 ring-[#1E5C53]/35 scale-110'
                      : 'border-[#CBD2DC] hover:scale-105'
                  }`}
                  style={{ backgroundColor: fabric.hex }}
                />
              );
            })}
            <label
              title="Pilih warna bebas"
              className="w-6 h-6 rounded-full border border-dashed border-[#94A3B8] overflow-hidden cursor-pointer flex items-center justify-center bg-white hover:border-[#1E5C53]"
            >
              <input
                type="color"
                value={activeSlotColor.length === 7 ? activeSlotColor : '#4B5056'}
                onChange={(e) => updateActiveSlotColor(e.target.value)}
                aria-label="Pilih warna kustom"
                className="w-8 h-8 cursor-pointer opacity-100 border-0 p-0 bg-transparent"
              />
            </label>
          </div>
        </div>

        {/* Wall color + Openness (+ Slat tilt for Vertical/Venetian/Wooden) */}
        <div className="pt-2.5 border-t border-[#E2E5EC] space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
            <div>
              <span className="block text-[11px] font-medium text-[#525B6B] mb-1.5">
                {isMonsoon || isRollerOutdoor ? 'Warna Tiang / Fasad Luar' : 'Warna Dinding Ruangan'}
              </span>
              <div className="flex items-center gap-2">
                {WALL_PRESETS.map((wall) => (
                  <button
                    key={wall.id}
                    type="button"
                    title={wall.name}
                    aria-label={`Dinding ${wall.name}`}
                    onClick={() => setWallHex(wall.hex)}
                    className={`w-6 h-6 rounded-full border transition-transform ${
                      wallHex === wall.hex
                        ? 'border-[#1E5C53] ring-2 ring-[#1E5C53]/30 scale-110'
                        : 'border-[#CBD2DC] hover:scale-105'
                    }`}
                    style={{ backgroundColor: wall.hex }}
                  />
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-[11px] font-medium text-[#525B6B] mb-1">
                <span>
                  {isRollerOutdoor
                    ? 'Gulung Naik (Roller Outdoor)'
                    : isMonsoon
                    ? activeMonsoonModel === 'roman'
                      ? 'Tarik Naik (Lipat Roman)'
                      : 'Gulung Naik (Roller)'
                    : isVertical
                    ? 'Simulasi Geser Daun'
                    : isHorizontalBlind || isZebraCategory || product.category === 'roller'
                    ? 'Simulasi Tarik Naik'
                    : 'Simulasi Bukaan'}
                </span>
                <span className="font-mono tabular-nums text-[#141921]">{openness}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={openness}
                onChange={(e) => setOpenness(Number(e.target.value))}
                className="w-full accent-[#1E5C53] h-1.5 bg-[#DCE0E7] rounded-lg cursor-pointer"
                aria-label="Persentase bukaan gorden atau blinds"
              />
            </div>
          </div>

          {hasTiltControl && (
            <div className="pt-2.5 border-t border-[#E2E5EC]">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-medium text-[#525B6B] mb-1.5">
                <span>
                  {isVertical ? 'Putar Bilah Vertikal' : 'Sudut Daun / Slat'}
                </span>
                <span className="font-mono tabular-nums text-[#141921]">
                  {slatTilt > 0 ? `+${slatTilt}°` : `${slatTilt}°`} · {tiltStatusLabel}
                </span>
              </div>
              <input
                type="range"
                min={-90}
                max={90}
                step={5}
                value={slatTilt}
                onChange={(e) => setSlatTilt(Number(e.target.value))}
                className="w-full accent-[#1E5C53] h-1.5 bg-[#DCE0E7] rounded-lg cursor-pointer"
                aria-label={isVertical ? 'Sudut putar bilah vertical blinds' : 'Sudut buka tutup daun blinds'}
              />
              <div className="mt-2 grid grid-cols-3 gap-1.5">
                {[
                  { val: -90, label: isVertical ? 'Tutup Kiri' : 'Tutup Bawah' },
                  { val: 0, label: 'Terbuka' },
                  { val: 90, label: isVertical ? 'Tutup Kanan' : 'Tutup Atas' },
                ].map((preset) => {
                  const isActive =
                    preset.val === 0
                      ? Math.abs(slatTilt) <= 5
                      : preset.val < 0
                      ? slatTilt <= -85
                      : slatTilt >= 85;
                  return (
                    <button
                      key={preset.val}
                      type="button"
                      onClick={() => setSlatTilt(preset.val)}
                      className={`px-2 py-1 text-[11px] font-medium rounded border transition-colors whitespace-nowrap ${
                        isActive
                          ? 'bg-[#1E5C53] border-[#1E5C53] text-white'
                          : 'bg-white border-[#D4D8E1] text-[#525B6B] hover:border-[#1E5C53] hover:text-[#141921]'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
          {isZebraCategory && (
            <div className="pt-2.5 border-t border-[#E2E5EC]">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-medium text-[#525B6B] mb-1.5">
                <span>{zebraMechanismLabel}</span>
                <span className="font-mono tabular-nums text-[#141921]">
                  {fabricOpen}% · {zebraStatusLabel}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={fabricOpen}
                onChange={(e) => setFabricOpen(Number(e.target.value))}
                className="w-full accent-[#1E5C53] h-1.5 bg-[#DCE0E7] rounded-lg cursor-pointer"
                aria-label={zebraMechanismLabel}
              />
              <div className="mt-2 grid grid-cols-3 gap-1.5">
                {[
                  { val: 0, label: 'Tertutup' },
                  { val: 50, label: 'Semi' },
                  { val: 100, label: 'Terbuka' },
                ].map((preset) => {
                  const isActive =
                    preset.val === 0
                      ? fabricOpen <= 10
                      : preset.val === 100
                      ? fabricOpen >= 90
                      : fabricOpen > 10 && fabricOpen < 90;
                  return (
                    <button
                      key={preset.val}
                      type="button"
                      onClick={() => setFabricOpen(preset.val)}
                      className={`px-2 py-1 text-[11px] font-medium rounded border transition-colors whitespace-nowrap ${
                        isActive
                          ? 'bg-[#1E5C53] border-[#1E5C53] text-white'
                          : 'bg-white border-[#D4D8E1] text-[#525B6B] hover:border-[#1E5C53] hover:text-[#141921]'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
        </>
        )}
      </div>
    </div>
  );
}

