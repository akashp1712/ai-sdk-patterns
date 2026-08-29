"use client";

import { DESKTOP, DESKTOP_WIDE, MOBILE } from "./diagram-theme";
import {
  DiagramBackdrop,
  DiagramFigure,
  DiagramResponsive,
  DiagramSvg,
  DiagArrow,
  DiagBubble,
  DiagComparePanels,
  DiagDocTiles,
  DiagDotGrid,
  DiagLoopArrow,
  DiagMessageStrip,
  DiagNode,
  DiagPipeline,
  DiagTokenStrip,
  DiagVStack,
  DiagZone,
} from "./diagram-primitives";

export function AgentLoopDiagram({ className }: { className?: string }) {
  return (
    <DiagramFigure
      label="The agent loop"
      caption="Each step, the model either writes a final answer or asks your server to run a tool. Results go back on the thread until it can stop — or until you cap the steps."
      className={className}
    >
      <DiagramResponsive desktop={<AgentLoopDesktop />} mobile={<AgentLoopMobile />} />
    </DiagramFigure>
  );
}

function AgentLoopDesktop() {
  const { width, height } = DESKTOP_WIDE;
  const nodeW = 220;
  const nodeH = 96;
  const y = 48;
  const pad = 40;
  const gap = (width - pad * 2 - nodeW * 3) / 2;
  const promptX = pad;
  const modelX = pad + nodeW + gap;
  const executeX = pad + (nodeW + gap) * 2;
  const cy = y + nodeH / 2;
  const modelCx = modelX + nodeW / 2;
  const finalW = 240;
  const finalY = 292;

  return (
    <DiagramSvg viewBox={`0 0 ${width} ${height}`}>
      <DiagramBackdrop width={width} height={height} />

      <DiagNode x={promptX} y={y} width={nodeW} height={nodeH} label="Prompt" sublabel="user + context" />
      <DiagArrow x1={promptX + nodeW} y1={cy} x2={modelX} y2={cy} />

      <DiagNode
        x={modelX}
        y={y}
        width={nodeW}
        height={nodeH}
        label="Model"
        sublabel="plans next step"
        accent="violet"
      />
      <DiagArrow x1={modelX + nodeW} y1={cy} x2={executeX} y2={cy} label="tools?" accent />

      <DiagNode
        x={executeX}
        y={y}
        width={nodeW}
        height={nodeH}
        label="Execute"
        sublabel="your functions"
        accent="emerald"
      />

      <DiagLoopArrow
        fromX={executeX + nodeW / 2}
        fromY={y + nodeH}
        toX={modelX + nodeW - 12}
        toY={y + nodeH}
        depth={72}
        label="repeat until done"
      />

      <DiagArrow x1={modelCx} y1={y + nodeH} x2={modelCx} y2={finalY} label="or answer" />

      <DiagNode
        x={modelCx - finalW / 2}
        y={finalY}
        width={finalW}
        height={nodeH}
        label="Final answer"
        sublabel="stream to UI"
        accent="primary"
      />
    </DiagramSvg>
  );
}

function AgentLoopMobile() {
  const width = 340;
  const height = 560;
  const pad = 20;
  const nodeW = width - pad * 2;
  const nodeH = 78;
  const x = pad;
  const gap = 44;
  const y1 = 28;
  const y2 = y1 + nodeH + gap;
  const y3 = y2 + nodeH + gap;
  const y4 = y3 + nodeH + 64;
  const cx = width / 2;

  return (
    <DiagramSvg viewBox={`0 0 ${width} ${height}`}>
      <DiagramBackdrop width={width} height={height} />

      <DiagNode x={x} y={y1} width={nodeW} height={nodeH} label="Prompt" sublabel="user + context" />
      <DiagArrow x1={cx} y1={y1 + nodeH} x2={cx} y2={y2} />

      <DiagNode x={x} y={y2} width={nodeW} height={nodeH} label="Model" sublabel="plans next step" accent="violet" />
      <DiagArrow x1={cx} y1={y2 + nodeH} x2={cx} y2={y3} label="tools?" accent />

      <DiagNode x={x} y={y3} width={nodeW} height={nodeH} label="Execute" sublabel="your functions" accent="emerald" />

      <text x={cx} y={y3 + nodeH + 22} textAnchor="middle" className="fill-muted-foreground" style={{ fontSize: 12 }}>
        results go back until done
      </text>

      <DiagArrow x1={cx} y1={y3 + nodeH + 32} x2={cx} y2={y4} label="or answer" />

      <DiagNode
        x={x}
        y={y4}
        width={nodeW}
        height={nodeH}
        label="Final answer"
        sublabel="stream to UI"
        accent="primary"
      />
    </DiagramSvg>
  );
}

export function StreamingFlowDiagram({ className }: { className?: string }) {
  return (
    <DiagramFigure
      label="How a stream reaches the browser"
      caption="Tokens leave the provider as they exist. Your Route Handler forwards them. useChat paints them. Nothing waits for the last token."
      className={className}
    >
      <DiagramResponsive desktop={<StreamingDesktop />} mobile={<StreamingMobile />} />
    </DiagramFigure>
  );
}

function StreamingDesktop() {
  const width = DESKTOP.width;
  const height = 300;
  const y = 100;
  const pad = 48;
  const nodeW = 120;
  const nodeH = 72;
  const gap = 56;
  const x1 = pad;
  const x2 = x1 + nodeW + gap;
  const x3 = x2 + nodeW + gap;
  const x4 = x3 + nodeW + gap;
  const cy = y + nodeH / 2;

  return (
    <DiagramSvg viewBox={`0 0 ${width} ${height}`}>
      <DiagramBackdrop width={width} height={height} />
      <DiagNode x={x1} y={y} width={nodeW} height={nodeH} label="Provider" sublabel="API" />
      <DiagNode x={x2} y={y} width={nodeW} height={nodeH} label="streamText" sublabel="server" accent="sky" />
      <DiagNode x={x3} y={y} width={nodeW} height={nodeH} label="SSE" sublabel="chunks" />
      <DiagNode x={x4} y={y} width={nodeW} height={nodeH} label="useChat" sublabel="browser" accent="primary" />
      <DiagArrow x1={x1 + nodeW} y1={cy} x2={x2} y2={cy} />
      <DiagArrow x1={x2 + nodeW} y1={cy} x2={x3} y2={cy} />
      <DiagArrow x1={x3 + nodeW} y1={cy} x2={x4} y2={cy} />
      <DiagTokenStrip
        x={x2 + nodeW + 12}
        y={y - 36}
        tokens={["The", "cat", "sat", "…"]}
        filledCount={3}
        pillW={44}
        gap={6}
      />
      <text x={pad} y={y - 44} className="fill-muted-foreground" style={{ fontSize: 12 }}>
        tokens arrive over time
      </text>
    </DiagramSvg>
  );
}

