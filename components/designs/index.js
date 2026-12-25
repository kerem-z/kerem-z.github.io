import home from "./home.js";
import blog from "./blog.js";
import teaching from "./teaching.js";
import research from "./research.js";
import { home as newHome, blog as newBlog } from "./new-home-blog.js";
import { teaching as newTeaching, research as newResearch } from "./new-teaching-research.js";
import { home as thirdHome } from "./third-home.js";
import { home as moreHome, blog as moreBlog } from "./more-home-blog.js";
import { teaching as moreTeaching, research as moreResearch } from "./more-teaching-research.js";
export { build } from "./shared.js";
// New ideas come first, then the classics from old to modern.
const fresh = (l) => l.map((d) => ({ ...d, fresh: true, classic: "New idea", era: "", refs: [] }));
export const PAGES = [
  { id: "homepage", title: "Homepage", items: [...fresh(thirdHome), ...fresh(moreHome), ...fresh(newHome), ...home] },
  { id: "blog", title: "Blog", items: [...fresh(moreBlog), ...fresh(newBlog), ...blog] },
  { id: "teaching", title: "Teaching", items: [...fresh(moreTeaching), ...fresh(newTeaching), ...teaching] },
  { id: "research", title: "Research", items: [...fresh(moreResearch), ...fresh(newResearch), ...research] },
];
