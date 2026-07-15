import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import "./styles.css";

const A4_WIDTH = 595.28;
const A4_HEIGHT = 841.89;
const MAX_FILE_SIZE = 40 * 1024 * 1024;
const ACCEPTED_TYPES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
]);

const OFFICIAL_FORMS = {
  common: [
    {
      title: "研究生院资助申请表",
      source: "Graduate School",
      version: "实时版本",
      access: "OnePass 登录",
      tone: "login",
      description: "进入 GS Platform 后依次选择 Application Forms → E. Others → CUHK Research Postgraduate Student Grants for Overseas Academic Activities。",
      actions: [
        ["登录 GS Platform", "https://www.gradsch.cuhk.edu.hk/pgstudent/"],
      ],
    },
    {
      title: "Notes for Applicants",
      source: "Graduate School",
      version: "2024 年 11 月",
      access: "公开 PDF",
      tone: "public",
      description: "申请、获批及报销说明；列明 300 字报告、Part V、正本收据、付款记录和登机牌等要求。",
      actions: [
        ["打开申请人须知", "https://www.arch.cuhk.edu.hk/storage/documents/7a1b6be0-29d2-48d8-86c5-88a4772ca139.pdf"],
      ],
    },
    {
      title: "Approval Form · Part V",
      source: "Graduate School",
      version: "按批准个案生成",
      access: "批准信随附",
      tone: "issued",
      description: "这不是公开空白表。获批后使用 Approval Letter 随附版本，完成 Part V 并签名，再加入打印包。",
      uploadTarget: "approval-form",
    },
    {
      title: "学生费用报销入口",
      source: "Finance Office",
      version: "实时版本",
      access: "CUHK 登录",
      tone: "login",
      description: "财务处面向学生的 Expense Reimbursement / Payment 入口；正式提交路径以批准信和所属 Division 指示为准。",
      actions: [
        ["打开财务处入口", "https://www.fno.cuhk.edu.hk/student/expense-reimbursement-payment-to-student/"],
      ],
    },
    {
      title: "Non-local Travelling Expenses 申请表",
      source: "Finance Office",
      version: "2026 年 5 月",
      access: "CUHK 登录 · PDF / Word",
      tone: "login",
      description: "非本地差旅财务资助 e-form 申请说明／表格。文件会转到 CUHK 登录；仅在 Division 或财务处明确要求时使用，并非所有研究生院资助个案都要填。",
      actions: [
        ["打开 PDF", "https://www.fno.cuhk.edu.hk/wp-content/uploads/stf/financial_guides/non-local_travelling/non-local_travelling_expenses_apply_form-e-form-submission.pdf"],
        ["打开 Word", "https://www.fno.cuhk.edu.hk/wp-content/uploads/stf/financial_guides/non-local_travelling/non-local_travelling_expenses_apply_form-e-form-submission.docx"],
        ["财务处表格页", "https://www.fno.cuhk.edu.hk/download-forms/payment-voucher/"],
      ],
    },
  ],
  statistics: {
    label: "统计学系 / Department of Statistics and Data Science",
    note: "系内 RPg Conference Grant 现行公开表格。指引要求先用尽研究生院资助，并在 Approval Letter 发出后 30 日内申请报销。",
    forms: [
      {
        title: "RPg Conference Grant · Application Form",
        source: "Department of Statistics and Data Science",
        version: "2026 年 6 月",
        access: "公开 PDF",
        tone: "public",
        description: "参加活动前提交的系内资助申请表。",
        actions: [["打开申请表", "https://www.sta.cuhk.edu.hk/wp-content/uploads/2026/06/RPg_conf_application_20260605.pdf"]],
      },
      {
        title: "RPg Conference Grant · Reimbursement Form",
        source: "Department of Statistics and Data Science",
        version: "2026 年 6 月",
        access: "公开 PDF",
        tone: "public",
        description: "填写个人、会议、银行账户和报销项目后签名；与批准信、票据、登机牌及付款记录一并提交。",
        actions: [["打开报销表", "https://www.sta.cuhk.edu.hk/wp-content/uploads/2026/06/RPg_Conf_Grant_Reimbursement-Form_2026.pdf"]],
        uploadTarget: "extra-documents",
      },
      {
        title: "RPg Conference Grant · Guidelines",
        source: "Department of Statistics and Data Science",
        version: "2025 年 11 月",
        access: "公开 PDF",
        tone: "public",
        description: "现行额度、申请条件、报销期限和随附材料清单。",
        actions: [
          ["打开现行指引", "https://www.sta.cuhk.edu.hk/wp-content/uploads/2025/11/RPg_Conf_Grant_guideline_2025-Nov.pdf"],
          ["查看系内官方页面", "https://www.sta.cuhk.edu.hk/programmes/post-awards-and-honours/"],
        ],
      },
    ],
  },
  physics: {
    label: "物理系 / Department of Physics",
    note: "物理系公开列出报销指引、Appendix I 报销申请表和样例，但文件本身受密码保护；网页不会绕过系内权限。",
    forms: [
      {
        title: "Appendix I · Request Form for Reimbursement",
        source: "Department of Physics",
        version: "系内现行版本",
        access: "系内密码",
        tone: "login",
        description: "从物理系报销指引页取得 Excel 表格；如没有密码，请联系 physics@cuhk.edu.hk。填妥后可加入材料包。",
        actions: [["前往物理系表格页", "https://wp.phy.cuhk.edu.hk/postgraduate-current-students/guidelines-of-reimbursement"]],
        uploadTarget: "extra-documents",
      },
      {
        title: "报销指引与填写样例",
        source: "Department of Physics",
        version: "系内现行版本",
        access: "系内密码",
        tone: "login",
        description: "页面同时提供海外学术活动报销提示、采购与报销指引，以及 Appendix II 填写样例。",
        actions: [["查看全部受限文件", "https://wp.phy.cuhk.edu.hk/postgraduate-current-students/guidelines-of-reimbursement"]],
      },
      {
        title: "Faculty of Science · PG Welcome Guide",
        source: "Faculty of Science",
        version: "2025–26",
        access: "公开 PDF",
        tone: "public",
        description: "第 9 页概述向导师／Division 核实、保存邀请或接收材料、正本收据、机票、酒店和登机牌等流程。",
        actions: [["打开理学院指南", "https://www.sci.cuhk.edu.hk/wp-content/uploads/sci-pg-welcome-guide.pdf"]],
      },
    ],
  },
  history: {
    label: "历史系 / Department of History",
    note: "历史系下载区把研究生院海外学术活动资助表列为 GS Platform 表格；目前未公开单独的系内报销空白表。",
    forms: [
      {
        title: "History Department · Download Area",
        source: "Department of History",
        version: "官方页面实时更新",
        access: "公开入口",
        tone: "public",
        description: "可核对系内研究生常用表格；研究生院资助申请表仍需登录 GS Platform 下载。",
        actions: [
          ["打开历史系下载区", "https://www.history.cuhk.edu.hk/en/study/download-area/"],
          ["登录 GS Platform", "https://www.gradsch.cuhk.edu.hk/pgstudent/"],
        ],
      },
    ],
  },
};

