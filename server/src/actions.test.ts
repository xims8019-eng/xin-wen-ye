// Tests for the UK student-visa funds rise dedup (user decision, 2026-12-06):
// the rise effective 2026-11-30 pins once, on the standardmedia.co.ke item;
// the Workpermit.com retelling of the same rise must not pin alongside it.
// Fixtures below are verbatim excerpts (title / whatChanged / points /
// effectiveWhen / kind / pinned / url) from the real pools captured
// 2026-12-06: muse-overseas-pool-20261206.json (18 items, 8 pinned) and
// prod-overseas-pool-20261206.json (11 items, 7 pinned).
// Run: bun test server/src/actions.test.ts

import { describe, expect, test } from "bun:test";
import { isLearningNotActionable, isUkStudentVisaFundsEventText, normalizeOverseas } from "./actions.js";

type ItemInput = {
  title: string;
  url: string;
  source: string;
  publishedAt: string | null;
  country: string;
  whatChanged: string | null;
  whoApplies: string | null;
  effectiveWhen: string | null;
  effectiveParts?: string[] | null;
  eligibility: "unclear" | "diploma_eligible" | "bachelor_only";
  kind: "news" | "job" | "policy";
  pinned: boolean;
  points: string[];
  decisionDateLabel?: string | null;
  visa?: boolean;
  official?: boolean;
  isImmigration?: boolean;
  identityLabel?: string | null;
  titleOnly?: boolean;
  readUrl?: string | null;
  needsLogin?: boolean;
  blockedReason?: string | null;
  category?: "study" | "work_visa";
  stage?: "prepare" | "diploma" | "bachelor" | "intern" | "direct" | "overseas_job" | "general";
};

function item(p: ItemInput) {
  return normalizeOverseas({
    isImmigration: false,
    identityLabel: null,
    titleOnly: false,
    readUrl: null,
    needsLogin: false,
    blockedReason: null,
    official: false,
    visa: false,
    ...p,
  } as Parameters<typeof normalizeOverseas>[0]);
}

function eventText(it: ItemInput): string {
  return `${it.title} ${it.whatChanged ?? ""} ${(it.points ?? []).join(" ")}`;
}

const WORKPERMIT_URL = "https://workpermit.com/news/uk-student-visa-funds-rise-30-november-20261126";
const STANDARDMEDIA_URL =
  "https://www.standardmedia.co.ke/national/article/2001560596/uk-tightens-student-visa-rules-as-costs-rise-for-applicants";

