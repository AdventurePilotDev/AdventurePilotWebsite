import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { getEntryMdx, getEntrySlugs } from "@/lib/content";

export const dynamic = "force-static";

export function generateStaticParams() {
  const slugs = getEntrySlugs("blog");
  return slugs.length > 0
    ? slugs.map((slug) => ({ slug }))
    : [{ slug: "placeholder" }];
}
export const alt = "AdventurePilot blog post";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const overpass = await readFile(path.join(process.cwd(), "assets/Overpass.ttf"));

const roadSvg = `<svg viewBox="0 0 640 630" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><polygon points="270,0 370,0 570,630 70,630" fill="#101013"/><polygon points="312,70 328,70 331,150 309,150" fill="#fde01c"/><polygon points="306,230 334,230 338,350 302,350" fill="#fde01c"/><polygon points="299,430 341,430 346,590 294,590" fill="#fde01c"/></svg>`;
const roadSource = `data:image/svg+xml;utf8,${encodeURIComponent(roadSvg)}`;

const GOLD = "#fde01c";
const INK = "#101013";
const CHROME = "#fcfcfb";

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const entry = getEntryMdx("blog", slug);
  const title =
    typeof entry?.data.title === "string"
      ? entry.data.title
      : slug === "placeholder"
        ? "AdventurePilot"
        : slug;
  const requestedEmphasis =
    typeof entry?.data.og_emphasis === "string" ? entry.data.og_emphasis : "";
  const displayTitle = title.toUpperCase();
  const displayEmphasis = requestedEmphasis.toUpperCase();
  const emphasisIndex = displayEmphasis
    ? displayTitle.indexOf(displayEmphasis)
    : -1;
  const titleSize = title.length > 72 ? 44 : title.length > 48 ? 54 : 64;

  return new ImageResponse(
    (
      <div
        style={{
          width: 1200,
          height: 630,
          position: "relative",
          display: "flex",
          overflow: "hidden",
          background: GOLD,
          color: INK,
          fontFamily: "Overpass",
        }}
      >
        <img
          src={roadSource}
          alt=""
          style={{
            position: "absolute",
            right: 0,
            top: 0,
            width: 560,
            height: 630,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 64,
            top: 42,
            display: "flex",
            fontSize: 17,
            fontWeight: 900,
            letterSpacing: "0.04em",
          }}
        >
          ADVENTUREPILOT.DEV
        </div>
        <div
          style={{
            position: "relative",
            width: 620,
            height: 630,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            padding: "100px 0 64px 64px",
          }}
        >
          <div
            style={{
              maxWidth: 550,
              display: "flex",
              flexWrap: "wrap",
              fontSize: titleSize,
              fontWeight: 900,
              lineHeight: 0.98,
              letterSpacing: "-0.025em",
            }}
          >
            {emphasisIndex >= 0 ? (
              <>
                {displayTitle.slice(0, emphasisIndex)}
                <span
                  style={{
                    display: "inline-block",
                    borderBottom: `10px solid ${CHROME}`,
                    paddingBottom: 2,
                  }}
                >
                  {displayEmphasis}
                </span>
                {displayTitle.slice(emphasisIndex + displayEmphasis.length)}
              </>
            ) : (
              displayTitle
            )}
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        {
          name: "Overpass",
          data: overpass,
          weight: 900,
          style: "normal",
        },
      ],
    },
  );
}
