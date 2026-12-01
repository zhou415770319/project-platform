/** 站点级常量：canonical、sitemap、隐私政策、AdSense 都以此为准 */
export const SITE_URL = "https://www.feiyumdm.cn";
export const SITE_NAME = "我的项目作品集";
export const SITE_DESC =
  "个人项目作品集与技术实践站：完整记录每个项目的背景、技术选型、开发过程、进度与后续计划，并附源码、文档与截图。";

/** 联系方式（AdSense 审核会验证此邮箱是否可用） */
export const CONTACT_EMAIL = "zhou415770319@163.com";

/** 简历站 */
export const RESUME_URL = "https://resume.feiyumdm.cn/";

/** GitHub 账号 */
export const GITHUB_URL = "https://github.com/zhou415770319";

/**
 * AdSense 发布商 ID。
 * 拿到审核分配的 ca-pub-xxxxxxxx 后填这里，整站会自动注入 AdSense 脚本。
 * 留空则完全不加载任何 Google 脚本（审核前保持空即可）。
 */
export const ADSENSE_CLIENT = "";

/**
 * 百度搜索资源平台的文件/标签验证码。
 * 在 ziyuan.baidu.com 添加站点后选择「HTML 标签验证」，把
 * <meta name="baidu-site-verification" content="codeva-XXXXXX" /> 里的 content 填到这里，
 * 整站会自动注入该 meta。留空则不注入。
 */
export const BAIDU_SITE_VERIFICATION = "codeva-gn366fzZSI";