function StreamingMobile() {
  const width = MOBILE.width;
  const height = 460;

  return (
    <DiagramSvg viewBox={`0 0 ${width} ${height}`}>
      <DiagramBackdrop width={width} height={height} />
      <DiagTokenStrip x={40} y={12} tokens={["The", "cat", "…"]} filledCount={2} pillW={40} gap={6} />
      <DiagVStack
        width={width}
        startY={56}
        labels={["Provider", "streamText", "SSE chunks", "useChat"]}
        sublabels={["API", "server", "over time", "browser"]}
        accents={["none", "sky", "none", "primary"]}
        nodeHeight={64}
        gap={40}
      />
    </DiagramSvg>
  );
}

export function ContextWindowDiagram({ className }: { className?: string }) {
  return (
    <DiagramFigure
      label="The window is the whole world"
      caption="System prompt, thread, tool results, and retrieved docs all share one token budget. Overflow that budget and the beginning of the conversation is gone."
      className={className}
    >
      <DiagramResponsive desktop={<ContextDesktop />} mobile={<ContextMobile />} />
    </DiagramFigure>
  );
}

function ContextBar({
  x,
  y,
  w,
  compact = false,
}: {
  x: number;
  y: number;
  w: number;
  compact?: boolean;
}) {
  const h = compact ? 160 : 148;
  const barH = compact ? 44 : 40;
  const barY = y + (compact ? 52 : 48);
  const inner = 16;
  const usable = w - inner * 2;
  const sys = usable * 0.22;
  const msg = usable * 0.4;
  const tools = usable * 0.22;
  const overflow = usable * 0.1;
  const gap = (usable - sys - msg - tools - overflow) / 3;

  const s1 = x + inner;
  const s2 = s1 + sys + gap;
  const s3 = s2 + msg + gap;
  const s4 = s3 + tools + gap;

  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={16}
        strokeWidth={1.5}
        className="fill-muted/50 stroke-foreground/18"
      />
      <text x={x + 20} y={y + 28} className="fill-muted-foreground" style={{ fontSize: 13 }}>
        context window
      </text>

      <rect x={s1} y={barY} width={sys} height={barH} rx={8} className="fill-foreground/10" />
      <text x={s1 + sys / 2} y={barY + barH / 2 + 5} textAnchor="middle" className="fill-foreground" style={{ fontSize: compact ? 12 : 14 }}>
        {compact ? "sys" : "system"}
      </text>

      <rect
        x={s2}
        y={barY}
        width={msg}
        height={barH}
        rx={8}
        strokeWidth={1}
        className="fill-foreground/[0.08] stroke-foreground/30"
      />
      <text x={s2 + msg / 2} y={barY + barH / 2 + 5} textAnchor="middle" className="fill-foreground" style={{ fontSize: 14 }}>
        messages
      </text>

      <rect
        x={s3}
        y={barY}
        width={tools}
        height={barH}
        rx={8}
        strokeWidth={1}
        className="fill-foreground/[0.05] stroke-foreground/25"
      />
      <text x={s3 + tools / 2} y={barY + barH / 2 + 5} textAnchor="middle" className="fill-foreground" style={{ fontSize: compact ? 12 : 14 }}>
        tools
      </text>

      <rect
        x={s4}
        y={barY}
        width={overflow}
        height={barH}
        rx={8}
        strokeWidth={1.25}
        strokeDasharray="5 4"
        className="fill-none stroke-foreground/25"
      />
      <text x={s4 + overflow / 2} y={barY + barH / 2 + 5} textAnchor="middle" className="fill-muted-foreground" style={{ fontSize: 11 }}>
        {compact ? "max" : "limit"}
      </text>
    </g>
  );
}

function ContextDesktop() {
  const { width, height } = DESKTOP;
  const barW = width - 80;

  return (
    <DiagramSvg viewBox={`0 0 ${width} ${height}`}>
      <DiagramBackdrop width={width} height={height} />
      <ContextBar x={40} y={56} w={barW} />
      <DiagArrow x1={width / 2} y1={220} x2={width / 2} y2={268} />
      <DiagNode
        x={(width - 280) / 2}
        y={268}
        width={280}
        height={88}
        label="Compaction"
        sublabel="summarize · drop · trim"
        accent="violet"
      />
    </DiagramSvg>
  );
}

function ContextMobile() {
  const width = MOBILE.width;
  const height = 400;
  const barW = width - 32;

  return (
    <DiagramSvg viewBox={`0 0 ${width} ${height}`}>
      <DiagramBackdrop width={width} height={height} />
      <ContextBar x={16} y={28} w={barW} compact />
      <DiagArrow x1={width / 2} y1={204} x2={width / 2} y2={236} />
      <DiagNode
        x={16}
        y={236}
        width={width - 32}
        height={80}
        label="Compaction"
        sublabel="summarize · drop · trim"
        accent="violet"
      />
    </DiagramSvg>
  );
}

