import fs from "node:fs";
import path from "node:path";
import { MDXRemote } from "next-mdx-remote/rsc";
import { mdxOptions } from "@/lib/mdx";
import room from "../chinese-room/chinese-room.module.css";
import { RepliesFigure } from "../chinese-room/RepliesFigure";
import { RoomFigure } from "../chinese-room/RoomFigure";
import { Diagonal } from "./Diagonal";
import { Notebook, Readings } from "./mary";
import { Metamers } from "./Metamers";
import { Cap, Refs } from "./parts";
import { Cards, Liar, Quine } from "./self";
import { Speed } from "./Speed";
import styles from "./essay.module.css";

const components = { Cap, Cards, Diagonal, Liar, Metamers, Notebook, Quine, Readings, Refs, RepliesFigure, RoomFigure, Speed };

/** The plain text under a story. The text is in content/essays. */
export function Essay({ name }: { name: "chinese-room" | "mary" | "self-reference" }) {
  const source = fs.readFileSync(path.join(process.cwd(), "content/essays", `${name}.mdx`), "utf8");
  return (
    <article className={`prose ${room.root} ${styles.page}`}>
      <MDXRemote source={source} options={mdxOptions} components={components} />
    </article>
  );
}
