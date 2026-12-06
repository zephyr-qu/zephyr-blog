export default function removeTrailingSlash(pathname: string) {
  const trimmed = pathname.replace(/\/$/, "");
  // 根路径必须回落到 "/"：返回空串会让 Header 里 pathname === "/" 的判断永远不成立，
  // 首页导航因此永远不高亮。
  return trimmed === "" ? "/" : trimmed;
}
