export type Lang = 'zh' | 'en'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const TEXT: Record<Lang, any> = {
  zh: {
    nav: { projects: '项目', record: '新建', profile: '我的' },
    projects: {
      pageLabel: '我的项目',
      newProject: '新建讨论项目',
      newProjectSub: '输入想法，三位合伙人同时分析',
      recentLabel: '最近讨论',
      empty: '还没有讨论项目',
      emptySub: '点击上方创建第一个',
      deleteConfirm: '删除此项目？',
      justNow: '刚刚',
      minutesAgo: (n: number) => `${n}分钟前`,
      hoursAgo: (n: number) => `${n}小时前`,
      daysAgo: (n: number) => `${n}天前`,
    },
    chat: {
      waiting: '合伙人们在等你分享想法...',
      networkError: '网络错误，请重试',
      loadError: '加载消息失败',
      close: '关闭',
      replyBtn: '引用回复',
      tabChat: '聊天',
      tabTasks: '任务',
      tasksEmpty: '合伙人还没给出行动建议',
      tasksProgress: (done: number, total: number) => `${done} / ${total} 已完成`,
      sendError: '发送失败',
      replyOnly: '仅回复',
    },
    input: { placeholder: '输入你的想法或问题...' },
    actionPlan: {
      title: '行动计划',
      subtitle: '三位合伙人的综合建议',
      christal: 'Christal 的执行建议',
      jason: 'Jason 的市场行动',
      marshall: 'Marshall 的第一原则',
    },
    profile: {
      language: '界面语言',
      langZh: '中文',
      langEn: 'English',
      proMember: 'Pro 会员',
      freeTier: '免费版',
      upgradePro: '升级 Pro →',
      monthlyUsage: '本月分析次数',
      manageSubscription: '管理订阅',
      loginPrompt: '登录',
      syncDevices: '以同步跨设备数据',
      pageTitle: '个人中心',
      pageSubtitle: '你的 MemoJuice 设置',
      defaultPartner: '默认合伙人',
      focusArea: '专注领域',
      watermarkTitle: '分享水印',
      watermarkHintPro: '替换分享卡片底部的默认水印，换成你自己的品牌',
      watermarkHintFree: 'Pro 专享 · 可自定义分享卡片底部的水印',
      watermarkPlaceholder: '例如：@yourbrand · yourbrand.com',
      watermarkSave: '保存',
      watermarkSaving: '保存中...',
      watermarkSaved: '已保存',
      watermarkReset: '恢复默认',
    },
    milestones: {
      earned: '勋章解锁！',
    },
    nextStep: {
      title: '全部完成！合伙人在等你汇报',
      report: '向合伙人汇报进展',
      newProject: '开启新项目',
      share: '分享这份里程碑',
      reportPrefill: '我完成了这一轮的任务，这是我的进展：',
    },
    timeline: {
      header: '90 天陪跑',
      dayOf: (day: number) => `Day ${day} / 90`,
      weekOf: (week: number) => `第 ${week} 周`,
      streak: (n: number) => `🔥 ${n} 天连续`,
      noStreak: '今日待打卡',
      northStar: '北极星指标',
      day90Vision: '90 天目标',
      month6Revenue: '6 个月营收',
      breakEven: '盈亏平衡',
      dailyChecklist: '每日习惯',
      killConditions: '止损信号',
      health: (score: number) => `状态 ${score}`,
      expand: '展开',
      collapse: '收起',
      empty: '分析一轮想法，解锁你的 90 天路线图',
    },
    streakBadges: {
      sectionTitle: '里程碑',
      nextHint: (days: number, label: string) => `还差 ${days} 天解锁「${label}」`,
      labels: {
        first_round: '起步',
        streak_3: '三日连击',
        streak_7: '一周不掉线',
        streak_14: '半月连续',
        streak_30: '一个月坚持',
        streak_60: '两个月不间断',
        streak_90: '完成 90 天陪跑',
      },
    },
    killSignal: {
      banner: '止损信号疑似触发',
      detail: '上周的活动表明可能命中你设定的止损条件，建议复盘后调整方向。',
      cta: '查看本周复盘',
    },
    common: {
      cancel: '取消',
      delete: '删除',
      deleting: '删除中...',
      login: '登录',
      you: '你',
    },
    record: {
      shareIdea: '分享你的想法',
      creating: '正在创建群聊...',
      partnersAnalyze: '三位合伙人同时分析',
      enterGroup: '提交后进入专属讨论群',
      yourIdea: '你的想法',
      placeholder: '描述你的副业想法、创业方向，或者任何你想探讨的问题...',
      chars: '字',
      startDiscussion: '开启群聊讨论',
      creatingGroup: '合伙人群正在创建...',
      partnersWillAnalyze: '三位合伙人即将为你分析这个想法',
      submitError: '提交失败',
      createError: '创建群聊失败，请重试',
      submitRetry: '提交失败，请重试',
    },
    auth: {
      tagline: '你的 AI 创业合伙人',
      login: '登录',
      signup: '注册',
      email: '邮箱',
      password: '密码',
      processing: '处理中...',
      createAccount: '创建账号',
      or: '或',
      continueGoogle: '使用 Google 继续',
      termsNotice: '继续即表示同意服务条款和隐私政策',
      signupSuccess: '注册成功！请检查邮箱完成验证，然后登录。',
      genericError: '操作失败，请重试',
    },
    pricing: {
      title: '简单透明的定价',
      subtitle: '从免费开始，随时升级',
      perMonth: '/月',
      getStarted: '开始使用',
      recommended: '推荐',
      upgradeNow: '立即升级 Pro',
      faq: '有问题？发邮件至',
      freeFeatures: [
        '每月 3 次 AI 创业分析',
        '三位 AI 合伙人基础对话',
        '分析历史（本设备）',
      ],
      proFeatures: [
        '无限次 AI 创业分析',
        '三位 AI 合伙人完整深度对话',
        '云端历史记录，跨设备同步',
        '可分享分析报告链接',
        '优先响应速度',
      ],
    },
    share: {
      ariaLabel: '分享分析链接',
      copied: '链接已复制',
      ctaQuestion: '想分析你的创业想法？',
      tryFree: '免费试用',
      analysisTitle: '创业想法分析',
      analysisBy: '由 Christal · Jason · Marshall 共同分析',
      analyzeYours: '分析你自己的创业想法',
      freeStart: '免费开始，每月 3 次分析',
      modalTitle: '分享这份创业议会分析',
      modalSubtitle: '一键生成漂亮的分享卡片 · PDF · 链接',
      copyLink: '复制链接',
      downloadCard: '下载分享卡',
      downloadCardHint: '适合小红书 / 推特',
      downloadPdf: '下载 PDF',
      downloadPdfHint: '一页纸 · 适合 Notion 嵌入',
      shareTwitter: '分享到 Twitter',
      shareTwitterText: '我用 MemoJuice 请 Christal、Jason、Marshall 三位 AI 合伙人分析了这个想法',
      preparing: '生成中...',
      opOk: '完成',
      yourIdea: '💡 我的想法',
      firstPrinciple: '🎯 Marshall · 第一原则',
      market: '📊 Jason · 市场判断',
      mvp: '⚡ Christal · 执行路径',
      nextSteps: '✅ 下一步行动',
      pullQuote: '金句',
      watermark: 'Analyzed by Christal · Jason · Marshall · memojuice.app',
      poweredBy: 'Powered by MemoJuice',
      ogTagline: '你的 AI 创业议会',
    },
    paywall: {
      title: '已用完本月免费次数',
      subtitle: (used: number, limit: number) => `已使用 ${used}/${limit} 次 · 升级 Pro，无限次分析你的创业想法`,
      proFeatures: [
        '无限次 AI 创业分析',
        '三位 AI 合伙人完整深度对话',
        '历史分析记录 + 可分享链接',
      ],
      upgrading: '跳转中...',
      upgradeBtn: '升级 Pro — $9/月',
      loginSignup: '登录 / 注册',
    },
    emailCapture: {
      received: '已收到！',
      willNotify: '我们会第一时间通知你',
      getReport: '获取创业分析报告',
      leaveEmail: '留下邮箱，我们会发送每周精选创业洞察',
      submitting: '提交中...',
      subscribe: '订阅',
      noThanks: '不了，谢谢',
    },
    welcome: {
      title: '欢迎来到 MemoJuice',
      step1title: '分享你的想法',
      step1desc: '用文字描述你的副业创意或创业方向',
      step2title: '三位 AI 合伙人讨论',
      step2desc: 'Christal、Jason、Marshall 从不同角度帮你分析',
      step3title: '获得行动计划',
      step3desc: '勾选任务、跟踪进展、解锁里程碑',
      cta: '开始第一个想法',
    },
    personaTagline: {
      christal: '15分钟行动计划',
      jason: '市场数据+ROI预测',
      marshall: '拆解假设·第一原则',
    },
    voice: {
      modeText: '文字',
      modeVoice: '语音',
      tapToRecord: '点击开始录音',
      tapToStop: '点击停止录音',
      transcribing: '正在转文字...',
      done: '录音完成',
      maxDuration: '最长 3:00',
      permissionDenied: '麦克风权限被拒绝',
      transcribeFailed: '转文字失败，请手动输入',
      hint: '说出你的创业想法，Whisper 自动转成文字',
    },
    debate: {
      btn: '让三位合伙人深度辩论',
      hint: 'PRO · 观点碰撞 · 发现盲点',
      proBadge: 'PRO',
      prefillPrompt: '请三位合伙人围绕上面的想法展开深度辩论：互相挑战观点、指出盲点、给出最终共识。',
      running: '深度辩论进行中...',
    },
    paywallContext: {
      debateTitle: '解锁深度辩论',
      debateSubtitle: '让三位合伙人围绕你的想法互相挑战、碰撞观点，发现你看不到的盲点',
      voiceTitle: '解锁无限语音录入',
      voiceSubtitle: '随时说出你的想法，Whisper 自动转文字，不用再打字',
    },
    dailyBrief: {
      label: '今日合伙人说',
      byChristal: 'Christal',
      byJason: 'Jason',
      byMarshall: 'Marshall',
      cta: '开始今日第一个想法 →',
      tips: {
        christal: [
          '先做 15 分钟最难的那件事，一整天就顺了。',
          '完美是执行的敌人，今天先发出第 1 版。',
          '写下 3 个副业 KPI，每周五自己复盘。',
        ],
        jason: [
          '你的竞品今天做对了什么？先学会再创新。',
          '价格是最强的市场信号，不敢涨价说明你还没被需要。',
          '先卖出去，再优化产品。反过来就是烧钱。',
        ],
        marshall: [
          '你今天做的事，10 年后还会重要吗？',
          '大多数人在重复他人的假设。你今天的 idea，拆到底层是什么？',
          '把一个假设反过来想 —— 如果反过来是真的，你会怎么做？',
        ],
      },
    },
    aiLang: '请用中文回复。',
  },
  en: {
    nav: { projects: 'Projects', record: 'New', profile: 'Profile' },
    projects: {
      pageLabel: 'My Projects',
      newProject: 'Start Discussion',
      newProjectSub: 'Share your idea, all three partners analyze it',
      recentLabel: 'Recent',
      empty: 'No projects yet',
      emptySub: 'Tap above to create your first',
      deleteConfirm: 'Delete this project?',
      justNow: 'just now',
      minutesAgo: (n: number) => `${n}m ago`,
      hoursAgo: (n: number) => `${n}h ago`,
      daysAgo: (n: number) => `${n}d ago`,
    },
    chat: {
      waiting: 'Your partners are waiting for your idea...',
      networkError: 'Network error, please retry',
      loadError: 'Failed to load messages',
      close: 'Close',
      replyBtn: 'Reply',
      tabChat: 'Chat',
      tabTasks: 'Tasks',
      tasksEmpty: 'No action plan yet from your partners',
      tasksProgress: (done: number, total: number) => `${done} / ${total} done`,
      sendError: 'Send failed',
      replyOnly: 'Reply to',
    },
    input: { placeholder: 'Type your idea or question...' },
    actionPlan: {
      title: 'Action Plan',
      subtitle: 'Combined advice from all three partners',
      christal: "Christal's Execution Steps",
      jason: "Jason's Market Actions",
      marshall: "Marshall's First Principles",
    },
    profile: {
      language: 'Language',
      langZh: '中文',
      langEn: 'English',
      proMember: 'Pro Member',
      freeTier: 'Free Tier',
      upgradePro: 'Upgrade Pro →',
      monthlyUsage: 'Monthly analyses',
      manageSubscription: 'Manage subscription',
      loginPrompt: 'Log in',
      syncDevices: 'to sync data across devices',
      pageTitle: 'Profile',
      pageSubtitle: 'Your MemoJuice setup',
      defaultPartner: 'Default Partner',
      focusArea: 'My Focus Area',
      watermarkTitle: 'Share watermark',
      watermarkHintPro: "Replace the default watermark on share cards with your own brand",
      watermarkHintFree: 'Pro only — set a custom watermark on every share card you export',
      watermarkPlaceholder: 'e.g. @yourbrand · yourbrand.com',
      watermarkSave: 'Save',
      watermarkSaving: 'Saving...',
      watermarkSaved: 'Saved',
      watermarkReset: 'Reset to default',
    },
    milestones: {
      earned: 'Badge Unlocked!',
    },
    nextStep: {
      title: 'All done! Your partners are waiting',
      report: 'Report progress to partners',
      newProject: 'Start new project',
      share: 'Share this milestone',
      reportPrefill: "I've completed this round of tasks. Here's my progress: ",
    },
    timeline: {
      header: '90-Day Journey',
      dayOf: (day: number) => `Day ${day} / 90`,
      weekOf: (week: number) => `Week ${week}`,
      streak: (n: number) => `🔥 ${n}-day streak`,
      noStreak: 'Check in today',
      northStar: 'North Star',
      day90Vision: 'Day-90 Vision',
      month6Revenue: '6-Month Revenue',
      breakEven: 'Break-Even',
      dailyChecklist: 'Daily Habits',
      killConditions: 'Kill Signals',
      health: (score: number) => `Health ${score}`,
      expand: 'Expand',
      collapse: 'Collapse',
      empty: 'Run an analysis round to unlock your 90-day roadmap',
    },
    streakBadges: {
      sectionTitle: 'Milestones',
      nextHint: (days: number, label: string) => `${days} day${days === 1 ? '' : 's'} until "${label}"`,
      labels: {
        first_round: 'First Step',
        streak_3: '3-Day Streak',
        streak_7: 'One Week Strong',
        streak_14: 'Two-Week Run',
        streak_30: 'One Month In',
        streak_60: 'Two Months Steady',
        streak_90: '90-Day Finisher',
      },
    },
    killSignal: {
      banner: 'Kill signal may have triggered',
      detail: 'Last week\'s activity suggests one of your kill conditions may now be true. Worth a recap before deciding the next move.',
      cta: 'Review weekly recap',
    },
    common: {
      cancel: 'Cancel',
      delete: 'Delete',
      deleting: 'Deleting...',
      login: 'Log in',
      you: 'You',
    },
    record: {
      shareIdea: 'Share your idea',
      creating: 'Creating group chat...',
      partnersAnalyze: 'All three partners analyze together',
      enterGroup: 'Enter your discussion group after submitting',
      yourIdea: 'Your idea',
      placeholder: 'Describe your side-hustle idea, business direction, or any question you want to explore...',
      chars: 'chars',
      startDiscussion: 'Start group discussion',
      creatingGroup: 'Creating your partner group...',
      partnersWillAnalyze: 'Three partners are about to analyze your idea',
      submitError: 'Submit failed',
      createError: 'Failed to create group, please retry',
      submitRetry: 'Submit failed, please retry',
    },
    auth: {
      tagline: 'Your AI startup partners',
      login: 'Log in',
      signup: 'Sign up',
      email: 'Email',
      password: 'Password',
      processing: 'Processing...',
      createAccount: 'Create account',
      or: 'or',
      continueGoogle: 'Continue with Google',
      termsNotice: 'By continuing, you agree to our Terms of Service and Privacy Policy',
      signupSuccess: 'Sign up successful! Please check your email to verify, then log in.',
      genericError: 'Something went wrong, please retry',
    },
    pricing: {
      title: 'Simple, transparent pricing',
      subtitle: 'Start free, upgrade anytime',
      perMonth: '/mo',
      getStarted: 'Get started',
      recommended: 'Recommended',
      upgradeNow: 'Upgrade to Pro',
      faq: 'Questions? Email us at',
      freeFeatures: [
        '3 AI startup analyses per month',
        'Basic conversations with 3 AI partners',
        'Analysis history (this device)',
      ],
      proFeatures: [
        'Unlimited AI startup analyses',
        'Full in-depth conversations with 3 AI partners',
        'Cloud history, sync across devices',
        'Shareable analysis report links',
        'Priority response speed',
      ],
    },
    share: {
      ariaLabel: 'Share analysis link',
      copied: 'Link copied',
      ctaQuestion: 'Want to analyze your startup idea?',
      tryFree: 'Try free',
      analysisTitle: 'Startup Idea Analysis',
      analysisBy: 'Analyzed by Christal · Jason · Marshall',
      analyzeYours: 'Analyze your own startup idea',
      freeStart: 'Free to start, 3 analyses per month',
      modalTitle: 'Share your council analysis',
      modalSubtitle: 'Generate a gorgeous card, PDF, or public link',
      copyLink: 'Copy link',
      downloadCard: 'Download card',
      downloadCardHint: 'Perfect for X / Threads / LinkedIn',
      downloadPdf: 'Download PDF',
      downloadPdfHint: 'One-pager · great for Notion embeds',
      shareTwitter: 'Share to Twitter',
      shareTwitterText: 'I had Christal, Jason & Marshall — my AI startup council — analyze this idea:',
      preparing: 'Preparing...',
      opOk: 'Done',
      yourIdea: '💡 The Idea',
      firstPrinciple: '🎯 Marshall · First Principles',
      market: '📊 Jason · Market Take',
      mvp: '⚡ Christal · Execution Path',
      nextSteps: '✅ Next Steps',
      pullQuote: 'Pull quote',
      watermark: 'Analyzed by Christal · Jason · Marshall · memojuice.app',
      poweredBy: 'Powered by MemoJuice',
      ogTagline: 'Your AI Startup Council',
    },
    paywall: {
      title: 'Free analyses used up',
      subtitle: (used: number, limit: number) => `Used ${used}/${limit} · Upgrade to Pro for unlimited analyses`,
      proFeatures: [
        'Unlimited AI startup analyses',
        'Full in-depth conversations with 3 AI partners',
        'Analysis history + shareable links',
      ],
      upgrading: 'Redirecting...',
      upgradeBtn: 'Upgrade Pro — $9/mo',
      loginSignup: 'Log in / Sign up',
    },
    emailCapture: {
      received: 'Got it!',
      willNotify: "We'll notify you right away",
      getReport: 'Get startup analysis reports',
      leaveEmail: 'Leave your email for weekly curated startup insights',
      submitting: 'Submitting...',
      subscribe: 'Subscribe',
      noThanks: 'No thanks',
    },
    welcome: {
      title: 'Welcome to MemoJuice',
      step1title: 'Share your idea',
      step1desc: 'Describe your side-hustle or startup direction',
      step2title: '3 AI partners discuss',
      step2desc: 'Christal, Jason & Marshall analyze from different angles',
      step3title: 'Get an action plan',
      step3desc: 'Check off tasks, track progress, unlock milestones',
      cta: 'Start your first idea',
    },
    personaTagline: {
      christal: '15-min action plans',
      jason: 'Market data + ROI',
      marshall: 'First principles',
    },
    voice: {
      modeText: 'Type',
      modeVoice: 'Voice',
      tapToRecord: 'Tap to start recording',
      tapToStop: 'Tap to stop',
      transcribing: 'Transcribing...',
      done: 'Got it',
      maxDuration: 'Max 3:00',
      permissionDenied: 'Microphone permission denied',
      transcribeFailed: 'Transcription failed. Try typing instead.',
      hint: 'Speak your idea — Whisper auto-transcribes it',
    },
    debate: {
      btn: 'Have all three debate this',
      hint: 'PRO · Clashing views · Find blind spots',
      proBadge: 'PRO',
      prefillPrompt: 'Please start a deep debate on the idea above: challenge each other, call out blind spots, and give a final consensus.',
      running: 'Debate in progress...',
    },
    paywallContext: {
      debateTitle: 'Unlock deep debate',
      debateSubtitle: 'Let the three partners clash on your idea, challenge each other, and surface the blind spots you miss alone',
      voiceTitle: 'Unlock unlimited voice input',
      voiceSubtitle: 'Speak your idea anywhere, anytime — Whisper auto-transcribes it so you never have to type',
    },
    dailyBrief: {
      label: 'Partners say today',
      byChristal: 'Christal',
      byJason: 'Jason',
      byMarshall: 'Marshall',
      cta: 'Start today\u2019s first idea \u2192',
      tips: {
        christal: [
          'Do the hardest 15 minutes first — the rest of the day will fall in line.',
          'Perfect is the enemy of shipped. Send the v1 today.',
          'Write down 3 KPIs. Review them every Friday without fail.',
        ],
        jason: [
          'What did your competitor do right today? Copy first, then innovate.',
          'Pricing is the strongest market signal. Afraid to raise prices? You\u2019re not needed yet.',
          'Sell first, polish later. The reverse is how you burn cash.',
        ],
        marshall: [
          'Will what you did today still matter in 10 years?',
          'Most people repeat other people\u2019s assumptions. Strip yours to the atom.',
          'Invert one assumption. If the opposite were true, how would you act?',
        ],
      },
    },
    aiLang: 'Please reply in English.',
  },
}

