import type { ReactNode, SVGProps } from "react"

/*
 * One drawing per component for the list page: 240 by 135 units, in the colours of the theme. Drawings and not the
 * components themselves, so that the page stays light: no scripts, no state, about 25 shapes each.
 */

type Shape = SVGProps<SVGRectElement> & { x: number; y: number; w: number; h: number }
const Rect = ({ w, h, ...rest }: Shape) => <rect width={w} height={h} {...rest} />
/** A card, a dialog or a panel. */
const Box = (props: Shape) => <Rect data-r="box" fill="var(--card)" stroke="var(--border)" {...props} />
const Control = (props: Shape) => <Rect data-r="control" fill="var(--card)" stroke="var(--input)" {...props} />
const Primary = (props: Shape) => <Rect data-r="control" fill="var(--primary)" {...props} />
/** A line of words. */
const Words = ({ x, y, w, tone = "soft", h = 4 }: { x: number; y: number; w: number; tone?: keyof typeof INK; h?: number }) => <Rect x={x} y={y} w={w} h={h} rx={h / 2} {...INK[tone]} />
const INK = {
  strong: { fill: "var(--foreground)", opacity: 0.8 },
  soft: { fill: "var(--muted-foreground)", opacity: 0.38 },
  primary: { fill: "var(--primary)" },
  onPrimary: { fill: "var(--primary-foreground)" },
  success: { fill: "var(--success)" },
  warning: { fill: "var(--warning)" },
  danger: { fill: "var(--danger)" },
  neutral: { fill: "var(--neutral)" },
} as const
const Dot = ({ x, y, r = 3, ...rest }: SVGProps<SVGCircleElement> & { x: number; y: number }) => <circle cx={x} cy={y} r={r} fill="var(--muted-foreground)" {...rest} />
const Line = ({ d, ...rest }: { d: string } & SVGProps<SVGPathElement>) => <path d={d} fill="none" stroke="var(--muted-foreground)" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" {...rest} />
const Rule = ({ d }: { d: string }) => <path d={d} fill="none" stroke="var(--border)" />
const Tick = ({ x, y, stroke = "var(--primary-foreground)" }: { x: number; y: number; stroke?: string }) => <Line d={`M${x - 2.5} ${y}l2 2 3.5-4`} stroke={stroke} />
const Lens = ({ x, y }: { x: number; y: number }) => <Line d={`M${x + 2.8} ${y + 2.8}l2.4 2.4M${x + 3.5} ${y}a3.5 3.5 0 1 1-7 0a3.5 3.5 0 0 1 7 0`} />
const Down = ({ x, y }: { x: number; y: number }) => <Line d={`M${x - 2.5} ${y - 1.2}l2.5 2.5l2.5-2.5`} />
const Face = ({ x, y, r = 8, tone = "neutral" }: { x: number; y: number; r?: number; tone?: Tone }) => (
  <>
    <circle cx={x} cy={y} r={r} fill={`var(--${tone}-soft)`} />
    <circle cx={x} cy={y - r * 0.22} r={r * 0.32} {...INK[tone]} />
    <path d={`M${x - r * 0.55} ${y + r * 0.62}a${r * 0.55} ${r * 0.5} 0 0 1 ${r * 1.1} 0z`} {...INK[tone]} />
  </>
)
type Tone = "neutral" | "success" | "warning" | "danger"
const Badge = ({ x, y, w = 40, tone, big = 1 }: { x: number; y: number; w?: number; tone: Tone; big?: number }) => (
  <>
    <Rect data-r="control" x={x} y={y} w={w} h={12 * big} fill={`var(--${tone}-soft)`} />
    <Dot x={x + 7 * big} y={y + 6 * big} r={2.4 * big} {...INK[tone]} />
    <Words x={x + 13 * big} y={y + 4 * big} w={w - 19 * big} h={4 * big} tone={tone} />
  </>
)
const Check = ({ x, y, on }: { x: number; y: number; on?: boolean }) => (
  <>
    <Rect x={x} y={y} w={8} h={8} rx={2} fill={on ? "var(--primary)" : "var(--card)"} stroke={on ? "none" : "var(--input)"} />
    {on && <Tick x={x + 3.8} y={y + 4.2} />}
  </>
)
const Shade = () => <Rect x={0} y={0} w={240} h={135} fill="var(--foreground)" opacity={0.08} />
const times = (count: number, draw: (index: number) => ReactNode) => Array.from({ length: count }, (_, index) => <g key={index}>{draw(index)}</g>)