const MUSE_POOL: ItemInput[] = [
  {"title": "Want to stay in the UK after graduation? Here are 4 graduate visa requirements", "url": "https://yen.com.gh/world/europe/316925-uk-lists-4-requirements-foreign-graduates-meet-qualify-graduate-visa/", "source": "YEN.com.gh", "publishedAt": "2026-12-05T07:59:33.000Z", "country": "英国", "whatChanged": "英国公布毕业生签证四项关键条件，停留时长自2027年1月起调整。", "whoApplies": "适用于在英国毕业的国际毕业生。", "effectiveWhen": "2027年1月起", "eligibility": "unclear", "kind": "policy", "pinned": true, "points": ["英国公布毕业生签证的四项关键条件", "条件包括大学确认", "停留时长自2027年1月起变化"], "decisionDateLabel": null},
  {"title": "UK Student Visa Funds Rise on 30 November", "url": "https://workpermit.com/news/uk-student-visa-funds-rise-30-november-20261126", "source": "Workpermit.com", "publishedAt": "2026-11-30T17:03:00.000Z", "country": "英国", "whatChanged": "英国学生签证的生活费要求将于2026年11月30日起上调。", "whoApplies": "英国学生签证申请人", "effectiveWhen": "2026年11月30日", "eligibility": "unclear", "kind": "policy", "pinned": true, "points": ["英国学生签证的生活费要求将于2026年11月30日上调", "新要求区分伦敦与伦敦以外地区的生活费标准", "需关注资金需要持有多长时间"], "decisionDateLabel": null},
  {"title": "Elimination of Duration of Status: Summary & FAQs（耶鲁大学 OISS）", "url": "https://oiss.yale.edu/immigration/elimination-of-duration-of-status-summary-faqs", "source": "耶鲁大学 OISS", "publishedAt": "2026-11-17T00:00:00.000Z", "country": "美国", "whatChanged": "原定以固定停留期取代 D/S 的规则，在生效前已被法院叫停，并于 2026 年 11 月 16 日被法院撤销。该规则从未生效。F-1 学生、J-1 学生和学者及其符合条件的家属，通常仍按 D/S 获准停留。", "whoApplies": "未来持 F-1/J-1 赴美留学的中国学生（含专科背景申请人）", "effectiveWhen": "原定以固定停留期取代 D/S 的规则，在生效前已被法院叫停，并于 2026 年 11 月 16 日被法院撤销。该规则从未生效。F-1 学生、J-1 学生和学者及其符合条件的家属，通常仍按 D/S 获准停留。", "eligibility": "diploma_eligible", "kind": "policy", "pinned": true, "points": ["D/S 继续适用：F-1 学生、J-1 学生与学者及其 F-2、J-2 家属，一般仍按 D/S（停留期限）入境停留，按录取与学业期限合法在美，无需采取任何行动。", "被推翻的固定停留期规则原定 2026-09-15 生效，9 月 14 日已被法院禁令拦下，从未生效——D/S 从未中断过，所以是继续适用。", "耶鲁 OISS 该页面（2026-11-17 更新，本次核对 2026-11-22）附有法院命令 PDF 链接；国土安全部可能上诉，但仅上诉本身不会让该规则生效。"], "decisionDateLabel": "法院裁决日期：2026 年 11 月 16 日"},
  {"title": "UK tightens student visa rules as costs rise for applicants", "url": "https://www.standardmedia.co.ke/national/article/2001560596/uk-tightens-student-visa-rules-as-costs-rise-for-applicants", "source": "standardmedia.co.ke", "publishedAt": "2026-10-21T03:46:00.000Z", "country": "英国", "whatChanged": "英国将提高学生签证资金要求，国际申请人的申请成本将上升。", "whoApplies": "申请英国学生签证的国际申请人。", "effectiveWhen": "2026年11月30日起", "eligibility": "unclear", "kind": "policy", "pinned": true, "points": ["英国将从2026年11月30日起提高学生签证资金要求", "国际申请人的申请成本将上升", "英国政府将执行更严格的新规"], "decisionDateLabel": null},
  {"title": "How the Trump administration's new rules could affect international students", "url": "https://www.npr.org/2026/07/17/nx-s1-5896300/international-students-visa-restrictions", "source": "NPR", "publishedAt": "2026-07-20T16:06:00.000Z", "country": "美国", "whatChanged": "美国出台新的签证限制，可能使国际学生在美国学习变得更难。", "whoApplies": "适用于在美国学习的国际学生。", "eligibility": "unclear", "kind": "news", "pinned": true, "points": ["新的签证限制可能使国际学生在美国学习更难", "摘要提到这一做法与特朗普政府削减移民的目标有关"], "effectiveWhen": null, "decisionDateLabel": null},
  {"title": "Short-term Graduate Work Visa（新西兰短期毕业工签 · 未来路径）", "url": "https://www.immigration.govt.nz/about-us/news-centre/new-and-updated-post-study-work-visa-options/", "source": "新西兰移民局（Immigration New Zealand）", "country": "新西兰", "whatChanged": "新西兰自 2026 年 11 月 23 日起新设短期毕业工签（Short-term Graduate Work Visa）：在新西兰全日制读满至少 24 周、取得 NZQCF 5–7 级学历（不含语言、预科、桥梁课程）、且不符合毕业后工签（PSWV）申请条件的人，可获 6 个月开放工作签证，只批一次、不能续签；申请时须有至少 5,000 新元资金，并在新西兰学生签证到期后 3 个月内提交，此前不能持有过短期毕业工签或毕业后工签。生效日以修正指令 Amendment Circular 2026-36 为准——移民局落地页仍写 11 月 16 日，那是因微软故障推迟前的旧日期。这条与同日生效的 PSWV 扩大是两条不同的签证：PSWV 扩大针对 7 级研究生文凭另加学士学位者，本条针对够不上 PSWV 的 5–7 级毕业生。", "whoApplies": "未来路径，我现在还申请不了：适用对象是以后在新西兰全日制读完 NZQCF 5–7 级学历的毕业生；我在江西读的大专本身不算，中国大专对应新西兰哪一级移民局没有写明——只有先去新西兰读完一个 5–7 级学历，这条才用得上", "effectiveWhen": "2026 年 11 月 23 日起（修正指令 Amendment Circular 2026-36 确认；移民局落地页上的 11 月 16 日是推迟前的旧日期）", "eligibility": "unclear", "kind": "policy", "pinned": true, "points": ["条件：在新西兰全日制读满至少 24 周并取得 NZQCF 5–7 级学历；语言课程、预科和桥梁课程不算。", "只给不符合毕业后工签（PSWV）申请条件的人；之前拿过短期毕业工签或毕业后工签的不能再申请。", "资金至少 5,000 新元；须在新西兰学生签证到期后 3 个月内申请；一生只批一次，6 个月开放工签，可为任何雇主工作，不能续签。", "这不是 PSWV 扩大：PSWV 扩大要求 7 级研究生文凭另加学士学位；本条是给 5–7 级、够不上 PSWV 的毕业生留的另一条路。", "对我而言是未来路径：江西的大专学历本身不算，中国大专对应 NZQCF 哪一级移民局没有写明；先去新西兰读完 5–7 级学历后才谈得上。", "本条链接即新西兰移民局官网原文；页面上的 11 月 16 日是旧日期，生效日以修正指令 Amendment Circular 2026-36 的 11 月 23 日为准。"], "publishedAt": null, "decisionDateLabel": null},
  {"title": "Factsheet on Foreign Workforce Policies（新加坡人力部官方文件）", "url": "https://www.mom.gov.sg/-/media/mom/documents/press-releases/2026/factsheet-on-foreign-workforce-policies-03032026.pdf-3", "source": "新加坡人力部（MOM）", "country": "新加坡", "whatChanged": "新加坡毕业后工作准证的薪资门槛上调：就业准证（EP）最低月薪自 2027 年 1 月 1 日起由 5,600 新元涨到 6,000 新元（金融服务业 6,200→6,600 新元），S 准证由 3,300 新元涨到 3,600 新元（金融服务业 3,800→4,000 新元），新门槛适用于新申请，续签自 2028 年 1 月 1 日起到期者适用。新加坡没有专门的毕业后工作签证，学生准证到期后必须由雇主申请 EP 或 S 准证才能留新工作；获批院校的毕业生可先申请长期探访准证（LTVP）在新求职。", "whoApplies": "毕业后想留在新加坡工作的国际毕业生（须有雇主为其申请工作准证）；原文未单独写明专科毕业生是否适用，适用学历不明确", "effectiveWhen": "2027-01-01 起的新申请按新门槛；续签自 2028-01-01 起到期者适用", "effectiveParts": ["新申请：2027-01-01 起", "续签：2028-01-01 起到期者"], "eligibility": "unclear", "kind": "policy", "pinned": true, "points": ["EP 除月薪门槛外还要通过 COMPASS 积分（至少 40 分）；S 准证有行业配额，门槛随年龄上调。", "没有雇主担保就不能留新工作：学生准证取消后没有自动宽限期，逾期停留属违法。", "本条链接即新加坡人力部（MOM）官方说明文件（PDF）：EP 5,600→6,000 新元、S 准证 3,300→3,600 新元，金融服务业门槛更高（EP 6,200→6,600、S 准证 3,800→4,000 新元）。"], "publishedAt": null, "decisionDateLabel": null},
  {"title": "日本語教育機関に入学する者に係る運用の一部見直しについて（出入国在留管理厅）", "url": "https://www.moj.go.jp/isa/10_00258.html", "source": "日本出入国在留管理厅", "country": "日本", "whatChanged": "日本出入国在留管理厅收紧语言学校留学生的日语能力证明：以往凭 150 小时以上的日语学习记录即可证明 A1 相当日语能力，今后必须提交认可考试的证明书（如 JLPT N5 或以上、JFT-Basic A1 或以上等入管厅认可的考试），或由学校通过正式面试确认 A1 相当能力，150 小时学习记录不再单独够用。要求水平本身没变（日本语教育参照枠 A1 相当，约 JLPT N5），变的是证明方式。另：签证签发费自 2026 年 7 月 1 日起上调，单次入境签证约 15,000 日元。", "whoApplies": "计划入读日本语言学校（日本语教育机关，含大学日语别科）的留学生；只针对语言学校，不针对大学、专门学校的留学生", "effectiveWhen": "在留资格认定证明书：2026 年 10 月入学起的新申请适用；续签与在留资格变更：2026 年 7 月 1 日起的申请适用；签证签发费：2026 年 7 月 1 日起单次约 15,000 日元", "effectiveParts": ["在留资格认定证明书：2026 年 10 月入学起的新申请适用", "续签与在留资格变更：2026 年 7 月 1 日起的申请适用", "签证签发费：2026 年 7 月 1 日起单次约 15,000 日元"], "eligibility": "unclear", "kind": "policy", "pinned": true, "points": ["证明方式变了：必须交考试证明书或由学校面试确认，150 小时学习记录不能再单独作为 A1 证明；学校还须在确认书上写明用的是「考试」还是「面试」。", "认可考试包括 JLPT（N5 或以上）与 JFT-Basic（A1 或以上）等；没有考试证书时，学校须在面试中确认 A1 相当能力并具体记录。", "适用范围只限日本语教育机关（含日语别科）；直接入读大学或专门学校不走这条证明要求。", "本条链接即出入国在留管理厅官网原文（日语）。"], "publishedAt": null, "decisionDateLabel": null},
  {"title": "New Zealand lists 7 conditions graduates must meet for post-study work visa", "url": "https://yen.com.gh/world/316908-new-zealand-lists-7-conditions-graduates-meet-post-study-work-visa/", "source": "YEN.com.gh", "publishedAt": "2026-12-04T09:07:59.000Z", "country": "新西兰", "whatChanged": "新西兰移民局列出了毕业生申请毕业后工作签证的七项条件，包括资金与真实意图等要求，获批后最长可工作三年。", "whoApplies": "适用于希望申请新西兰毕业后工作签证的毕业生。", "eligibility": "unclear", "kind": "policy", "pinned": false, "points": ["新西兰移民局列出毕业后工作签证的七项条件", "条件包括持有 NZD $5,000 资金及真实意图等", "符合条件的毕业生最长可获得三年工作权利"], "effectiveWhen": null, "decisionDateLabel": null},
  {"title": "Ireland Publishes 5 Conditions Foreign Graduates Must Meet to Stay and Work after Graduation", "url": "https://www.legit.ng/world/1744909-ireland-publishes-5-conditions-foreign-graduates-meet-stay-work-graduation/", "source": "Legit.ng", "publishedAt": "2026-12-04T08:50:00.000Z", "country": "爱尔兰", "whatChanged": "爱尔兰2026年Stamp 1G规则允许外国毕业生全职工作12个月，硕士毕业生可再延长一年。", "whoApplies": "适用于在爱尔兰毕业的外国留学生，其中完成硕士学位者可再延长一年。", "effectiveWhen": "2026年", "eligibility": "unclear", "kind": "policy", "pinned": false, "points": ["爱尔兰2026年Stamp 1G规则允许外国毕业生全职工作12个月", "完成硕士学位者可再获得一年工作时间"], "decisionDateLabel": null},
  {"title": "New Zealand reveals 7 requirements for foreigners seeking post-study work visas", "url": "https://www.legit.ng/world/1744904-new-zealand-sets-7-conditions-foreigners-meet-eligible-post-study-work-visa/", "source": "Legit.ng", "publishedAt": "2026-12-04T08:27:00.000Z", "country": "新西兰", "whatChanged": "新西兰移民局的毕业后工作签证有七项条件，包括 NZD $5,000 资金要求，获批毕业生最长可获得四年工作权利。", "whoApplies": "适用于申请新西兰毕业后工作签证的外国毕业生。", "eligibility": "unclear", "kind": "policy", "pinned": false, "points": ["新西兰移民局的毕业后工作签证设有七项条件", "条件包括持有 NZD $5,000 资金", "符合条件的毕业生最长可获得四年工作权利"], "effectiveWhen": null, "decisionDateLabel": null},
  {"title": "Full list: UK names degrees eligible for 18-month post-study work visa", "url": "https://www.vanguardngr.com/2026/12/full-list-uk-names-degrees-eligible-for-18-month-post-study-work-visa/", "source": "Vanguard", "publishedAt": "2026-12-04T02:55:00.000Z", "country": "英国", "whatChanged": "英国公布了可获得毕业生签证的大学学位和专业资格清单。", "whoApplies": "持有清单所列大学学位或专业资格的毕业生", "eligibility": "unclear", "kind": "policy", "pinned": false, "points": ["英国公布了可获得毕业生签证的大学学位清单", "清单还包括相关专业资格", "符合清单的毕业生有资格申请毕业生签证"], "effectiveWhen": null, "decisionDateLabel": null},
  {"title": "UK tightens student visa maintenance for international students. What it means for Indians?", "url": "https://www.businesstoday.in/nri/story/uk-tightens-student-visa-maintenance-for-international-students-what-it-means-for-indians-571245-2026-12-04", "source": "Business Today", "publishedAt": "2026-12-03T23:07:30.000Z", "country": "英国", "whatChanged": "英国政府将学生签证相关政策作为2024年5月首次提出的更广泛措施的一部分，以遏制学生签证途径被滥用并确保入境者能负担英国生活费用。", "whoApplies": "适用于赴英国的国际学生。", "eligibility": "unclear", "kind": "policy", "pinned": false, "points": ["英国宣布提高国际学生申请学生签证的资金要求", "适用于申请英国学生签证的国际学生", "在伦敦就读的申请人需证明可动用相应资金"], "effectiveWhen": null, "decisionDateLabel": null},
  {"title": "US student visa: Senate rejects bid to scrap 4-yr cap despite court setback", "url": "https://www.business-standard.com/immigration/us-student-visa-senate-rejects-bid-to-scrap-4-yr-cap-despite-court-setback-126120300197_1.html", "source": "Business Standard", "publishedAt": "2026-12-02T21:37:00.000Z", "country": "美国", "whatChanged": "美国参议院否决了旨在推翻特朗普政府面向国际学生的四年入境规定的决议。", "whoApplies": "适用于在美国的国际学生。", "eligibility": "unclear", "kind": "policy", "pinned": false, "points": ["美国参议院否决了相关决议", "该决议旨在推翻特朗普政府面向国际学生的四年入境规定"], "effectiveWhen": null, "decisionDateLabel": null},
  {"title": "Singapore Raises Minimum Salaries for Foreign Workers Seeking Employment Passes", "url": "https://www.legit.ng/world/1744198-singapore-raises-minimum-salaries-foreign-workers-seeking-employment-passes/", "source": "Legit.ng", "publishedAt": "2026-12-01T05:05:00.000Z", "country": "新加坡", "whatChanged": "新加坡将上调就业准证和S准证的最低薪资要求。", "whoApplies": "适用于申请新加坡就业准证和S准证的外国工作者。", "effectiveWhen": "新申请者：2027年1月起；续签者：2028年起；S准证持有者进一步上调：预计到2030年", "effectiveParts": ["新申请者：2027年1月起", "续签者：2028年起", "S准证持有者进一步上调：预计到2030年"], "eligibility": "unclear", "kind": "policy", "pinned": false, "points": ["新加坡将从2027年1月起上调就业准证和S准证最低薪资", "续签将从2028年起适用新的薪资要求", "S准证最低薪资预计到2030年将进一步上调"], "decisionDateLabel": null},
  {"title": "UK student visa refusals hit decade high", "url": "https://e.vnexpress.net/news/news/education/uk-student-visa-refusals-hit-decade-high-5149644.html", "source": "VnExpress International", "publishedAt": "2026-11-28T15:00:00.000Z", "country": "英国", "whatChanged": "英国学生签证拒签率升至十多年来的最高水平，撤回申请量在招生高峰期激增四倍多", "whoApplies": "申请英国学生签证的国际学生", "eligibility": "unclear", "kind": "news", "pinned": false, "points": ["英国学生签证拒签率升至十多年来的最高水平", "在招生高峰期，撤回的申请数量激增四倍多"], "effectiveWhen": null, "decisionDateLabel": null},
  {"title": "UK increases student visa financial requirements for international students", "url": "https://punchng.com/uk-increases-student-visa-financial-requirements-for-international-students/", "source": "The Punch Newspapers", "publishedAt": "2026-10-28T05:55:00.000Z", "country": "英国", "whatChanged": "英国提高了国际学生申请学生签证的资金要求，伦敦地区申请人需证明拥有更多资金。", "whoApplies": "适用于申请英国学生签证的国际学生", "eligibility": "unclear", "kind": "policy", "pinned": false, "points": ["英国宣布提高国际学生申请学生签证的资金要求", "适用于申请英国学生签证的国际学生", "在伦敦就读的申请人需证明可动用相应资金"], "effectiveWhen": null, "decisionDateLabel": null},
  {"title": "Graduate Workers Union petitions for international students following visa rule changes", "url": "https://stanforddaily.com/2026/09/07/graduate-workers-union-petitions-for-international-students-following-visa-rule-changes/", "source": "The Stanford Daily", "publishedAt": "2026-09-07T14:04:00.000Z", "country": "美国", "whatChanged": "美国签证规则收紧并涨费后，斯坦福研究生工会发起请愿，要求学校支持国际学生和研究生工作者。", "whoApplies": "斯坦福的国际学生和研究生工作者", "eligibility": "unclear", "kind": "news", "pinned": false, "points": ["斯坦福研究生工会于上月发起请愿", "请愿旨在让学校支持国际学生和研究生工作者群体", "背景是签证规则收紧和费用上涨"], "effectiveWhen": null, "decisionDateLabel": null},
];