export interface TextMap {
  nav: { projects: string; record: string; profile: string }
  projects: {
    pageLabel: string; newProject: string; newProjectSub: string
    recentLabel: string; empty: string; emptySub: string; deleteConfirm: string
    justNow: string
    minutesAgo: (n: number) => string
    hoursAgo: (n: number) => string
    daysAgo: (n: number) => string
  }
  chat: {
    waiting: string
    networkError: string
    loadError: string
    close: string
    replyBtn: string
    tabChat: string
    tabTasks: string
    tasksEmpty: string
    tasksProgress: (done: number, total: number) => string
    sendError: string
    replyOnly: string
  }
  input: { placeholder: string }
  actionPlan: { title: string; subtitle: string; christal: string; jason: string; marshall: string }
  profile: {
    pageTitle: string; pageSubtitle: string; defaultPartner: string; focusArea: string
    language: string; langZh: string; langEn: string
    proMember: string; freeTier: string; upgradePro: string
    monthlyUsage: string; manageSubscription: string
    loginPrompt: string; syncDevices: string
    watermarkTitle: string
    watermarkHintPro: string; watermarkHintFree: string
    watermarkPlaceholder: string
    watermarkSave: string; watermarkSaving: string; watermarkSaved: string
    watermarkReset: string
  }
  milestones: { earned: string }
  nextStep: { title: string; report: string; newProject: string; share: string; reportPrefill: string }
  timeline: {
    header: string
    dayOf: (day: number) => string
    weekOf: (week: number) => string
    streak: (n: number) => string
    noStreak: string
    northStar: string
    day90Vision: string
    month6Revenue: string
    breakEven: string
    dailyChecklist: string
    killConditions: string
    health: (score: number) => string
    expand: string
    collapse: string
    empty: string
  }
  streakBadges: {
    sectionTitle: string
    nextHint: (days: number, label: string) => string
    labels: {
      first_round: string
      streak_3: string
      streak_7: string
      streak_14: string
      streak_30: string
      streak_60: string
      streak_90: string
    }
  }
  killSignal: {
    banner: string
    detail: string
    cta: string
  }
  common: { cancel: string; delete: string; deleting: string; login: string; you: string }
  record: {
    shareIdea: string; creating: string; partnersAnalyze: string; enterGroup: string
    yourIdea: string; placeholder: string; chars: string; startDiscussion: string
    creatingGroup: string; partnersWillAnalyze: string
    submitError: string; createError: string; submitRetry: string
  }
  auth: {
    tagline: string; login: string; signup: string; email: string; password: string
    processing: string; createAccount: string; or: string; continueGoogle: string
    termsNotice: string; signupSuccess: string; genericError: string
  }
  pricing: {
    title: string; subtitle: string; perMonth: string; getStarted: string
    recommended: string; upgradeNow: string; faq: string
    freeFeatures: string[]; proFeatures: string[]
  }
  share: {
    ariaLabel: string; copied: string; ctaQuestion: string; tryFree: string
    analysisTitle: string; analysisBy: string; analyzeYours: string; freeStart: string
    modalTitle: string; modalSubtitle: string
    copyLink: string; downloadCard: string; downloadCardHint: string
    downloadPdf: string; downloadPdfHint: string
    shareTwitter: string; shareTwitterText: string
    preparing: string; opOk: string
    yourIdea: string; firstPrinciple: string; market: string; mvp: string
    nextSteps: string; pullQuote: string
    watermark: string; poweredBy: string; ogTagline: string
  }
  paywall: {
    title: string; subtitle: (used: number, limit: number) => string
    proFeatures: string[]; upgrading: string; upgradeBtn: string; loginSignup: string
  }
  emailCapture: {
    received: string; willNotify: string; getReport: string; leaveEmail: string
    submitting: string; subscribe: string; noThanks: string
  }
  welcome: {
    title: string; step1title: string; step1desc: string
    step2title: string; step2desc: string
    step3title: string; step3desc: string; cta: string
  }
  personaTagline: { christal: string; jason: string; marshall: string }
  voice: {
    modeText: string; modeVoice: string
    tapToRecord: string; tapToStop: string
    transcribing: string; done: string
    maxDuration: string; permissionDenied: string; transcribeFailed: string
    hint: string
  }
  debate: {
    btn: string; hint: string; proBadge: string
    prefillPrompt: string; running: string
  }
  paywallContext: {
    debateTitle: string; debateSubtitle: string
    voiceTitle: string; voiceSubtitle: string
  }
  dailyBrief: {
    label: string
    byChristal: string; byJason: string; byMarshall: string
    cta: string
    tips: {
      christal: string[]
      jason: string[]
      marshall: string[]
    }
  }
  aiLang: string
}