const DRAWINGS: Record<string, ReactNode> = {
  "app-shell": (
    <>
      <Box x={24} y={18} w={192} h={117} fill="var(--background)" />
      <Rect x={24.5} y={27} w={50} h={108} fill="var(--sidebar)" />
      <Rule d="M75 18v117M75 36h141" />
      <Primary x={31} y={25} w={10} h={10} />
      <Words x={45} y={28} w={22} tone="strong" />
      <Primary x={29} y={45} w={41} h={12} />
      <Words x={35} y={49} w={24} tone="onPrimary" />
      {times(4, (i) => <Words x={35} y={67 + i * 14} w={[26, 20, 28, 18][i]} />)}
      <Words x={83} y={25} w={30} />
      <Dot x={206} y={27} r={4} opacity={0.4} />
      <Words x={83} y={46} w={44} h={6} tone="strong" />
      {times(3, (i) => <Box x={83 + i * 43} y={60} w={38} h={22} />)}
      <Box x={83} y={89} w={124} h={60} />
      {times(3, (i) => <Words x={90} y={98 + i * 13} w={[80, 96, 70][i]} />)}
    </>
  ),
  appearance: (
    <>
      <Box x={56} y={18} w={128} h={117} />
      <Words x={68} y={30} w={46} tone="strong" />
      {["neutral", "teal", "blue", "plum", "forest", "amber", "coffee", "midnight"].map((preset, i) => (
        <circle key={preset} cx={77 + (i % 4) * 28.5} cy={54 + Math.floor(i / 4) * 24} r={8} fill={`var(--preset-${preset})`} />
      ))}
      <circle cx={134} cy={54} r={11} fill="none" stroke="var(--preset-blue)" strokeWidth={1.5} />
      <Control x={68} y={98} w={104} h={18} fill="var(--muted)" />
      <Primary x={70} y={100} w={50} h={14} />
      <Words x={83} y={105} w={24} tone="onPrimary" />
      <Words x={134} y={105} w={24} />
    </>
  ),
  "page-header": (
    <>
      <Words x={24} y={40} w={34} />
      <Words x={24} y={56} w={92} h={10} tone="strong" />
      <Words x={24} y={76} w={70} />
      <Badge x={24} y={90} tone="warning" w={46} />
      <Control x={136} y={52} w={34} h={18} />
      <Words x={144} y={59} w={18} />
      <Primary x={176} y={52} w={40} h={18} />
      <Words x={185} y={59} w={22} tone="onPrimary" />
    </>
  ),
  "page-tabs": (
    <>
      {times(4, (i) => <Words x={[24, 74, 122, 176][i]} y={36} w={[34, 32, 38, 28][i]} h={5} tone={i === 0 ? "strong" : "soft"} />)}
      <Rule d="M24 51h192" />
      <Rect x={24} y={49.5} w={34} h={2.5} fill="var(--primary)" />
      <Box x={24} y={66} w={192} h={90} />
      <Words x={36} y={80} w={60} tone="strong" />
      {times(3, (i) => <Words x={36} y={94 + i * 13} w={[140, 156, 110][i]} />)}
    </>
  ),
  "top-bar": (
    <>
      <Box x={24} y={24} w={192} h={26} />
      <Words x={34} y={35} w={40} tone="strong" />
      <Control x={118} y={29} w={48} h={16} />
      <Words x={125} y={35} w={26} />
      <Down x={158} y={37} />
      <Control x={171} y={29} w={38} h={16} fill="var(--muted)" />
      <circle cx={181} cy={37} r={4} fill="none" stroke="var(--foreground)" />
      <Line d="M177 37h8M181 33q-3 4 0 8q3-4 0-8" stroke="var(--foreground)" strokeWidth={0.8} />
      <Words x={190} y={35} w={12} tone="strong" />
      <Box x={138} y={55} w={71} h={52} fill="var(--popover)" />
      <Rect x={142} y={59} w={63} h={14} rx={3} fill="var(--accent)" />
      <Dot x={149} y={66} r={2} fill="var(--primary)" />
      <Words x={156} y={64} w={36} tone="strong" />
      <Words x={156} y={80} w={28} />
      <Words x={156} y={95} w={32} />
    </>
  ),
  "command-palette": (
    <>
      <Shade />
      <Box x={40} y={20} w={160} h={98} fill="var(--popover)" />
      <Lens x={53} y={33} />
      <Rect x={62} y={28} w={1.5} h={11} fill="var(--primary)" />
      <Words x={67} y={31.5} w={50} />
      <Rule d="M40 46h160" />
      <Words x={50} y={54} w={26} h={3} />
      <Rect x={45} y={62} w={150} h={16} rx={3} fill="var(--accent)" />
      {times(3, (i) => (
        <>
          <Rect x={51} y={66 + i * 17} w={8} h={8} rx={2} fill="none" stroke="var(--muted-foreground)" />
          <Words x={66} y={68 + i * 17} w={[58, 44, 66][i]} tone={i === 0 ? "strong" : "soft"} />
        </>
      ))}
      <Line d="M186 67v4h-6m2-2l-2 2l2 2" />
    </>
  ),
  "data-table": (
    <>
      <Box x={20} y={18} w={200} h={99} />
      {times(3, (i) => <Words x={[44, 90, 176][i]} y={27} w={[24, 34, 32][i]} />)}
      <Check x={29} y={25} />
      <Rect x={20.5} y={56} w={199} h={19} fill="var(--accent)" />
      {times(3, (i) => (
        <>
          <Rule d={`M20 ${37 + i * 19}h200`} />
          <Check x={29} y={42.5 + i * 19} on={i === 1} />
          <Words x={44} y={44.5 + i * 19} w={26} />
          <Words x={90} y={44.5 + i * 19} w={[58, 46, 64][i]} tone="strong" />
          <Words x={208 - [30, 38, 24][i]} y={44.5 + i * 19} w={[30, 38, 24][i]} />
        </>
      ))}
      <Rule d="M20 94h200" />
      <Words x={29} y={103.5} w={36} />
      <Primary x={176} y={99.5} w={12} h={12} />
      <Words x={180} y={103.5} w={4} tone="onPrimary" />
      <Words x={195} y={103.5} w={4} />
      <Words x={207} y={103.5} w={4} />
    </>
  ),
  filters: (
    <>
      <Control x={24} y={40} w={82} h={20} />
      <Lens x={35} y={49} />
      <Words x={45} y={48} w={42} />
      <Control x={112} y={40} w={54} h={20} />
      <Words x={120} y={48} w={28} tone="strong" />
      <Down x={157} y={50} />
      <Control x={172} y={40} w={44} h={20} />
      <Words x={180} y={48} w={18} />
      <Down x={207} y={50} />
      {times(2, (i) => (
        <>
          <Rect data-r="control" x={24 + i * 66} y={72} w={[60, 48][i]} h={16} fill="var(--accent)" />
          <Words x={31 + i * 66} y={78} w={[34, 22][i]} tone="strong" />
          <Line d={`M${[73, 127][i]} 78l4 4m0-4l-4 4`} />
        </>
      ))}
      <Words x={150} y={78} w={30} />
    </>
  ),
  "status-badge": (
    <>
      <Badge x={40} y={38} w={76} tone="success" big={1.8} />
      <Badge x={124} y={38} w={64} tone="warning" big={1.8} />
      <Badge x={40} y={72} w={62} tone="danger" big={1.8} />
      <Badge x={110} y={72} w={82} tone="neutral" big={1.8} />
    </>
  ),
  person: (
    <>
      <Face x={72} y={48} r={18} />
      <Words x={102} y={39} w={70} h={7} tone="strong" />
      <Words x={102} y={53} w={52} h={5} />
      <Face x={72} y={92} r={18} tone="success" />
      <Words x={102} y={83} w={58} h={7} tone="strong" />
      <Words x={102} y={97} w={66} h={5} />
    </>
  ),
  "item-list": (
    <>
      {times(3, (i) => (
        <>
          {i > 0 && <Rule d={`M36 ${20 + i * 32}h168`} />}
          <Rect data-r="control" x={36} y={27 + i * 32} w={18} h={18} fill={["var(--success-soft)", "var(--warning-soft)", "var(--neutral-soft)"][i]} />
          <Rect x={42} y={33 + i * 32} w={6} h={6} rx={1.5} fill={["var(--success)", "var(--warning)", "var(--neutral)"][i]} />
          <Words x={64} y={30 + i * 32} w={[62, 50, 70][i]} h={5} tone="strong" />
          <Words x={64} y={40 + i * 32} w={[44, 56, 38][i]} />
          <Words x={204 - [36, 28, 42][i]} y={34 + i * 32} w={[36, 28, 42][i]} h={5} tone="strong" />
        </>
      ))}
    </>
  ),
  "detail-panel": (
    <>
      <Box x={24} y={18} w={192} h={117} fill="var(--background)" />
      <Rect x={24.5} y={48} w={104} h={17} fill="var(--accent)" />
      {times(5, (i) => (
        <>
          <Words x={33} y={37 + i * 17.5} w={18} />
          <Words x={60} y={37 + i * 17.5} w={[50, 38, 56, 44, 52][i]} tone={i === 1 ? "strong" : "soft"} />
        </>
      ))}
      <path d="M128 18h88v117h-88z" fill="var(--popover)" stroke="var(--border)" />
      <Words x={138} y={29} w={42} h={6} tone="strong" />
      <Line d="M202 29l5 5m0-5l-5 5" />
      <Badge x={138} y={42} tone="success" />
      <Rule d="M128 62h88" />
      {times(4, (i) => (
        <>
          <Words x={138} y={72 + i * 15} w={[22, 28, 20, 26][i]} />
          <Words x={206 - [26, 32, 22, 30][i]} y={72 + i * 15} w={[26, 32, 22, 30][i]} tone="strong" />
        </>
      ))}
    </>
  ),
  kanban: (
    <>
      {times(3, (i) => (
        <>
          <Rect data-r="box" x={20 + i * 69} y={18} w={62} h={130} fill="var(--muted)" />
          <Words x={28 + i * 69} y={26} w={[26, 32, 22][i]} tone="strong" />
          <Words x={72 + i * 69} y={26} w={4} />
        </>
      ))}
      {times(5, (i) => {
        const [x, y, h] = [[25, 38, 32], [25, 75, 40], [94, 73, 32], [163, 38, 40], [163, 83, 32]][i]
        return (
          <>
            <Box x={x} y={y} w={52} h={h} />
            <Words x={x + 7} y={y + 8} w={32} tone="strong" />
            <Words x={x + 7} y={y + 17} w={22} />
          </>
        )
      })}
      <g transform="rotate(5 118 52)">
        <Box x={92} y={36} w={52} h={32} stroke="var(--primary)" strokeWidth={1.5} />
        <Words x={99} y={44} w={34} tone="strong" />
        <Words x={99} y={53} w={24} />
      </g>
    </>
  ),
  "tree-view": (
    <>
      <Rule d="M61 36v76M81 54v34" />
      {[
        [56, 24, 58, 1],
        [76, 42, 50, 1],
        [96, 60, 62, 0],
        [96, 78, 44, 0],
        [76, 96, 56, 2],
      ].map(([x, y, w, kind]) => (
        <g key={y}>
          {y === 60 && <Rect data-r="control" x={88} y={55} w={96} h={15} fill="var(--accent)" />}
          {kind === 1 ? <Line d={`M${x + 2.4} ${y + 1}l2.6 2.6l2.6-2.6`} /> : kind === 2 ? <Line d={`M${x + 4} ${y - 0.5}l2.6 2.6l-2.6 2.6`} /> : <Dot x={x + 5} y={y + 2.5} r={2} opacity={0.5} />}
          <Words x={x + 16} y={y} w={w} h={5} tone={y === 60 || kind ? "strong" : "soft"} />
        </g>
      ))}
    </>
  ),
  "split-view": (
    <>
      <Box x={20} y={18} w={200} h={99} />
      <Rect x={20.5} y={43} w={77} h={24} fill="var(--accent)" />
      <Rule d="M98 18v99M20 43h78M20 67h78M20 91h78" />
      {times(4, (i) => (
        <>
          <Words x={30} y={25 + i * 24} w={[36, 44, 30, 40][i]} tone="strong" />
          <Words x={30} y={33 + i * 24} w={[52, 48, 56, 44][i]} h={3} />
        </>
      ))}
      <Face x={114} y={34} r={7} />
      <Words x={126} y={29} w={44} tone="strong" />
      <Words x={126} y={37} w={30} h={3} />
      <Rule d="M98 48h122" />
      {times(5, (i) => <Words x={107} y={58 + i * 11} w={[94, 100, 86, 98, 52][i]} />)}
    </>
  ),
  chat: (
    <>
      <Face x={40} y={34} r={8} />
      <Rect data-r="box" x={54} y={22} w={94} h={28} fill="var(--card)" stroke="var(--border)" />
      <Words x={63} y={30} w={74} />
      <Words x={63} y={39} w={48} />
      <Rect data-r="box" x={124} y={57} w={84} h={20} fill="var(--primary)" />
      <Words x={133} y={65} w={64} tone="onPrimary" />
      <Control x={32} y={92} w={176} h={24} />
      <Words x={42} y={102} w={60} />
      <Primary x={188} y={96} w={16} h={16} />
      <Line d="M196 107.500v-7m-3 3l3-3l3 3" stroke="var(--primary-foreground)" />
    </>
  ),
  "month-calendar": (
    <>
      <Box x={24} y={16} w={192} h={103} />
      <Words x={33} y={23} w={44} h={5} tone="strong" />
      {times(3, (i) => <Rule d={`M24 ${35 + i * 28}h192`} />)}
      {times(6, (i) => <Rule d={`M${51.4 + i * 27.43} 35v84`} />)}
      {times(21, (i) => <Words x={29 + (i % 7) * 27.43} y={40 + Math.floor(i / 7) * 28} w={5} h={3} />)}
      <Primary x={107} y={65} w={11} h={8} />
      <Rect x={53} y={48} w={52} h={7} rx={2} fill="var(--series-1)" />
      <Rect x={163} y={48} w={22} h={7} rx={2} fill="var(--series-3)" />
      <Rect x={108} y={77} w={22} h={7} rx={2} fill="var(--series-2)" />
      <Rect x={26} y={104} w={77} h={7} rx={2} fill="var(--series-3)" />
      <Rect x={163} y={104} w={50} h={7} rx={2} fill="var(--series-5)" />
    </>
  ),
  steps: (
    <>
      <path d="M44 56h51" stroke="var(--primary)" strokeWidth={2} />
      <path d="M95 56h102" stroke="var(--border)" strokeWidth={2} />
      {times(4, (i) => (
        <>
          <circle cx={44 + i * 50.7} cy={56} r={10} fill={i === 0 ? "var(--primary)" : "var(--card)"} stroke={i < 2 ? "var(--primary)" : "var(--input)"} strokeWidth={i === 1 ? 2.5 : 1} />
          <Words x={30 + i * 50.7} y={76} w={28} tone={i === 1 ? "strong" : "soft"} />
          <Words x={34 + i * 50.7} y={85} w={20} h={3} />
        </>
      ))}
      <Tick x={43.5} y={56.3} />
      <Dot x={94.7} y={56} r={3.5} fill="var(--primary)" />
    </>
  ),
  "activity-timeline": (
    <>
      <Rule d="M66 28v90" />
      {times(3, (i) => (
        <>
          <circle cx={66} cy={30 + i * 34} r={11} fill="var(--background)" />
          <circle cx={66} cy={30 + i * 34} r={9} fill={`var(--${["success", "warning", "neutral"][i]}-soft)`} />
          <Dot x={66} y={30 + i * 34} r={3} fill={`var(--${["success", "warning", "neutral"][i]})`} />
          <Words x={86} y={24 + i * 34} w={[82, 96, 66][i]} h={5} tone="strong" />
          <Words x={86} y={34 + i * 34} w={[40, 34, 44][i]} />
        </>
      ))}
    </>
  ),
  "inline-edit": (
    <>
      <Words x={44} y={34} w={34} />
      <Words x={134} y={33} w={50} h={6} tone="strong" />
      <Rule d="M44 48h152M44 88h152" />
      <Words x={44} y={66} w={42} />
      <Control x={112} y={58} w={48} h={20} stroke="var(--primary)" strokeWidth={1.5} />
      <Words x={119} y={65} w={18} h={6} tone="strong" />
      <Rect x={140} y={62.5} w={1.5} h={11} fill="var(--primary)" />
      <Primary x={164} y={59.5} w={17} h={17} />
      <Tick x={172} y={68.2} />
      <Line d="M188 65.500l5 5m0-5l-5 5" />
      <Words x={44} y={100} w={28} />
      <Words x={134} y={99} w={36} h={6} tone="strong" />
    </>
  ),
  form: (
    <>
      <Words x={44} y={20} w={36} tone="strong" />
      <Control x={44} y={29} w={152} h={19} />
      <Words x={52} y={36.5} w={66} />
      <Words x={44} y={57} w={28} tone="strong" />
      <Control x={44} y={66} w={72} h={19} stroke="var(--primary)" strokeWidth={1.5} />
      <Words x={52} y={73.5} w={30} tone="strong" />
      <Words x={124} y={57} w={32} tone="strong" />
      <Control x={124} y={66} w={72} h={19} />
      <Words x={132} y={73.5} w={34} />
      <Down x={186} y={75.5} />
      <Primary x={44} y={97} w={46} h={18} />
      <Words x={54} y={104} w={26} tone="onPrimary" />
      <Control x={96} y={97} w={38} h={18} />
      <Words x={105} y={104} w={20} />
    </>
  ),
  "form-dialog": (
    <>
      {times(5, (i) => <Words x={16} y={20 + i * 24} w={[208, 180, 204, 190, 200][i]} />)}
      <Shade />
      <Box x={54} y={16} w={132} h={104} fill="var(--popover)" />
      <Words x={66} y={27} w={52} h={6} tone="strong" />
      <Line d="M170 27l5 5m0-5l-5 5" />
      <Words x={66} y={43} w={26} />
      <Control x={66} y={51} w={108} h={16} />
      <Words x={66} y={74} w={32} />
      <Control x={66} y={82} w={108} h={10} />
      <Control x={104} y={99} w={32} h={14} />
      <Words x={112} y={104} w={16} />
      <Primary x={140} y={99} w={34} h={14} />
      <Words x={148} y={104} w={18} tone="onPrimary" />
    </>
  ),
  "file-upload": (
    <>
      <Box x={44} y={18} w={152} h={58} stroke="var(--muted-foreground)" strokeDasharray="4 4" strokeOpacity={0.6} />
      <Line d="M120 46v-14m-5 5l5-5l5 5M110 45v5h20v-5" stroke="var(--primary)" />
      <Words x={90} y={60} w={60} />
      <Box x={44} y={84} w={152} h={32} />
      <path d="M53 91h9l5 5v13h-14z" fill="var(--neutral-soft)" />
      <Words x={76} y={92} w={52} tone="strong" />
      <Rect x={76} y={104} w={108} h={4} rx={2} fill="var(--muted)" />
      <Rect x={76} y={104} w={70} h={4} rx={2} fill="var(--primary)" />
    </>
  ),
  settings: (
    <>
      <Box x={36} y={20} w={168} h={95} />
      {times(3, (i) => (
        <>
          {i > 0 && <Rule d={`M36 ${20 + i * 31.7}h168`} />}
          <Words x={48} y={30 + i * 31.7} w={[56, 44, 62][i]} h={5} tone="strong" />
          <Words x={48} y={40 + i * 31.7} w={[84, 92, 70][i]} />
          <Rect x={170} y={29 + i * 31.7} w={24} h={14} rx={7} fill={i === 1 ? "var(--input)" : "var(--primary)"} />
          <circle cx={i === 1 ? 177 : 187} cy={36 + i * 31.7} r={5} fill="var(--background)" />
        </>
      ))}
    </>
  ),
  "stat-card": (
    <>
      <Box x={48} y={24} w={144} h={87} />
      <Rect x={60} y={37} w={10} h={10} rx={2.5} fill="none" stroke="var(--primary)" strokeWidth={1.5} />
      <Words x={78} y={39} w={56} />
      <Words x={78} y={52} w={48} h={11} tone="strong" />
      <Rect data-r="control" x={134} y={51} w={34} h={13} fill="var(--success-soft)" />
      <Line d="M139 60l4-4l2.5 2.500l4-4" stroke="var(--success)" />
      <Words x={153} y={55.5} w={10} tone="success" />
      <Line d="M78 98l16-6l16 3l16-12l16 5l16-11l18-3" stroke="var(--chart-1)" strokeWidth={2} />
    </>
  ),
  charts: (
    <>
      {times(4, (i) => <Rule d={`M36 ${26 + i * 24}h172`} />)}
      {times(6, (i) => <Rect x={43 + i * 28.5} y={98 - [28, 40, 34, 48, 42, 58][i]} w={16} h={[28, 40, 34, 48, 42, 58][i]} rx={2} fill="var(--chart-2)" opacity={0.45} />)}
      <path d="M36 78l29-14l28 8l29-20l28 6l29-20l29-8v68h-172z" fill="var(--chart-1)" opacity={0.12} />
      <Line d="M36 78l29-14l28 8l29-20l28 6l29-20l29-8" stroke="var(--chart-1)" strokeWidth={2.5} />
      <circle cx={179} cy={38} r={4} fill="var(--background)" stroke="var(--chart-1)" strokeWidth={2} />
      {times(6, (i) => <Words x={45 + i * 28.5} y={107} w={12} h={3} />)}
    </>
  ),
  heatmap: times(50, (i) => (
    <Rect
      x={33 + (i % 10) * 17.6}
      y={26 + Math.floor(i / 10) * 17.6}
      w={15}
      h={15}
      rx={2.5}
      fill="var(--primary)"
      opacity={[0.08, 0.22, 0.42, 0.68, 0.95][Math.min(4, Math.floor(((i * 7 + Math.floor(i / 10) * 3) % 11) / 4 + Math.max(0, 2 - Math.abs((i % 10) - 5) / 1.5)))]}
    />
  )),
  feedback: (
    <>
      <Box x={52} y={64} w={136} h={34} opacity={0.6} />
      <Box x={38} y={44} w={164} h={40} fill="var(--popover)" />
      <circle cx={56} cy={64} r={7} fill="var(--success)" />
      <Tick x={55.5} y={64.3} stroke="var(--background)" />
      <Words x={72} y={57} w={64} h={5} tone="strong" />
      <Words x={72} y={67} w={44} />
      <Primary x={154} y={55} w={38} h={17} />
      <Words x={162} y={61.5} w={22} tone="onPrimary" />
    </>
  ),
  "confirm-dialog": (
    <>
      <Shade />
      <Box x={44} y={30} w={152} h={76} fill="var(--popover)" />
      <Words x={58} y={42} w={78} h={6} tone="strong" />
      <Words x={58} y={56} w={120} />
      <Words x={58} y={65} w={88} />
      <Control x={100} y={82} w={36} h={16} />
      <Words x={109} y={88} w={18} />
      <Rect data-r="control" x={141} y={82} w={42} h={16} fill="var(--danger-soft)" />
      <Words x={150} y={88} w={24} tone="danger" />
    </>
  ),
  "page-states": (
    <>
      <circle cx={120} cy={40} r={16} fill="var(--card)" stroke="var(--border)" />
      <Line d="M112 40l3-7h10l3 7v7h-16zM112 40h5l1.5 2.500h3l1.5-2.500h5" />
      <Words x={82} y={66} w={76} h={6} tone="strong" />
      <Words x={70} y={79} w={100} />
      <Control x={98} y={92} w={44} h={18} />
      <Words x={107} y={99} w={26} />
    </>
  ),
  skeletons: (
    <>
      {times(3, (i) => (
        <>
          <Box x={24 + i * 66} y={18} w={60} h={34} />
          <Rect x={31 + i * 66} y={26} w={26} h={5} rx={2.5} fill="var(--muted-foreground)" opacity={0.22} />
          <Rect x={31 + i * 66} y={37} w={40} h={7} rx={3} fill="var(--muted-foreground)" opacity={0.22} />
        </>
      ))}
      <Box x={24} y={60} w={192} h={60} />
      {times(7, (i) => (
        <Rect x={36 + i * 25} y={112 - [18, 28, 22, 36, 30, 42, 34][i]} w={17} h={[18, 28, 22, 36, 30, 42, 34][i]} rx={2} fill="var(--muted-foreground)" opacity={0.22} />
      ))}
      <Rule d="M34 112.5h172" />
    </>
  ),
  "notification-center": (
    <>
      <Control x={176} y={16} w={22} h={22} fill="var(--muted)" />
      <Line d="M182 30h10c-1.5-1.5-1.5-3-1.5-5a3.5 3.5 0 0 0-7 0c0 2 0 3.5-1.5 5M186 32.500h2" stroke="var(--foreground)" />
      <Dot x={196} y={18} r={4} fill="var(--primary)" />
      <Box x={70} y={44} w={128} h={76} fill="var(--popover)" />
      <Words x={80} y={52} w={40} h={5} tone="strong" />
      <Rule d="M70 63h128M70 91h128" />
      {times(2, (i) => (
        <>
          {i === 0 && <Dot x={82} y={73} r={2.5} fill="var(--primary)" />}
          <Words x={90} y={71 + i * 28} w={[86, 72][i]} tone={i === 0 ? "strong" : "soft"} />
          <Words x={90} y={80 + i * 28} w={34} h={3} />
        </>
      ))}
    </>
  ),
  auth: (
    <>
      <Box x={24} y={16} w={192} h={103} />
      <path d="M120 16.500h95.500v102h-95.500z" fill="var(--primary)" opacity={0.12} />
      <Line d="M140 90l18-22l12 13l10-11l16 20z" stroke="var(--primary)" />
      <circle cx={180} cy={46} r={6} fill="none" stroke="var(--primary)" strokeWidth={1.5} />
      <Primary x={36} y={27} w={10} h={10} />
      <Words x={36} y={46} w={44} h={6} tone="strong" />
      <Control x={36} y={59} w={72} h={13} />
      <Control x={36} y={77} w={72} h={13} />
      {times(5, (i) => <Dot x={43 + i * 5} y={83.5} r={1.3} />)}
      <Primary x={36} y={96} w={72} h={13} />
      <Words x={60} y={100.5} w={24} tone="onPrimary" />
    </>
  ),
  plans: times(3, (i) => (
    <>
      <Box x={22 + i * 67} y={i === 1 ? 16 : 24} w={62} h={i === 1 ? 103 : 87} stroke={i === 1 ? "var(--primary)" : "var(--border)"} strokeWidth={i === 1 ? 1.5 : 1} />
      <Words x={31 + i * 67} y={33} w={22} />
      <Words x={31 + i * 67} y={42} w={[20, 30, 34][i]} h={9} tone="strong" />
      {times(3, (n) => (
        <>
          <Tick x={34 + i * 67} y={62 + n * 9} stroke="var(--success)" />
          <Words x={42 + i * 67} y={60 + n * 9} w={[28, 24, 30][n]} h={3} />
        </>
      ))}
      {i === 1 ? <Primary x={31 + i * 67} y={92} w={44} h={13} /> : <Control x={31 + i * 67} y={92} w={44} h={13} />}
    </>
  )),
  "action-tile": times(4, (i) => {
    const [x, y] = [28 + (i % 2) * 95, 22 + Math.floor(i / 2) * 48]
    return (
      <>
        <Box x={x} y={y} w={89} h={42} />
        <Rect data-r="control" x={x + 9} y={y + 11} w={20} h={20} fill="var(--accent)" />
        <Line d={["M-4 0h8M0-4v8", "M-4-3h8M-4 0h8M-4 3h5", "M-4 4v-4M0 4v-8M4 4v-6", "M-4-1l4-3l4 3v5h-8z"][i]} transform={`translate(${x + 19} ${y + 21})`} stroke="var(--primary)" />
        <Words x={x + 37} y={y + 14} w={[36, 30, 40, 32][i]} tone="strong" />
        <Words x={x + 37} y={y + 24} w={[42, 38, 28, 40][i]} h={3} />
      </>
    )
  }),
  callout: (
    <>
      <Rect data-r="box" x={24} y={24} w={192} h={38} fill="var(--warning-soft)" stroke="var(--warning)" strokeOpacity={0.3} />
      <Dot x={38} y={38} r={4} {...INK.warning} />
      <Words x={50} y={35} w={74} tone="warning" />
      <Words x={50} y={46} w={96} />
      <Control x={172} y={35} w={34} h={16} />
      <Words x={179} y={41} w={20} tone="strong" />
      <Rect data-r="box" x={24} y={74} w={192} h={36} fill="var(--neutral-soft)" stroke="var(--neutral)" strokeOpacity={0.3} />
      <Dot x={38} y={88} r={4} {...INK.neutral} />
      <Words x={50} y={85} w={100} tone="neutral" />
      <Words x={50} y={96} w={70} />
      <Line d="M202 85l6 6M208 85l-6 6" />
    </>
  ),
  "live-status": (
    <>
      <Rect x={50} y={50} w={140} h={34} rx={17} fill="var(--card)" stroke="var(--border)" />
      <Dot x={67} y={67} r={4.5} {...INK.success} />
      <Words x={80} y={65} w={74} tone="strong" h={5} />
      <Line d="M177 63a6 6 0 1 0 1 5M178 60v4h-4" />
      <Words x={88} y={26} w={64} tone="strong" h={6} />
      {times(2, (i) => <Box x={50 + i * 74} y={98} w={66} h={40} />)}
    </>
  ),
  "segmented-control": (
    <>
      <Control x={34} y={50} w={172} h={32} />
      <Primary x={34} y={50} w={58} h={32} />
      <Rule d="M149 50v32" />
      <Words x={46} y={64} w={34} tone="onPrimary" h={5} />
      <Words x={103} y={64} w={35} h={5} />
      <Words x={161} y={64} w={33} h={5} />
    </>
  ),
  meter: times(3, (i) => (
    <>
      <Words x={36} y={28 + i * 32} w={[52, 66, 44][i]} tone="strong" />
      <Words x={178} y={28 + i * 32} w={26} tone={i === 1 ? "warning" : "soft"} />
      <Rect x={36} y={38 + i * 32} w={168} h={8} rx={4} fill="var(--muted)" />
      <Rect x={36} y={38 + i * 32} w={[118, 154, 60][i]} h={8} rx={4} {...(i === 1 ? INK.warning : INK.primary)} />
    </>
  )),
  "tag-list": (
    <>
      <Box x={24} y={40} w={192} h={54} />
      {times(2, (i) => (
        <>
          <Rect data-r="control" x={36 + i * 62} y={58} w={56} h={18} fill="var(--neutral-soft)" />
          <Words x={44 + i * 62} y={65} w={40} tone="neutral" />
        </>
      ))}
      <Control x={160} y={58} w={28} h={18} />
      <Words x={168} y={65} w={12} tone="strong" />
    </>
  ),
  "week-schedule": (
    <>
      <Box x={20} y={18} w={200} h={104} />
      <Rule d="M54 18v104M95 18v104M137 18v104M178 18v104M20 38h200M20 80h200" />
      {times(4, (i) => <Words x={61 + i * 41.5} y={26} w={22} tone="strong" />)}
      <Words x={27} y={46} w={18} />
      <Words x={27} y={88} w={18} />
      <Rect data-r="control" x={58} y={44} w={33} h={30} fill="var(--muted)" />
      <Words x={63} y={51} w={20} tone="strong" />
      <Rect data-r="control" x={99} y={86} w={34} h={30} fill="var(--warning-soft)" />
      <Words x={104} y={93} w={22} tone="warning" />
      <Rect data-r="control" x={141} y={44} w={33} h={30} fill="var(--danger-soft)" />
      <Words x={146} y={51} w={20} tone="danger" />
      <Rect data-r="control" x={182} y={86} w={34} h={30} fill="var(--success-soft)" />
      <Words x={187} y={93} w={22} tone="success" />
    </>
  ),
  "media-card": times(2, (i) => (
    <>
      <Box x={28 + i * 96} y={20} w={88} h={96} />
      <Rect x={28.5 + i * 96} y={28} w={87} h={40} fill="var(--muted)" />
      <Line d={`M${50 + i * 96} 62l14-16l10 10l6-5l12 11`} />
      <Words x={37 + i * 96} y={78} w={56} tone="strong" />
      <Words x={37 + i * 96} y={88} w={40} />
      <Primary x={37 + i * 96} y={99} w={30} h={10} />
    </>
  )),
  "period-stepper": (
    <>
      <Control x={34} y={52} w={30} h={30} />
      <Line d="M51 62l-4 5l4 5" />
      <Words x={78} y={64} w={64} tone="strong" h={6} />
      <Control x={156} y={52} w={30} h={30} />
      <Line d="M169 62l4 5l-4 5" />
      <Control x={192} y={52} w={34} h={30} />
      <Words x={199} y={65} w={20} />
    </>
  ),
  "choice-cards": times(2, (i) => (
    <>
      <Rect data-r="box" x={24 + i * 100} y={38} w={92} h={58} fill="var(--card)" stroke={i === 0 ? "var(--primary)" : "var(--input)"} strokeWidth={i === 0 ? 2 : 1} />
      <circle cx={38 + i * 100} cy={54} r={5} fill="var(--card)" stroke={i === 0 ? "var(--primary)" : "var(--input)"} strokeWidth={1.5} />
      {i === 0 && <Dot x={38} y={54} r={2.5} {...INK.primary} />}
      <Words x={50 + i * 100} y={52} w={44} tone="strong" />
      <Words x={50 + i * 100} y={64} w={56} />
      <Words x={50 + i * 100} y={74} w={38} />
    </>
  )),
  "image-upload": (
    <>
      <Box x={36} y={34} w={66} h={66} fill="var(--muted)" />
      <Dot x={56} y={54} r={5} />
      <Line d="M42 92l18-20l12 12l8-7l16 15" />
      <Control x={118} y={44} w={56} h={18} />
      <Words x={128} y={51} w={36} tone="strong" />
      <Words x={118} y={76} w={86} />
      <Words x={118} y={86} w={56} />
    </>
  ),
  "line-items": (
    <>
      {times(2, (i) => (
        <>
          <Box x={28} y={18 + i * 40} w={184} h={34} />
          <Control x={36} y={27 + i * 40} w={76} h={15} />
          <Words x={42} y={32.5 + i * 40} w={[46, 36][i]} />
          <Control x={118} y={27 + i * 40} w={30} h={15} />
          <Control x={154} y={27 + i * 40} w={50} h={15} />
          <Words x={174} y={32.5 + i * 40} w={24} />
        </>
      ))}
      <Control x={28} y={102} w={56} h={16} />
      <Line d="M38 107v6M35 110h6" />
      <Words x={46} y={108} w={30} tone="strong" />
      <Words x={150} y={107} w={62} tone="strong" h={6} />
    </>
  ),
  "secret-value": (
    <>
      <Box x={44} y={42} w={152} h={50} />
      {times(6, (i) => <Dot x={64 + i * 13} y={67} r={4} fill="var(--foreground)" opacity={0.8} />)}
      <Line d="M160 67q9-10 18 0q-9 10-18 0" />
      <Dot x={169} y={67} r={2.5} />
    </>
  ),
  "copy-button": (
    <>
      <Box x={44} y={30} w={152} h={76} />
      <Rule d="M44 68h152" />
      <Words x={62} y={49} w={74} h={6} tone="strong" />
      <Line d="M161 53h-4v-11h11v4M161 46h11v11h-11z" />
      <Words x={62} y={87} w={60} h={6} tone="strong" />
      <Line d="M158 87l5 5 9-10" stroke="var(--success)" />
    </>
  ),
}

export const Preview = ({ id }: { id: string }) => (
  <svg aria-hidden viewBox="0 0 240 135" className="preview block w-full bg-muted/50">
    {DRAWINGS[id]}
  </svg>
)
