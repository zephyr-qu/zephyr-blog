#!/usr/bin/env node

import { readdirSync, writeFileSync } from "fs";
import { join } from "path";
import { fileURLToPath } from "url";

const __dirname = fileURLToPath(new URL(".", import.meta.url));
const postsDir = join(__dirname, "..", "src", "content", "posts");

function toKebabCase(str) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fa5]+/g, "-")
    .replace(/^-|-$/g, "");
}

function getNextNumber() {
  const files = readdirSync(postsDir).filter(
    (f) => f.endsWith(".md") || f.endsWith(".mdx"),
  );
  const numbers = files.map((f) => {
    const match = f.match(/^(\d+)/);
    return match ? parseInt(match[1], 10) : 0;
  });
  return numbers.length > 0 ? Math.max(...numbers) + 1 : 1;
}

function getTodayDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function createPost(title) {
  const rawNumber = getNextNumber();
  // 至少两位；到 100 篇后自动用三位，避免 "100-x" 排到 "99-x" 前面。
  const num = String(rawNumber).padStart(
    Math.max(2, String(rawNumber).length),
    "0",
  );
  const slug = toKebabCase(title);
  const filename = `${num}-${slug}.md`;
  const date = getTodayDate();

  // 不写 lang：未指定就是站点默认语言 en。要中文再在文里加 lang: "zh-CN"。
  const content = `---
title: "${title}"
publishedAt: ${date}
description: "${title} 的描述"
tags: []
status: draft
---

## ${title}

在这里写你的内容...
`;

  const filepath = join(postsDir, filename);
  writeFileSync(filepath, content, "utf-8");
  console.log(`✓ 文章已创建: src/content/posts/${filename}`);
}

const title = process.argv[2];
if (!title) {
  console.error('用法: pnpm new-post "文章标题"');
  process.exit(1);
}

createPost(title);