export function LlmCallDiagram({ className }: { className?: string }) {
  const { width } = DESKTOP;

  return (
    <DiagramFigure
      label="The only operation"
      caption="The model does not plan a paragraph. It picks one token, then the next, until it stops. The reply you read is that sequence."
      className={className}
    >
      <DiagramResponsive
        desktop={
          <DiagramSvg viewBox={`0 0 ${width} 280`}>
            <DiagramBackdrop width={width} height={280} />
            <DiagPipeline
              width={width}
              y={56}
              labels={["Your prompt", "LLM", "Completion"]}
              sublabels={['"The cat"', "predict next", "tokens out"]}
              accents={["primary", "violet", "sky"]}
              showSteps={false}
            />
            <DiagArrow x1={width / 2} y1={144} x2={width / 2} y2={168} label="one token at a time" accent />
            <DiagTokenStrip
              x={width / 2 - 120}
              y={176}
              tokens={["sat", "on", "the", "mat"]}
              filledCount={3}
              pillW={56}
              gap={8}
            />
            <text
              x={width / 2}
              y={232}
              textAnchor="middle"
              className="fill-muted-foreground"
              style={{ fontSize: 12 }}
            >
              each new token is chosen from everything before it
            </text>
          </DiagramSvg>
        }
        mobile={
          <DiagramSvg viewBox="0 0 340 480">
            <DiagramBackdrop width={340} height={480} />
            <DiagNode x={24} y={28} width={292} height={64} label="Prompt" sublabel="“The cat”" accent="primary" />
            <DiagArrow x1={170} y1={92} x2={170} y2={116} />
            <DiagNode x={90} y={116} width={160} height={72} label="LLM" sublabel="next token" accent="violet" />
            <DiagArrow x1={170} y1={188} x2={170} y2={212} />
            <DiagTokenStrip x={40} y={220} tokens={["sat", "on", "the", "…"]} filledCount={2} pillW={48} />
            <DiagArrow x1={170} y1={260} x2={170} y2={292} />
            <DiagNode x={24} y={292} width={292} height={64} label="Completion" sublabel="tokens out" accent="sky" />
          </DiagramSvg>
        }
      />
    </DiagramFigure>
  );
}

export function ProviderApiDiagram({ className }: { className?: string }) {
  return (
    <DiagramFigure
      label="The call is just HTTPS"
      caption="Your server posts JSON. The provider returns a completion and a usage object. Same idea for every vendor — different URLs and field names."
      className={className}
    >
      <DiagramResponsive
        desktop={
          <DiagramSvg viewBox={`0 0 ${DESKTOP.width} 320`}>
            <DiagramBackdrop width={DESKTOP.width} height={320} />
            <DiagZone x={40} y={48} width={320} height={200} label="Your Vercel app" accent />
            <DiagNode x={72} y={100} width={240} height={88} label="Route Handler" sublabel="POST /api/chat" accent="primary" />
            <DiagArrow x1={360} y1={148} x2={420} y2={148} label="HTTPS" accent />
            <DiagZone x={420} y={48} width={320} height={200} label="Provider cloud" />
            <DiagNode x={452} y={100} width={240} height={88} label="OpenAI · Anthropic · …" sublabel="models + usage" accent="violet" />
            <text x={40} y={280} className="fill-muted-foreground" style={{ fontSize: 13 }}>
              Same idea for every vendor — different URL and JSON details.
            </text>
          </DiagramSvg>
        }
        mobile={
          <DiagramSvg viewBox="0 0 340 440">
            <DiagramBackdrop width={340} height={440} />
            <DiagZone x={16} y={24} width={308} height={120} label="Your app" accent />
            <DiagNode x={40} y={64} width={260} height={64} label="Route Handler" sublabel="server only" accent="primary" />
            <DiagArrow x1={170} y1={156} x2={170} y2={180} label="HTTPS" />
            <DiagZone x={16} y={180} width={308} height={120} label="Provider" />
            <DiagNode x={40} y={220} width={260} height={64} label="Model API" sublabel="JSON + usage" accent="violet" />
          </DiagramSvg>
        }
      />
    </DiagramFigure>
  );
}

export function WhySdkDiagram({ className }: { className?: string }) {
  const cx = DESKTOP.width / 2;
  const cy = 180;
  const hubW = 168;
  const hubH = 88;
  const nodeW = 140;
  const nodeH = 72;
  const gap = 36;
  const hubX = cx - hubW / 2;
  const hubY = cy - hubH / 2;
  const topY = 16;
  const bottomY = hubY + hubH + gap;
  const rightX = hubX + hubW + gap;

  return (
    <DiagramFigure
      label="One call shape, many backends"
      caption="You write generateText once. A model string — via AI Gateway — is what switches OpenAI, Anthropic, or Google."
      className={className}
    >
      <DiagramResponsive
        desktop={
          <DiagramSvg viewBox={`0 0 ${DESKTOP.width} 360`}>
            <DiagramBackdrop width={DESKTOP.width} height={360} />
            <DiagArrow x1={cx} y1={hubY} x2={cx} y2={topY + nodeH} />
            <DiagArrow x1={hubX + hubW} y1={cy} x2={rightX} y2={cy} />
            <DiagArrow x1={cx} y1={hubY + hubH} x2={cx} y2={bottomY} />
            <DiagNode
              x={cx - nodeW / 2}
              y={topY}
              width={nodeW}
              height={nodeH}
              label="OpenAI"
              sublabel="gpt-4.1"
            />
            <DiagNode
              x={hubX}
              y={hubY}
              width={hubW}
              height={hubH}
              label="AI SDK"
              sublabel="generateText"
              accent="primary"
            />
            <DiagNode
              x={rightX}
              y={cy - nodeH / 2}
              width={nodeW}
              height={nodeH}
              label="Anthropic"
              sublabel="claude-4-5"
            />
            <DiagNode
              x={cx - nodeW / 2}
              y={bottomY}
              width={nodeW}
              height={nodeH}
              label="Google"
              sublabel="gemini"
            />
          </DiagramSvg>
        }
        mobile={
          <DiagramSvg viewBox="0 0 340 440">
            <DiagramBackdrop width={340} height={440} />
            <DiagVStack
              width={340}
              startY={36}
              labels={["Your code", "AI SDK", "Gateway", "Any model"]}
              sublabels={["one API", "TypeScript", "optional", "provider/model"]}
              accents={["none", "sky", "none", "violet"]}
              nodeHeight={64}
              gap={36}
            />
          </DiagramSvg>
        }
      />
    </DiagramFigure>
  );
}

