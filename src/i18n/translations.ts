import { Language } from '../types/finance';

export interface Translations {
  appName: string;
  tagline: string;
  langSwitchLabel: string;
  // Auth / Entry
  welcomeTitle: string;
  welcomeSubtitle: string;
  codeLabel: string;
  codePlaceholder: string;
  codeHint: string;
  signInCodeBtn: string;
  invalidCodeError: string;
  demoCodeHint: string;
  orDivider: string;
  signInGoogle: string;
  enterDemo: string;
  signingIn: string;
  signOut: string;
  cloudSynced: string;
  demoModeBadge: string;
  authHeroBadge: string;
  authHeroTitle: string;
  authHeroDesc: string;
  authStatSafeTitle: string;
  authStatSafeDesc: string;
  authStatNetTitle: string;
  authStatNetDesc: string;
  authStatSyncTitle: string;
  authStatSyncDesc: string;
  // Navigation
  navToday: string;
  navTransactions: string;
  navAdd: string;
  navReports: string;
  navMore: string;
  // Today Dashboard
  greetingMorning: string;
  greetingAfternoon: string;
  greetingEvening: string;
  greetingNight: string;
  dearSuffix: string;
  todayHeroSubPrompt: string;
  totalAccountsHeading: string;
  assetsPlusAccountsLabel: string;
  assetsTitleShort: string;
  addAssetPlusBtn: string;
  safeToSpendTitle: string;
  daysLeftToMonthEnd: string;
  daysLeftSuffix: string;
  dailyShareLabel: string;
  spentTodayLabel: string;
  remainingTodayLabel: string;
  detailsBtn: string;
  hideDetailsBtn: string;
  safeOkHeadline: string;
  safeWarnHeadline: string;
  safeOverHeadline: string;
  safeOkNote: string;
  safeWarnNote: string;
  safeOverNote: string;
  safeDangerNote: string;
  suggestedAccountLabel: string;
  switchAccountBtn: string;
  totalBalanceTitle: string;
  monthlyOverviewTitle: string;
  incomeLabel: string;
  expenseLabel: string;
  netBalanceLabel: string;
  spendRatioLabel: string;
  upcomingCommitmentsTitle: string;
  loansSectionTitle: string;
  reminderPrefix: string;
  daysUntilDue: string;
  monthlyPaymentLabel: string;
  settledPctLabel: string;
  viewAll: string;
  noUpcomingCommitments: string;
  recentTransactionsTitle: string;
  quickExpense: string;
  quickIncome: string;
  quickTransfer: string;
  cashflowSparkTitle: string;
  accountAllocationLabel: string;
  spentPctUsed: string;
  // Add Action Sheet ("چی اضافه کنیم؟")
  addSheetTitle: string;
  addActionExpense: string;
  addActionExpenseDesc: string;
  addActionIncome: string;
  addActionIncomeDesc: string;
  addActionBudget: string;
  addActionBudgetDesc: string;
  addActionSavings: string;
  addActionSavingsDesc: string;
  addActionDebt: string;
  addActionDebtDesc: string;
  addActionAccount: string;
  addActionAccountDesc: string;
  addActionAsset: string;
  addActionAssetDesc: string;
  // Transactions
  transactionsTitle: string;
  searchPlaceholder: string;
  filterAll: string;
  filterExpense: string;
  filterIncome: string;
  filterTransfer: string;
  allCategories: string;
  allAccounts: string;
  exportCsv: string;
  noTransactionsTitle: string;
  noTransactionsSubtitle: string;
  addFirstTx: string;
  txCountLabel: string;
  totalInflowLabel: string;
  totalOutflowLabel: string;
  clearFiltersBtn: string;
  editTransaction: string;
  newTransaction: string;
  amountLabel: string;
  categoryLabel: string;
  accountLabel: string;
  toAccountLabel: string;
  dateLabel: string;
  noteLabel: string;
  notePlaceholder: string;
  saveBtn: string;
  cancelBtn: string;
  deleteBtn: string;
  confirmDeleteTx: string;
  // Validation errors
  errInvalidAmount: string;
  errMissingAccount: string;
  errSameAccount: string;
  errInvalidDate: string;
  errNoteTooLong: string;
  errRequiredField: string;
  // Reports
  reportsTitle: string;
  reportsSubtitle: string;
  periodDaily: string;
  periodWeekly: string;
  periodMonthly: string;
  periodYearly: string;
  prevPeriod: string;
  nextPeriod: string;
  dailyTrendTitle: string;
  categoryBreakdownTitle: string;
  peakSpendingDay: string;
  noDataPeriod: string;
  smartInsightTitle: string;
  insightPositive: string;
  insightBalanced: string;
  insightOverspend: string;
  selectedPeriodDetails: string;
  tapBarHint: string;
  savingsRateLabel: string;
  totalExpenseLabel: string;
  // More Hub Sections
  moreTitle: string;
  profileSubtitle: string;
  groupTogether: string;
  groupPlanning: string;
  groupFinancialStatus: string;
  groupPersonalization: string;
  backBtn: string;
  moduleJibema: string;
  moduleJibemaDesc: string;
  moduleBudgets: string;
  moduleBudgetsDesc: string;
  moduleGoals: string;
  moduleGoalsDesc: string;
  moduleHandbrake: string;
  moduleHandbrakeDesc: string;
  moduleInflation: string;
  moduleInflationDesc: string;
  moduleSavings: string;
  moduleSavingsDesc: string;
  moduleCommitments: string;
  moduleCommitmentsDesc: string;
  moduleChecks: string;
  moduleChecksDesc: string;
  moduleAccounts: string;
  moduleAccountsDesc: string;
  moduleAssets: string;
  moduleAssetsDesc: string;
  moduleNetWorth: string;
  moduleNetWorthDesc: string;
  moduleCompare: string;
  moduleCompareDesc: string;
  moduleCoach: string;
  moduleCoachDesc: string;
  moduleThemeRow: string;
  moduleThemeRowDesc: string;
  moduleResetRow: string;
  moduleResetRowDesc: string;
  // Jib-e Ma (Shared Pockets)
  jibemaTitle: string;
  jibemaSubtitle: string;
  newPocketBtn: string;
  pocketTitlePlaceholder: string;
  pocketPartnerPlaceholder: string;
  pocketDescPlaceholder: string;
  addSharedExpenseBtn: string;
  paidByMe: string;
  paidByPartner: string;
  totalSharedLabel: string;
  settlementYouOwe: string;
  settlementOwedToYou: string;
  settlementEven: string;
  // Budgets
  budgetsTitle: string;
  currentFiscalMonthBadge: string;
  fiscalMonthStartLabel: string;
  fiscalMonthStartDesc: string;
  totalMonthBudgetLabel: string;
  daysLeftStat: string;
  dailyShareStat: string;
  savingsStat: string;
  overCapStat: string;
  noBudgetsTitle: string;
  noBudgetsDesc: string;
  splitMonthlyIncomeBtn: string;
  singleCategoryCapBtn: string;
  addBudgetBtn: string;
  monthlyLimitLabel: string;
  spentOfLabel: string;
  overBudgetLabel: string;
  salarySplitTitle: string;
  salarySplitDesc: string;
  apply503020: string;
  // Goals
  goalsTitle: string;
  newGoalBtn: string;
  goalTitleLabel: string;
  targetAmountLabel: string;
  savedAmountLabel: string;
  deadlineLabel: string;
  depositBtn: string;
  depositAmountLabel: string;
  goalCompleted: string;
  noGoalsTitle: string;
  noGoalsDesc: string;
  goalsDebtShortcutTitle: string;
  goalsDebtShortcutDesc: string;
  // Smart Handbrake
  handbrakeTitle: string;
  handbrakeSubtitle: string;
  itemNamePlaceholder: string;
  itemPriceLabel: string;
  evaluatePurchaseBtn: string;
  verdictSafeTitle: string;
  verdictSafeDesc: string;
  verdictCautionTitle: string;
  verdictCautionDesc: string;
  verdictStopTitle: string;
  verdictStopDesc: string;
  daysOfAllowanceLabel: string;
  newDailyShareLabel: string;
  liquidShareLabel: string;
  // Inflation
  inflationTitle: string;
  inflationSubtitle: string;
  overallChangeLabel: string;
  currentMonthSpendLabel: string;
  prevMonthSpendLabel: string;
  // Savings Reserves
  savingsTitle: string;
  savingsSubtitle: string;
  reserveAccountsLabel: string;
  goalsProgressLabel: string;
  // Commitments
  commitmentsTitle: string;
  newCommitmentBtn: string;
  kindInstallment: string;
  kindLoan: string;
  kindReceivable: string;
  kindRecurring: string;
  titleLabel: string;
  installmentAmountLabel: string;
  totalCountLabel: string;
  paidCountLabel: string;
  nextDueLabel: string;
  payInstallmentBtn: string;
  receivePaymentBtn: string;
  completedStatus: string;
  activeStatus: string;
  noCommitmentsTitle: string;
  noCommitmentsDesc: string;
  // Checks
  checksTitle: string;
  checksSubtitle: string;
  newCheckBtn: string;
  checkIssued: string;
  checkReceived: string;
  checkPending: string;
  checkCleared: string;
  counterpartyLabel: string;
  markClearedBtn: string;
  noChecksTitle: string;
  noChecksDesc: string;
  // Assets
  assetsTitle: string;
  assetsSubtitle: string;
  newAssetBtn: string;
  assetKindGold: string;
  assetKindCurrency: string;
  assetKindStock: string;
  assetKindVehicle: string;
  assetKindProperty: string;
  assetKindOther: string;
  assetQuantityLabel: string;
  assetValueLabel: string;
  noAssetsTitle: string;
  noAssetsDesc: string;
  // Month Comparison
  compareTitle: string;
  compareSubtitle: string;
  thisMonthLabel: string;
  lastMonthLabel: string;
  // Coach & Profile
  coachTitle: string;
  coachSubtitle: string;
  profileTitle: string;
  displayNameLabel: string;
  // Accounts & Net Worth
  accountsTitle: string;
  netWorthTitle: string;
  liquidAssets: string;
  nonLiquidAssets: string;
  savingsTotal: string;
  liabilitiesTotal: string;
  receivablesTotal: string;
  newAccountBtn: string;
  accountNameLabel: string;
  accountTypeLabel: string;
  initialBalanceLabel: string;
  setDefaultBtn: string;
  defaultBadge: string;
  adjustBalanceBtn: string;
  typeCard: string;
  typeBank: string;
  typeCash: string;
  typeSavings: string;
  // Settings & PWA
  settingsTitle: string;
  languageLabel: string;
  themeLabel: string;
  themeLight: string;
  themeDark: string;
  currencyLabel: string;
  finStartDayLabel: string;
  finStartDayDesc: string;
  resetDemoBtn: string;
  resetDemoConfirm: string;
  installAppBtn: string;
  installIOSBtn: string;
  iosInstallTitle: string;
  iosInstallStep1: string;
  iosInstallStep2: string;
  closeBtn: string;
  offlineBanner: string;
  // Toasts
  toastTxAdded: string;
  toastTxUpdated: string;
  toastTxDeleted: string;
  toastBudgetSaved: string;
  toastGoalCreated: string;
  toastGoalDeposited: string;
  toastCommitmentAdded: string;
  toastCommitmentPaid: string;
  toastAccountSaved: string;
  toastAssetSaved: string;
  toastCheckSaved: string;
  toastPocketSaved: string;
  toastSettingsSaved: string;
  toastDemoReset: string;
  toastCsvExported: string;
  toastAuthError: string;
}

