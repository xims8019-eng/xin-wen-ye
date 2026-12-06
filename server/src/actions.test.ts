// Tests for the UK student-visa funds rise dedup (user decision, 2026-12-06):
// the rise effective 2026-11-30 pins once, on the standardmedia.co.ke item;
// the Workpermit.com retelling of the same rise must not pin alongside it.
// Fixtures below are verbatim excerpts (title / whatChanged / points /
// effectiveWhen / kind / pinned / url) from the real pools captured
// 2026-12-06: muse-overseas-pool-20261206.json (18 items, 8 pinned) and
// prod-overseas-pool-20261206.json (11 items, 7 pinned).
// Run: bun test server/src/actions.test.ts

import { describe, expect, test } from "bun:test";
import { isUkStudentVisaFundsEventText, normalizeOverseas } from "./actions.js";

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
