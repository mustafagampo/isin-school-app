import { useEffect, type ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withTiming } from "react-native-reanimated";
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Polygon, Rect, Stop, Text as SvgText } from "react-native-svg";

// رسومات أصلية مرسومة بالكود (أسلوب كرتوني مسطح) لشاشات الشرح. لا تعتمد على صور خارجية.
const C = {
  navy: "#0B2A4A", deep: "#123A66", blue: "#2A6AAE", sky: "#9CCBF5", gold: "#F4D269", goldDeep: "#E0A82E",
  white: "#FFFFFF", paper: "#EAF2FC", skin: "#F6C9A5", hair: "#2A2438", red: "#FF6B7A", green: "#4CCB8A", dark: "#1B2A41", ink: "#B8C7DA",
};

function Layer({ children, amp = 0, rot = 0, delay = 0, period = 2400 }: { children: ReactNode; amp?: number; rot?: number; delay?: number; period?: number }) {
  const v = useSharedValue(0);
  useEffect(() => {
    if (!amp && !rot) return;
    v.value = withDelay(delay, withRepeat(withTiming(1, { duration: period, easing: Easing.inOut(Easing.sin) }), -1, true));
  }, [amp, delay, period, rot, v]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: (v.value * 2 - 1) * amp }, { rotate: `${(v.value * 2 - 1) * rot}deg` }] }));
  return (
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, style]}>
      <Svg width="100%" height="100%" viewBox="0 0 260 240">{children}</Svg>
    </Animated.View>
  );
}

const spark = (x: number, y: number, r: number, fill = C.gold) => (
  <Path key={`${x}-${y}`} d={`M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r}Z`} fill={fill} />
);

function Stage({ id }: { id: string }) {
  return (
    <>
      <Defs>
        <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#2E73B8" />
          <Stop offset="1" stopColor="#123A66" />
        </LinearGradient>
      </Defs>
      <Circle cx="130" cy="124" r="102" fill={`url(#${id})`} />
      <Circle cx="130" cy="124" r="113" fill="none" stroke={C.gold} strokeOpacity={0.35} strokeWidth="1.5" strokeDasharray="3 7" />
      <Ellipse cx="130" cy="207" rx="92" ry="9" fill={C.navy} fillOpacity={0.4} />
    </>
  );
}

/** طفل كرتوني بحجم رأس كبير. المرجع (0,0) مركز الرأس. */
function Kid({ x, y, s = 1, shirt = C.gold, wave = false, children }: { x: number; y: number; s?: number; shirt?: string; wave?: boolean; children?: ReactNode }) {
  return (
    <G transform={`translate(${x} ${y}) scale(${s})`}>
      <Rect x="-31" y="32" width="15" height="38" rx="7" fill={C.red} />
      <Rect x="-14" y="76" width="11" height="22" rx="4" fill={C.deep} />
      <Rect x="3" y="76" width="11" height="22" rx="4" fill={C.deep} />
      <Ellipse cx="-8.5" cy="99" rx="9" ry="4.5" fill={C.dark} />
      <Ellipse cx="8.5" cy="99" rx="9" ry="4.5" fill={C.dark} />
      <Path d="M-22 28 Q-25 70 -17 80 L17 80 Q25 70 22 28 Q0 38 -22 28Z" fill={shirt} />
      <Rect x="-5" y="22" width="10" height="12" rx="4" fill={C.skin} />
      {wave ? <Path d="M20 38 Q44 30 46 6" stroke={C.skin} strokeWidth="9" strokeLinecap="round" fill="none" /> : <Path d="M20 38 Q30 56 24 66" stroke={C.skin} strokeWidth="9" strokeLinecap="round" fill="none" />}
      {wave ? <Circle cx="46" cy="3" r="6.5" fill={C.skin} /> : null}
      <Path d="M-20 38 Q-30 56 -24 66" stroke={C.skin} strokeWidth="9" strokeLinecap="round" fill="none" />
      {children}
      <Circle cx="0" cy="0" r="30" fill={C.skin} />
      <Path d="M-32 0 Q-36 -35 0 -35 Q36 -35 32 0 Q23 -19 7 -21 Q-10 -12 -32 0Z" fill={C.hair} />
      <Ellipse cx="-11" cy="5" rx="5" ry="6.5" fill={C.dark} />
      <Ellipse cx="11" cy="5" rx="5" ry="6.5" fill={C.dark} />
      <Circle cx="-12.8" cy="2.5" r="2.2" fill={C.white} />
      <Circle cx="9.2" cy="2.5" r="2.2" fill={C.white} />
      <Ellipse cx="-20" cy="16" rx="5.5" ry="3.2" fill={C.red} fillOpacity={0.45} />
      <Ellipse cx="20" cy="16" rx="5.5" ry="3.2" fill={C.red} fillOpacity={0.45} />
      <Path d="M-5 16 Q0 22 5 16" stroke={C.dark} strokeWidth="2.2" strokeLinecap="round" fill="none" />
    </G>
  );
}