const PROD_POOL: ItemInput[] = [
  {"title": "Jacqui Smith Details Qualification Recognition, Visa Rules and Erasmus+ Levy Relief at UK ENIC", "url": "https://casrai.org/news/uk-skills-minister-jacqui-smith-enic-international-qualifications-2026", "source": "casrai.org", "publishedAt": "2026-12-01T20:01:00.000Z", "country": "英国", "whatChanged": "英国技能部长Baroness Jacqui Smith在UK ENIC会议上详细介绍了学历认证、签证规则（包括两年期毕业生签证）以及Erasmus+征税豁免等内容。", "whoApplies": "国际留学生及英国跨境教育相关人员", "effectiveWhen": "2026年12月1日", "eligibility": "unclear", "kind": "policy", "pinned": true, "points": ["英国技能部长Baroness Jacqui Smith在UK ENIC上发表讲话", "详细介绍了学历认证、两年期毕业生签证及Erasmus+征税豁免政策"], "visa": true, "official": false, "isImmigration": true, "identityLabel": "毕业生工签申请人", "titleOnly": false, "readUrl": "https://casrai.org/news/uk-skills-minister-jacqui-smith-enic-international-qualifications-2026", "needsLogin": false, "category": "work_visa", "stage": "general", "decisionDateLabel": null},
  {"title": "Elimination of Duration of Status: Summary & FAQs（耶鲁大学 OISS）", "url": "https://oiss.yale.edu/immigration/elimination-of-duration-of-status-summary-faqs", "source": "耶鲁大学 OISS", "publishedAt": "2026-11-17T00:00:00.000Z", "country": "美国", "whatChanged": "原定以固定停留期取代 D/S 的规则，在生效前已被法院叫停，并于 2026 年 11 月 16 日被法院撤销。该规则从未生效。F-1 学生、J-1 学生和学者及其符合条件的家属，通常仍按 D/S 获准停留。", "whoApplies": "未来持 F-1/J-1 赴美留学的中国学生（含专科背景申请人）", "effectiveWhen": "原定以固定停留期取代 D/S 的规则，在生效前已被法院叫停，并于 2026 年 11 月 16 日被法院撤销。该规则从未生效。F-1 学生、J-1 学生和学者及其符合条件的家属，通常仍按 D/S 获准停留。", "eligibility": "diploma_eligible", "kind": "policy", "pinned": true, "points": ["D/S 继续适用：F-1 学生、J-1 学生与学者及其 F-2、J-2 家属，一般仍按 D/S（停留期限）入境停留，按录取与学业期限合法在美，无需采取任何行动。", "被推翻的固定停留期规则原定 2026-09-15 生效，9 月 14 日已被法院禁令拦下，从未生效——D/S 从未中断过，所以是继续适用。", "耶鲁 OISS 该页面（2026-11-17 更新，本次核对 2026-11-22）附有法院命令 PDF 链接；国土安全部可能上诉，但仅上诉本身不会让该规则生效。"], "decisionDateLabel": "法院裁决日期：2026 年 11 月 16 日", "visa": true, "official": true, "isImmigration": false, "titleOnly": false, "readUrl": "https://oiss.yale.edu/immigration/elimination-of-duration-of-status-summary-faqs", "needsLogin": false, "category": "work_visa", "stage": "general"},
  {"title": "New Zealand Visa Changes Delayed to Nov 23 2026 Amid South Island Weather Warnings", "url": "https://www.nomadlawyer.org/new-zealand-visa-changes-delayed-nov-23-south-island-weather-warnings-2026", "source": "Nomad Lawyer", "publishedAt": "2026-11-14T16:00:00.000Z", "country": "新西兰", "whatChanged": "新西兰移民局将毕业生签证更新延迟至2026年11月23日生效。", "whoApplies": "来源未写明适用人群", "effectiveWhen": "2026年11月23日", "eligibility": "unclear", "kind": "policy", "pinned": true, "points": ["新西兰移民局延迟毕业生签证更新。", "新生效日期为2026年11月23日。"], "visa": true, "official": false, "isImmigration": false, "titleOnly": false, "readUrl": "https://www.nomadlawyer.org/new-zealand-visa-changes-delayed-nov-23-south-island-weather-warnings-2026", "needsLogin": false, "category": "work_visa", "stage": "general", "decisionDateLabel": null},
  {"title": "UK tightens student visa rules as costs rise for applicants", "url": "https://www.standardmedia.co.ke/national/article/2001560596/uk-tightens-student-visa-rules-as-costs-rise-for-applicants", "source": "standardmedia.co.ke", "publishedAt": "2026-10-21T03:46:00.000Z", "country": "英国", "whatChanged": "英国计划提高学生签证的财务要求，增加国际申请人的费用。", "whoApplies": "国际申请人", "effectiveWhen": "2026年11月30日", "eligibility": "unclear", "kind": "policy", "pinned": true, "points": ["英国收紧学生签证规则", "自2026年11月30日起提高学生签证财务要求"], "visa": true, "official": false, "isImmigration": false, "titleOnly": false, "readUrl": "https://www.standardmedia.co.ke/national/article/2001560596/uk-tightens-student-visa-rules-as-costs-rise-for-applicants", "needsLogin": false, "category": "work_visa", "stage": "general", "decisionDateLabel": null},
  {"title": "Short-term Graduate Work Visa（新西兰短期毕业工签 · 未来路径）", "url": "https://www.immigration.govt.nz/about-us/news-centre/new-and-updated-post-study-work-visa-options/", "source": "新西兰移民局（Immigration New Zealand）", "country": "新西兰", "whatChanged": "新西兰自 2026 年 11 月 23 日起新设短期毕业工签（Short-term Graduate Work Visa）：在新西兰全日制读满至少 24 周、取得 NZQCF 5–7 级学历（不含语言、预科、桥梁课程）、且不符合毕业后工签（PSWV）申请条件的人，可获 6 个月开放工作签证，只批一次、不能续签；申请时须有至少 5,000 新元资金，并在新西兰学生签证到期后 3 个月内提交，此前不能持有过短期毕业工签或毕业后工签。生效日以修正指令 Amendment Circular 2026-36 为准——移民局落地页仍写 11 月 16 日，那是因微软故障推迟前的旧日期。这条与同日生效的 PSWV 扩大是两条不同的签证：PSWV 扩大针对 7 级研究生文凭另加学士学位者，本条针对够不上 PSWV 的 5–7 级毕业生。", "whoApplies": "未来路径，我现在还申请不了：适用对象是以后在新西兰全日制读完 NZQCF 5–7 级学历的毕业生；我在江西读的大专本身不算，中国大专对应新西兰哪一级移民局没有写明——只有先去新西兰读完一个 5–7 级学历，这条才用得上", "effectiveWhen": "2026 年 11 月 23 日起（修正指令 Amendment Circular 2026-36 确认；移民局落地页上的 11 月 16 日是推迟前的旧日期）", "eligibility": "unclear", "kind": "policy", "pinned": true, "points": ["条件：在新西兰全日制读满至少 24 周并取得 NZQCF 5–7 级学历；语言课程、预科和桥梁课程不算。", "只给不符合毕业后工签（PSWV）申请条件的人；之前拿过短期毕业工签或毕业后工签的不能再申请。", "资金至少 5,000 新元；须在新西兰学生签证到期后 3 个月内申请；一生只批一次，6 个月开放工签，可为任何雇主工作，不能续签。", "这不是 PSWV 扩大：PSWV 扩大要求 7 级研究生文凭另加学士学位；本条是给 5–7 级、够不上 PSWV 的毕业生留的另一条路。", "对我而言是未来路径：江西的大专学历本身不算，中国大专对应 NZQCF 哪一级移民局没有写明；先去新西兰读完 5–7 级学历后才谈得上。", "本条链接即新西兰移民局官网原文；页面上的 11 月 16 日是旧日期，生效日以修正指令 Amendment Circular 2026-36 的 11 月 23 日为准。"], "visa": true, "official": true, "isImmigration": false, "identityLabel": "未来路径：在新西兰完成 5–7 级学历后的毕业生（学生签证转工签）", "titleOnly": false, "readUrl": "https://www.immigration.govt.nz/about-us/news-centre/new-and-updated-post-study-work-visa-options/", "needsLogin": false, "category": "work_visa", "stage": "general", "publishedAt": null, "decisionDateLabel": null},
  {"title": "Factsheet on Foreign Workforce Policies（新加坡人力部官方文件）", "url": "https://www.mom.gov.sg/-/media/mom/documents/press-releases/2026/factsheet-on-foreign-workforce-policies-03032026.pdf-3", "source": "新加坡人力部（MOM）", "country": "新加坡", "whatChanged": "新加坡毕业后工作准证的薪资门槛上调：就业准证（EP）最低月薪自 2027 年 1 月 1 日起由 5,600 新元涨到 6,000 新元（金融服务业 6,200→6,600 新元），S 准证由 3,300 新元涨到 3,600 新元（金融服务业 3,800→4,000 新元），新门槛适用于新申请，续签自 2028 年 1 月 1 日起到期者适用。新加坡没有专门的毕业后工作签证，学生准证到期后必须由雇主申请 EP 或 S 准证才能留新工作；获批院校的毕业生可先申请长期探访准证（LTVP）在新求职。", "whoApplies": "毕业后想留在新加坡工作的国际毕业生（须有雇主为其申请工作准证）；原文未单独写明专科毕业生是否适用，适用学历不明确", "effectiveWhen": "2027-01-01 起的新申请按新门槛；续签自 2028-01-01 起到期者适用", "effectiveParts": ["新申请：2027-01-01 起", "续签：2028-01-01 起到期者"], "eligibility": "unclear", "kind": "policy", "pinned": true, "points": ["EP 除月薪门槛外还要通过 COMPASS 积分（至少 40 分）；S 准证有行业配额，门槛随年龄上调。", "没有雇主担保就不能留新工作：学生准证取消后没有自动宽限期，逾期停留属违法。", "本条链接即新加坡人力部（MOM）官方说明文件（PDF）：EP 5,600→6,000 新元、S 准证 3,300→3,600 新元，金融服务业门槛更高（EP 6,200→6,600、S 准证 3,800→4,000 新元）。"], "visa": true, "official": true, "isImmigration": false, "titleOnly": false, "readUrl": "https://www.mom.gov.sg/-/media/mom/documents/press-releases/2026/factsheet-on-foreign-workforce-policies-03032026.pdf-3", "needsLogin": false, "category": "work_visa", "stage": "general", "publishedAt": null, "decisionDateLabel": null},
  {"title": "日本語教育機関に入学する者に係る運用の一部見直しについて（出入国在留管理厅）", "url": "https://www.moj.go.jp/isa/10_00258.html", "source": "日本出入国在留管理厅", "country": "日本", "whatChanged": "日本出入国在留管理厅收紧语言学校留学生的日语能力证明：以往凭 150 小时以上的日语学习记录即可证明 A1 相当日语能力，今后必须提交认可考试的证明书（如 JLPT N5 或以上、JFT-Basic A1 或以上等入管厅认可的考试），或由学校通过正式面试确认 A1 相当能力，150 小时学习记录不再单独够用。要求水平本身没变（日本语教育参照枠 A1 相当，约 JLPT N5），变的是证明方式。另：签证签发费自 2026 年 7 月 1 日起上调，单次入境签证约 15,000 日元。", "whoApplies": "计划入读日本语言学校（日本语教育机关，含大学日语别科）的留学生；只针对语言学校，不针对大学、专门学校的留学生", "effectiveWhen": "在留资格认定证明书：2026 年 10 月入学起的新申请适用；续签与在留资格变更：2026 年 7 月 1 日起的申请适用；签证签发费：2026 年 7 月 1 日起单次约 15,000 日元", "effectiveParts": ["在留资格认定证明书：2026 年 10 月入学起的新申请适用", "续签与在留资格变更：2026 年 7 月 1 日起的申请适用", "签证签发费：2026 年 7 月 1 日起单次约 15,000 日元"], "eligibility": "unclear", "kind": "policy", "pinned": true, "points": ["证明方式变了：必须交考试证明书或由学校面试确认，150 小时学习记录不能再单独作为 A1 证明；学校还须在确认书上写明用的是「考试」还是「面试」。", "认可考试包括 JLPT（N5 或以上）与 JFT-Basic（A1 或以上）等；没有考试证书时，学校须在面试中确认 A1 相当能力并具体记录。", "适用范围只限日本语教育机关（含日语别科）；直接入读大学或专门学校不走这条证明要求。", "本条链接即出入国在留管理厅官网原文（日语）。"], "visa": true, "official": true, "isImmigration": false, "titleOnly": false, "readUrl": "https://www.moj.go.jp/isa/10_00258.html", "needsLogin": false, "category": "work_visa", "stage": "general", "publishedAt": null, "decisionDateLabel": null},
  {"title": "New Zealand reveals 7 requirements for foreigners seeking post-study work visas", "url": "https://www.legit.ng/world/1744904-new-zealand-sets-7-conditions-foreigners-meet-eligible-post-study-work-visa/", "source": "Legit.ng", "publishedAt": "2026-12-04T08:27:00.000Z", "country": "新西兰", "whatChanged": "新西兰移民局公布了毕业后工作签证（Post-Study Work Visa）的7项条件，包括需要5,000新西兰元的资金等，为毕业生提供最长四年的工作权利。", "whoApplies": "寻求毕业后工作签证的毕业生", "eligibility": "unclear", "kind": "policy", "pinned": false, "points": ["新西兰公布了毕业后工作签证的7项申请条件。", "申请要求包括准备5,000新西兰元的资金证明。", "合格的毕业生可获得最长四年的工作权利。"], "visa": true, "official": false, "isImmigration": false, "titleOnly": false, "readUrl": "https://www.legit.ng/world/1744904-new-zealand-sets-7-conditions-foreigners-meet-eligible-post-study-work-visa/", "needsLogin": false, "category": "work_visa", "stage": "overseas_job", "effectiveWhen": null, "decisionDateLabel": null},
  {"title": "New Zealand updates student visa regulations, reducing research students' work rights significantly", "url": "https://economictimes.indiatimes.com/nri/latest-updates/new-zealand-updates-student-visa-regulations-reducing-research-students-work-rights-significantly/articleshow/135229460.cms", "source": "MSN", "publishedAt": "2026-10-27T02:35:00.000Z", "country": "新西兰", "whatChanged": "新西兰对学生签证规则进行了四项更改，显著减少了研究类学生的工签权利，并涉及英语能力评估、签证审理和时间等方面。", "whoApplies": "国际学生（特别是研究类学生）", "effectiveWhen": "自今日起", "eligibility": "unclear", "kind": "policy", "pinned": false, "points": ["新西兰引入了四项学生签证规则的变更", "显著减少了研究类学生的工权", "调整了英语能力评估、签证审理及时间相关规定"], "visa": true, "official": false, "isImmigration": false, "titleOnly": false, "readUrl": "https://economictimes.indiatimes.com/nri/latest-updates/new-zealand-updates-student-visa-regulations-reducing-research-students-work-rights-significantly/articleshow/135229460.cms", "needsLogin": false, "category": "work_visa", "stage": "general", "decisionDateLabel": null},
  {"title": "South Korea plans to ease student visa rules, new gap-year track to woo foreign talent", "url": "https://www.straitstimes.com/asia/east-asia/south-korea-plans-to-ease-student-visa-rules-new-gap-year-track-to-woo-foreign-talent", "source": "The Straits Times", "publishedAt": "2026-10-07T10:42:00.000Z", "country": "韩国", "whatChanged": "韩国计划放宽学生签证规则，推出新的间隔年通道，简化兼职工作规则，并为毕业生提供在韩国寻找工作和定居的新途径。", "whoApplies": "外国留学生及毕业生", "eligibility": "unclear", "kind": "policy", "pinned": false, "points": ["计划放宽学生签证规则并推出新的间隔年通道", "简化兼职工作规则", "提供毕业生在韩找工作和定居的新途径"], "visa": true, "official": false, "isImmigration": true, "identityLabel": "毕业生与国际学生", "titleOnly": false, "readUrl": "https://www.straitstimes.com/asia/east-asia/south-korea-plans-to-ease-student-visa-rules-new-gap-year-track-to-woo-foreign-talent", "needsLogin": false, "category": "work_visa", "stage": "general", "effectiveWhen": null, "decisionDateLabel": null},
  {"title": "New Zealand announces major student visa changes: New graduate work visa, wider eligibility", "url": "https://www.financialexpress.com/immigration/new-zealand-announces-short-term-graduate-work-visa-masters-degrees-get-wider-work-rights/4338490/", "source": "The Financial Express", "publishedAt": "2026-09-13T08:21:00.000Z", "country": "新西兰", "whatChanged": "新西兰宣布了两项重大学生签证改进措施，包括新的毕业生工作签证以及扩大资格范围，使国际学生毕业后更容易获得工作许可。", "whoApplies": "国际学生", "eligibility": "unclear", "kind": "policy", "pinned": false, "points": ["新西兰宣布了旨在使国际学生毕业后更容易获得工作许可的两项重大改进。", "引入了新的毕业生工作签证并扩大了 eligibility 范围。"], "visa": true, "official": false, "isImmigration": true, "identityLabel": "毕业生工签申请人", "titleOnly": false, "readUrl": "https://www.financialexpress.com/immigration/new-zealand-announces-short-term-graduate-work-visa-masters-degrees-get-wider-work-rights/4338490/", "needsLogin": false, "category": "work_visa", "stage": "general", "effectiveWhen": null, "decisionDateLabel": null},
];