const materialDefinitions = [
  {
    id: "approval-form",
    title: "Approval Form · Part V",
    help: "使用 Approval Letter 随附版本，填写完整并签名。",
    level: "required",
    visible: () => true,
    required: () => true,
  },
  {
    id: "approval-letter",
    title: "研究生院批准信",
    help: "Graduate School Bursary Sub-Committee 发出的 Approval Letter。",
    level: "required",
    visible: () => true,
    required: () => true,
  },
  {
    id: "activity-report",
    title: "活动报告（不少于 300 字）",
    help: "可上传现成 PDF，也可在网页内撰写并自动排版。",
    level: "required",
    visible: () => true,
    required: () => true,
    report: true,
  },
  {
    id: "registration-receipt",
    title: "会议注册费收据／付款确认",
    help: "应能看清付款人、金额、币种、日期和会议名称。",
    level: "required",
    visible: (p) => p.claimRegistration,
    required: (p) => p.claimRegistration,
  },
  {
    id: "training-receipt",
    title: "培训费收据／付款确认",
    help: "适用于暑期学校、课程、工作坊等培训费用。",
    level: "required",
    visible: (p) => p.claimTraining,
    required: (p) => p.claimTraining,
  },
  {
    id: "transport-receipt",
    title: "往返交通票据与行程证明",
    help: "机票电子行程单、正式收据及实际付款证明；应为最便宜经济舱往返交通。",
    level: "required",
    visible: (p) => p.claimTransport,
    required: (p) => p.claimTransport,
  },
  {
    id: "boarding-pass",
    title: "登机牌／实际乘搭证明",
    help: "上传去程和回程登机牌；如并非乘坐飞机，可上传对应乘搭证明。",
    level: "required",
    visible: (p) => p.claimTransport && p.attendanceMode === "in-person",
    required: (p) => p.claimTransport && p.attendanceMode === "in-person",
  },
  {
    id: "bank-statement",
    title: "银行或信用卡账单",
    help: "只需显示对应交易；请遮盖与报销无关的账户和交易信息。",
    level: "required",
    visible: (p) => p.paymentMethod === "card" && hasAnyClaim(p),
    required: (p) => p.paymentMethod === "card" && hasAnyClaim(p),
  },
  {
    id: "other-receipts",
    title: "其他正式收据／发票",
    help: "上传计划申报的其他获批费用凭证。",
    level: "required",
    visible: (p) => p.claimOther,
    required: (p) => p.claimOther,
  },
  {
    id: "two-quotations",
    title: "两份经济舱往返交通报价",
    help: "属于活动前申请材料，保留在完整档案中便于核验。",
    level: "recommended",
    visible: (p) => p.claimTransport,
    required: () => false,
  },
  {
    id: "conference-pamphlet",
    title: "会议手册／会议网页",
    help: "应能识别会议名称、举办日期和地点。",
    level: "recommended",
    visible: (p) => p.activityType === "conference",
    required: () => false,
  },
  {
    id: "acceptance-materials",
    title: "论文摘要与接收通知",
    help: "包括获接收摘要、主办方接收邮件及报告人身份信息。",
    level: "recommended",
    visible: (p) => p.activityType === "conference",
    required: () => false,
  },
  {
    id: "activity-plan",
    title: "邀请函与详细活动计划",
    help: "包括接待机构／学者邀请函、论文题目及研究计划。",
    level: "recommended",
    visible: (p) => p.activityType === "academic",
    required: () => false,
  },
  {
    id: "other-funding",
    title: "其他资助通知／分摊说明",
    help: "列明由其他来源承担的项目，避免同一费用重复报销。",
    level: "required",
    visible: (p) => p.otherSupport === "yes",
    required: (p) => p.otherSupport === "yes",
  },
  {
    id: "extra-documents",
    title: "院系报销表／其他补充材料",
    help: "已填妥的系内 Reimbursement Form，以及 Graduate Division、院系或项目经费要求的其他文件。",
    level: "optional",
    visible: () => true,
    required: () => false,
  },
];

const defaultProfile = {
  name: "",
  studentId: "",
  division: "",
  programme: "PhD",
  activityType: "conference",
  attendanceMode: "in-person",
  eventName: "",
  eventLocation: "",
  startDate: "",
  endDate: "",
  paymentMethod: "card",
  otherSupport: "no",
  claimRegistration: true,
  claimTransport: true,
  claimTraining: false,
  claimOther: false,
  formDepartment: "statistics",
};

const state = {
  profile: loadProfile(),
  files: Object.fromEntries(materialDefinitions.map((item) => [item.id, []])),
  reportText: "",
  pdfUrl: null,
  pdfBlob: null,
  generating: false,
};

const app = document.querySelector("#app");

