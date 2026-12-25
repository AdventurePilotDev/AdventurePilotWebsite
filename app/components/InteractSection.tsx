import { COPY } from "@/lib/copy";
import GifPlayer from "./GifPlayer";
import WhyDot from "./WhyDot";

/**
 * "How to interact" section (getting-started page): the approved
 * interaction gifs in gold-tabbed figure frames. Masters live in
 * public/illustrations; see .opencode/skills/adventurepilot-illustrations.
 */
export default function InteractSection() {
  return (
    <section className="gs-section reveal" id="how-to-interact">
      <span className="sec-kicker">{COPY.GS_INTERACT_KICKER}</span>
      <h2>{COPY.GS_INTERACT_TITLE}</h2>
      <p className="sec-sub">{COPY.GS_INTERACT_SUB}</p>

      <div className="interact-group">
        <h3 className="interact-title">{COPY.GS_INTERACT_GEAR}</h3>
        <div className="interact-figs">
          <figure className="interact-fig">
            <figcaption className="interact-tab">
              {COPY.GS_INTERACT_TABS.STALK}
            </figcaption>
            <GifPlayer
              src="/illustrations/rivian-right-stalk.mp4"
              poster="/illustrations/rivian-right-stalk-poster.png"
              alt={COPY.GS_INTERACT_ALTS.STALK}
            />
          </figure>
          <figure className="interact-fig">
            <figcaption className="interact-tab">
              {COPY.GS_INTERACT_TABS.STALK_MADS}
              <WhyDot why="mads" label="About MADS" />
            </figcaption>
            <GifPlayer
              src="/illustrations/rivian-right-stalk-mads.mp4"
              poster="/illustrations/rivian-right-stalk-mads-poster.png"
              alt={COPY.GS_INTERACT_ALTS.STALK_MADS}
            />
          </figure>
        </div>
      </div>

      <div className="interact-group">
        <h3 className="interact-title">{COPY.GS_INTERACT_WHEEL}</h3>
        <div className="interact-figs">
          <figure className="interact-fig">
            <figcaption className="interact-tab">
              {COPY.GS_INTERACT_TABS.WHEEL_BUTTONS}
            </figcaption>
            <GifPlayer
              src="/illustrations/rivian-wheel-buttons.mp4"
              poster="/illustrations/rivian-wheel-buttons-poster.png"
              alt={COPY.GS_INTERACT_ALTS.WHEEL_BUTTONS}
            />
          </figure>
          <figure className="interact-fig">
            <figcaption className="interact-tab">
              {COPY.GS_INTERACT_TABS.WHEEL_SCROLL}
            </figcaption>
            <GifPlayer
              src="/illustrations/rivian-wheel-scroll.mp4"
              poster="/illustrations/rivian-wheel-scroll-poster.png"
              alt={COPY.GS_INTERACT_ALTS.WHEEL_SCROLL}
            />
          </figure>
        </div>
      </div>
    </section>
  );
}