function byUrl(pool: ItemInput[], url: string): ItemInput {
  const it = pool.find((x) => x.url === url);
  if (!it) throw new Error(`fixture missing: ${url}`);
  return it;
}

describe("isUkStudentVisaFundsEventText", () => {
  test("Workpermit retelling matches the funds-rise event", () => {
    expect(isUkStudentVisaFundsEventText(eventText(byUrl(MUSE_POOL, WORKPERMIT_URL)))).toBe(true);
  });

  test("standardmedia representative matches the funds-rise event", () => {
    expect(isUkStudentVisaFundsEventText(eventText(byUrl(MUSE_POOL, STANDARDMEDIA_URL)))).toBe(true);
  });

  test("YEN UK graduate-visa requirements (effective 2027-01) does not match", () => {
    const yen = byUrl(
      MUSE_POOL,
      "https://yen.com.gh/world/europe/316925-uk-lists-4-requirements-foreign-graduates-meet-qualify-graduate-visa/",
    );
    expect(isUkStudentVisaFundsEventText(eventText(yen))).toBe(false);
  });

  test("Singapore MOM, Japan ISA, Yale D/S and NPR do not match", () => {
    for (const url of [
      "https://www.mom.gov.sg/-/media/mom/documents/press-releases/2026/factsheet-on-foreign-workforce-policies-03032026.pdf-3",
      "https://www.moj.go.jp/isa/10_00258.html",
      "https://oiss.yale.edu/immigration/elimination-of-duration-of-status-summary-faqs",
      "https://www.npr.org/2026/07/17/nx-s1-5896300/international-students-visa-restrictions",
    ]) {
      expect(isUkStudentVisaFundsEventText(eventText(byUrl(MUSE_POOL, url)))).toBe(false);
    }
  });

  test("New Zealand items mentioning NZ$5,000 funds do not match (no UK signal)", () => {
    for (const it of MUSE_POOL.filter((x) => x.country === "新西兰")) {
      expect(isUkStudentVisaFundsEventText(eventText(it))).toBe(false);
    }
    for (const it of PROD_POOL.filter((x) => x.country === "新西兰")) {
      expect(isUkStudentVisaFundsEventText(eventText(it))).toBe(false);
    }
  });

  test("UK student-visa refusals story does not match (no funds rise)", () => {
    const refusals = byUrl(
      MUSE_POOL,
      "https://e.vnexpress.net/news/news/education/uk-student-visa-refusals-hit-decade-high-5149644.html",
    );
    expect(isUkStudentVisaFundsEventText(eventText(refusals))).toBe(false);
  });

  test("Punch / Business Today retellings carry no 2026-11-30 date, so they do not match the dated matcher", () => {
    // They stay unpinned anyway, through the w-round rule (kind=policy
    // with no dated effective change) — see the normalizeOverseas tests.
    for (const url of [
      "https://punchng.com/uk-increases-student-visa-financial-requirements-for-international-students/",
      "https://www.businesstoday.in/nri/story/uk-tightens-student-visa-maintenance-for-international-students-what-it-means-for-indians-571245-2026-12-04",
    ]) {
      expect(isUkStudentVisaFundsEventText(eventText(byUrl(MUSE_POOL, url)))).toBe(false);
    }
  });
});

