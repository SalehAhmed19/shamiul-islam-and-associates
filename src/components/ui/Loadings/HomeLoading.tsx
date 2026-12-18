// 3D animated loading screen — pure CSS/SVG, no dependencies.
// Drop-in replacement for the previous HomeLoading (same default export,
// used by MainLayout for ~2.4s on first load).
const NAME = "SHAMIUL ISLAM";
const SUB = "& ASSOCIATES";

export default function LawFirmLoader({
  fadeOut = false,
}: {
  fadeOut?: boolean;
}) {
  return (
    <div
      className={fadeOut ? "rd-loader rd-loader-fadeout" : "rd-loader"}
      role="status"
      aria-label="Loading"
    >
      <style>{css}</style>
      <div className="rd-loader-dots" aria-hidden="true" />
      <div className="rd-loader-glow" aria-hidden="true" />

      <div className="rd-loader-stage" aria-hidden="true">
        <div className="rd-loader-orbit rd-loader-orbit-a">
          <span className="rd-loader-sat" />
        </div>
        <div className="rd-loader-orbit rd-loader-orbit-b">
          <span className="rd-loader-sat rd-loader-sat-sm" />
        </div>
        <div className="rd-loader-ring" />
        <svg className="rd-loader-scales" viewBox="0 0 200 200" fill="none">
          <g className="rd-loader-beam">
            <line x1="30" y1="52" x2="170" y2="52" />
            <circle cx="100" cy="52" r="5" className="rd-fill" />
            <g className="rd-loader-pan rd-loader-pan-l">
              <line x1="30" y1="52" x2="14" y2="92" />
              <line x1="30" y1="52" x2="46" y2="92" />
              <path d="M8 92 Q30 112 52 92 Z" className="rd-fill-soft" />
            </g>
            <g className="rd-loader-pan rd-loader-pan-r">
              <line x1="170" y1="52" x2="154" y2="92" />
              <line x1="170" y1="52" x2="186" y2="92" />
              <path d="M148 92 Q170 112 192 92 Z" className="rd-fill-soft" />
            </g>
          </g>
          <line x1="100" y1="34" x2="100" y2="152" />
          <circle cx="100" cy="28" r="7" className="rd-fill" />
          <path
            d="M72 164 L128 164 L116 150 L84 150 Z"
            className="rd-fill-soft"
          />
          <line x1="60" y1="172" x2="140" y2="172" />
        </svg>
        <div className="rd-loader-shadow" />
      </div>

      <h1 className="rd-loader-name" aria-hidden="true">
        {NAME.split("").map((ch, i) => (
          <span key={i} style={{ animationDelay: `${0.25 + i * 0.07}s` }}>
            {ch === " " ? "\u00A0" : ch}
          </span>
        ))}
      </h1>
      <p className="rd-loader-sub" aria-hidden="true">
        {SUB}
      </p>
      <p className="rd-loader-tag" aria-hidden="true">
        ADVOCATE · SUPREME COURT OF BANGLADESH
      </p>

      <div className="rd-loader-bar" aria-hidden="true">
        <span />
      </div>
    </div>
  );
}

