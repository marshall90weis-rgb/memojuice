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
    language: string; langZh: string; langEn: string
    proMember: string; freeTier: string; upgradePro: string
    monthlyUsage: string; manageSubscription: string
    loginPrompt: string; syncDevices: string
  }
  milestones: { earned: string }
  nextStep: { title: string; report: string; newProject: string; share: string; reportPrefill: string }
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
  aiLang: string
}