describe("normalizeOverseas pin correction for the funds rise", () => {
  test("Workpermit is unpinned on read; standardmedia stays pinned", () => {
    expect(item(byUrl(MUSE_POOL, WORKPERMIT_URL)).pinned).toBe(false);
    expect(item(byUrl(MUSE_POOL, STANDARDMEDIA_URL)).pinned).toBe(true);
  });

  test("Punch and Business Today stay unpinned", () => {
    for (const url of [
      "https://punchng.com/uk-increases-student-visa-financial-requirements-for-international-students/",
      "https://www.businesstoday.in/nri/story/uk-tightens-student-visa-maintenance-for-international-students-what-it-means-for-indians-571245-2026-12-04",
    ]) {
      expect(item(byUrl(MUSE_POOL, url)).pinned).toBe(false);
    }
  });

  test("the other six Muse pins are untouched", () => {
    for (const url of [
      "https://yen.com.gh/world/europe/316925-uk-lists-4-requirements-foreign-graduates-meet-qualify-graduate-visa/",
      "https://oiss.yale.edu/immigration/elimination-of-duration-of-status-summary-faqs",
      "https://www.npr.org/2026/07/17/nx-s1-5896300/international-students-visa-restrictions",
      "https://www.immigration.govt.nz/about-us/news-centre/new-and-updated-post-study-work-visa-options/",
      "https://www.mom.gov.sg/-/media/mom/documents/press-releases/2026/factsheet-on-foreign-workforce-policies-03032026.pdf-3",
      "https://www.moj.go.jp/isa/10_00258.html",
    ]) {
      expect(item(byUrl(MUSE_POOL, url)).pinned).toBe(true);
    }
  });

  test("whole Muse pool: exactly 7 pinned, listed", () => {
    const pinned = MUSE_POOL.map(item).filter((x) => x.pinned);
    expect(pinned.map((x) => x.url).sort()).toEqual(
      [
        "https://yen.com.gh/world/europe/316925-uk-lists-4-requirements-foreign-graduates-meet-qualify-graduate-visa/",
        "https://oiss.yale.edu/immigration/elimination-of-duration-of-status-summary-faqs",
        "https://www.standardmedia.co.ke/national/article/2001560596/uk-tightens-student-visa-rules-as-costs-rise-for-applicants",
        "https://www.npr.org/2026/07/17/nx-s1-5896300/international-students-visa-restrictions",
        "https://www.immigration.govt.nz/about-us/news-centre/new-and-updated-post-study-work-visa-options/",
        "https://www.mom.gov.sg/-/media/mom/documents/press-releases/2026/factsheet-on-foreign-workforce-policies-03032026.pdf-3",
        "https://www.moj.go.jp/isa/10_00258.html",
      ].sort(),
    );
  });

  test("whole production pool: still exactly the same 7 pinned, zero change", () => {
    const pinned = PROD_POOL.map(item).filter((x) => x.pinned);
    expect(pinned.map((x) => x.url).sort()).toEqual(
      [
        "https://casrai.org/news/uk-skills-minister-jacqui-smith-enic-international-qualifications-2026",
        "https://oiss.yale.edu/immigration/elimination-of-duration-of-status-summary-faqs",
        "https://www.nomadlawyer.org/new-zealand-visa-changes-delayed-nov-23-south-island-weather-warnings-2026",
        "https://www.standardmedia.co.ke/national/article/2001560596/uk-tightens-student-visa-rules-as-costs-rise-for-applicants",
        "https://www.immigration.govt.nz/about-us/news-centre/new-and-updated-post-study-work-visa-options/",
        "https://www.mom.gov.sg/-/media/mom/documents/press-releases/2026/factsheet-on-foreign-workforce-policies-03032026.pdf-3",
        "https://www.moj.go.jp/isa/10_00258.html",
      ].sort(),
    );
  });
});

