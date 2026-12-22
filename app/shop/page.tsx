import type { Metadata } from "next";
import RoadClosed from "../components/RoadClosed";

// road-closed placeholder: keep search engines from indexing an empty room
export const metadata: Metadata = {
  title: "Shop",
  robots: { index: false, follow: false },
};

export default function Shop() {
  return <RoadClosed />;
}