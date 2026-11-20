type Social = {
  label: string;
  link: string;
};

type Presentation = {
  mail: string;
  title: string;
  socials: Social[];
  profile?: string;
};

const presentation: Presentation = {
  mail: "zephyr.qu.dev@gmail.com",
  title: "Hi, I’m Zephyr 👋",
  profile: "/profile.svg",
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