export function ChatMessagesDiagram({ className }: { className?: string }) {
  const pad = 56;
  const width = DESKTOP.width - pad * 2;

  return (
    <DiagramFigure
      label="A chat is a list"
      caption="Each message has a role. The model continues that list. If a turn is not in the array, it never happened."
      className={className}
    >
      <DiagramResponsive
        desktop={
          <DiagramSvg viewBox={`0 0 ${DESKTOP.width} 360`}>
            <DiagramBackdrop width={DESKTOP.width} height={360} />
            <DiagBubble x={pad} y={40} width={width} height={48} label="system" sublabel="rules for the assistant" accent="none" />
            <DiagBubble x={pad} y={108} width={width * 0.62} height={64} label="user" sublabel="What is a token?" align="left" accent="primary" />
            <DiagBubble
              x={pad + width - width * 0.68}
              y={188}
              width={width * 0.68}
              height={64}
              label="assistant"
              sublabel="A chunk of text…"
              align="right"
              accent="violet"
            />
          <DiagBubble x={pad} y={272} width={width * 0.55} height={56} label="user" sublabel="next question…" align="left" accent="primary" />
          </DiagramSvg>
        }
        mobile={
          <DiagramSvg viewBox="0 0 340 380">
            <DiagramBackdrop width={340} height={380} />
            <DiagBubble x={20} y={28} width={300} height={44} label="system" sublabel="rules" />
            <DiagBubble x={20} y={84} width={220} height={56} label="user" align="left" accent="primary" />
            <DiagBubble x={100} y={168} width={220} height={56} label="assistant" align="right" accent="violet" />
            <DiagBubble x={20} y={248} width={200} height={52} label="user" align="left" accent="primary" />
          </DiagramSvg>
        }
      />
    </DiagramFigure>
  );
}

export function KeysOnServerDiagram({ className }: { className?: string }) {
  return (
    <DiagramFigure
      label="The secret never enters the browser"
      caption="The React tree talks to your Route Handler. The Route Handler — or AI Gateway — holds the key and calls the provider."
      className={className}
    >
      <DiagramResponsive
        desktop={
          <DiagramSvg viewBox={`0 0 ${DESKTOP.width} 280`}>
            <DiagramBackdrop width={DESKTOP.width} height={280} />
            <DiagZone x={36} y={40} width={232} height={196} label="Browser" dashed />
            <DiagNode x={56} y={100} width={192} height={80} label="React UI" sublabel="useChat · no secret" />
            <DiagArrow x1={268} y1={140} x2={300} y2={140} />
            <DiagZone x={300} y={40} width={280} height={196} label="Your server" accent />
            <DiagNode x={324} y={100} width={232} height={80} label="Route + key" sublabel="env · streamText" accent="sky" />
            <DiagArrow x1={580} y1={140} x2={620} y2={140} label="HTTPS" accent />
            <DiagNode x={620} y={100} width={184} height={80} label="Provider" sublabel="completion" accent="violet" />
          </DiagramSvg>
        }
        mobile={
          <DiagramSvg viewBox="0 0 340 420">
            <DiagramBackdrop width={340} height={420} />
            <DiagZone x={16} y={24} width={308} height={100} label="Browser" dashed />
            <DiagNode x={40} y={56} width={260} height={56} label="UI only" sublabel="no API key" />
            <DiagArrow x1={170} y1={124} x2={170} y2={148} />
            <DiagZone x={16} y={148} width={308} height={120} label="Server" accent />
            <DiagNode x={40} y={180} width={260} height={56} label="Secret + SDK" accent="sky" />
            <DiagArrow x1={170} y1={272} x2={170} y2={296} />
            <DiagNode x={90} y={296} width={160} height={56} label="Provider" accent="violet" />
          </DiagramSvg>
        }
      />
    </DiagramFigure>
  );
}

export function WaitVsStreamDiagram({ className }: { className?: string }) {
  const { width } = DESKTOP;
  const height = 400;

  return (
    <DiagramFigure
      label="Wait versus stream"
      caption="generateText gives you one string when the model is done. streamText paints tokens as they arrive. Same request, different delivery."
      className={className}
    >
      <DiagramResponsive
        desktop={
          <DiagramSvg viewBox={`0 0 ${width} ${height}`}>
            <DiagramBackdrop width={width} height={height} />
            <text x={40} y={42} className="fill-muted-foreground" style={{ fontSize: 13 }}>
              generateText
            </text>
            <DiagPipeline
              width={width}
              y={58}
              labels={["Call", "Wait…", "Full text"]}
              sublabels={["one request", "spinner", "UI updates once"]}
              accents={["none", "none", "primary"]}
              nodeHeight={88}
            />
            <text x={40} y={230} className="fill-muted-foreground" style={{ fontSize: 13 }}>
              streamText
            </text>
            <DiagPipeline
              width={width}
              y={246}
              labels={["Call", "Token · token", "Live UI"]}
              sublabels={["same request", "as they exist", "useChat"]}
              accents={["none", "sky", "primary"]}
              nodeHeight={88}
            />
          </DiagramSvg>
        }
        mobile={
          <DiagramSvg viewBox="0 0 340 560">
            <DiagramBackdrop width={340} height={560} />
            <DiagVStack
              width={340}
              startY={36}
              labels={["Call", "Wait…", "Full text", "Or stream tokens"]}
              sublabels={["generateText", "spinner", "one update", "streamText"]}
              accents={["none", "none", "primary", "sky"]}
            />
          </DiagramSvg>
        }
      />
    </DiagramFigure>
  );
}

export function StructuredShapeDiagram({ className }: { className?: string }) {
  return (
    <DiagramFigure
      label="Prose is not a contract"
      caption="Ask for JSON in the prompt and you still get likely text — fences, prefaces, missing keys. Output.object returns a typed object that matches Zod, or it fails loud."
      className={className}
    >
      <DiagramResponsive
        desktop={
          <DiagramSvg viewBox={`0 0 ${DESKTOP.width} 280`}>
            <DiagramBackdrop width={DESKTOP.width} height={280} />
            <g transform={`translate(56, 36)`}>
              <DiagComparePanels
                width={DESKTOP.width - 112}
                y={0}
                leftTitle="generateText only"
                rightTitle="Output.object"
                leftLines={['"Here is JSON:', '```json {…} ```"', "JSON.parse(text) // 💥"]}
                rightLines={["output.name", "output.role", "output.skills[]"]}
              />
            </g>
          </DiagramSvg>
        }
        mobile={
          <DiagramSvg viewBox="0 0 340 480">
            <DiagramBackdrop width={340} height={480} />
            <g transform="translate(20, 24)">
              <DiagComparePanels
                width={300}
                y={0}
                leftTitle="plain text"
                rightTitle="typed output"
                leftLines={["markdown fences", "JSON.parse fails"]}
                rightLines={["output.name", "Zod validated"]}
              />
            </g>
          </DiagramSvg>
        }
      />
    </DiagramFigure>
  );
}