// Tests for the Exam Prep Karo / "free coaching portal" rule (2026-12-07):
// the Rediff item "Exam Prep Karo: Free Coaching Portal Is Here"
// (2026-12-06) is the same India-only free coaching portal for Indian
// exam aspirants as the 2026-12-04 Business Standard JEE/NEET item,
// retold by another source with a title carrying neither JEE nor NEET.
// The new rule matches the portal's brand name and the category phrase
// "free coaching portal"; bare "free coaching" or bare "portal" alone
// is deliberately NOT matched. Curated fixtures below are verbatim
// title / summaryZh / points from the production getLearning response
// captured 2026-12-07 (29 items); the Business Standard summary/points
// are a realistic shape around its verbatim title (the stored text is
// not in hand — only the title is quoted verbatim). TODAY is fixed at
// 2026-12-07 so no deadline/intake rule can fire on these fixtures.

function learnItem(p: {
  title: string;
  summaryZh: string;
  points: string[];
  audienceStage?: string;
  fee?: string;
  url?: string;
  source?: string;
  needsApplication?: boolean;
  startHint?: string | null;
  officialUrl?: string | null;
}) {
  return {
    title: p.title,
    summaryZh: p.summaryZh,
    points: p.points,
    audienceStage: p.audienceStage ?? "专科在读",
    deadline: null,
    needsApplication: p.needsApplication ?? false,
    url: p.url ?? "https://example.com/course",
    source: p.source ?? "Test",
    fee: p.fee ?? "免费",
    startHint: p.startHint ?? null,
    category: "courses" as const,
    officialUrl: p.officialUrl ?? null,
  };
}