const FA: Translations = {
  appName: 'جیب من',
  tagline: 'حسابدار شخصی هوشمند و دوزبانه',
  langSwitchLabel: 'زبان: فارسی',
  welcomeTitle: 'به جیب من خوش اومدی',
  welcomeSubtitle: 'کد ۸ رقمی ربات (/web) را وارد کن یا با گوگل و نسخه دمو وارد شو',
  codeLabel: 'کد ربات یا کد دمو',
  codePlaceholder: '12345678',
  codeHint: 'برای آزمایش سریع می‌توانید کد دمو 12345678 را وارد کنید',
  signInCodeBtn: 'ورود با کد',
  invalidCodeError: 'کد وارد شده ۸ رقمی نیست. برای تست از کد 12345678 یا دکمه دمو استفاده کنید.',
  demoCodeHint: 'کد آزمایشی: 12345678',
  orDivider: 'یا',
  signInGoogle: 'ورود با حساب گوگل (ذخیره ابری)',
  enterDemo: 'ورود فوری به فضای دمو',
  signingIn: 'در حال ورود...',
  signOut: 'خروج از حساب',
  cloudSynced: 'همگام‌سازی ابری فعال',
  demoModeBadge: 'حالت دمو محلی',
  authHeroBadge: 'پلتفرم مدیریت مالی شخصی',
  authHeroTitle: 'تصویر شفاف از پول امروز و آینده مالی تو',
  authHeroDesc: 'سهم خرج روزانه، بودجه ماهانه، ارزش خالص دارایی‌ها و اقساط را در یک داشبورد دقیق و دوزبانه مدیریت کن.',
  authStatSafeTitle: 'سهم مجاز روزانه',
  authStatSafeDesc: 'محاسبه دقیق بر اساس اقساط پیش‌رو و روزهای مانده تا پایان دوره مالی',
  authStatNetTitle: 'تراز کل و دارایی‌ها',
  authStatNetDesc: 'رصد هم‌زمان حساب‌ها، طلا، ارز، سهام، چک‌ها و تعهدات',
  authStatSyncTitle: 'دوزبانه و همگام‌سازی ابری',
  authStatSyncDesc: 'رابط راست‌به‌چپ فارسی و انگلیسی با تقویم شمسی و ذخیره امن',
  navToday: 'امروز',
  navTransactions: 'تراکنش‌ها',
  navAdd: 'افزودن',
  navReports: 'گزارش',
  navMore: 'بیشتر',
  greetingMorning: 'صبح بخیر',
  greetingAfternoon: 'روز بخیر',
  greetingEvening: 'عصر بخیر',
  greetingNight: 'شب بخیر',
  dearSuffix: 'جان',
  todayHeroSubPrompt: 'نبض نقدینگی و برنامه خرج امروزت در یک نگاه',
  totalAccountsHeading: 'جمع حساب‌ها',
  assetsPlusAccountsLabel: 'کل دارایی و نقدینگی',
  assetsTitleShort: 'دارایی‌ها',
  addAssetPlusBtn: 'ثبت دارایی +',
  safeToSpendTitle: 'امروز چقدر می‌تونم خرج کنم؟',
  daysLeftToMonthEnd: 'روز تا آخر ماه',
  daysLeftSuffix: 'روز مانده تا پایان دوره',
  dailyShareLabel: 'سهم امروز',
  spentTodayLabel: 'خرج امروز',
  remainingTodayLabel: 'مانده مجاز امروز',
  detailsBtn: 'جزئیات',
  hideDetailsBtn: 'بستن جزئیات',
  safeOkHeadline: 'وضعیت جیب امروز روبه‌راهه رفیق',
  safeWarnHeadline: 'کم‌کم به سقف امروز نزدیک می‌شی',
  safeOverHeadline: 'سهم امروزت تموم شد رفیق',
  safeOkNote: 'با همین ریتم تا پایان ماه مالی با خیال راحت پیش می‌ری.',
  safeWarnNote: 'بیش از ۸۰٪ سهم امروزت مصرف شده؛ برای بقیه روز سبک‌تر خرج کن.',
  safeOverNote: 'بیشتر از سهم امروز خرج کردی؛ فردا جبران می‌کنیم 💪',
  safeDangerNote: 'موجودی این حساب پس از کسر اقساط نزدیک کافی نیست.',
  suggestedAccountLabel: 'حساب پیشنهادی جایگزین',
  switchAccountBtn: 'تغییر حساب',
  totalBalanceTitle: 'جمع حساب‌ها',
  monthlyOverviewTitle: 'خلاصه این ماه',
  incomeLabel: 'درآمد',
  expenseLabel: 'هزینه',
  netBalanceLabel: 'تراز خالص',
  spendRatioLabel: 'نسبت خرج به درآمد',
  upcomingCommitmentsTitle: 'اقساط و تعهدات',
  loansSectionTitle: 'وام‌ها',
  reminderPrefix: 'یادآوری',
  daysUntilDue: 'روز دیگر',
  monthlyPaymentLabel: 'ماهانه',
  settledPctLabel: 'تسویه شده',
  viewAll: 'همه',
  noUpcomingCommitments: 'وام یا تعهد فعالی ثبت نشده است.',
  recentTransactionsTitle: 'آخرین تراکنش‌ها',
  quickExpense: 'ثبت هزینه',
  quickIncome: 'ثبت درآمد',
  quickTransfer: 'انتقال حساب',
  cashflowSparkTitle: 'روند ۷ روز اخیر',
  accountAllocationLabel: 'ترکیب حساب‌ها',
  spentPctUsed: 'مصرف شده از سهم امروز',
  addSheetTitle: 'چی اضافه کنیم؟',
  addActionExpense: 'ثبت هزینه',
  addActionExpenseDesc: 'خرج جدید را (خوراک، پوشاک، قبض، اجاره، اشتراک و...) سریع ثبت کن',
  addActionIncome: 'ثبت درآمد',
  addActionIncomeDesc: 'هر دریافتی مثل حقوق، پورسانت و... را سریع ثبت کن',
  addActionBudget: 'ثبت بودجه',
  addActionBudgetDesc: 'می‌تونی حقوق دریافتی‌ات را بودجه‌بندی کنی',
  addActionSavings: 'پس‌انداز',
  addActionSavingsDesc: 'بخشی از پولت را کنار بذار و ارزش پس‌اندازت را ببین',
  addActionDebt: 'بدهی و اقساط',
  addActionDebtDesc: 'قسط، وام، اجاره و اشتراک را ثبت کن',
  addActionAccount: 'حساب جدید',
  addActionAccountDesc: 'حساب بانکی، پول نقد، کیف پول یا حساب سرمایه‌گذاری را اضافه کن',
  addActionAsset: 'دارایی جدید',
  addActionAssetDesc: 'طلا، ارز، سهام، خودرو یا ملک را با ارزش فعلی‌اش ثبت کن',
  transactionsTitle: 'تراکنش‌ها',
  searchPlaceholder: 'جستجو در توضیح و دسته...',
  filterAll: 'همه',
  filterExpense: 'هزینه',
  filterIncome: 'درآمد',
  filterTransfer: 'انتقال',
  allCategories: 'همه دسته‌ها',
  allAccounts: 'همه حساب‌ها',
  exportCsv: 'خروجی CSV',
  noTransactionsTitle: 'تراکنشی پیدا نشد',
  noTransactionsSubtitle: 'فیلترها را تغییر دهید یا اولین تراکنش خود را ثبت کنید.',
  addFirstTx: 'ثبت تراکنش جدید',
  txCountLabel: 'تعداد تراکنش',
  totalInflowLabel: 'مجموع ورودی',
  totalOutflowLabel: 'مجموع خروجی',
  clearFiltersBtn: 'پاک‌کردن فیلترها',
  editTransaction: 'ویرایش تراکنش',
  newTransaction: 'تراکنش جدید',
  amountLabel: 'مبلغ',
  categoryLabel: 'دسته‌بندی',
  accountLabel: 'حساب',
  toAccountLabel: 'به حساب مقصد',
  dateLabel: 'تاریخ',
  noteLabel: 'توضیح',
  notePlaceholder: 'مثلاً نهار کاری یا خرید سوپرمارکت...',
  saveBtn: 'ذخیره',
  cancelBtn: 'انصراف',
  deleteBtn: 'حذف',
  confirmDeleteTx: 'این تراکنش حذف شود؟',
  errInvalidAmount: 'لطفاً مبلغ معتبر و بزرگ‌تر از صفر وارد کنید.',
  errMissingAccount: 'انتخاب حساب الزامی است.',
  errSameAccount: 'حساب مبدأ و مقصد نمی‌توانند یکسان باشند.',
  errInvalidDate: 'فرمت تاریخ نامعتبر است.',
  errNoteTooLong: 'توضیح نباید بیشتر از ۲۰۰ کاراکتر باشد.',
  errRequiredField: 'این فیلد الزامی است.',
  reportsTitle: 'گزارش‌ها',
  reportsSubtitle: 'خلاصه‌ای درآمد و خرج بر اساس بازه‌ی انتخابی',
  periodDaily: 'روزانه',
  periodWeekly: 'هفتگی',
  periodMonthly: 'ماهانه',
  periodYearly: 'سالانه',
  prevPeriod: 'دوره قبل',
  nextPeriod: 'دوره بعد',
  dailyTrendTitle: 'روند درآمد و هزینه',
  categoryBreakdownTitle: 'تفکیک هزینه‌ها بر اساس دسته',
  peakSpendingDay: 'پرهزینه‌ترین بازه',
  noDataPeriod: 'در این بازه زمانی تراکنشی ثبت نشده است.',
  smartInsightTitle: 'تحلیل وضعیت دوره',
  insightPositive: 'نرخ پس‌انداز این دوره بسیار خوب است و هزینه‌ها زیر ۷۰٪ درآمد مانده‌اند.',
  insightBalanced: 'هزینه‌ها بین ۷۰٪ تا ۹۵٪ درآمد است؛ کنترل بودجه دسته‌های پرمصرف توصیه می‌شود.',
  insightOverspend: 'مخارج این دوره از درآمد بیشتر یا نزدیک به کل درآمد بوده است؛ بودجه‌ها را بازبینی کنید.',
  selectedPeriodDetails: 'جزئیات بازه انتخابی',
  tapBarHint: 'روی هر ستون کلیک کنید تا جزئیات همان بازه نمایش داده شود',
  savingsRateLabel: 'نرخ پس‌انداز',
  totalExpenseLabel: 'کل هزینه',
  moreTitle: 'بیشتر',
  profileSubtitle: 'حساب کاربری و تنظیمات',
  groupTogether: 'با هم',
  groupPlanning: 'برنامه‌ریزی',
  groupFinancialStatus: 'وضعیت مالی',
  groupPersonalization: 'شخصی‌سازی',
  backBtn: 'بازگشت',
  moduleJibema: 'جیب ما',
  moduleJibemaDesc: 'خرج‌های مشترکی که هر دومون ازش باخبر می‌شیم',
  moduleBudgets: 'بودجه ماه',
  moduleBudgetsDesc: 'سقف خرجت رو تعیین کن',
  moduleGoals: 'اهداف',
  moduleGoalsDesc: 'قدم‌به‌قدم به چیزی که می‌خوای برس',
  moduleHandbrake: 'ترمز دستی هوشمند',
  moduleHandbrakeDesc: 'قبل از یه خرید بزرگ، از جیبت بپرس',
  moduleInflation: 'تورم من',
  moduleInflationDesc: 'از تورمم چخبر؟',
  moduleSavings: 'پس‌انداز',
  moduleSavingsDesc: 'بخشی از حقوقت را کنار بذار',
  moduleCommitments: 'بدهی و اقساط',
  moduleCommitmentsDesc: 'سررسیدها و مانده‌ی بدهی',
  moduleChecks: 'چک‌ها',
  moduleChecksDesc: 'سررسید چکهات یادت نره',
  moduleAccounts: 'حساب‌ها',
  moduleAccountsDesc: 'موجودی حساب‌های بانکی',
  moduleAssets: 'دارایی‌ها',
  moduleAssetsDesc: 'طلا، سکه، ارز، سهام، خودرو و ملک',
  moduleNetWorth: 'ارزش خالص',
  moduleNetWorthDesc: 'تصویر کلی دارایی‌ها و بدهی‌ها',
  moduleCompare: 'مقایسه ماه‌ها',
  moduleCompareDesc: 'خرج و درآمدت چه تغییری کرده',
  moduleCoach: 'شخصیت و لحن',
  moduleCoachDesc: 'مربی‌ات رو انتخاب کن',
  moduleThemeRow: 'حالت روز و شب',
  moduleThemeRowDesc: 'روشن یا تاریک؛ هر کدوم راحت‌تره',
  moduleResetRow: 'ریست اطلاعات',
  moduleResetRowDesc: 'حذف همه‌ی مبلغ‌ها و داده‌ها',
  jibemaTitle: 'جیب ما',
  jibemaSubtitle: 'خرج‌های مشترکتون رو اینجا می‌تونید ثبت کنید',
  newPocketBtn: 'گروه مشترک جدید',
  pocketTitlePlaceholder: 'مثلاً سفر شمال یا خونه',
  pocketPartnerPlaceholder: 'نام هم‌جیب (مثلاً علی)',
  pocketDescPlaceholder: 'توضیح کوتاه گروه مشترک...',
  addSharedExpenseBtn: 'ثبت خرج مشترک',
  paidByMe: 'پرداخت توسط من',
  paidByPartner: 'پرداخت توسط هم‌جیب',
  totalSharedLabel: 'کل خرج مشترک',
  settlementYouOwe: 'سهمی که باید بپردازی:',
  settlementOwedToYou: 'طلب تو از هم‌جیب:',
  settlementEven: 'حساب‌ها کاملاً تسویه و برابر است',
  budgetsTitle: 'بودجه‌ی ماه',
  currentFiscalMonthBadge: 'ماه مالی جاری',
  fiscalMonthStartLabel: 'شروع ماه مالی',
  fiscalMonthStartDesc: 'ماه تقویمی، از روز ۱ تا آخر ماه',
  totalMonthBudgetLabel: 'سقف کل خرج ماه',
  daysLeftStat: 'روزهای مانده',
  dailyShareStat: 'سهم هر روز',
  savingsStat: 'پس‌انداز',
  overCapStat: 'دسته‌های ازحدگذشته',
  noBudgetsTitle: 'هنوز بودجه‌ای نساختی',
  noBudgetsDesc: 'حقوق ماهانه‌ات را بین دسته‌ها تقسیم کن، در ۸۰٪ و ۱۰۰٪ سقف هر دسته، ربات بهت هشدار می‌ده.',
  splitMonthlyIncomeBtn: 'تفکیک حقوق ماهانه',
  singleCategoryCapBtn: 'سقف تکی برای یک دسته',
  addBudgetBtn: 'سقف تکی برای یک دسته',
  monthlyLimitLabel: 'سقف ماهانه',
  spentOfLabel: 'از',
  overBudgetLabel: 'عبور از سقف بودجه',
  salarySplitTitle: 'تفکیک هوشمند حقوق ماهانه',
  salarySplitDesc: 'تقسیم خودکار حقوق این ماه بین دسته‌های اصلی بر اساس قانون ۵۰ / ۳۰ / ۲۰',
  apply503020: 'تفکیک حقوق ماهانه',
  goalsTitle: 'اهداف',
  newGoalBtn: 'هدف جدید',
  goalTitleLabel: 'عنوان هدف (مثلاً لپ‌تاپ یا سفر)',
  targetAmountLabel: 'مبلغ هدف',
  savedAmountLabel: 'پس‌انداز فعلی',
  deadlineLabel: 'تاریخ هدف',
  depositBtn: 'واریز',
  depositAmountLabel: 'مبلغ واریزی',
  goalCompleted: 'تکمیل شد',
  noGoalsTitle: 'هنوز هدفی نساختی.',
  noGoalsDesc: 'مثلاً «لپ‌تاپ» یا «سفر».',
  goalsDebtShortcutTitle: 'بدهی و اقساط',
  goalsDebtShortcutDesc: 'قسط یا وام داری؟ اینجا ثبتش کن',
  handbrakeTitle: 'ترمز دستی هوشمند',
  handbrakeSubtitle: 'قبل از یه خرید بزرگ، تأثیرش روی سهم روزانه و نقدینگی‌ات رو ببین',
  itemNamePlaceholder: 'مثلاً گوشی جدید، ساعت، بلیط سفر...',
  itemPriceLabel: 'مبلغ خرید احتمالی',
  evaluatePurchaseBtn: 'بررسی با جیب من',
  verdictSafeTitle: 'چراغ سبز — خرید امن است',
  verdictSafeDesc: 'این خرید به تعادل مالی این دوره‌ات ضربه نمی‌زند.',
  verdictCautionTitle: 'چراغ زرد — کمی با احتیاط',
  verdictCautionDesc: 'بخش مهمی از سهم روزانه یا نقدینگی آزادت مصرف می‌شود؛ اگر ضروری نیست صبر کن.',
  verdictStopTitle: 'ترمز دستی بکش — فعلاً دست نگه دار!',
  verdictStopDesc: 'این هزینه فشار زیادی به نقدینگی ماهت می‌آورد؛ بهتره قسطی کنی یا به ماه بعد موکول شود.',
  daysOfAllowanceLabel: 'معادل چند روز سهم مجاز',
  newDailyShareLabel: 'سهم روزانه بعد از خرید',
  liquidShareLabel: 'درصد از نقدینگی آزاد',
  inflationTitle: 'تورم من',
  inflationSubtitle: 'مقایسه سبد هزینه‌های این ماهت با ماه قبل',
  overallChangeLabel: 'تغییر کل مخارج ماهانه',
  currentMonthSpendLabel: 'این ماه',
  prevMonthSpendLabel: 'ماه قبل',
  savingsTitle: 'پس‌انداز',
  savingsSubtitle: 'مدیریت حساب‌های پس‌انداز و اهداف مالی کنار گذاشته شده',
  reserveAccountsLabel: 'حساب‌های پس‌انداز',
  goalsProgressLabel: 'اهداف پس‌انداز',
  commitmentsTitle: 'بدهی و اقساط',
  newCommitmentBtn: 'ثبت قسط، وام یا طلب جدید',
  kindInstallment: 'قسط',
  kindLoan: 'وام',
  kindReceivable: 'طلب',
  kindRecurring: 'اشتراک ماهانه',
  titleLabel: 'عنوان',
  installmentAmountLabel: 'مبلغ هر دوره',
  totalCountLabel: 'تعداد کل',
  paidCountLabel: 'تعداد پرداخت‌شده',
  nextDueLabel: 'سررسید بعدی',
  payInstallmentBtn: 'پرداخت این دوره',
  receivePaymentBtn: 'ثبت دریافت',
  completedStatus: 'تسویه شده',
  activeStatus: 'فعال',
  noCommitmentsTitle: 'هنوز بدهی یا قسطی ثبت نشده',
  noCommitmentsDesc: 'اقساط، وام‌ها و اشتراک‌های خود را اینجا اضافه کنید.',
  checksTitle: 'چک‌ها',
  checksSubtitle: 'پیگیری سررسید چک‌های پرداختی و دریافتی تا یادت نره',
  newCheckBtn: 'ثبت چک جدید',
  checkIssued: 'چک پرداختی (صادر شده)',
  checkReceived: 'چک دریافتی',
  checkPending: 'در انتظار سررسید',
  checkCleared: 'پاس شده',
  counterpartyLabel: 'در وجه / از طرف',
  markClearedBtn: 'پاس شد',
  noChecksTitle: 'چکی ثبت نشده است',
  noChecksDesc: 'چک‌های صیادی و سررسیددار را برای یادآوری اینجا اضافه کنید.',
  assetsTitle: 'دارایی‌ها',
  assetsSubtitle: 'طلا، سکه، ارز، سهام، خودرو و ملک',
  newAssetBtn: 'ثبت دارایی جدید',
  assetKindGold: 'طلا و سکه',
  assetKindCurrency: 'ارز خارجی',
  assetKindStock: 'سهام و صندوق',
  assetKindVehicle: 'خودرو',
  assetKindProperty: 'ملک',
  assetKindOther: 'سایر دارایی‌ها',
  assetQuantityLabel: 'مقدار / توضیح (مثلاً ۲ گرم)',
  assetValueLabel: 'ارزش فعلی',
  noAssetsTitle: 'دارایی ثبت نشده است',
  noAssetsDesc: 'طلا، ارز، سهام یا خودروی خود را اضافه کنید تا ارزش خالصتان دقیق محاسبه شود.',
  compareTitle: 'مقایسه ماه‌ها',
  compareSubtitle: 'خرج و درآمدت نسبت به ماه گذشته چه تغییری کرده؟',
  thisMonthLabel: 'ماه جاری',
  lastMonthLabel: 'ماه گذشته',
  coachTitle: 'شخصیت و لحن',
  coachSubtitle: 'مربی مالی‌ات رو انتخاب کن تا پیام‌ها با لحن دلخواهت نمایش داده بشه',
  profileTitle: 'حساب کاربری و تنظیمات',
  displayNameLabel: 'نام نمایشی',
  accountsTitle: 'حساب‌ها',
  netWorthTitle: 'ارزش خالص (Net Worth)',
  liquidAssets: 'جمع حساب‌ها',
  nonLiquidAssets: 'دارایی‌ها (طلا، ارز، ...)',
  savingsTotal: 'پس‌انداز اهداف',
  liabilitiesTotal: 'مانده بدهی و چک پرداختی',
  receivablesTotal: 'طلب و چک دریافتی',
  newAccountBtn: 'افزودن حساب جدید',
  accountNameLabel: 'نام حساب',
  accountTypeLabel: 'نوع حساب',
  initialBalanceLabel: 'موجودی فعلی',
  setDefaultBtn: 'تنظیم به عنوان حساب اصلی',
  defaultBadge: 'اصلی',
  adjustBalanceBtn: 'اصلاح موجودی',
  typeCard: 'کارت بانکی',
  typeBank: 'حساب بانکی',
  typeCash: 'پول نقد',
  typeSavings: 'حساب پس‌انداز',
  settingsTitle: 'حساب کاربری و تنظیمات',
  languageLabel: 'زبان رابط کاربری',
  themeLabel: 'حالت روز و شب',
  themeLight: 'روشن',
  themeDark: 'تیره',
  currencyLabel: 'واحد پول نمایشی',
  finStartDayLabel: 'روز شروع ماه مالی',
  finStartDayDesc: 'محاسبه «سهم امروز» و بودجه ماه بر اساس این روز انجام می‌شود (۱ تا ۲۸).',
  resetDemoBtn: 'ریست اطلاعات',
  resetDemoConfirm: 'تمام داده‌ها و مبالغ فعلی به حالت اولیه بازگردانده شوند؟',
  installAppBtn: 'نصب برنامه (PWA)',
  installIOSBtn: 'راهنمای نصب در iOS',
  iosInstallTitle: 'نصب جیب من روی آیفون و آیپد',
  iosInstallStep1: '۱. دکمه Share را در نوار پایین سافاری لمس کنید.',
  iosInstallStep2: '۲. گزینه Add to Home Screen را انتخاب کنید.',
  closeBtn: 'بستن',
  offlineBanner: 'حالت آفلاین — داده‌ها به‌صورت محلی در دسترس هستند.',
  toastTxAdded: 'تراکنش با موفقیت ثبت شد.',
  toastTxUpdated: 'تراکنش بروزرسانی شد.',
  toastTxDeleted: 'تراکنش حذف شد.',
  toastBudgetSaved: 'بودجه ذخیره شد.',
  toastGoalCreated: 'هدف جدید ایجاد شد.',
  toastGoalDeposited: 'مبلغ به هدف اضافه شد.',
  toastCommitmentAdded: 'تعهد مالی ثبت شد.',
  toastCommitmentPaid: 'پرداخت دوره ثبت و با موجودی حساب همگام شد.',
  toastAccountSaved: 'اطلاعات حساب ذخیره شد.',
  toastAssetSaved: 'دارایی ذخیره شد.',
  toastCheckSaved: 'چک ثبت و بروزرسانی شد.',
  toastPocketSaved: 'گروه و هزینه مشترک ثبت شد.',
  toastSettingsSaved: 'تنظیمات ذخیره شد.',
  toastDemoReset: 'اطلاعات به حالت اولیه بازنشانی شد.',
  toastCsvExported: 'فایل CSV تراکنش‌ها دانلود شد.',
  toastAuthError: 'ورود با گوگل انجام نشد؛ لطفاً دوباره تلاش کنید.',
};

