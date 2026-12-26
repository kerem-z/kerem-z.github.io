import fs from "node:fs";
import path from "node:path";
import { Children, type ReactNode } from "react";
import { MDXRemote } from "next-mdx-remote/rsc";
import { mdxOptions } from "@/lib/mdx";
import room from "../chinese-room/chinese-room.module.css";
import { RepliesFigure } from "../chinese-room/RepliesFigure";
import { RoomFigure } from "../chinese-room/RoomFigure";
import { Chirp, Ears, Refuse } from "./bat";
import { Diagonal } from "./Diagonal";
import { Notebook, Readings } from "./mary";
import { Metamers } from "./Metamers";
import { Bots, Circle, Circuits, Parrot } from "./more";
import { Opening, Side, slug } from "./Opening";
import { Cap, Refs } from "./parts";
import { Cards, Liar, Quine } from "./self";
import { Speed } from "./Speed";
import { Resume } from "./Resume";
import { Stamp } from "./Stamp";
import { Floors, Infer, Spec } from "./types";
import styles from "./essay.module.css";

const H2 = ({ children }: { children?: ReactNode }) => <h2 id={slug(Children.toArray(children).filter((c) => typeof c === "string").join(""))}>{children}</h2>;
const components = { h2: H2, Bots, Cap, Cards, Chirp, Circle, Circuits, Diagonal, Ears, Floors, Infer, Liar, Metamers, Notebook, Quine, Readings, Refs, Refuse, RepliesFigure, RoomFigure, Side, Spec, Speed, Stamp };

/** The words of a page without formulas, figures, and marks. */
const plain = (s: string) => s.split("<Refs>")[0].replace(/\$\$[\s\S]*?\$\$/g, " ").replace(/<(Cap|Stamp)[\s\S]*?<\/\1>/g, " ").replace(/\$[^$]*\$/g, "x").replace(/<[^>]*>/g, " ").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[*#>`]/g, "").replace(/\s+/g, " ").trim();

/** The text under a story. The text is in content/essays. */
export function Essay({ name, title, deck }: { name: "bat" | "chinese-room" | "mary" | "self-reference" | "types"; title: string; deck: string }) {
  const source = fs.readFileSync(path.join(process.cwd(), "content/essays", `${name}.mdx`), "utf8"), text = plain(source), heads = [...source.matchAll(/^## (.+)$/gm)].map((m) => m[1]);
  return (
    <article className={`prose ${room.root} ${styles.page}`}>
      <Resume name={name} />
      <Opening title={title} deck={deck} heads={heads} words={text.split(" ").length} />
      <MDXRemote source={source} options={mdxOptions} components={{ ...components, Parrot: () => <Parrot text={text} /> }} />
    </article>
  );
}