const TODAY = "2026-12-07";

describe("isLearningNotActionable — Exam Prep Karo / free coaching portal", () => {
  test("Rediff target item verbatim is filtered", () => {
    expect(
      isLearningNotActionable(
        learnItem({
          title: "Exam Prep Karo: Free Coaching Portal Is Here",
          summaryZh: "适合广大学生，提供备考资料、模拟测试、专家指导和答疑课程。",
          points: [
            "教育部推出了一个名为 Exam Prep Karo 的免费在线辅导门户网站。",
            "为学生提供备考材料、模拟测试、专家指导和答疑课程。",
          ],
          audienceStage: "不限",
          fee: "免费",
          url: "https://www.rediff.com/getahead/report/exam-prep-karo-free-coaching-portal-is-here/20261207.htm",
          source: "Rediff.com",
          needsApplication: true,
        }),
        TODAY,
      ),
    ).toBe(true);
  });

  test("Dec 5 Business Standard JEE/NEET original (verbatim title) is filtered", () => {
    expect(
      isLearningNotActionable(
        learnItem({
          title: "Education ministry launches free coaching portal for JEE, Neet aspirants",
          summaryZh: "教育部为 JEE 和 NEET 考生推出免费辅导门户，提供模拟测试、学习资源和专家指导。",
          points: ["为 JEE、NEET 考生提供免费辅导，包括模拟测试和学习资源。"],
          audienceStage: "不限",
          fee: "免费",
          source: "Business Standard",
          needsApplication: true,
        }),
        TODAY,
      ),
    ).toBe(true);
  });

  test("variant title without JEE/NEET is filtered by the phrase rule alone", () => {
    expect(
      isLearningNotActionable(
        learnItem({
          title: "Education ministry launches free coaching portal for aspirants",
          summaryZh: "教育部推出免费辅导门户，为考生提供备考材料、模拟测试和专家指导。",
          points: ["为考生提供备考材料、模拟测试、专家指导和答疑课程。"],
          audienceStage: "不限",
          fee: "免费",
          source: "Business Standard",
          needsApplication: true,
        }),
        TODAY,
      ),
    ).toBe(true);
  });

  test("brand name alone filters (no 'free coaching portal' phrase)", () => {
    expect(
      isLearningNotActionable(
        learnItem({
          title: "Exam Prep Karo launched for students",
          summaryZh: "为学生提供备考资料和模拟测试。",
          points: ["教育部推出 Exam Prep Karo，为学生提供备考材料。"],
          audienceStage: "不限",
          fee: "免费",
          source: "Rediff.com",
          needsApplication: true,
        }),
        TODAY,
      ),
    ).toBe(true);
  });

  test("Tsinghua 生活英语听说 verbatim survives (page writes Free / Join free)", () => {
    expect(
      isLearningNotActionable(
        learnItem({
          title: "生活英语听说（清华大学）",
          summaryZh:
            "清华大学《生活英语听说》：日常英语方向，练生活场景听说；2026 秋学期进行中，2026-07-23 ~ 2027-01-12，共 8 个单元、144 小节，另有 7 项直播回放；免费旁听，正课播放需免费报名后确认。",
          points: [
            "方向：日常英语（2026 年考试说明不考听力口语，这门课练日常听说）",
            "免费旁听：课程页明确写 Free，共 8 个单元（Unit 1–8）、144 小节，60 天回看，另有 7 项直播回放；认证证书 ¥299。",
            "正课播放需免费报名后确认：未登录未报名时点 Unit 1 小节三次均未打开播放器（无跳转、无音频、未弹登录提示），正课能否免费看需报名后才知道；Overview 预告片 4 分 09 秒能播、有声音。",
            "清华大学 Fang Yang、Wenxia Zhang 开设；2026 秋学期进行中：2026-07-23 ~ 2027-01-12，报名开放（有“Join free”按钮）。",
          ],
          fee: "免费旁听，正课播放需免费报名后确认（认证证书 ¥299）",
          url: "https://next.xuetangx.com/course/THU05021000376/31377218",
          source: "学堂在线 · 清华大学",
          startHint: "免费报名后从 Unit 1 开始",
        }),
        TODAY,
      ),
    ).toBe(false);
  });

  test("Khan Academy verbatim survives", () => {
    expect(
      isLearningNotActionable(
        learnItem({
          title: "可汗学院中文站（微分学 / 积分学 / 多变量微积分）",
          summaryZh:
            "免费的数学讲解+练习平台，中文界面：微分学、积分学、多变量微积分覆盖江西《高等数学及其应用》全部 6 个阶段；每技能做对 4 题中的 3 题升级，做题即时反馈+提示，另有测验与单元测试；视频为英文讲解配中文字幕/中文讲稿，练习题为中文。",
          points: [
            "免费：首页写明‘免费在线课程，讲解以及练习’‘对学生、教师和家庭永远免费’。",
            "第 1 阶段（函数、极限和连续）：站内进‘微分学 Unit 1 极限与连续’。",
            "第 2 阶段（一元函数微分学）：导数的定义视频（中文字幕）https://zh.khanacademy.org/math/differential-calculus/dc-diff-intro/dc-derivative-intro/v/calculus-derivatives-2-5-new-hd-version ；函数分析单元（中值定理、极值、单调、凹凸拐点）https://zh.khanacademy.org/math/differential-calculus/dc-analytic-app/dc-candidates-test 。",
            "第 3 阶段（一元函数积分学）：积分单元 https://zh.khanacademy.org/math/integral-calculus/ic-integration/ic-common-indefinite-integrals 。",
            "第 4 阶段（常微分方程）：站内进‘积分学·微分方程’。",
            "第 5 阶段（多元函数微分学）：站内进‘多变量微积分·偏导数’。",
            "第 6 阶段（二重积分）：双积分文章 https://zh.khanacademy.org/math/multivariable-calculus/integrating-multivariable-functions/double-integrals-a/a/double-integrals ，含‘自己试试！’练习。",
            "注意：从中国访问可能加载偏慢，视频流畅播放未实测。",
          ],
          fee: "免费",
          url: "https://zh.khanacademy.org/",
          source: "可汗学院（非营利）",
          startHint: "从‘微分学 Unit 1 极限与连续’开始（第 1 阶段）",
        }),
        TODAY,
      ),
    ).toBe(false);
  });

  test("P1 思政 verbatim survives", () => {
    expect(
      isLearningNotActionable(
        learnItem({
          title: "思想道德与法治 — 首都经济贸易大学",
          summaryZh:
            "首都经济贸易大学《思想道德与法治》：政治第 1 部分全覆盖（绪论＋6 章）；开课中 2026/09/15–2026/12/31，16 周，3万+ 人选课；2026-12-31 结课，之后能否回放未确认（2026-12-07 核实：页面全文没写‘回放’‘结课后’‘可回看’），适用年份 2026·往年参考。",
          points: [
            "政治第 1 部分全部：绪论＋6 章（人生真谛、远大理想、优良传统、价值要求、道德规范、法治思想，含宪法、法治思维、法律权利与义务），适用年份 2026·往年参考。",
            "不覆盖毛概、习概、二十大/四中全会精神、时事政治——那几部分见同栏另两门政治课。",
            "开课中：2026/09/15–2026/12/31，16 周，3万+ 人选课；2026-12-31 即结课，之后能否回放未确认（2026-12-07 核实：页面全文没写‘回放’‘结课后’‘可回看’）。",
            "介绍页免登录可看；点‘现在去学习’转到中国大学 MOOC 同课（第 15 次开课，进行至第 12 周/共 16 周），仍免登录可看；实际看课需点‘立即参加’，是否强制登录未确认（2026-12-07 核实）；中文授课。",
            "费用口径经课程页原文核实（2026-12-07）：课程页未写‘免费’二字，也未标价、无证书收费说法；智慧教育平台免费课程，学习免费；证书是否收费未说明。",
          ],
          fee: "智慧教育平台免费课程，学习免费；课程页未写‘免费’二字，也未标价",
          url: "https://higher.smartedu.cn/course/6a823489b44e493c76f69162",
          source: "国家高等教育智慧教育平台（爱课程）· 首都经济贸易大学",
          startHint: "从绪论开始",
        }),
        TODAY,
      ),
    ).toBe(false);
  });

  test("P2 毛概 verbatim survives", () => {
    expect(
      isLearningNotActionable(
        learnItem({
          title: "毛泽东思想和中国特色社会主义理论体系概论（秦永芳）— 桂林电子科技大学",
          summaryZh:
            "桂林电子科技大学《毛泽东思想和中国特色社会主义理论体系概论》（秦永芳）：政治第 2 部分全覆盖，另含第 3 部分习概早期章节；开课中 2026/10/12–2027/01/04，第 16 次开课，进行至第 9 周/共 12 周，2810 人参加；链接是 /learn/ 学习页，未登录打开转到 SPOC 课程介绍页、免登录可看（2026-12-07 核实），适用年份 2026·往年参考。",
          points: [
            "政治第 2 部分全部：绪论＋毛泽东思想、新民主主义革命、社会主义改造、社会主义道路初步探索、邓小平理论、「三个代表」、科学发展观；另含第 3 部分习概早期章节，适用年份 2026·往年参考。",
            "不覆盖思想道德与法治、二十大/四中全会最新精神、时事政治。",
            "注意：本链接是 /learn/ 学习页（非 /course/ 详情页），未登录打开转到 SPOC 课程介绍页，免登录可看（2026-12-07 核实）。",
            "开课中：2026年10月12日~2027年01月04日，第 16 次开课，进行至第 9 周/共 12 周，2810 人参加（2026-12-07 核实）。",
            "回放未确认：页面全文无‘回放’字样（2026-12-07 核实）。",
            "介绍页免登录可看；点封面‘播放’出现播放器但视频未实际播放（00:00/00:00 一直转圈），也未弹出登录要求，实际看课是否需要登录未确认（2026-12-07 核实）；中文授课。",
            "平台课程学习免费；课程页未写‘免费’二字，也未标价；证书只写成绩要求（60–84 分合格证书，85 分以上优秀证书），证书是否收费页面没写（2026-12-07 核实）。",
          ],
          fee: "平台课程学习免费；证书收费页面没写（2026-12-07 核实）",
          url: "https://www.icourse163.org/learn/GLIET-1206637827",
          source: "中国大学MOOC · 桂林电子科技大学",
          startHint: "从绪论开始",
        }),
        TODAY,
      ),
    ).toBe(false);
  });

  test("P3 习概 verbatim survives", () => {
    expect(
      isLearningNotActionable(
        learnItem({
          title: "习近平新时代中国特色社会主义思想概论 — 南京大学（与国防科技大学联合）",
          summaryZh:
            "南京大学《习近平新时代中国特色社会主义思想概论》（与国防科技大学联合）：政治第 3 部分全覆盖（导论＋17 章），是本轮唯一明确覆盖第 4 部分的候选——课程介绍原文写「将党的二十届三中全会、四中全会以及2025年中央经济工作会议精神全面融入教学内容」；开课中 2026/08/28–2026/12/31，第 2 次开课，进行至第 15 周/共 18 周，4159 人参加（2026-12-07 核实），适用年份 2026·往年参考。",
          points: [
            "政治第 3 部分全部：导论＋17 章（新时代、中国式现代化、党的全面领导、以人民为中心、全面深化改革开放、高质量发展、教育科技人才、全过程人民民主、依法治国、文化强国、民生、生态文明、国家安全、国防军队、「一国两制」、大国外交、全面从严治党），适用年份 2026·往年参考。",
            "同时是本轮唯一明确覆盖第 4 部分的候选：课程介绍原文写「将党的二十届三中全会、四中全会以及2025年中央经济工作会议精神全面融入教学内容」。",
            "不覆盖思想道德与法治、毛概前两篇、时事政治。",
            "开课中：2026年08月28日 ~ 2026年12月31日，第 2 次开课，进行至第 15 周/共 18 周，4159 人参加，4.9 分 195 条评价；链接 tid=1488209454 仍可正常打开，未过期失效（2026-12-07 核实）。",
            "回放未确认：页面全文无‘回放’字样（2026-12-07 核实）。",
            "课程页免登录可看；实际看课需点‘立即参加’，是否强制登录未确认（2026-12-07 核实）；中文授课。",
            "平台课程学习免费；课程页未写‘免费’二字；认证证书要付费，页面原文‘完成实名认证并支付后，系统将自动生成并发送电子版认证证书。电子版认证证书生成后不支持退费。’（2026-12-07 核实）。",
          ],
          fee: "平台课程学习免费，仅认证证书付费",
          url: "https://www.icourse163.org/course/NJU-1475080162?tid=1488209454",
          source: "中国大学MOOC · 南京大学（与国防科技大学联合）",
          startHint: "从导论开始",
        }),
        TODAY,
      ),
    ).toBe(false);
  });

  test("I2 东北石油大学计算机基础 verbatim survives", () => {
    expect(
      isLearningNotActionable(
        learnItem({
          title: "大学计算机基础 — 东北石油大学（吴雅娟等）",
          summaryZh:
            "东北石油大学《大学计算机基础》（吴雅娟等）：信息技术要点一、二、四、五、七有对应章节，要点三部分覆盖；不覆盖要点六信息安全；另有数据库、数据结构、Python 超纲内容；已结课 2026/03/26–2026/09/26（以学银在线页为准），1万+ 人选课，回放未确认（2026-12-07 核实）；版本较旧（Windows 7），适用年份 2026·往年参考。",
          points: [
            "要点一（计算机概述、信息的表示与运算、计算模型与计算原理、算法基础）、要点二（操作系统章：Windows 7 基本操作、文件和文件夹管理）全覆盖，适用年份 2026·往年参考。",
            "要点三部分覆盖（Office 实验和测验章）、要点四（计算机网络基础章）、要点五（多媒体应用技术章：多媒体基础知识＋Photoshop 基础与工具）、要点七（计算机前沿技术章：物联网、云计算、大数据、人工智能、区块链）。",
            "不覆盖要点六信息安全（大纲无专门章节）。",
            "超纲内容：数据库基础、数据结构、Python 程序设计——学信息技术时可跳过。",
            "已结课（2026/03/26–2026/09/26，以学银在线页为准；智慧教育平台页有一次刷新显示 2026/03/25–2026/09/25，相差一天），1万+ 人选课；回放未确认——点‘现在去学习’转到学银在线详情页（按钮显示‘已结束’），章节目录免登录可看，点‘1.1 计算机概述’后未出现视频播放器、也未跳转登录页，结课后实际能否看视频仍未确认（2026-12-07 核实）；版本较旧（Windows 7）。",
            "介绍和章节目录免登录可看；实际看视频是否需要注册登录未确认（2026-12-07 核实）；中文授课。",
            "费用口径经课程页原文核实（2026-12-07）：两页全文均无‘免费’字样，也未标价；智慧教育平台免费课程，学习免费；证书是否收费未说明。",
          ],
          fee: "智慧教育平台免费课程，学习免费；课程页未写‘免费’二字，也未标价",
          url: "https://www.chinaooc.com.cn/course/69caeff595df98bb2746a77f",
          source: "国家高等教育智慧教育平台（学银在线）· 东北石油大学",
          startHint: "从计算机概述章开始",
        }),
        TODAY,
      ),
    ).toBe(false);
  });

  test("bare 'free coaching' without the portal phrase survives", () => {
    expect(
      isLearningNotActionable(
        learnItem({
          title: "Free coaching for English learners",
          summaryZh: "Free one-to-one coaching to practise everyday English conversation, with weekly practice exercises.",
          points: ["每周一次免费辅导，练日常英语口语，配每周练习题。"],
        }),
        TODAY,
      ),
    ).toBe(false);
  });

  test("bare 'portal' without free coaching survives", () => {
    expect(
      isLearningNotActionable(
        learnItem({
          title: "Student portal open for applications",
          summaryZh:
            "The student portal is now open for applications for the new term; free English courses and practice exercises are available to start right away.",
          points: ["免费英语课程与练习题，可直接开始学习。"],
        }),
        TODAY,
      ),
    ).toBe(false);
  });
});