app.innerHTML = `
  <header class="topbar">
    <div class="topbar-inner">
      <div class="brand">
        <span class="brand-mark">CU</span>
        <span>报销材料装订器<small>Reimbursement print pack</small></span>
      </div>
      <span class="privacy-pill">文件仅在当前浏览器处理</span>
    </div>
  </header>

  <main>
    <section class="hero">
      <div>
        <span class="eyebrow">CUHK RPg academic activities</span>
        <h1>把零散材料，<br />装成一份 PDF。</h1>
        <p class="hero-copy">按研究生院报销逻辑收集批准信、Part V、票据、账单、登机牌和活动报告，自动查缺、排序并统一成 A4 打印文件。</p>
      </div>
      <div class="hero-note">
        <strong>本地优先，不上传文件</strong>
        所有合并和排版都在浏览器完成。刷新页面后，出于隐私考虑，上传的文件不会被保留。
      </div>
    </section>

    <section class="workspace">
      <div class="main-column">
        <section class="panel" id="profile-panel">
          <div class="panel-head">
            <div>
              <span class="step-tag">01</span>
              <h2>报销人与活动</h2>
              <p class="panel-subtitle">这些信息会出现在 PDF 封面和材料目录中。</p>
            </div>
          </div>
          <div class="panel-body">
            <div class="form-grid" id="profile-form"></div>
          </div>
        </section>

        <section class="panel" id="claim-panel">
          <div class="panel-head">
            <div>
              <span class="step-tag">02</span>
              <h2>这次申报哪些费用</h2>
              <p class="panel-subtitle">勾选后，系统只显示这次真正需要的材料。</p>
            </div>
          </div>
          <div class="panel-body">
            <div class="check-grid" id="claim-options"></div>
          </div>
        </section>

        <section class="panel" id="forms-panel">
          <div class="panel-head forms-panel-head">
            <div>
              <span class="step-tag">03</span>
              <h2>CUHK 官方表格库</h2>
              <p class="panel-subtitle">按来源和权限取得当前表格；填妥后再上传到材料包。官方链接核对于 2026-07-15。</p>
            </div>
            <div class="library-filter">
              <label for="form-department">院系表格</label>
              <select id="form-department">
                <option value="statistics">统计学系</option>
                <option value="physics">物理系</option>
                <option value="history">历史系</option>
              </select>
            </div>
          </div>
          <div class="panel-body official-library" id="official-library"></div>
        </section>

        <section class="panel" id="materials-panel">
          <div class="panel-head">
            <div>
              <span class="step-tag">04</span>
              <h2>收集与排序材料</h2>
              <p class="panel-subtitle">支持 PDF、JPG、PNG、WebP；同一项目可以上传多个文件并调整顺序。</p>
            </div>
          </div>
          <div class="panel-body">
            <div class="materials-list" id="materials-list"></div>
          </div>
        </section>

        <section class="panel preview-panel" id="preview-panel">
          <div class="panel-head">
            <div>
              <span class="step-tag">05</span>
              <h2>打印预览</h2>
              <p class="panel-subtitle">已统一为 A4。打印时建议选择“双面关闭、适合页面”。</p>
            </div>
            <div class="preview-actions">
              <a class="secondary-button" id="download-link" href="#">下载 PDF</a>
            </div>
          </div>
          <div class="preview-wrap"><iframe id="pdf-preview" title="报销材料 PDF 预览"></iframe></div>
        </section>
      </div>

      <aside class="sidebar">
        <section class="summary-card">
          <div class="summary-kicker">Pack readiness</div>
          <div class="progress-row">
            <div class="progress-ring" id="progress-ring"><strong id="progress-percent">0%</strong></div>
            <div class="progress-copy">
              <strong id="progress-title">等待材料</strong>
              <span id="progress-detail">尚未完成必要材料</span>
            </div>
          </div>
          <ul class="missing-list" id="missing-list"></ul>
          <button class="primary-button" id="generate-button">生成完整 PDF</button>
          <button class="print-button" id="print-button" disabled>打开打印窗口</button>
          <p class="summary-note">生成前会检查必要材料；建议打印前再与所属 Division 核对一次。</p>
        </section>
        <section class="policy-card">
          <h3>规则版本提醒</h3>
          <p>公开申请人须知版本为 2024 年 11 月；院系表格可能单独更新。提交前请再次检查 <a href="https://www.gradsch.cuhk.edu.hk/pgstudent/" target="_blank" rel="noopener noreferrer">GS Platform</a>、财务处和所属 Division 通知。</p>
        </section>
      </aside>
    </section>
  </main>

  <footer>
    <div class="footer-inner">
      <p>本工具不是香港中文大学官方系统，不会替代审核或自动向 CUHK 提交资料。纸质正本、签名和邮寄要求仍须按批准信及财务处指示办理。</p>
      <span>Prototype · local browser processing</span>
    </div>
  </footer>

  <div class="toast" id="toast" role="status" aria-live="polite"></div>
`;

const profileForm = document.querySelector("#profile-form");
const claimOptions = document.querySelector("#claim-options");
const officialLibrary = document.querySelector("#official-library");
const materialsList = document.querySelector("#materials-list");
const generateButton = document.querySelector("#generate-button");
const printButton = document.querySelector("#print-button");

renderProfileForm();
renderClaimOptions();
renderOfficialForms();
renderMaterials();
updateSummary();
bindStaticEvents();

if (new URLSearchParams(window.location.search).get("demo") === "1") {
  loadDemoData();
}

function hasAnyClaim(profile) {
  return profile.claimRegistration || profile.claimTransport || profile.claimTraining || profile.claimOther;
}

function loadProfile() {
  try {
    const stored = JSON.parse(localStorage.getItem("cuhk-reimbursement-profile") || "null");
    return { ...defaultProfile, ...(stored || {}) };
  } catch {
    return { ...defaultProfile };
  }
}

function saveProfile() {
  localStorage.setItem("cuhk-reimbursement-profile", JSON.stringify(state.profile));
}

function renderProfileForm() {
  const p = state.profile;
  profileForm.innerHTML = `
    ${textField("name", "姓名（英文）", p.name, "CHAN Tai Man", true)}
    ${textField("studentId", "学生编号", p.studentId, "10 位 Student ID", true)}
    ${textField("division", "Graduate Division", p.division, "例如 Architecture / Statistics")}
    <div class="field">
      <label for="programme">研究课程</label>
      <select id="programme" data-profile="programme">
        <option value="PhD" ${p.programme === "PhD" ? "selected" : ""}>Research Doctoral / PhD</option>
        <option value="MPhil" ${p.programme === "MPhil" ? "selected" : ""}>Research Master’s / MPhil</option>
      </select>
    </div>
    <div class="field">
      <label for="activityType">活动类型</label>
      <select id="activityType" data-profile="activityType">
        <option value="conference" ${p.activityType === "conference" ? "selected" : ""}>学术会议</option>
        <option value="academic" ${p.activityType === "academic" ? "selected" : ""}>其他学术活动／培训</option>
      </select>
    </div>
    <div class="field">
      <label for="attendanceMode">参加方式</label>
      <select id="attendanceMode" data-profile="attendanceMode">
        <option value="in-person" ${p.attendanceMode === "in-person" ? "selected" : ""}>线下参加</option>
        <option value="virtual" ${p.attendanceMode === "virtual" ? "selected" : ""}>线上参加</option>
      </select>
    </div>
    ${textField("eventName", "会议／活动名称", p.eventName, "填写正式全名", true, true)}
    ${textField("eventLocation", "举办城市／地点", p.eventLocation, "线上活动可填写 Online")}
    <div class="field">
      <label for="startDate">开始日期</label>
      <input id="startDate" type="date" data-profile="startDate" value="${escapeHtml(p.startDate)}" />
    </div>
    <div class="field">
      <label for="endDate">结束日期</label>
      <input id="endDate" type="date" data-profile="endDate" value="${escapeHtml(p.endDate)}" />
    </div>
    <div class="field">
      <label for="paymentMethod">付款证明方式</label>
      <select id="paymentMethod" data-profile="paymentMethod">
        <option value="card" ${p.paymentMethod === "card" ? "selected" : ""}>信用卡／银行卡／网上付款</option>
        <option value="cash" ${p.paymentMethod === "cash" ? "selected" : ""}>现金或收据已显示付款</option>
      </select>
    </div>
    <div class="field">
      <label for="otherSupport">是否获得其他资助</label>
      <select id="otherSupport" data-profile="otherSupport">
        <option value="no" ${p.otherSupport === "no" ? "selected" : ""}>否</option>
        <option value="yes" ${p.otherSupport === "yes" ? "selected" : ""}>是，需要说明分摊</option>
      </select>
    </div>
  `;

  profileForm.querySelectorAll("[data-profile]").forEach((element) => {
    element.addEventListener("input", handleProfileInput);
    element.addEventListener("change", handleProfileInput);
  });
}

