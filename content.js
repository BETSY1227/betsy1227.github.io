const projects = [
  {
    title: 'FRAME · 商品图 Agent',
    category: 'AI 摄影工作台',
    repo: 'frame-product-agent',
    cover: 'frame.svg',
    intro: '从一张商品照开始，选好画幅、拍摄场景和出图数量，就能准备一组商品图。想强调材质或光线时，再补一句创意描述。',
    focus: '一次生成多张图，最怕等了几分钟却要全部重来。FRAME 会保留已经生成的图片，只重试没有完成的部分。刷新页面也能找回正在进行的任务。',
    preview: '在线版可以用示例照片试试压缩和场景选择。照片只在浏览器中处理，生成和下载成图需要运行本地版。',
    action: '在线预览',
  },
  {
    title: '鲜有数',
    category: '冰箱食材管理 · 交互提案',
    repo: 'xianyoushu-proposal',
    cover: 'fresh.svg',
    intro: '买菜时忘了冰箱里还有什么，等再想起来，牛奶可能已经过期了。鲜有数从两个日常问题出发，家里还剩什么，今天应该先吃什么？',
    focus: '七页交互提案把食材清单和临期提醒放回熟悉的冰箱场景里。设计中最想验证的是，怎样在食材过期前提醒用户，又不让通知变成新的打扰。',
    preview: '点开冰箱查看食材，跟着橘子、牛奶和三明治读完这份提案。清单使用示例数据。',
    action: '查看提案',
  },
  {
    title: '云帆 Work 3.0',
    category: '企业办公 · 员工体验版',
    repo: 'yunfan-work-demo',
    cover: 'yunfan.svg',
    intro: '销售关心离目标还差多少，财务关心差旅预算还剩多少。云帆把部门看板、日程、会议纪要和智能 PPT 放进同一个办公入口。',
    focus: '同一个数据中心，切换部门就能看到不同的业务指标。还可以用示例会议记录整理纪要，或从一段材料开始，导出能继续编辑的 PPTX。',
    preview: '体验版提供 10 个部门和示例数据。问答与文稿使用预设回复或本地模板，修改只保存在当前浏览器中。请勿输入真实业务资料。',
    action: '在线体验',
  },
];

const notes = [
  {
    no: '01',
    tag: 'AI 商业模式',
    originalUrl: 'https://mp.weixin.qq.com/s/jzRVGBBjhNilVG1KKGvi2w',
    title: '为什么 ChatGPT 敢卖包月，而 DeepSeek 却要按量收费？',
    source: '文稿摘录',
    quote: '包月时，平台担心任务跑个没完。按量时，轮到用户担心了。',
    paragraphs: [
      '过去，人问得多，AI 才用得多。现在，人只说一句话，AI 就可能自己决定接下来要做多少事。',
      '这给两种收费模式都出了道难题。',
    ],
  },
  {
    no: '02',
    tag: '模型评测',
    originalUrl: 'https://mp.weixin.qq.com/s/1RY2u0cXZ6IgnPIMZYkp6Q',
    title: '各个模型的能力到底怎么样？我做了这两个测试',
    source: '文章摘录',
    quote: '模型之间的差距，往往不在会不会，而在能不能稳定地会。',
    continuation: '下次选型时，别只看它成功的那一次。去看它失败的那一次。',
    paragraphs: [
      '模型版本是2026年12月的，一更新就得重看。结论只适合这两类活，不代表谁最强。所以，请把这篇当成一份选型参考，而不是排行榜。',
    ],
  },
  {
    no: '03',
    tag: '多 Agent 协作',
    originalUrl: 'https://mp.weixin.qq.com/s/QNiEP5MLT5kDI7IZ1Fj2Tg',
    title: '多开几个窗口，并不等于多个 Agent 会协作',
    source: '文章摘录',
    quote: '不是所有任务都适合并行。一个很实用的判断标准是：这块活能不能单独验收。',
    paragraphs: [
      '如果几个 Agent 都在同一个目录里改代码，场面会看起来很热闹：这个在补文档，那个在改页面，还有一个在写测试。可只要它们碰到了同一批文件，后写入的往往会盖掉先写入的。等你回过头验收，常常分不清谁改对了、谁改错了，最后只能整段返工。',
      '所以，多个 Agent 一起干活，先要设计协作方式，再谈速度。',
    ],
  },
];

const email = '2477293051@qq.com';
const year = new Date().getFullYear();