export function RagSimpleDiagram({ className }: { className?: string }) {
  return (
    <DiagramFigure
      label="Find, then ask"
      caption="Embed your docs into vectors, retrieve chunks near the question, put those chunks in the prompt, then call the language model. The model never searched the files itself."
      className={className}
    >
      <DiagramResponsive
        desktop={
          <DiagramSvg viewBox={`0 0 ${DESKTOP.width} 320`}>
            <DiagramBackdrop width={DESKTOP.width} height={320} />
            <DiagDocTiles x={56} y={48} count={5} />
            <text x={56} y={36} className="fill-muted-foreground" style={{ fontSize: 12 }}>your docs</text>
            <DiagArrow x1={200} y1={120} x2={200} y2={148} label="embed()" />
            <DiagDotGrid x={148} y={156} cols={6} rows={3} highlightIndex={14} />
            <DiagArrow x1={320} y1={200} x2={380} y2={200} label="nearest" accent />
            <DiagNode x={380} y={160} width={160} height={80} label="Top chunks" sublabel="in prompt" accent="emerald" />
            <DiagArrow x1={560} y1={200} x2={600} y2={200} />
            <DiagNode x={600} y={160} width={120} height={80} label="LLM" sublabel="answer" accent="violet" />
          </DiagramSvg>
        }
        mobile={
          <DiagramSvg viewBox="0 0 340 440">
            <DiagramBackdrop width={340} height={440} />
            <DiagDocTiles x={24} y={32} count={4} />
            <DiagArrow x1={170} y1={100} x2={170} y2={120} label="embed" />
            <DiagDotGrid x={100} y={128} cols={5} rows={3} highlightIndex={10} />
            <DiagArrow x1={170} y1={220} x2={170} y2={248} label="retrieve" />
            <DiagNode x={90} y={248} width={160} height={64} label="LLM + context" accent="violet" />
          </DiagramSvg>
        }
      />
    </DiagramFigure>
  );
}

export function ToolSchemaDiagram({ className }: { className?: string }) {
  return (
    <DiagramFigure
      label="The model reads the schema, not your code"
      caption="Name, description, and inputSchema are public to the model. execute runs on your server only after it picks a tool."
      className={className}
    >
      <DiagramResponsive
        desktop={
          <DiagramSvg viewBox={`0 0 ${DESKTOP.width} 300`}>
            <DiagramBackdrop width={DESKTOP.width} height={300} />
            <DiagNode x={DESKTOP.width / 2 - 80} y={40} width={160} height={72} label="Model" sublabel="chooses tool" accent="violet" />
            <DiagArrow x1={DESKTOP.width / 2 - 40} y1={112} x2={200} y2={160} label="reads" />
            <DiagArrow x1={DESKTOP.width / 2 + 40} y1={112} x2={DESKTOP.width - 200} y2={160} label="then" accent />
            <DiagZone x={56} y={160} width={280} height={120} label="Schema (public to model)" />
            <text x={72} y={210} className="fill-foreground/70 font-mono" style={{ fontSize: 12 }}>
              name · description · inputSchema
            </text>
            <DiagZone x={DESKTOP.width - 336} y={160} width={280} height={120} label="execute (your server)" accent />
            <DiagNode x={DESKTOP.width - 312} y={200} width={232} height={56} label="getWeather()" sublabel="returns real data" accent="emerald" />
          </DiagramSvg>
        }
        mobile={
          <DiagramSvg viewBox="0 0 340 400">
            <DiagramBackdrop width={340} height={400} />
            <DiagNode x={110} y={28} width={140} height={64} label="Model" accent="violet" />
            <DiagArrow x1={170} y1={92} x2={170} y2={112} />
            <DiagZone x={24} y={112} width={308} height={88} label="Schema" />
            <DiagArrow x1={170} y1={200} x2={170} y2={220} />
            <DiagZone x={24} y={220} width={308} height={88} label="execute()" accent />
            <DiagNode x={48} y={248} width={260} height={48} label="your function" accent="emerald" />
          </DiagramSvg>
        }
      />
    </DiagramFigure>
  );
}

export function SlidingWindowDiagram({ className }: { className?: string }) {
  return (
    <DiagramFigure
      label="Keep what still fits"
      caption="Drop the oldest turns so the system prompt and the recent messages stay under the token limit. What you drop, the model cannot remember."
      className={className}
    >
      <DiagramResponsive
        desktop={
          <DiagramSvg viewBox={`0 0 ${DESKTOP.width} 280`}>
            <DiagramBackdrop width={DESKTOP.width} height={280} />
            <DiagMessageStrip
              x={56}
              y={48}
              width={DESKTOP.width - 112}
              labels={["turn 1", "turn 2", "turn 3", "turn 4", "turn 5"]}
              keepFromIndex={2}
            />
            <DiagArrow x1={DESKTOP.width / 2} y1={148} x2={DESKTOP.width / 2} y2={180} />
            <DiagNode
              x={DESKTOP.width / 2 - 120}
              y={188}
              width={240}
              height={56}
              label="Model sees recent + system"
              accent="violet"
            />
          </DiagramSvg>
        }
        mobile={
          <DiagramSvg viewBox="0 0 340 260">
            <DiagramBackdrop width={340} height={260} />
            <DiagMessageStrip
              x={16}
              y={32}
              width={308}
              labels={["older", "old", "keep", "new"]}
              keepFromIndex={2}
            />
            <DiagNode x={70} y={148} width={200} height={52} label="fits window" accent="violet" />
          </DiagramSvg>
        }
      />
    </DiagramFigure>
  );
}