function textField(key, label, value, placeholder, required = false, full = false) {
  return `
    <div class="field ${full ? "full" : ""}">
      <label for="${key}">${label}${required ? ' <span class="required-dot">*</span>' : ""}</label>
      <input id="${key}" type="text" data-profile="${key}" value="${escapeHtml(value)}" placeholder="${placeholder}" />
    </div>
  `;
}

function renderOfficialForms() {
  const departmentKey = OFFICIAL_FORMS[state.profile.formDepartment] ? state.profile.formDepartment : "statistics";
  const department = OFFICIAL_FORMS[departmentKey];
  state.profile.formDepartment = departmentKey;
  document.querySelector("#form-department").value = departmentKey;

  officialLibrary.innerHTML = `
    ${formAccordion({
      id: "university-forms",
      kicker: "UNIVERSITY-WIDE",
      title: "研究生院与财务处",
      note: OFFICIAL_FORMS.common.length + " 项 · 申请、批准与财务入口",
      forms: OFFICIAL_FORMS.common,
    })}
    ${formAccordion({
      id: "department-forms",
      kicker: "DEPARTMENT / DIVISION",
      title: department.label,
      note: `${department.forms.length} 项 · ${department.note}`,
      forms: department.forms,
    })}
    <p class="library-disclaimer">GS 申请表需登录取得，Part V 随批准信发出；保留官方入口可避免误用旧版本。</p>
  `;

  officialLibrary.querySelectorAll("[data-upload-target]").forEach((button) => {
    button.addEventListener("click", () => {
      const targetId = button.dataset.uploadTarget;
      const target = document.querySelector(`#material-${targetId}`);
      target?.scrollIntoView({ behavior: "smooth", block: "center" });
      window.setTimeout(() => document.querySelector(`#upload-${targetId}`)?.click(), 450);
    });
  });
}

function formAccordion({ id, kicker, title, note, forms }) {
  return `
    <details class="library-accordion" id="${id}">
      <summary>
        <span class="accordion-icon">${id === "university-forms" ? "CU" : "GD"}</span>
        <div>
          <span class="library-kicker">${kicker}</span>
          <strong>${escapeHtml(title)}</strong>
          <span class="accordion-note">${escapeHtml(note)}</span>
        </div>
        <span class="accordion-count">${forms.length} 项</span>
        <span class="accordion-chevron" aria-hidden="true"></span>
      </summary>
      <div class="accordion-body">${forms.map(officialFormRow).join("")}</div>
    </details>
  `;
}

function officialFormRow(form) {
  const links = (form.actions || []).map(([label, href], index) => `
    <a class="form-action ${index === 0 ? "primary" : ""}" href="${href}" target="_blank" rel="noopener noreferrer">${escapeHtml(label)} <span aria-hidden="true">↗</span></a>
  `).join("");
  const upload = form.uploadTarget
    ? `<button class="form-action upload" type="button" data-upload-target="${form.uploadTarget}">上传已填版本</button>`
    : "";

  return `
    <article class="official-form-row">
      <div class="form-row-copy">
        <div class="form-row-title">
          <h4>${escapeHtml(form.title)}</h4>
          <span class="access-badge ${form.tone}">${escapeHtml(form.access)}</span>
        </div>
        <div class="form-row-meta">
          <span>${escapeHtml(form.source)}</span>
          <span>${escapeHtml(form.version)}</span>
        </div>
        <p>${escapeHtml(form.description)}</p>
      </div>
      <div class="form-actions">${links}${upload}</div>
    </article>
  `;
}

function handleProfileInput(event) {
  const key = event.currentTarget.dataset.profile;
  state.profile[key] = event.currentTarget.value;
  saveProfile();
  if (["activityType", "attendanceMode", "paymentMethod", "otherSupport"].includes(key)) {
    renderMaterials();
  }
  updateSummary();
  invalidatePdf();
}

function renderClaimOptions() {
  const options = [
    ["claimRegistration", "会议注册费", "Registration fee / virtual conference fee"],
    ["claimTransport", "城际往返交通", "机票或香港至活动城市的同等交通"],
    ["claimTraining", "培训或课程费", "Summer school、课程、workshop 等"],
    ["claimOther", "其他获批费用", "仅加入 Approval Letter 明确批准的项目"],
  ];
  claimOptions.innerHTML = options.map(([key, title, note]) => `
    <label class="check-card">
      <input type="checkbox" data-claim="${key}" ${state.profile[key] ? "checked" : ""} />
      <span><strong>${title}</strong><span>${note}</span></span>
    </label>
  `).join("");

  claimOptions.querySelectorAll("[data-claim]").forEach((input) => {
    input.addEventListener("change", (event) => {
      state.profile[event.currentTarget.dataset.claim] = event.currentTarget.checked;
      saveProfile();
      renderMaterials();
      updateSummary();
      invalidatePdf();
    });
  });
}

function visibleSections() {
  return materialDefinitions.filter((section) => section.visible(state.profile));
}

function sectionHasContent(section) {
  if (state.files[section.id].length > 0) return true;
  if (section.report && reportWordCount(state.reportText) >= 300) return true;
  return false;
}

function sectionState(section) {
  if (sectionHasContent(section)) return "done";
  if (section.required(state.profile)) return "missing";
  return "pending";
}

function renderMaterials() {
  const sections = visibleSections();
  materialsList.innerHTML = sections.map((section, index) => materialCard(section, index)).join("");
  bindMaterialEvents();
}