const css = `
.rd-loader{position:fixed;inset:0;z-index:9999;display:flex;flex-direction:column;align-items:center;justify-content:center;overflow:hidden;background:radial-gradient(ellipse at 50% 38%,#16233d 0%,#0b1220 55%,#070d18 100%);font-family:'Anek Bangla','Hind Siliguri',system-ui,sans-serif;animation:rdLoaderIn .35s ease both}
@keyframes rdLoaderIn{from{opacity:0}to{opacity:1}}
@keyframes rdLoaderOut{to{opacity:0}}
.rd-loader-fadeout{animation:rdLoaderIn .35s ease both,rdLoaderOut .35s ease 2.05s forwards}
.rd-loader-dots{position:absolute;inset:-40px;background-image:radial-gradient(rgba(219,182,113,.16) 1.2px,transparent 1.3px);background-size:26px 26px;mask-image:radial-gradient(ellipse at center,black 30%,transparent 75%);-webkit-mask-image:radial-gradient(ellipse at center,black 30%,transparent 75%);animation:rdDots 9s linear infinite}
@keyframes rdDots{from{transform:translateY(0)}to{transform:translateY(26px)}}
.rd-loader-glow{position:absolute;width:520px;height:520px;border-radius:50%;background:radial-gradient(circle,rgba(219,182,113,.20),transparent 65%);filter:blur(10px);animation:rdGlow 2.4s ease-in-out infinite}
@keyframes rdGlow{0%,100%{transform:scale(.92);opacity:.7}50%{transform:scale(1.08);opacity:1}}
.rd-loader-stage{position:relative;width:230px;height:230px;perspective:800px;animation:rdStageIn .9s cubic-bezier(.2,.9,.25,1.2) both}
@keyframes rdStageIn{from{opacity:0;transform:translateY(26px) scale(.9)}to{opacity:1;transform:none}}
.rd-loader-ring{position:absolute;inset:14px;border-radius:50%;border:1px solid rgba(219,182,113,.35);box-shadow:0 0 34px rgba(219,182,113,.18) inset,0 0 24px rgba(219,182,113,.12)}
.rd-loader-orbit{position:absolute;inset:0;border-radius:50%;transform-style:preserve-3d}
.rd-loader-orbit-a{border:1.5px solid transparent;border-top-color:#dbb671;border-right-color:rgba(219,182,113,.35);animation:rdOrbitA 2.6s linear infinite}
.rd-loader-orbit-b{inset:26px;border:1.5px solid transparent;border-bottom-color:rgba(219,182,113,.8);border-left-color:rgba(219,182,113,.25);animation:rdOrbitB 3.8s linear infinite}
@keyframes rdOrbitA{from{transform:rotateX(68deg) rotateZ(0)}to{transform:rotateX(68deg) rotateZ(360deg)}}
@keyframes rdOrbitB{from{transform:rotateX(-62deg) rotateY(18deg) rotateZ(360deg)}to{transform:rotateX(-62deg) rotateY(18deg) rotateZ(0)}}
.rd-loader-sat{position:absolute;top:-5px;left:50%;width:10px;height:10px;margin-left:-5px;border-radius:50%;background:#f3d9a4;box-shadow:0 0 16px 4px rgba(219,182,113,.85)}
.rd-loader-sat-sm{width:7px;height:7px}
.rd-loader-scales{position:absolute;inset:34px;width:162px;height:162px;stroke:#dbb671;stroke-width:3.4;stroke-linecap:round;filter:drop-shadow(0 6px 14px rgba(219,182,113,.35));animation:rdFloat 2.6s ease-in-out infinite;transform-origin:50% 60%}
@keyframes rdFloat{0%,100%{transform:translateY(0) rotateY(-7deg)}50%{transform:translateY(-9px) rotateY(7deg)}}
.rd-loader-scales .rd-fill{fill:#dbb671;stroke:none}
.rd-loader-scales .rd-fill-soft{fill:rgba(219,182,113,.28)}
.rd-loader-beam{transform-origin:100px 52px;animation:rdBeam 2.6s ease-in-out infinite}
@keyframes rdBeam{0%,100%{transform:rotate(-3.2deg)}50%{transform:rotate(3.2deg)}}
.rd-loader-pan-l{transform-origin:30px 52px;animation:rdPan 2.6s ease-in-out infinite}
.rd-loader-pan-r{transform-origin:170px 52px;animation:rdPan 2.6s ease-in-out infinite reverse}
@keyframes rdPan{0%,100%{transform:rotate(3.2deg)}50%{transform:rotate(-3.2deg)}}
.rd-loader-shadow{position:absolute;left:50%;bottom:2px;width:120px;height:16px;margin-left:-60px;border-radius:50%;background:radial-gradient(ellipse,rgba(0,0,0,.55),transparent 70%);animation:rdShadow 2.6s ease-in-out infinite}
@keyframes rdShadow{0%,100%{transform:scaleX(1);opacity:.8}50%{transform:scaleX(.78);opacity:.45}}
.rd-loader-name{margin:26px 0 0;color:#fff;font-size:clamp(22px,5vw,34px);font-weight:800;letter-spacing:.22em;text-align:center}
.rd-loader-name span{display:inline-block;opacity:0;transform:translateY(16px) rotateX(70deg);animation:rdLetter .65s cubic-bezier(.2,.9,.3,1.3) forwards}
@keyframes rdLetter{to{opacity:1;transform:none}}
.rd-loader-sub{margin:4px 0 0;color:#dbb671;font-size:clamp(13px,3vw,17px);font-weight:700;letter-spacing:.5em;text-indent:.5em;opacity:0;animation:rdFade .6s ease 1.35s forwards}
.rd-loader-tag{margin:14px 0 0;color:rgba(255,255,255,.55);font-size:10px;letter-spacing:.32em;text-indent:.32em;text-align:center;opacity:0;animation:rdFade .6s ease 1.6s forwards}
@keyframes rdFade{to{opacity:1}}
.rd-loader-bar{margin-top:30px;width:min(260px,64vw);height:3px;border-radius:99px;background:rgba(255,255,255,.10);overflow:hidden}
.rd-loader-bar span{display:block;height:100%;width:0;border-radius:99px;background:linear-gradient(90deg,transparent,#dbb671,#f3d9a4,#dbb671,transparent);box-shadow:0 0 14px rgba(219,182,113,.9);animation:rdBar 2.1s cubic-bezier(.3,.7,.3,1) .1s forwards}
@keyframes rdBar{from{width:0}to{width:100%}}
@media (prefers-reduced-motion:reduce){.rd-loader *{animation-duration:.01s!important;animation-iteration-count:1!important}.rd-loader-name span,.rd-loader-sub,.rd-loader-tag{opacity:1;transform:none}}
`;