export function TrainVsInferDiagram({ className }: { className?: string }) {
  return (
    <DiagramFigure
      label="You are buying inference"
      caption="Training produced the weights — once, expensively. Your product only runs inference: prompt in, tokens out, billed per call."
      className={className}
    >
      <DiagramResponsive
        desktop={
          <DiagramSvg viewBox={`0 0 ${DESKTOP.width} 280`}>
            <DiagramBackdrop width={DESKTOP.width} height={280} />
            <g transform="translate(48, 36)">
              <DiagComparePanels
                width={DESKTOP.width - 96}
                y={0}
                leftTitle="Training"
                rightTitle="Inference"
                leftLines={["Rare, expensive", "Produces the weights", "Not this course"]}
                rightLines={["Every product call", "Prompt in, tokens out", "What you buy today"]}
                leftBad={false}
                marks={false}
              />
            </g>
          </DiagramSvg>
        }
        mobile={
          <DiagramSvg viewBox="0 0 340 420">
            <DiagramBackdrop width={340} height={420} />
            <DiagVStack
              width={340}
              startY={36}
              labels={["Training", "Weights", "Inference"]}
              sublabels={["rare · expensive", "the model file", "your product call"]}
              accents={["none", "violet", "primary"]}
            />
          </DiagramSvg>
        }
      />
    </DiagramFigure>
  );
}

export function ThreeJobsDiagram({ className }: { className?: string }) {
  return (
    <DiagramFigure
      label="Three jobs, not a hundred"
      caption="Gather the text the model is allowed to see. Call it from your server. Show or store what came back. The rest of the course is those three jobs, done carefully."
      className={className}
    >
      <DiagramResponsive
        desktop={
          <DiagramSvg viewBox={`0 0 ${DESKTOP.width} 220`}>
            <DiagramBackdrop width={DESKTOP.width} height={220} />
            <DiagPipeline
              width={DESKTOP.width}
              y={56}
              labels={["Gather", "Call", "Show · store"]}
              sublabels={["prompt · history · docs", "server · getModel()", "UI or database"]}
              accents={["none", "violet", "primary"]}
              nodeHeight={96}
            />
          </DiagramSvg>
        }
        mobile={
          <DiagramSvg viewBox="0 0 340 400">
            <DiagramBackdrop width={340} height={400} />
            <DiagVStack
              width={340}
              startY={32}
              labels={["Gather", "Call", "Show · store"]}
              sublabels={["text the model may see", "on your server", "UI or database"]}
              accents={["none", "violet", "primary"]}
            />
          </DiagramSvg>
        }
      />
    </DiagramFigure>
  );
}

export function RequestWorldDiagram({ className }: { className?: string }) {
  return (
    <DiagramFigure
      label="If it is not in the request"
      caption="The model does not have yesterday’s orders, your docs, or a secret you left in the browser. It has the tokens you sent — and it will guess the rest."
      className={className}
    >
      <DiagramResponsive
        desktop={
          <DiagramSvg viewBox={`0 0 ${DESKTOP.width} 280`}>
            <DiagramBackdrop width={DESKTOP.width} height={280} />
            <g transform="translate(48, 36)">
              <DiagComparePanels
                width={DESKTOP.width - 96}
                y={0}
                leftTitle="Not in the request"
                rightTitle="In the request"
                leftLines={["Yesterday’s orders", "Internal docs", "Anything you omitted"]}
                rightLines={["System + messages", "Tool results you added", "Retrieved chunks"]}
              />
            </g>
          </DiagramSvg>
        }
        mobile={
          <DiagramSvg viewBox="0 0 340 400">
            <DiagramBackdrop width={340} height={400} />
            <DiagVStack
              width={340}
              startY={28}
              labels={["Not in the request", "Guesses", "In the request"]}
              sublabels={["orders · docs · omitted turns", "likely text, not truth", "messages · tools · chunks"]}
              accents={["none", "none", "primary"]}
            />
          </DiagramSvg>
        }
      />
    </DiagramFigure>
  );
}

export function SingleVsLoopDiagram({ className }: { className?: string }) {
  const { width } = DESKTOP;

  return (
    <DiagramFigure
      label="One completion cannot fetch"
      caption="A single generateText can only guess Berlin’s weather. An agent is the same model, allowed to call your code, then look at the result, until it can answer."
      className={className}
    >
      <DiagramResponsive
        desktop={
          <DiagramSvg viewBox={`0 0 ${width} 400`}>
            <DiagramBackdrop width={width} height={400} />
            <text x={40} y={42} className="fill-muted-foreground" style={{ fontSize: 13 }}>
              One completion
            </text>
            <DiagPipeline
              width={width}
              y={58}
              labels={["Question", "Model", "A guess"]}
              sublabels={["weather in Berlin?", "no tools", "likely °C"]}
              accents={["none", "none", "none"]}
              nodeHeight={88}
            />
            <text x={40} y={230} className="fill-muted-foreground" style={{ fontSize: 13 }}>
              Agent loop
            </text>
            <DiagPipeline
              width={width}
              y={246}
              labels={["Question", "Model + tools", "Live data"]}
              sublabels={["same prompt", "execute on server", "then it answers"]}
              accents={["none", "violet", "primary"]}
              nodeHeight={88}
            />
          </DiagramSvg>
        }
        mobile={
          <DiagramSvg viewBox="0 0 340 520">
            <DiagramBackdrop width={340} height={520} />
            <DiagVStack
              width={340}
              startY={28}
              labels={["Question", "Guess", "Or: call a tool", "Then answer"]}
              sublabels={["weather in Berlin?", "one completion", "your execute()", "live data on the thread"]}
              accents={["none", "none", "violet", "primary"]}
            />
          </DiagramSvg>
        }
      />
    </DiagramFigure>
  );
}

export function GenerateTextDiagram({ className }: { className?: string }) {
  const { width } = DESKTOP;

  return (
    <DiagramFigure
      label="Wait for the full reply"
      caption="generateText blocks until the model finishes. You get one string — easy to log, test, and return from an API."
      className={className}
    >
      <DiagramResponsive
        desktop={
          <DiagramSvg viewBox={`0 0 ${width} 220`}>
            <DiagramBackdrop width={width} height={220} />
            <DiagPipeline
              width={width}
              y={56}
              labels={["Your server", "generateText", "Full string"]}
              sublabels={["Route Handler", "getModel() + prompt", "await text"]}
              accents={["none", "violet", "primary"]}
            />
          </DiagramSvg>
        }
        mobile={
          <DiagramSvg viewBox="0 0 340 420">
            <DiagramBackdrop width={340} height={420} />
            <DiagVStack
              width={340}
              startY={32}
              labels={["Your server", "generateText", "Full string"]}
              sublabels={["server only", "one call", "await · then use"]}
              accents={["none", "violet", "primary"]}
            />
          </DiagramSvg>
        }
      />
    </DiagramFigure>
  );
}