const EN: Translations = {
  appName: 'Jib-e Man',
  tagline: 'Smart Bilingual Personal Finance',
  langSwitchLabel: 'Language: English',
  welcomeTitle: 'Welcome to Jib-e Man',
  welcomeSubtitle: 'Enter the 8-digit bot code (/web), sign in with Google, or explore the demo workspace',
  codeLabel: 'Bot code or Demo code',
  codePlaceholder: '12345678',
  codeHint: 'Use demo code 12345678 for quick access',
  signInCodeBtn: 'Sign in with code',
  invalidCodeError: 'Enter an 8-digit code (e.g. demo code 12345678) or use Demo Workspace.',
  demoCodeHint: 'Demo code: 12345678',
  orDivider: 'or',
  signInGoogle: 'Continue with Google (Cloud Sync)',
  enterDemo: 'Open Demo Workspace',
  signingIn: 'Signing in…',
  signOut: 'Sign out',
  cloudSynced: 'Cloud Sync Active',
  demoModeBadge: 'Local Demo Mode',
  authHeroBadge: 'Personal Finance Workspace',
  authHeroTitle: 'Clarity over today’s cashflow and tomorrow’s wealth',
  authHeroDesc: 'Track daily safe-to-spend, monthly category caps, asset net worth, and upcoming installments in one bilingual workspace.',
  authStatSafeTitle: 'Daily Safe-to-Spend',
  authStatSafeDesc: 'Auto-calculated from upcoming commitments and cycle days left',
  authStatNetTitle: 'Complete Net Worth',
  authStatNetDesc: 'Bank accounts, gold, FX, stocks, checks, and loans unified',
  authStatSyncTitle: 'Bilingual & Cloud Synced',
  authStatSyncDesc: 'Seamless RTL Persian with Jalali dates and LTR English',
  navToday: 'Today',
  navTransactions: 'Transactions',
  navAdd: 'Add',
  navReports: 'Reports',
  navMore: 'More',
  greetingMorning: 'Good morning',
  greetingAfternoon: 'Good afternoon',
  greetingEvening: 'Good evening',
  greetingNight: 'Good night',
  dearSuffix: '',
  todayHeroSubPrompt: 'Your daily liquidity pulse and spending plan at a glance',
  totalAccountsHeading: 'Total Accounts',
  assetsPlusAccountsLabel: 'Cash & Assets',
  assetsTitleShort: 'Assets',
  addAssetPlusBtn: 'Add Asset +',
  safeToSpendTitle: 'How much can I spend today?',
  daysLeftToMonthEnd: 'days to cycle end',
  daysLeftSuffix: 'days left in cycle',
  dailyShareLabel: 'Today’s share',
  spentTodayLabel: 'Spent today',
  remainingTodayLabel: 'Remaining today',
  detailsBtn: 'Details',
  hideDetailsBtn: 'Hide details',
  safeOkHeadline: 'You are right on track today',
  safeWarnHeadline: 'Approaching today’s daily cap',
  safeOverHeadline: 'Today’s share is used up',
  safeOkNote: 'Keep this comfortable pace through the rest of the cycle.',
  safeWarnNote: 'Over 80% of today’s share is spent; keep remaining expenses light.',
  safeOverNote: 'You exceeded today’s daily share; we’ll rebalance tomorrow 💪',
  safeDangerNote: 'Balance after upcoming commitments leaves no spare buffer for this account.',
  suggestedAccountLabel: 'Suggested alternative account',
  switchAccountBtn: 'Switch account',
  totalBalanceTitle: 'Total Accounts',
  monthlyOverviewTitle: 'This Month Overview',
  incomeLabel: 'Income',
  expenseLabel: 'Expense',
  netBalanceLabel: 'Net Balance',
  spendRatioLabel: 'Expense to income ratio',
  upcomingCommitmentsTitle: 'Installments & Commitments',
  loansSectionTitle: 'Loans',
  reminderPrefix: 'Reminder',
  daysUntilDue: 'days left',
  monthlyPaymentLabel: 'Monthly',
  settledPctLabel: 'settled',
  viewAll: 'All',
  noUpcomingCommitments: 'No active loans or installments yet.',
  recentTransactionsTitle: 'Recent Transactions',
  quickExpense: 'Log Expense',
  quickIncome: 'Log Income',
  quickTransfer: 'Transfer',
  cashflowSparkTitle: '7-Day Trend',
  accountAllocationLabel: 'Account Mix',
  spentPctUsed: 'of daily share used',
  addSheetTitle: 'What should we add?',
  addActionExpense: 'Log Expense',
  addActionExpenseDesc: 'Quickly record food, clothing, bills, rent, or subscriptions',
  addActionIncome: 'Log Income',
  addActionIncomeDesc: 'Record salary, freelance payouts, commissions, or bonuses',
  addActionBudget: 'Set Budget',
  addActionBudgetDesc: 'Allocate monthly spending caps from your income',
  addActionSavings: 'Savings',
  addActionSavingsDesc: 'Set money aside and watch your reserves grow',
  addActionDebt: 'Debts & Installments',
  addActionDebtDesc: 'Track loans, installments, rent, and recurring bills',
  addActionAccount: 'New Account',
  addActionAccountDesc: 'Add a bank card, cash wallet, savings, or investment account',
  addActionAsset: 'New Asset',
  addActionAssetDesc: 'Track gold, currency, stocks, vehicle, or real estate value',
  transactionsTitle: 'Transactions',
  searchPlaceholder: 'Search notes and categories...',
  filterAll: 'All',
  filterExpense: 'Expense',
  filterIncome: 'Income',
  filterTransfer: 'Transfer',
  allCategories: 'All Categories',
  allAccounts: 'All Accounts',
  exportCsv: 'Export CSV',
  noTransactionsTitle: 'No transactions found',
  noTransactionsSubtitle: 'Adjust your search filters or log your first transaction.',
  addFirstTx: 'Add Transaction',
  txCountLabel: 'Entries',
  totalInflowLabel: 'Total Inflow',
  totalOutflowLabel: 'Total Outflow',
  clearFiltersBtn: 'Clear filters',
  editTransaction: 'Edit Transaction',
  newTransaction: 'New Transaction',
  amountLabel: 'Amount',
  categoryLabel: 'Category',
  accountLabel: 'Account',
  toAccountLabel: 'Destination Account',
  dateLabel: 'Date',
  noteLabel: 'Note',
  notePlaceholder: 'e.g. Team lunch or weekly groceries...',
  saveBtn: 'Save',
  cancelBtn: 'Cancel',
  deleteBtn: 'Delete',
  confirmDeleteTx: 'Delete this transaction?',
  errInvalidAmount: 'Please enter a valid positive amount.',
  errMissingAccount: 'Please select an account.',
  errSameAccount: 'Source and destination accounts must differ.',
  errInvalidDate: 'Please select a valid date.',
  errNoteTooLong: 'Note cannot exceed 200 characters.',
  errRequiredField: 'This field is required.',
  reportsTitle: 'Reports',
  reportsSubtitle: 'Income & expense summary by selected timeframe',
  periodDaily: 'Daily',
  periodWeekly: 'Weekly',
  periodMonthly: 'Monthly',
  periodYearly: 'Yearly',
  prevPeriod: 'Previous period',
  nextPeriod: 'Next period',
  dailyTrendTitle: 'Income vs Expense Trend',
  categoryBreakdownTitle: 'Spending by Category',
  peakSpendingDay: 'Peak Spending',
  noDataPeriod: 'No transactions recorded in this period.',
  smartInsightTitle: 'Cycle Insight',
  insightPositive: 'Strong savings rate — expenses stay below 70% of income.',
  insightBalanced: 'Spending sits between 70% and 95% of income. Watch top categories.',
  insightOverspend: 'Expenses are near or above income for this period. Review category caps.',
  selectedPeriodDetails: 'Selected Point',
  tapBarHint: 'Click any bar to inspect that period’s cashflow',
  savingsRateLabel: 'Savings Rate',
  totalExpenseLabel: 'Total Spent',
  moreTitle: 'More',
  profileSubtitle: 'Account & preferences',
  groupTogether: 'Together',
  groupPlanning: 'Planning',
  groupFinancialStatus: 'Financial Status',
  groupPersonalization: 'Personalization',
  backBtn: 'Back',
  moduleJibema: 'Jib-e Ma (Shared)',
  moduleJibemaDesc: 'Shared expenses that both of us stay synced on',
  moduleBudgets: 'Monthly Budget',
  moduleBudgetsDesc: 'Set your monthly spending limits',
  moduleGoals: 'Goals',
  moduleGoalsDesc: 'Step-by-step toward what you want',
  moduleHandbrake: 'Smart Handbrake',
  moduleHandbrakeDesc: 'Ask your wallet before a big purchase',
  moduleInflation: 'My Inflation',
  moduleInflationDesc: 'How is your personal inflation trending?',
  moduleSavings: 'Savings',
  moduleSavingsDesc: 'Set aside a slice of your income',
  moduleCommitments: 'Debts & Installments',
  moduleCommitmentsDesc: 'Due dates and remaining debt balances',
  moduleChecks: 'Checks',
  moduleChecksDesc: 'Never miss a check due date',
  moduleAccounts: 'Accounts',
  moduleAccountsDesc: 'Bank account and wallet balances',
  moduleAssets: 'Assets',
  moduleAssetsDesc: 'Gold, coins, FX, stocks, vehicle & property',
  moduleNetWorth: 'Net Worth',
  moduleNetWorthDesc: 'Complete picture of assets and liabilities',
  moduleCompare: 'Compare Months',
  moduleCompareDesc: 'How your income and spending shifted',
  moduleCoach: 'Coach Personality',
  moduleCoachDesc: 'Pick your financial coach & tone',
  moduleThemeRow: 'Day & Night Mode',
  moduleThemeRowDesc: 'Light or dark — whichever feels best',
  moduleResetRow: 'Reset Data',
  moduleResetRowDesc: 'Reset all balances and workspace records',
  jibemaTitle: 'Jib-e Ma',
  jibemaSubtitle: 'Track shared expenses and see who owes whom',
  newPocketBtn: 'New Shared Group',
  pocketTitlePlaceholder: 'e.g. Apartment or Weekend Trip',
  pocketPartnerPlaceholder: 'Partner name (e.g. Ali)',
  pocketDescPlaceholder: 'Short group description...',
  addSharedExpenseBtn: 'Add Shared Expense',
  paidByMe: 'Paid by me',
  paidByPartner: 'Paid by partner',
  totalSharedLabel: 'Total Shared Spend',
  settlementYouOwe: 'You owe partner:',
  settlementOwedToYou: 'Partner owes you:',
  settlementEven: 'All shared balances are settled',
  budgetsTitle: 'Monthly Budget',
  currentFiscalMonthBadge: 'Current Fiscal Cycle',
  fiscalMonthStartLabel: 'Cycle Start Day',
  fiscalMonthStartDesc: 'Calendar cycle from start day to cycle end',
  totalMonthBudgetLabel: 'Total Monthly Cap',
  daysLeftStat: 'Days Left',
  dailyShareStat: 'Daily Share',
  savingsStat: 'Savings',
  overCapStat: 'Over Cap',
  noBudgetsTitle: 'No budgets created yet',
  noBudgetsDesc: 'Split your monthly income across categories and receive alerts at 80% and 100%.',
  splitMonthlyIncomeBtn: 'Split Monthly Income',
  singleCategoryCapBtn: 'Single Category Cap',
  addBudgetBtn: 'Set Category Budget',
  monthlyLimitLabel: 'Monthly Limit',
  spentOfLabel: 'of',
  overBudgetLabel: 'Over budget',
  salarySplitTitle: '50 / 30 / 20 Budget Assistant',
  salarySplitDesc: 'Auto-distribute category caps based on this month’s income',
  apply503020: 'Split Monthly Income',
  goalsTitle: 'Goals',
  newGoalBtn: 'New Goal',
  goalTitleLabel: 'Goal title (e.g. Laptop or Trip)',
  targetAmountLabel: 'Target Amount',
  savedAmountLabel: 'Saved Amount',
  deadlineLabel: 'Target Date',
  depositBtn: 'Deposit',
  depositAmountLabel: 'Deposit Amount',
  goalCompleted: 'Completed',
  noGoalsTitle: 'No goals created yet.',
  noGoalsDesc: 'For example “Laptop” or “Travel”.',
  goalsDebtShortcutTitle: 'Debts & Installments',
  goalsDebtShortcutDesc: 'Have a loan or installment? Register it here',
  handbrakeTitle: 'Smart Handbrake',
  handbrakeSubtitle: 'Check how a big purchase impacts your daily share and liquidity first',
  itemNamePlaceholder: 'e.g. New phone, watch, flight tickets...',
  itemPriceLabel: 'Estimated Purchase Price',
  evaluatePurchaseBtn: 'Ask My Wallet',
  verdictSafeTitle: 'Green Light — Safe to Buy',
  verdictSafeDesc: 'This purchase keeps your cycle liquidity and daily share balanced.',
  verdictCautionTitle: 'Yellow Light — Proceed Carefully',
  verdictCautionDesc: 'Takes a noticeable chunk of your daily allowance or free cash.',
  verdictStopTitle: 'Pull the Handbrake — Hold Off!',
  verdictStopDesc: 'This puts heavy pressure on your cycle cashflow. Wait or split into installments.',
  daysOfAllowanceLabel: 'Days of Daily Allowance',
  newDailyShareLabel: 'Projected Daily Share',
  liquidShareLabel: 'Share of Free Cash',
  inflationTitle: 'My Inflation',
  inflationSubtitle: 'Compare this month’s personal basket against last month',
  overallChangeLabel: 'Overall Monthly Spend Shift',
  currentMonthSpendLabel: 'This Month',
  prevMonthSpendLabel: 'Last Month',
  savingsTitle: 'Savings',
  savingsSubtitle: 'Track reserve accounts and goal savings side-by-side',
  reserveAccountsLabel: 'Savings Accounts',
  goalsProgressLabel: 'Savings Goals',
  commitmentsTitle: 'Debts & Installments',
  newCommitmentBtn: 'Add Loan, Installment, or Receivable',
  kindInstallment: 'Installment',
  kindLoan: 'Loan',
  kindReceivable: 'Receivable',
  kindRecurring: 'Subscription',
  titleLabel: 'Title',
  installmentAmountLabel: 'Per-Period Amount',
  totalCountLabel: 'Total Periods',
  paidCountLabel: 'Paid Periods',
  nextDueLabel: 'Next Due Date',
  payInstallmentBtn: 'Pay Period',
  receivePaymentBtn: 'Mark Received',
  completedStatus: 'Settled',
  activeStatus: 'Active',
  noCommitmentsTitle: 'No commitments tracked',
  noCommitmentsDesc: 'Add installments, loans, recurring bills, or receivables.',
  checksTitle: 'Checks',
  checksSubtitle: 'Track due dates for issued and received checks',
  newCheckBtn: 'Add Check',
  checkIssued: 'Issued Check (Payable)',
  checkReceived: 'Received Check',
  checkPending: 'Pending',
  checkCleared: 'Cleared',
  counterpartyLabel: 'Payee / Payer',
  markClearedBtn: 'Mark Cleared',
  noChecksTitle: 'No checks tracked yet',
  noChecksDesc: 'Record upcoming post-dated checks so you never miss a due date.',
  assetsTitle: 'Assets',
  assetsSubtitle: 'Gold, coins, foreign currency, stocks, vehicle & real estate',
  newAssetBtn: 'Add Asset',
  assetKindGold: 'Gold & Coins',
  assetKindCurrency: 'Foreign Currency',
  assetKindStock: 'Stocks & Funds',
  assetKindVehicle: 'Vehicle',
  assetKindProperty: 'Real Estate',
  assetKindOther: 'Other Assets',
  assetQuantityLabel: 'Quantity / Note (e.g. 2g)',
  assetValueLabel: 'Current Market Value',
  noAssetsTitle: 'No assets recorded yet',
  noAssetsDesc: 'Add gold, currency, stocks, or property to see your true net worth.',
  compareTitle: 'Compare Months',
  compareSubtitle: 'See how your income and expenses changed month over month',
  thisMonthLabel: 'Current Month',
  lastMonthLabel: 'Previous Month',
  coachTitle: 'Coach Personality & Tone',
  coachSubtitle: 'Choose your financial coach to customize advice and greetings',
  profileTitle: 'Account & Settings',
  displayNameLabel: 'Display Name',
  accountsTitle: 'Accounts',
  netWorthTitle: 'Net Worth',
  liquidAssets: 'Total Accounts',
  nonLiquidAssets: 'Assets (Gold, FX, ...)',
  savingsTotal: 'Goal Reserves',
  liabilitiesTotal: 'Debts & Payable Checks',
  receivablesTotal: 'Receivables & Incoming Checks',
  newAccountBtn: 'Add Account',
  accountNameLabel: 'Account Name',
  accountTypeLabel: 'Account Type',
  initialBalanceLabel: 'Current Balance',
  setDefaultBtn: 'Set as Primary',
  defaultBadge: 'Primary',
  adjustBalanceBtn: 'Adjust Balance',
  typeCard: 'Debit Card',
  typeBank: 'Bank Account',
  typeCash: 'Cash Wallet',
  typeSavings: 'Savings Account',
  settingsTitle: 'Account & Settings',
  languageLabel: 'Interface Language',
  themeLabel: 'Day & Night Mode',
  themeLight: 'Light',
  themeDark: 'Dark',
  currencyLabel: 'Display Currency',
  finStartDayLabel: 'Financial Cycle Start Day',
  finStartDayDesc: 'Daily safe-to-spend divides remaining funds up to this day (1–28).',
  resetDemoBtn: 'Reset Data',
  resetDemoConfirm: 'Reset all demo balances and records back to defaults?',
  installAppBtn: 'Install App (PWA)',
  installIOSBtn: 'Install on iOS',
  iosInstallTitle: 'Install Jib-e Man on iPhone / iPad',
  iosInstallStep1: '1. Tap the Share button in Safari’s toolbar.',
  iosInstallStep2: '2. Scroll down and tap Add to Home Screen.',
  closeBtn: 'Close',
  offlineBanner: 'Offline Mode — Changes are stored locally.',
  toastTxAdded: 'Transaction logged.',
  toastTxUpdated: 'Transaction updated.',
  toastTxDeleted: 'Transaction deleted.',
  toastBudgetSaved: 'Budget saved.',
  toastGoalCreated: 'Savings goal created.',
  toastGoalDeposited: 'Deposit added to goal.',
  toastCommitmentAdded: 'Commitment added.',
  toastCommitmentPaid: 'Payment recorded and synced with account.',
  toastAccountSaved: 'Account updated.',
  toastAssetSaved: 'Asset saved.',
  toastCheckSaved: 'Check saved.',
  toastPocketSaved: 'Shared expense saved.',
  toastSettingsSaved: 'Preferences saved.',
  toastDemoReset: 'Data reset to defaults.',
  toastCsvExported: 'Transactions CSV downloaded.',
  toastAuthError: 'Google sign-in was cancelled or failed.',
};

export function getTranslations(lang: Language): Translations {
  return lang === 'fa' ? FA : EN;
}