function materialCard(section, index) {
  const files = state.files[section.id];
  const currentState = sectionState(section);
  const badgeLabel = section.level === "required" ? "必要" : section.level === "recommended" ? "建议保留" : "可选";
  const fileRows = files.map((file, fileIndex) => `
    <div class="file-row">
      <div>
        <div class="file-name" title="${escapeHtml(file.name)}">${escapeHtml(file.name)}</div>
        <div class="file-meta">${formatBytes(file.size)} · ${file.type === "application/pdf" ? "PDF" : "图片"}</div>
      </div>
      <div class="file-actions">
        <button class="file-action" data-file-action="up" data-section="${section.id}" data-index="${fileIndex}" ${fileIndex === 0 ? "disabled" : ""} aria-label="上移">↑</button>
        <button class="file-action" data-file-action="down" data-section="${section.id}" data-index="${fileIndex}" ${fileIndex === files.length - 1 ? "disabled" : ""} aria-label="下移">↓</button>
        <button class="file-action remove" data-file-action="remove" data-section="${section.id}" data-index="${fileIndex}" aria-label="移除">×</button>
      </div>
    </div>
  `).join("");

  const reportComposer = section.report ? `
    <div class="report-composer">
      <div class="report-toolbar">
        <span>直接撰写报告（与上传 PDF 二选一）</span>
        <span class="report-count ${reportWordCount(state.reportText) >= 300 ? "ok" : "short"}" id="report-count">${reportWordCount(state.reportText)} / 300 字词</span>
      </div>
      <textarea id="report-text" placeholder="说明活动内容、参与情况、学术收获，以及活动与研究课题的关系……">${escapeHtml(state.reportText)}</textarea>
    </div>
  ` : "";

  return `
    <article class="material-card" id="material-${section.id}" data-state="${currentState}">
      <div class="material-main">
        <div class="material-index">${String(index + 1).padStart(2, "0")}</div>
        <div>
          <div class="material-title-row">
            <h3 class="material-title">${section.title}</h3>
            <span class="badge ${section.level}">${badgeLabel}</span>
            ${currentState === "done" ? '<span class="badge complete">已加入</span>' : ""}
          </div>
          <p class="material-help">${section.help}</p>
        </div>
        <label class="upload-button" for="upload-${section.id}">选择文件</label>
        <input hidden id="upload-${section.id}" data-upload="${section.id}" type="file" accept="application/pdf,image/jpeg,image/png,image/webp" multiple />
      </div>
      ${files.length ? `<div class="file-list">${fileRows}</div>` : ""}
      ${reportComposer}
    </article>
  `;
}

function bindMaterialEvents() {
  materialsList.querySelectorAll("[data-upload]").forEach((input) => {
    input.addEventListener("change", handleFilesAdded);
  });

  materialsList.querySelectorAll("[data-file-action]").forEach((button) => {
    button.addEventListener("click", handleFileAction);
  });

  const reportText = document.querySelector("#report-text");
  if (reportText) {
    reportText.addEventListener("input", (event) => {
      state.reportText = event.currentTarget.value;
      const count = reportWordCount(state.reportText);
      const counter = document.querySelector("#report-count");
      counter.textContent = `${count} / 300 字词`;
      counter.className = `report-count ${count >= 300 ? "ok" : "short"}`;
      const section = materialDefinitions.find((item) => item.id === "activity-report");
      const card = document.querySelector("#material-activity-report");
      card.dataset.state = sectionState(section);
      updateSummary();
      invalidatePdf();
    });
  }
}

function handleFilesAdded(event) {
  const sectionId = event.currentTarget.dataset.upload;
  const incoming = Array.from(event.currentTarget.files || []);
  const valid = [];
  const problems = [];

  for (const file of incoming) {
    if (!ACCEPTED_TYPES.has(file.type)) {
      problems.push(`${file.name}：格式不支持`);
    } else if (file.size > MAX_FILE_SIZE) {
      problems.push(`${file.name}：超过 40 MB`);
    } else {
      valid.push(file);
    }
  }

  state.files[sectionId].push(...valid);
  renderMaterials();
  updateSummary();
  invalidatePdf();
  if (valid.length) showToast(`已加入 ${valid.length} 个文件。`);
  if (problems.length) showToast(problems.join("；"), true);
}

function handleFileAction(event) {
  const { fileAction, section } = event.currentTarget.dataset;
  const index = Number(event.currentTarget.dataset.index);
  const files = state.files[section];
  if (fileAction === "remove") files.splice(index, 1);
  if (fileAction === "up" && index > 0) [files[index - 1], files[index]] = [files[index], files[index - 1]];
  if (fileAction === "down" && index < files.length - 1) [files[index + 1], files[index]] = [files[index], files[index + 1]];
  renderMaterials();
  updateSummary();
  invalidatePdf();
}

function requiredSections() {
  return visibleSections().filter((section) => section.required(state.profile));
}

function missingSections() {
  return requiredSections().filter((section) => !sectionHasContent(section));
}

function missingProfileFields() {
  const fields = [
    ["name", "姓名"],
    ["studentId", "学生编号"],
    ["eventName", "会议／活动名称"],
  ];
  return fields.filter(([key]) => !String(state.profile[key] || "").trim()).map(([, label]) => label);
}

function updateSummary() {
  const required = requiredSections();
  const completed = required.filter(sectionHasContent).length;
  const profileMissing = missingProfileFields();
  const total = required.length + 3;
  const done = completed + (3 - profileMissing.length);
  const percent = total ? Math.round((done / total) * 100) : 0;
  const missing = missingSections();

  document.querySelector("#progress-ring").style.setProperty("--progress", `${percent * 3.6}deg`);
  document.querySelector("#progress-percent").textContent = `${percent}%`;
  document.querySelector("#progress-title").textContent = percent === 100 ? "材料已齐" : percent >= 60 ? "快完成了" : "正在收集";
  document.querySelector("#progress-detail").textContent = `${completed}/${required.length} 项必要材料已加入`;

  const list = document.querySelector("#missing-list");
  const entries = [
    ...profileMissing.map((label) => `补充${label}`),
    ...missing.map((section) => section.title),
  ];
  list.innerHTML = entries.length
    ? entries.slice(0, 6).map((item) => `<li>${escapeHtml(item)}</li>`).join("") + (entries.length > 6 ? `<li>另有 ${entries.length - 6} 项</li>` : "")
    : '<li class="all-good">必要信息和材料已齐，可以生成</li>';
}

function bindStaticEvents() {
  generateButton.addEventListener("click", generatePdf);
  printButton.addEventListener("click", openPrintWindow);
  document.querySelector("#form-department").addEventListener("change", (event) => {
    state.profile.formDepartment = event.currentTarget.value;
    saveProfile();
    renderOfficialForms();
  });
}