export function SdkLayersDiagram({ className }: { className?: string }) {
  const { width } = DESKTOP;
  const nodeW = 360;
  const x = (width - nodeW) / 2;
  const h = 64;
  const gap = 36;
  const y0 = 28;
  const layers = [
    { label: "Your app", sub: "Next.js · useChat", accent: "primary" as const },
    { label: "AI SDK", sub: "generateText · streamText", accent: "sky" as const },
    { label: "AI Gateway", sub: "auth · model id", accent: "none" as const },
    { label: "Model providers", sub: "OpenAI · Anthropic · …", accent: "violet" as const },
  ];
  const layersHeight = y0 + layers.length * h + (layers.length - 1) * gap + 24;

  return (
    <DiagramFigure
      label="Four layers people mash together"
      caption="The model is weights you name. Provider SDKs speak one vendor’s HTTP. The AI SDK is your TypeScript surface. Gateway handles keys and routing on Vercel."
      className={className}
    >
      <DiagramResponsive
        desktop={
          <DiagramSvg viewBox={`0 0 ${width} ${layersHeight}`}>
            <DiagramBackdrop width={width} height={layersHeight} />
            {layers.map((layer, i) => (
              <g key={layer.label}>
                <DiagNode x={x} y={y0 + i * (h + gap)} width={nodeW} height={h} label={layer.label} sublabel={layer.sub} accent={layer.accent} />
                {i < layers.length - 1 && (
                  <DiagArrow x1={width / 2} y1={y0 + i * (h + gap) + h} x2={width / 2} y2={y0 + (i + 1) * (h + gap) - 8} />
                )}
              </g>
            ))}
          </DiagramSvg>
        }
        mobile={
          <DiagramSvg viewBox="0 0 340 480">
            <DiagramBackdrop width={340} height={480} />
            <DiagVStack
              width={340}
              startY={28}
              labels={["Your app", "AI SDK", "AI Gateway", "Providers"]}
              sublabels={["useChat", "generateText", "keys · routing", "hosted models"]}
              accents={["primary", "sky", "none", "violet"]}
              nodeHeight={64}
              gap={40}
            />
          </DiagramSvg>
        }
      />
    </DiagramFigure>
  );
}

export function StepCapDiagram({ className }: { className?: string }) {
  const { width } = DESKTOP;
  const steps = 5;
  const pad = 40;
  const inner = width - pad * 2;
  const stepW = (inner - (steps - 1) * 16) / steps;
  const y = 72;
  const h = 64;

  return (
    <DiagramFigure
      label="Always cap the loop"
      caption="stopWhen: stepCountIs(n) is a budget. Each model step — tool round or final answer — counts. Without a cap, a stuck agent can burn tokens until you notice."
      className={className}
    >
      <DiagramResponsive
        desktop={
          <DiagramSvg viewBox={`0 0 ${width} 260`}>
            <DiagramBackdrop width={width} height={260} />
            {Array.from({ length: steps }, (_, i) => {
              const x = pad + i * (stepW + 16);
              const capped = i === steps - 1;
              return (
                <g key={i}>
                  <DiagNode
                    x={x}
                    y={y}
                    width={stepW}
                    height={h}
                    label={`Step ${i + 1}`}
                    sublabel={capped ? "over budget" : i === steps - 2 ? "or answer" : "tool?"}
                    accent={capped ? "none" : i === 0 ? "none" : "violet"}
                  />
                  {i < steps - 1 && !capped && (
                    <DiagArrow x1={x + stepW} y1={y + h / 2} x2={x + stepW + 16} y2={y + h / 2} />
                  )}
                </g>
              );
            })}
            <DiagArrow x1={width / 2} y1={y + h} x2={width / 2} y2={168} />
            <DiagNode
              x={width / 2 - 140}
              y={168}
              width={280}
              height={56}
              label="stopWhen: stepCountIs(5)"
              sublabel="cut off here"
              accent="primary"
            />
          </DiagramSvg>
        }
        mobile={
          <DiagramSvg viewBox="0 0 340 400">
            <DiagramBackdrop width={340} height={400} />
            <DiagVStack
              width={340}
              startY={28}
              labels={["Step 1", "Step 2", "Step 3", "Stopped"]}
              sublabels={["tool call", "tool call", "final answer", "stepCountIs(5)"]}
              accents={["none", "violet", "violet", "primary"]}
              nodeHeight={56}
              gap={36}
            />
          </DiagramSvg>
        }
      />
    </DiagramFigure>
  );
}

export function SummarizeWindowDiagram({ className }: { className?: string }) {
  const { width } = DESKTOP;

  return (
    <DiagramFigure
      label="Compress, do not delete blindly"
      caption="When the thread is too long, summarize the old turns into a short block. Keep recent messages verbatim so the latest instruction is not a paraphrase."
      className={className}
    >
      <DiagramResponsive
        desktop={
          <DiagramSvg viewBox={`0 0 ${width} 348`}>
            <DiagramBackdrop width={width} height={348} />
            <text x={48} y={32} className="fill-muted-foreground" style={{ fontSize: 12 }}>
              old thread — too many tokens
            </text>
            <DiagMessageStrip
              x={48}
              y={44}
              width={width - 96}
              labels={["turn 1", "turn 2", "turn 3", "turn 4", "turn 5"]}
              keepFromIndex={0}
            />
            <DiagArrow x1={width / 2} y1={144} x2={width / 2} y2={172} label="summarize" accent />
            <DiagNode
              x={width / 2 - 200}
              y={176}
              width={400}
              height={72}
              label="Summary + recent turns"
              sublabel="system · summary · last N messages"
              accent="primary"
            />
            <DiagArrow x1={width / 2} y1={248} x2={width / 2} y2={272} />
            <DiagNode
              x={width / 2 - 120}
              y={276}
              width={240}
              height={48}
              label="Next model call"
              accent="violet"
            />
          </DiagramSvg>
        }
        mobile={
          <DiagramSvg viewBox="0 0 340 400">
            <DiagramBackdrop width={340} height={400} />
            <DiagMessageStrip x={16} y={28} width={308} labels={["t1", "t2", "t3", "t4"]} keepFromIndex={0} />
            <DiagArrow x1={170} y1={128} x2={170} y2={156} label="summarize" />
            <DiagNode x={40} y={160} width={260} height={64} label="Summary + recent" accent="primary" />
            <DiagArrow x1={170} y1={224} x2={170} y2={248} />
            <DiagNode x={90} y={252} width={160} height={56} label="Model" accent="violet" />
          </DiagramSvg>
        }
      />
    </DiagramFigure>
  );
}

