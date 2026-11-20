export type Project = {
  title: string;
  techs: string[];
  link: string;
  /** 版本号标签 */
  badge?: string;
  /** 最近在做 / 刚发布的项目：版本标签走强调色 */
  recent?: boolean;
  isComingSoon?: boolean;
};

const projects: Project[] = [
  {
    title: "Wisp",
    techs: ["Dart", "Flutter"],
    link: "https://www.zephyrqu.top/wisp/",
    badge: "v1.0.0-beta.1",
    recent: true,
  },
  {
    title: "Kanso",
    techs: ["Golang", "React"],
    link: "https://www.zephyrqu.top/kanso/",
    badge: "v0.5.1",
    recent: true,
  },
  {
    title: "Zephyr Reader",
    techs: ["Dart", "Flutter", "Rust"],
    link: "https://github.com/zephyr-qu/zephyr_reader",
    badge: "v0.0.1",
  },
  {
    title: "FoxPlayer",
    techs: ["Dart", "Flutter", "Signal.dart"],
    link: "https://github.com/zephyr-qu/fox_player_app",
    badge: "v1.0.0",
  },
  {
    title: "Zephyr Comics",
    techs: ["Dart", "Flutter", "Rust"],
    link: "https://github.com/zephyr-qu/zephyr_comics",
    badge: "v0.1.0",
  },
];

export default projects;