async function loadDemoData() {
  state.profile = {
    ...defaultProfile,
    name: "CHAN Tai Man",
    studentId: "1155000000",
    division: "Demo Graduate Division",
    eventName: "International Conference on Responsible Research 2026",
    eventLocation: "Singapore",
    startDate: "2026-06-10",
    endDate: "2026-06-13",
    formDepartment: "statistics",
  };
  state.reportText = "本次学术会议围绕负责任研究、数据管理与跨学科合作展开。我在会议期间汇报了正在进行的博士研究，并与来自不同大学的研究人员讨论研究设计、数据质量、可重复性以及后续合作机会。通过主旨演讲、专题分组和海报交流，我进一步理解了当前领域的主要研究方向，也收到了关于样本设计、方法验证和结果表达的具体建议。".repeat(4);

  const samplePdf = await PDFDocument.create();
  const font = await samplePdf.embedFont(StandardFonts.Helvetica);
  const page = samplePdf.addPage([A4_WIDTH, A4_HEIGHT]);
  page.drawText("DEMO SUPPORTING DOCUMENT", { x: 90, y: 720, size: 24, font, color: rgb(0.08, 0.28, 0.23) });
  page.drawText("This file contains no personal or financial data.", { x: 90, y: 680, size: 13, font });
  const pdfBytes = await samplePdf.save();

  const imageCanvas = document.createElement("canvas");
  imageCanvas.width = 1200;
  imageCanvas.height = 760;
  const ctx = imageCanvas.getContext("2d");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, imageCanvas.width, imageCanvas.height);
  ctx.strokeStyle = "#16483a";
  ctx.lineWidth = 8;
  ctx.strokeRect(28, 28, imageCanvas.width - 56, imageCanvas.height - 56);
  ctx.fillStyle = "#16483a";
  ctx.font = "700 54px sans-serif";
  ctx.fillText("DEMO RECEIPT", 80, 130);
  ctx.fillStyle = "#303a36";
  ctx.font = "400 30px sans-serif";
  ctx.fillText("Reference: TEST-2026-001", 80, 220);
  ctx.fillText("Amount: HKD 1,000.00", 80, 280);
  ctx.fillText("For browser verification only", 80, 340);
  const imageBytes = await canvasToBytes(imageCanvas, "image/png");

  const makePdf = (name) => new File([pdfBytes], name, { type: "application/pdf" });
  const makeImage = (name) => new File([imageBytes], name, { type: "image/png" });
  state.files["approval-form"] = [makePdf("01_approval-form-part-v.pdf")];
  state.files["approval-letter"] = [makePdf("02_graduate-school-approval-letter.pdf")];
  state.files["registration-receipt"] = [makeImage("03_registration-receipt.png")];
  state.files["transport-receipt"] = [makePdf("04_return-air-ticket-and-receipt.pdf")];
  state.files["boarding-pass"] = [makeImage("05_boarding-passes.png")];
  state.files["bank-statement"] = [makeImage("06_redacted-bank-transaction.png")];

  saveProfile();
  renderProfileForm();
  renderClaimOptions();
  renderOfficialForms();
  renderMaterials();
  updateSummary();
  document.body.dataset.demoLoaded = "true";
}

async function generatePdf() {
  if (state.generating) return;
  const profileMissing = missingProfileFields();
  const materialsMissing = missingSections();
  if (profileMissing.length || materialsMissing.length) {
    const firstMissingId = materialsMissing[0]?.id;
    const target = firstMissingId ? document.querySelector(`#material-${firstMissingId}`) : document.querySelector("#profile-panel");
    target?.scrollIntoView({ behavior: "smooth", block: "center" });
    showToast(`还缺 ${profileMissing.length + materialsMissing.length} 项必要信息或材料。`, true);
    return;
  }

  state.generating = true;
  generateButton.disabled = true;
  generateButton.innerHTML = '<span class="spinner"></span>正在排版与合并';

  try {
    const output = await PDFDocument.create();
    await addCanvasPage(output, drawCover());
    await addCanvasPage(output, drawChecklist());

    for (const section of visibleSections()) {
      if (section.report && reportWordCount(state.reportText) >= 300) {
        const reportPages = drawReportPages(state.reportText);
        for (const reportCanvas of reportPages) await addCanvasPage(output, reportCanvas);
      }
      for (const file of state.files[section.id]) {
        await appendFile(output, file, section.title);
      }
    }

    const pageNumberFont = await output.embedFont(StandardFonts.Helvetica);
    output.getPages().forEach((page, index) => {
      const label = `${index + 1} / ${output.getPageCount()}`;
      page.drawText(label, {
        x: A4_WIDTH - 48,
        y: 12,
        size: 7,
        font: pageNumberFont,
        color: rgb(0.42, 0.46, 0.44),
      });
    });

    const bytes = await output.save();
    state.pdfBlob = new Blob([bytes], { type: "application/pdf" });
    if (state.pdfUrl) URL.revokeObjectURL(state.pdfUrl);
    state.pdfUrl = URL.createObjectURL(state.pdfBlob);

    const previewPanel = document.querySelector("#preview-panel");
    document.querySelector("#pdf-preview").src = state.pdfUrl;
    const download = document.querySelector("#download-link");
    download.href = state.pdfUrl;
    download.download = makePdfFilename();
    previewPanel.classList.add("visible");
    printButton.disabled = false;
    previewPanel.scrollIntoView({ behavior: "smooth", block: "start" });
    showToast("完整 PDF 已生成，可以预览、下载或打印。 ");
  } catch (error) {
    console.error(error);
    const message = String(error?.message || error);
    const hint = /encrypt|password/i.test(message)
      ? "发现密码保护的 PDF，请先解除密码后重新上传。"
      : "PDF 生成失败；请检查上传文件是否损坏或格式是否正确。";
    showToast(hint, true);
  } finally {
    state.generating = false;
    generateButton.disabled = false;
    generateButton.textContent = "重新生成完整 PDF";
  }
}

async function appendFile(output, file, sectionTitle) {
  const headerCanvas = drawAttachmentHeader(sectionTitle, file.name);
  const headerBytes = await canvasToBytes(headerCanvas, "image/png");
  const headerImage = await output.embedPng(headerBytes);

  if (file.type === "application/pdf") {
    const bytes = new Uint8Array(await file.arrayBuffer());
    const pages = await output.embedPdf(bytes);
    for (const embedded of pages) addEmbeddedPage(output, embedded, headerImage);
    return;
  }

  const normalized = await normalizeImage(file);
  const image = normalized.type === "image/png"
    ? await output.embedPng(normalized.bytes)
    : await output.embedJpg(normalized.bytes);
  addEmbeddedImagePage(output, image, headerImage);
}