export function EmbedSpaceDiagram({ className }: { className?: string }) {
  const { width } = DESKTOP;

  return (
    <DiagramFigure
      label="Meaning lives in distance"
      caption="An embedding is a point. Sentences about the same thing sit near each other even when they share few words. Keyword search cannot do that."
      className={className}
    >
      <DiagramResponsive
        desktop={
          <DiagramSvg viewBox={`0 0 ${width} 300`}>
            <DiagramBackdrop width={width} height={300} />
            <DiagDotGrid x={48} y={56} cols={10} rows={7} cell={24} highlightIndex={24} />
            <circle cx={48 + 4 * 24 + 12} cy={56 + 2 * 24 + 12} r={7} className="fill-foreground/70" />
            <circle cx={48 + 5 * 24 + 12} cy={56 + 3 * 24 + 12} r={7} className="fill-foreground/70" />
            <circle cx={48 + 8 * 24 + 12} cy={56 + 6 * 24 + 12} r={6} className="fill-foreground/35" />
            <DiagNode
              x={340}
              y={48}
              width={220}
              height={64}
              label="“How do I stream?”"
              sublabel="near"
              accent="emerald"
            />
            <DiagNode
              x={580}
              y={48}
              width={220}
              height={64}
              label="“tokens over time”"
              sublabel="near"
              accent="emerald"
            />
            <DiagNode
              x={460}
              y={200}
              width={240}
              height={64}
              label="“reset my password”"
              sublabel="far — different meaning"
            />
            <DiagArrow x1={300} y1={120} x2={340} y2={80} />
            <DiagArrow x1={300} y1={180} x2={460} y2={220} />
          </DiagramSvg>
        }
        mobile={
          <DiagramSvg viewBox="0 0 340 380">
            <DiagramBackdrop width={340} height={380} />
            <DiagDotGrid x={50} y={28} cols={8} rows={5} cell={22} highlightIndex={12} />
            <DiagVStack
              width={340}
              startY={180}
              labels={["Similar questions", "Unrelated question"]}
              sublabels={["sit close in space", "sits far away"]}
              accents={["emerald", "none"]}
              nodeHeight={56}
              gap={28}
            />
          </DiagramSvg>
        }
      />
    </DiagramFigure>
  );
}

export function HitlPauseDiagram({ className }: { className?: string }) {
  const { width } = DESKTOP;

  return (
    <DiagramFigure
      label="Pause before the side effect"
      caption="The model proposes a tool call. Your server does not run it yet. The user sees the arguments, then approves or rejects. execute only runs after a click."
      className={className}
    >
      <DiagramResponsive
        desktop={
          <DiagramSvg viewBox={`0 0 ${width} 240`}>
            <DiagramBackdrop width={width} height={240} />
            <DiagPipeline
              width={width}
              y={72}
              labels={["Propose", "Pause", "Approve", "Execute"]}
              sublabels={["tool + args", "show the user", "or reject", "your function"]}
              accents={["violet", "none", "primary", "emerald"]}
              nodeHeight={88}
            />
          </DiagramSvg>
        }
        mobile={
          <DiagramSvg viewBox="0 0 340 420">
            <DiagramBackdrop width={340} height={420} />
            <DiagVStack
              width={340}
              startY={28}
              labels={["Propose", "Pause", "Approve", "Execute"]}
              sublabels={["tool + args", "show the user", "or reject", "your function"]}
              accents={["violet", "none", "primary", "emerald"]}
              nodeHeight={56}
              gap={36}
            />
          </DiagramSvg>
        }
      />
    </DiagramFigure>
  );
}

export function ObserveFactsDiagram({ className }: { className?: string }) {
  const { width } = DESKTOP;

  return (
    <DiagramFigure
      label="Extract facts, do not hope the summary kept them"
      caption="A second, cheaper call pulls durable facts out of the thread — city, plan, ticket id — into a small store. You inject that store on later turns instead of replaying the whole chat."
      className={className}
    >
      <DiagramResponsive
        desktop={
          <DiagramSvg viewBox={`0 0 ${width} 280`}>
            <DiagramBackdrop width={width} height={280} />
            <DiagMessageStrip
              x={48}
              y={28}
              width={width - 96}
              labels={["user", "asst", "user", "asst"]}
              keepFromIndex={0}
            />
            <DiagArrow x1={width / 2} y1={128} x2={width / 2} y2={156} label="extract" accent />
            <DiagNode
              x={48}
              y={160}
              width={320}
              height={88}
              label="Facts store"
              sublabel="city = Berlin · plan = Pro"
              accent="emerald"
            />
            <DiagArrow x1={384} y1={204} x2={456} y2={204} />
            <DiagNode
              x={456}
              y={160}
              width={336}
              height={88}
              label="Next prompt"
              sublabel="system + facts + last turns"
              accent="primary"
            />
          </DiagramSvg>
        }
        mobile={
          <DiagramSvg viewBox="0 0 340 400">
            <DiagramBackdrop width={340} height={400} />
            <DiagMessageStrip x={16} y={24} width={308} labels={["u", "a", "u", "a"]} keepFromIndex={0} />
            <DiagArrow x1={170} y1={124} x2={170} y2={148} label="extract" />
            <DiagNode x={40} y={152} width={260} height={64} label="Facts store" accent="emerald" />
            <DiagArrow x1={170} y1={216} x2={170} y2={240} />
            <DiagNode x={40} y={244} width={260} height={64} label="Inject into prompt" accent="primary" />
          </DiagramSvg>
        }
      />
    </DiagramFigure>
  );
}