function Welcome() {
  return (
    <>
      <Layer>
        <Stage id="st0" />
        <Rect x="58" y="112" width="144" height="93" rx="4" fill={C.paper} />
        <Polygon points="50,114 130,68 210,114" fill={C.gold} />
        <Polygon points="130,68 210,114 130,108" fill={C.goldDeep} fillOpacity={0.35} />
        <Circle cx="130" cy="98" r="9" fill={C.navy} />
        <Circle cx="130" cy="98" r="5" fill={C.white} />
        <Rect x="72" y="128" width="22" height="22" rx="3" fill={C.sky} />
        <Rect x="166" y="128" width="22" height="22" rx="3" fill={C.sky} />
        <Rect x="72" y="160" width="22" height="22" rx="3" fill={C.sky} />
        <Rect x="166" y="160" width="22" height="22" rx="3" fill={C.sky} />
        <Path d="M115 205 L115 170 Q130 156 145 170 L145 205Z" fill={C.blue} />
        <Rect x="129" y="48" width="2" height="22" fill={C.dark} />
        <Polygon points="131,48 153,55 131,62" fill={C.red} />
        <Kid x={86} y={116} s={0.86} wave />
      </Layer>
      <Layer amp={5} rot={6}>{spark(206, 66, 9)}{spark(46, 78, 6)}</Layer>
      <Layer amp={4} delay={500}>{spark(220, 152, 6, C.white)}{spark(34, 150, 8)}</Layer>
    </>
  );
}

function News() {
  return (
    <>
      <Layer>
        <Stage id="st1" />
        <Kid x={104} y={118} s={0.88}>
          <Path d="M20 40 Q36 38 46 34" stroke={C.skin} strokeWidth="9" strokeLinecap="round" fill="none" />
          <Rect x="40" y="26" width="10" height="20" rx="3" fill={C.dark} />
          <Polygon points="48,22 90,2 90,58 48,42" fill={C.gold} />
          <Polygon points="48,22 90,2 90,30 48,32" fill={C.white} fillOpacity={0.25} />
          <Path d="M96 14 Q108 30 96 46" stroke={C.white} strokeWidth="3" strokeLinecap="round" fill="none" />
          <Path d="M104 6 Q124 30 104 54" stroke={C.gold} strokeWidth="3" strokeLinecap="round" fill="none" />
        </Kid>
      </Layer>
      <Layer amp={6} rot={2} delay={200}>
        <G transform="translate(168 22) rotate(8)">
          <Rect width="72" height="58" rx="9" fill={C.white} />
          <Rect x="8" y="8" width="44" height="8" rx="4" fill={C.gold} />
          <Rect x="8" y="24" width="56" height="5" rx="2.5" fill={C.ink} />
          <Rect x="8" y="34" width="40" height="5" rx="2.5" fill={C.ink} />
          <Rect x="8" y="44" width="48" height="5" rx="2.5" fill={C.ink} />
        </G>
      </Layer>
      <Layer amp={5} rot={-2} delay={700}>
        <G transform="translate(14 150) rotate(-8)">
          <Rect width="68" height="48" rx="9" fill={C.navy} stroke={C.gold} strokeWidth="1.5" />
          <Circle cx="34" cy="24" r="13" fill={C.red} />
          <Polygon points="30,17 30,31 42,24" fill={C.white} />
        </G>
      </Layer>
      <Layer amp={4} delay={300}>{spark(212, 120, 7)}{spark(40, 72, 6, C.white)}</Layer>
    </>
  );
}