function addEmbeddedPage(output, embeddedPage, headerImage) {
  const page = output.addPage([A4_WIDTH, A4_HEIGHT]);
  page.drawImage(headerImage, { x: 24, y: A4_HEIGHT - 55, width: A4_WIDTH - 48, height: 36 });
  const availableWidth = A4_WIDTH - 48;
  const availableHeight = A4_HEIGHT - 92;
  const scale = Math.min(availableWidth / embeddedPage.width, availableHeight / embeddedPage.height);
  const width = embeddedPage.width * scale;
  const height = embeddedPage.height * scale;
  page.drawPage(embeddedPage, {
    x: (A4_WIDTH - width) / 2,
    y: 25 + (availableHeight - height) / 2,
    width,
    height,
  });
}

function addEmbeddedImagePage(output, image, headerImage) {
  const page = output.addPage([A4_WIDTH, A4_HEIGHT]);
  page.drawImage(headerImage, { x: 24, y: A4_HEIGHT - 55, width: A4_WIDTH - 48, height: 36 });
  const availableWidth = A4_WIDTH - 48;
  const availableHeight = A4_HEIGHT - 92;
  const scale = Math.min(availableWidth / image.width, availableHeight / image.height);
  const width = image.width * scale;
  const height = image.height * scale;
  page.drawImage(image, {
    x: (A4_WIDTH - width) / 2,
    y: 25 + (availableHeight - height) / 2,
    width,
    height,
  });
}

async function normalizeImage(file) {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const maxDimension = 3000;
  const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d", { alpha: file.type === "image/png" || file.type === "image/webp" });
  if (file.type === "image/jpeg") {
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const targetType = file.type === "image/jpeg" ? "image/jpeg" : "image/png";
  return { bytes: await canvasToBytes(canvas, targetType, 0.93), type: targetType };
}

function drawCover() {
  const canvas = createA4Canvas();
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fffefb";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#16483a";
  ctx.fillRect(0, 0, canvas.width, 150);
  ctx.fillStyle = "#d8f06d";
  ctx.fillRect(86, 112, 160, 8);

  ctx.fillStyle = "#16483a";
  ctx.font = '800 30px "PingFang SC", sans-serif';
  ctx.fillText("CUHK · REIMBURSEMENT PRINT PACK", 88, 245);
  ctx.font = '850 78px "PingFang SC", sans-serif';
  ctx.fillText("学术活动报销材料", 88, 355);
  ctx.fillText("完整装订包", 88, 450);

  ctx.fillStyle = "#65736d";
  ctx.font = '400 27px "PingFang SC", sans-serif';
  wrapCanvasText(ctx, "Research Postgraduate Student Grant for Overseas Academic Activities", 88, 510, 1000, 42);

  const p = state.profile;
  const rows = [
    ["申请人", p.name || "—"],
    ["学生编号", p.studentId || "—"],
    ["Graduate Division", p.division || "—"],
    ["课程", p.programme],
    ["会议／活动", p.eventName || "—"],
    ["地点", p.eventLocation || (p.attendanceMode === "virtual" ? "Online" : "—")],
    ["日期", formatDateRange(p.startDate, p.endDate)],
    ["参加方式", p.attendanceMode === "virtual" ? "线上参加" : "线下参加"],
  ];

  let y = 660;
  for (const [label, value] of rows) {
    ctx.fillStyle = "#7a8580";
    ctx.font = '700 22px "PingFang SC", sans-serif';
    ctx.fillText(label, 92, y);
    ctx.fillStyle = "#17211d";
    ctx.font = '600 27px "PingFang SC", sans-serif';
    wrapCanvasText(ctx, String(value), 355, y, 790, 36, 2);
    ctx.strokeStyle = "#e0e3dc";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(88, y + 24);
    ctx.lineTo(1150, y + 24);
    ctx.stroke();
    y += 105;
  }

  ctx.fillStyle = "#eef2eb";
  roundRect(ctx, 88, 1510, 1064, 116, 18);
  ctx.fillStyle = "#16483a";
  ctx.font = '750 22px "PingFang SC", sans-serif';
  ctx.fillText("打印提示", 118, 1554);
  ctx.fillStyle = "#596660";
  ctx.font = '400 19px "PingFang SC", sans-serif';
  ctx.fillText("A4 · 建议单面打印 · 原始收据及签名要求以批准信和财务处指示为准", 118, 1592);
  return canvas;
}

function drawChecklist() {
  const canvas = createA4Canvas();
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fffefb";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#16483a";
  ctx.font = '850 54px "PingFang SC", sans-serif';
  ctx.fillText("材料目录与完整性检查", 82, 122);
  ctx.fillStyle = "#68736e";
  ctx.font = '400 21px "PingFang SC", sans-serif';
  ctx.fillText(`生成时间：${new Date().toLocaleString("zh-CN", { hour12: false })}`, 84, 166);

  const sections = visibleSections();
  let y = 232;
  sections.forEach((section, index) => {
    const hasContent = sectionHasContent(section);
    const required = section.required(state.profile);
    ctx.fillStyle = index % 2 === 0 ? "#f5f6f1" : "#fffefb";
    roundRect(ctx, 76, y - 35, 1088, 67, 12);

    ctx.fillStyle = hasContent ? "#2e8a58" : required ? "#b45e35" : "#98a09c";
    ctx.beginPath();
    ctx.arc(109, y - 2, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.font = '800 15px "PingFang SC", sans-serif';
    ctx.fillText(hasContent ? "✓" : required ? "!" : "—", 102, y + 4);

    ctx.fillStyle = "#17211d";
    ctx.font = '650 21px "PingFang SC", sans-serif';
    ctx.fillText(`${String(index + 1).padStart(2, "0")}  ${section.title}`, 145, y + 5);
    ctx.textAlign = "right";
    ctx.fillStyle = hasContent ? "#28764d" : required ? "#a24a2c" : "#7e8983";
    ctx.font = '700 17px "PingFang SC", sans-serif';
    const count = state.files[section.id].length + (section.report && reportWordCount(state.reportText) >= 300 ? 1 : 0);
    ctx.fillText(hasContent ? `${count} 项` : required ? "缺少" : "未加入", 1125, y + 4);
    ctx.textAlign = "left";
    y += 76;
  });

  const claims = [
    state.profile.claimRegistration && "注册费",
    state.profile.claimTransport && "城际往返交通",
    state.profile.claimTraining && "培训费",
    state.profile.claimOther && "其他获批费用",
  ].filter(Boolean).join("、") || "未选择";

  ctx.fillStyle = "#16483a";
  roundRect(ctx, 76, 1468, 1088, 170, 18);
  ctx.fillStyle = "#d8f06d";
  ctx.font = '800 20px "PingFang SC", sans-serif';
  ctx.fillText("本次申报范围", 110, 1512);
  ctx.fillStyle = "#fff";
  ctx.font = '550 21px "PingFang SC", sans-serif';
  wrapCanvasText(ctx, claims, 110, 1554, 990, 34, 2);
  ctx.fillStyle = "#bcd0c8";
  ctx.font = '400 16px "PingFang SC", sans-serif';
  ctx.fillText("目录只反映已加入的电子材料；纸质正本仍须单独核对。", 110, 1611);
  return canvas;
}

function drawReportPages(text) {
  const canvases = [];
  const probe = createA4Canvas();
  const probeCtx = probe.getContext("2d");
  probeCtx.font = '400 25px "PingFang SC", sans-serif';
  const lines = textToCanvasLines(probeCtx, text, 1010);
  const linesPerPage = 34;

  for (let offset = 0; offset < lines.length; offset += linesPerPage) {
    const canvas = createA4Canvas();
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#fffefb";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#16483a";
    ctx.fillRect(0, 0, 26, canvas.height);
    ctx.fillStyle = "#16483a";
    ctx.font = '850 48px "PingFang SC", sans-serif';
    ctx.fillText("学术活动报告", 92, 112);
    ctx.fillStyle = "#6a756f";
    ctx.font = '500 20px "PingFang SC", sans-serif';
    ctx.fillText(`${state.profile.eventName} · ${state.profile.name}`, 94, 154);
    ctx.strokeStyle = "#dfe2dc";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(92, 184);
    ctx.lineTo(1148, 184);
    ctx.stroke();

    ctx.fillStyle = "#202925";
    ctx.font = '400 25px "PingFang SC", sans-serif';
    let y = 248;
    lines.slice(offset, offset + linesPerPage).forEach((line) => {
      ctx.fillText(line, 100, y);
      y += 42;
    });
    ctx.fillStyle = "#7a8580";
    ctx.font = '400 16px "PingFang SC", sans-serif';
    ctx.fillText(`报告第 ${Math.floor(offset / linesPerPage) + 1} 页 · 共 ${reportWordCount(text)} 字词`, 100, 1660);
    canvases.push(canvas);
  }
  return canvases;
}

function drawAttachmentHeader(sectionTitle, filename) {
  const canvas = document.createElement("canvas");
  canvas.width = 1500;
  canvas.height = 100;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#eef2eb";
  roundRect(ctx, 0, 0, canvas.width, canvas.height, 18);
  ctx.fillStyle = "#16483a";
  ctx.fillRect(0, 0, 14, canvas.height);
  ctx.font = '750 30px "PingFang SC", sans-serif';
  ctx.fillText(sectionTitle, 40, 40);
  ctx.fillStyle = "#66736d";
  ctx.font = '400 22px "PingFang SC", sans-serif';
  const safeName = filename.length > 82 ? `${filename.slice(0, 79)}…` : filename;
  ctx.fillText(safeName, 40, 75);
  return canvas;
}

function createA4Canvas() {
  const canvas = document.createElement("canvas");
  canvas.width = 1240;
  canvas.height = 1754;
  return canvas;
}

async function addCanvasPage(output, canvas) {
  const bytes = await canvasToBytes(canvas, "image/png");
  const image = await output.embedPng(bytes);
  const page = output.addPage([A4_WIDTH, A4_HEIGHT]);
  page.drawImage(image, { x: 0, y: 0, width: A4_WIDTH, height: A4_HEIGHT });
}

function canvasToBytes(canvas, type = "image/png", quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(async (blob) => {
      if (!blob) return reject(new Error("无法生成图片页面"));
      resolve(new Uint8Array(await blob.arrayBuffer()));
    }, type, quality);
  });
}

