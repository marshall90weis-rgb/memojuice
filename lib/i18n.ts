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
    },
    input: { placeholder: '输入你的想法或问题...' },
    actionPlan: {
      title: '行动计划',
      subtitle: '三位合伙人的综合建议',
      christal: 'Christal 的执行建议',
      jason: 'Jason 的市场行动',
      marshall: 'Marshall 的第一原则',
    },
    profile: { language: '界面语言', langZh: '中文', langEn: 'English' },
    milestones: {
      earned: '勋章解锁！',
    },
    nextStep: {
      title: '全部完成！合伙人在等你汇报',
      report: '向合伙人汇报进展',
      newProject: '开启新项目',
      share: '分享这份里程碑',
    },
    common: { cancel: '取消', delete: '删除', deleting: '删除中...' },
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
    },
    input: { placeholder: 'Type your idea or question...' },
    actionPlan: {
      title: 'Action Plan',
      subtitle: 'Combined advice from all three partners',
      christal: "Christal's Execution Steps",
      jason: "Jason's Market Actions",
      marshall: "Marshall's First Principles",
    },
    profile: { language: 'Language', langZh: '中文', langEn: 'English' },
    milestones: {
      earned: 'Badge Unlocked!',
    },
    nextStep: {
      title: 'All done! Your partners are waiting',
      report: 'Report progress to partners',
      newProject: 'Start new project',
      share: 'Share this milestone',
    },
    common: { cancel: 'Cancel', delete: 'Delete', deleting: 'Deleting...' },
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
  }
  input: { placeholder: string }
  actionPlan: { title: string; subtitle: string; christal: string; jason: string; marshall: string }
  profile: { language: string; langZh: string; langEn: string }
  milestones: { earned: string }
  nextStep: { title: string; report: string; newProject: string; share: string }
  common: { cancel: string; delete: string; deleting: string }
  aiLang: string
}