function Photo({ w, h, sky, hills, sun }: { w: number; h: number; sky: string; hills: string; sun: string }) {
  return (
    <>
      <Rect width={w} height={h} rx="7" fill={C.white} />
      <Rect x="7" y="7" width={w - 14} height={h - 32} rx="3" fill={sky} />
      <Circle cx={w - 26} cy="27" r="9" fill={sun} />
      <Polygon points={`7,${h - 25} ${w * 0.32},${h * 0.42} ${w * 0.5},${h * 0.6} ${w * 0.64},${h * 0.48} ${w - 7},${h - 25}`} fill={hills} />
      <Rect x="14" y={h - 17} width={w * 0.45} height="5" rx="2.5" fill={C.ink} />
    </>
  );
}

function Gallery() {
  return (
    <>
      <Layer>
        <Stage id="st2" />
      </Layer>
      <Layer amp={5} rot={2}>
        <G transform="translate(26 36) rotate(-10)"><Photo w={84} h={98} sky="#8FC8F5" hills="#3C8F6B" sun={C.gold} /></G>
      </Layer>
      <Layer amp={5} rot={-2} delay={600}>
        <G transform="translate(132 52) rotate(9)"><Photo w={78} h={92} sky="#F6A878" hills="#7B5EA7" sun="#FFF1B0" /></G>
      </Layer>
      <Layer>
        <Kid x={130} y={126} s={0.82} shirt="#7CC7FF">
          <Path d="M20 40 Q28 58 22 62" stroke={C.skin} strokeWidth="9" strokeLinecap="round" fill="none" />
          <Rect x="-30" y="46" width="60" height="36" rx="9" fill={C.dark} />
          <Rect x="-18" y="40" width="16" height="8" rx="3" fill={C.gold} />
          <Circle cx="0" cy="64" r="13" fill={C.sky} stroke={C.white} strokeWidth="3" />
          <Circle cx="-4" cy="60" r="3.5" fill={C.white} fillOpacity={0.8} />
        </Kid>
      </Layer>
      <Layer amp={4} delay={400}>{spark(214, 40, 8)}{spark(44, 160, 6, C.white)}</Layer>
    </>
  );
}

function Services() {
  return (
    <>
      <Layer>
        <Stage id="st3" />
        <Ellipse cx="62" cy="52" rx="26" ry="10" fill={C.white} fillOpacity={0.22} />
        <Ellipse cx="82" cy="46" rx="18" ry="9" fill={C.white} fillOpacity={0.22} />
        <Rect x="14" y="192" width="232" height="7" rx="3.5" fill={C.navy} fillOpacity={0.55} />
        <Rect x="34" y="112" width="152" height="70" rx="15" fill={C.gold} />
        <Rect x="34" y="152" width="152" height="9" fill={C.goldDeep} />
        <Rect x="46" y="122" width="28" height="26" rx="5" fill="#BFE1FF" />
        <Rect x="82" y="122" width="28" height="26" rx="5" fill="#BFE1FF" />
        <Rect x="118" y="122" width="28" height="26" rx="5" fill="#BFE1FF" />
        <Rect x="152" y="122" width="26" height="46" rx="5" fill="#BFE1FF" />
        <Circle cx="96" cy="140" r="9" fill={C.skin} />
        <Path d="M87 138 Q88 128 96 128 Q105 128 105 138 Q100 133 96 134 Q91 134 87 138Z" fill={C.hair} />
        <Circle cx="93" cy="141" r="1.4" fill={C.dark} />
        <Circle cx="99" cy="141" r="1.4" fill={C.dark} />
        <Circle cx="182" cy="166" r="5" fill={C.white} />
        <Circle cx="68" cy="184" r="15" fill={C.dark} />
        <Circle cx="68" cy="184" r="6" fill={C.ink} />
        <Circle cx="150" cy="184" r="15" fill={C.dark} />
        <Circle cx="150" cy="184" r="6" fill={C.ink} />
      </Layer>
      <Layer amp={6} rot={2} delay={300}>
        <G transform="translate(150 12) rotate(8)">
          <Rect width="74" height="90" rx="9" fill={C.white} />
          <Rect x="8" y="8" width="38" height="8" rx="4" fill={C.gold} />
          <Rect x="8" y="24" width="58" height="5" rx="2.5" fill={C.ink} />
          <Rect x="8" y="34" width="44" height="5" rx="2.5" fill={C.ink} />
          <Rect x="8" y="44" width="52" height="5" rx="2.5" fill={C.ink} />
          <Circle cx="52" cy="70" r="15" fill={C.green} />
          <Path d="M44 70 L50 76 L61 63" stroke={C.white} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </G>
      </Layer>
      <Layer amp={4} delay={800}>{spark(36, 92, 7)}{spark(228, 140, 6, C.white)}</Layer>
    </>
  );
}