function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight, maxLines = Infinity) {
  const lines = textToCanvasLines(ctx, String(text), maxWidth).slice(0, maxLines);
  lines.forEach((line, index) => ctx.fillText(line, x, y + index * lineHeight));
  return lines.length;
}

function textToCanvasLines(ctx, text, maxWidth) {
  const paragraphs = String(text).split(/\r?\n/);
  const lines = [];
  const segmenter = typeof Intl.Segmenter === "function" ? new Intl.Segmenter("zh", { granularity: "word" }) : null;
  for (const paragraph of paragraphs) {
    if (!paragraph.trim()) {
      lines.push("");
      continue;
    }
    const segments = segmenter ? Array.from(segmenter.segment(paragraph), (item) => item.segment) : Array.from(paragraph);
    let line = "";
    for (const segment of segments) {
      const candidate = line + segment;
      if (ctx.measureText(candidate).width > maxWidth && line) {
        lines.push(line.trimEnd());
        line = segment.trimStart();
      } else {
        line = candidate;
      }
    }
    if (line) lines.push(line.trimEnd());
  }
  return lines;
}

function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
  ctx.fill();
}

function reportWordCount(text) {
  const cjk = (text.match(/[\u3400-\u9fff]/g) || []).length;
  const latin = (text.replace(/[\u3400-\u9fff]/g, " ").match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu) || []).length;
  return cjk + latin;
}

function openPrintWindow() {
  if (!state.pdfUrl) return;
  const printWindow = window.open(state.pdfUrl, "_blank");
  if (!printWindow) {
    showToast("浏览器拦截了打印窗口，请允许弹出窗口后重试。", true);
    return;
  }
  setTimeout(() => {
    try {
      printWindow.focus();
      printWindow.print();
    } catch {
      // 浏览器内置 PDF 阅读器可能要求用户手动点击打印。
    }
  }, 1400);
}

function invalidatePdf() {
  if (!state.pdfUrl) return;
  document.querySelector("#preview-panel").classList.remove("visible");
  document.querySelector("#pdf-preview").removeAttribute("src");
  URL.revokeObjectURL(state.pdfUrl);
  state.pdfUrl = null;
  state.pdfBlob = null;
  printButton.disabled = true;
}

function makePdfFilename() {
  const safeEvent = (state.profile.eventName || "academic-activity")
    .replace(/[\\/:*?"<>|]/g, "-")
    .replace(/\s+/g, "_")
    .slice(0, 48);
  return `${state.profile.studentId || "CUHK"}_${safeEvent}_reimbursement_pack.pdf`;
}

function formatDateRange(start, end) {
  if (!start && !end) return "—";
  if (start && end && start !== end) return `${start} — ${end}`;
  return start || end;
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>'"]/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "'": "&#39;",
    '"': "&quot;",
  })[character]);
}

let toastTimer;
function showToast(message, error = false) {
  const toast = document.querySelector("#toast");
  toast.textContent = message;
  toast.className = `toast show${error ? " error" : ""}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.className = "toast"; }, 3600);
}
