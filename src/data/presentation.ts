/**
 * 首页自介的文案片段。emphasis: true 的片段在模板里渲染成 <em>，
 * 避免把 HTML 或 "*星号语法*" 塞进数据文件再用 set:html 解析。
 */
export type IntroPart = {
  text: string;
  emphasis?: boolean;
};

type Social = {
  label: string;
  link: string;
};

type Presentation = {
  mail: string;
  title: string;
  intro: IntroPart[];
  socials: Social[];
  profile?: string;
};

const presentation: Presentation = {
  mail: "zephyr.qu.dev@gmail.com",
  title: "Hi, I’m Zephyr 👋",
  profile: "/profile.svg",
  intro: [
    { text: "NiHao! I'm a " },
    { text: "Chinese full-stack developer", emphasis: true },
    { text: " with over " },
    { text: "one year", emphasis: true },
    { text: " of development experience. I work with " },
    { text: "Java and TypeScript", emphasis: true },
    { text: ". Currently, I'm studying " },
    { text: "Flutter", emphasis: true },
    { text: " and exploring " },
    { text: "Vibe Coding", emphasis: true },
    { text: "." },
  ],
  socials: [
    {
      label: "X",
      link: "https://x.com/zephyr_qu",
    },
    {
      label: "Github",
      link: "https://github.com/zephyr-qu",
    },
  ],
};

export default presentation;