function Alerts() {
  return (
    <>
      <Layer>
        <Stage id="st4" />
      </Layer>
      <Layer amp={3} rot={5} period={1500}>
        <Defs>
          <LinearGradient id="bell" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#FFE58F" />
            <Stop offset="1" stopColor={C.goldDeep} />
          </LinearGradient>
        </Defs>
        <Circle cx="130" cy="50" r="8" fill={C.goldDeep} />
        <Path d="M130 54 C98 54 86 82 86 112 L86 136 L72 156 L188 156 L174 136 L174 112 C174 82 162 54 130 54Z" fill="url(#bell)" />
        <Path d="M104 78 Q94 94 94 116" stroke={C.white} strokeOpacity={0.55} strokeWidth="5" strokeLinecap="round" fill="none" />
        <Ellipse cx="112" cy="110" rx="5.5" ry="7" fill={C.dark} />
        <Ellipse cx="148" cy="110" rx="5.5" ry="7" fill={C.dark} />
        <Circle cx="110" cy="107" r="2.2" fill={C.white} />
        <Circle cx="146" cy="107" r="2.2" fill={C.white} />
        <Ellipse cx="100" cy="124" rx="6" ry="3.4" fill={C.red} fillOpacity={0.5} />
        <Ellipse cx="160" cy="124" rx="6" ry="3.4" fill={C.red} fillOpacity={0.5} />
        <Path d="M122 124 Q130 132 138 124" stroke={C.dark} strokeWidth="2.6" strokeLinecap="round" fill="none" />
        <Circle cx="130" cy="168" r="12" fill={C.goldDeep} />
        <Circle cx="176" cy="66" r="16" fill={C.red} stroke={C.white} strokeWidth="3" />
        <SvgText x="176" y="72" fontSize="17" fontWeight="bold" fill={C.white} textAnchor="middle">3</SvgText>
      </Layer>
      <Layer amp={6} rot={3} delay={300}>
        <G transform="translate(22 40) rotate(-6)">
          <Rect width="66" height="44" rx="14" fill={C.green} />
          <Polygon points="14,40 10,56 28,42" fill={C.green} />
          <Path d="M16 24 L24 32 L38 16" stroke={C.white} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <Path d="M32 28 L40 36 L54 20" stroke={C.white} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none" strokeOpacity={0.7} />
        </G>
      </Layer>
      <Layer amp={6} delay={700}>
        <G transform="translate(206 150) scale(0.85)">
          <Path d="M0 -26 C-14 -26 -22 -16 -22 -6 C-22 10 0 32 0 32 C0 32 22 10 22 -6 C22 -16 14 -26 0 -26Z" fill={C.red} />
          <Circle cx="0" cy="-6" r="8" fill={C.white} />
        </G>
      </Layer>
      <Layer amp={4} delay={200}>{spark(52, 150, 7)}{spark(222, 96, 6, C.white)}</Layer>
    </>
  );
}

const SCENES = [Welcome, News, Gallery, Services, Alerts];

export function OnboardingArt({ index, size }: { index: number; size: number }) {
  const Scene = SCENES[index];
  return <View style={{ height: (size * 240) / 260, width: size }}><Scene /></View>;
}
