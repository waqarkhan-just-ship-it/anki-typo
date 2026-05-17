import { useState } from "react";
import {
  ThemeProvider,
  Theme,
  Button,
  ButtonType,
  ButtonSize,
  ButtonSubType,
  StatCard,
  StatCardVariant,
  ChangeType,
  StatCardArrowDirection,
  Tag,
  TagVariant,
  TagColor,
  TagSize,
  TagShape,
  ProgressBar,
  ProgressBarSize,
  ProgressBarVariant,
  Tabs,
  TabsVariant,
  TabsSize,
  Avatar,
  AvatarSize,
  AvatarShape,
} from "@juspay/blend-design-system";
import {
  ArrowUpRight,
  ArrowDownLeft,
  CreditCard,
  Building2,
  Send,
  Download,
  Bell,
  Settings,
  Search,
  Plus,
  MoreHorizontal,
  TrendingUp,
  Shield,
  Wallet,
  Globe,
} from "lucide-react";

const revenueData = [
  { name: "Jan", value: 4200 },
  { name: "Feb", value: 5800 },
  { name: "Mar", value: 4900 },
  { name: "Apr", value: 7200 },
  { name: "May", value: 6100 },
  { name: "Jun", value: 8400 },
  { name: "Jul", value: 7800 },
  { name: "Aug", value: 9200 },
];

const transactionData = [
  { name: "Jan", value: 1200 },
  { name: "Feb", value: 1800 },
  { name: "Mar", value: 1400 },
  { name: "Apr", value: 2100 },
  { name: "May", value: 1900 },
  { name: "Jun", value: 2400 },
  { name: "Jul", value: 2200 },
  { name: "Aug", value: 2800 },
];

const transactions = [
  {
    id: "TXN-001",
    name: "Stripe Inc.",
    type: "credit",
    amount: "+$12,450.00",
    date: "Aug 15, 2024",
    status: "completed",
    category: "Payment Gateway",
    avatar: "S",
    color: "#635BFF",
  },
  {
    id: "TXN-002",
    name: "AWS Cloud",
    type: "debit",
    amount: "-$3,200.00",
    date: "Aug 14, 2024",
    status: "completed",
    category: "Infrastructure",
    avatar: "A",
    color: "#FF9900",
  },
  {
    id: "TXN-003",
    name: "Salesforce CRM",
    type: "debit",
    amount: "-$890.00",
    date: "Aug 13, 2024",
    status: "pending",
    category: "Software",
    avatar: "SF",
    color: "#00A1E0",
  },
  {
    id: "TXN-004",
    name: "Acme Corp",
    type: "credit",
    amount: "+$45,000.00",
    date: "Aug 12, 2024",
    status: "completed",
    category: "Enterprise",
    avatar: "AC",
    color: "#10B981",
  },
  {
    id: "TXN-005",
    name: "Payroll - Aug",
    type: "debit",
    amount: "-$28,600.00",
    date: "Aug 10, 2024",
    status: "completed",
    category: "Payroll",
    avatar: "P",
    color: "#6366F1",
  },
  {
    id: "TXN-006",
    name: "TechStart Ltd",
    type: "credit",
    amount: "+$8,750.00",
    date: "Aug 9, 2024",
    status: "failed",
    category: "Invoice",
    avatar: "T",
    color: "#EF4444",
  },
];

const cards = [
  {
    id: 1,
    name: "Business Platinum",
    number: "**** **** **** 4821",
    balance: "$142,580",
    type: "Visa",
    color: "from-[#1a1a2e] to-[#16213e]",
    accent: "#4F46E5",
  },
  {
    id: 2,
    name: "Operations Card",
    number: "**** **** **** 7293",
    balance: "$34,200",
    type: "Mastercard",
    color: "from-[#0f3460] to-[#533483]",
    accent: "#8B5CF6",
  },
];

function TransactionRow({ tx }: { tx: (typeof transactions)[0] }) {
  const statusColor =
    tx.status === "completed"
      ? TagColor.SUCCESS
      : tx.status === "pending"
        ? TagColor.WARNING
        : TagColor.ERROR;

  return (
    <div className="flex items-center gap-4 py-3 px-4 rounded-xl hover:bg-gray-50 transition-colors group">
      <div
        className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm font-semibold flex-shrink-0"
        style={{ backgroundColor: tx.color }}
      >
        {tx.avatar}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="text-sm font-semibold text-gray-900 truncate">
            {tx.name}
          </p>
        </div>
        <p className="text-xs text-gray-500 mt-0.5">{tx.category}</p>
      </div>
      <div className="hidden sm:block text-xs text-gray-400 min-w-[100px] text-center">
        {tx.date}
      </div>
      <div className="min-w-[80px] flex justify-center">
        <Tag
          text={tx.status}
          variant={TagVariant.SUBTLE}
          color={statusColor}
          size={TagSize.XS}
          shape={TagShape.ROUNDED}
        />
      </div>
      <div
        className={`text-sm font-bold min-w-[110px] text-right ${tx.type === "credit" ? "text-emerald-600" : "text-gray-900"}`}
      >
        {tx.amount}
      </div>
    </div>
  );
}

function CreditCardWidget({ card }: { card: (typeof cards)[0] }) {
  return (
    <div
      className={`bg-gradient-to-br ${card.color} rounded-2xl p-5 text-white relative overflow-hidden cursor-pointer hover:scale-[1.02] transition-transform`}
    >
      <div
        className="absolute top-0 right-0 w-40 h-40 rounded-full opacity-10 -translate-y-1/2 translate-x-1/2"
        style={{ backgroundColor: card.accent }}
      />
      <div
        className="absolute bottom-0 left-0 w-32 h-32 rounded-full opacity-10 translate-y-1/2 -translate-x-1/2"
        style={{ backgroundColor: card.accent }}
      />
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-6">
          <p className="text-xs text-white/60 font-medium uppercase tracking-wider">
            {card.name}
          </p>
          <CreditCard size={20} className="text-white/60" />
        </div>
        <p className="text-xl font-bold mb-4">{card.balance}</p>
        <div className="flex items-center justify-between">
          <p className="text-xs text-white/60 font-mono">{card.number}</p>
          <span className="text-xs font-semibold text-white/80">
            {card.type}
          </span>
        </div>
      </div>
    </div>
  );
}

const overviewTab = (
  <div className="space-y-6">
    {/* Stat Cards */}
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      <StatCard
        title="Total Revenue"
        value="$284,500"
        variant={StatCardVariant.LINE}
        chartData={revenueData}
        change={{
          value: 12.4,
          valueType: ChangeType.INCREASE,
          arrowDirection: StatCardArrowDirection.UP,
        }}
        subtitle="vs last month"
        titleIcon={<TrendingUp size={14} />}
        showBorder
      />
      <StatCard
        title="Transactions"
        value="12,847"
        variant={StatCardVariant.BAR}
        chartData={transactionData}
        change={{
          value: 8.2,
          valueType: ChangeType.INCREASE,
          arrowDirection: StatCardArrowDirection.UP,
        }}
        subtitle="this month"
        titleIcon={<Globe size={14} />}
        showBorder
      />
      <StatCard
        title="Active Accounts"
        value="3,291"
        variant={StatCardVariant.NUMBER}
        change={{
          value: 3.1,
          valueType: ChangeType.DECREASE,
          arrowDirection: StatCardArrowDirection.DOWN,
        }}
        subtitle="vs last month"
        titleIcon={<Wallet size={14} />}
        showBorder
      />
      <StatCard
        title="Success Rate"
        value="98.6%"
        variant={StatCardVariant.PROGRESS_BAR}
        progressValue={98.6}
        change={{
          value: 0.4,
          valueType: ChangeType.INCREASE,
          arrowDirection: StatCardArrowDirection.UP,
        }}
        subtitle="payment success"
        titleIcon={<Shield size={14} />}
        showBorder
      />
    </div>

    {/* Main content area */}
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
      {/* Transactions list */}
      <div className="xl:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div>
            <h3 className="text-sm font-semibold text-gray-900">
              Recent Transactions
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Last 6 transactions
            </p>
          </div>
          <Button
            buttonType={ButtonType.SECONDARY}
            size={ButtonSize.SMALL}
            subType={ButtonSubType.DEFAULT}
            text="View All"
            trailingIcon={<ArrowUpRight size={14} />}
          />
        </div>
        <div className="divide-y divide-gray-50">
          {transactions.map((tx) => (
            <TransactionRow key={tx.id} tx={tx} />
          ))}
        </div>
      </div>

      {/* Right panel */}
      <div className="space-y-5">
        {/* Cards */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-gray-900">My Cards</h3>
            <Button
              buttonType={ButtonType.SECONDARY}
              size={ButtonSize.SMALL}
              subType={ButtonSubType.ICON_ONLY}
              leadingIcon={<Plus size={14} />}
            />
          </div>
          <div className="space-y-3">
            {cards.map((card) => (
              <CreditCardWidget key={card.id} card={card} />
            ))}
          </div>
        </div>

        {/* Budget progress */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-gray-900">
              Budget Usage
            </h3>
            <Tag
              text="Aug 2024"
              variant={TagVariant.SUBTLE}
              color={TagColor.NEUTRAL}
              size={TagSize.XS}
            />
          </div>
          <div className="space-y-4">
            {[
              {
                label: "Operations",
                spent: 68,
                budget: "$50K",
                color: TagColor.PRIMARY,
              },
              {
                label: "Marketing",
                spent: 45,
                budget: "$30K",
                color: TagColor.PURPLE,
              },
              {
                label: "Infrastructure",
                spent: 82,
                budget: "$20K",
                color: TagColor.WARNING,
              },
              {
                label: "Payroll",
                spent: 95,
                budget: "$90K",
                color: TagColor.SUCCESS,
              },
            ].map((item) => (
              <div key={item.label}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-medium text-gray-700">
                    {item.label}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-500">
                      {item.spent}%
                    </span>
                    <span className="text-xs text-gray-400">{item.budget}</span>
                  </div>
                </div>
                <ProgressBar
                  value={item.spent}
                  size={ProgressBarSize.SMALL}
                  variant={ProgressBarVariant.SOLID}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  </div>
);

const analyticsTab = (
  <div className="space-y-6">
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
        <h3 className="text-sm font-semibold text-gray-900 mb-4">
          Revenue by Channel
        </h3>
        <div className="space-y-3">
          {[
            { label: "API Payments", value: 54, amount: "$153,800" },
            { label: "Checkout", value: 28, amount: "$79,650" },
            { label: "Invoicing", value: 12, amount: "$34,140" },
            { label: "Links", value: 6, amount: "$17,070" },
          ].map((item) => (
            <div key={item.label}>
              <div className="flex justify-between mb-1.5">
                <span className="text-xs font-medium text-gray-700">
                  {item.label}
                </span>
                <span className="text-xs text-gray-500">{item.amount}</span>
              </div>
              <ProgressBar
                value={item.value}
                size={ProgressBarSize.MEDIUM}
                variant={ProgressBarVariant.SOLID}
              />
            </div>
          ))}
        </div>
      </div>
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
        <h3 className="text-sm font-semibold text-gray-900 mb-4">
          Transaction Health
        </h3>
        <div className="grid grid-cols-2 gap-3">
          {[
            {
              label: "Successful",
              value: "11,832",
              tag: "92.1%",
              color: TagColor.SUCCESS,
            },
            {
              label: "Pending",
              value: "642",
              tag: "5.0%",
              color: TagColor.WARNING,
            },
            {
              label: "Failed",
              value: "284",
              tag: "2.2%",
              color: TagColor.ERROR,
            },
            {
              label: "Refunded",
              value: "89",
              tag: "0.7%",
              color: TagColor.NEUTRAL,
            },
          ].map((item) => (
            <div
              key={item.label}
              className="bg-gray-50 rounded-xl p-3 flex flex-col gap-2"
            >
              <Tag
                text={item.tag}
                variant={TagVariant.SUBTLE}
                color={item.color}
                size={TagSize.XS}
              />
              <p className="text-xl font-bold text-gray-900">{item.value}</p>
              <p className="text-xs text-gray-500">{item.label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <StatCard
        title="Avg Transaction"
        value="$221.40"
        variant={StatCardVariant.NUMBER}
        change={{
          value: 5.2,
          valueType: ChangeType.INCREASE,
          arrowDirection: StatCardArrowDirection.UP,
        }}
        subtitle="per transaction"
        showBorder
      />
      <StatCard
        title="Chargeback Rate"
        value="0.12%"
        variant={StatCardVariant.PROGRESS_BAR}
        progressValue={12}
        change={{
          value: 0.02,
          valueType: ChangeType.DECREASE,
          arrowDirection: StatCardArrowDirection.DOWN,
        }}
        subtitle="industry avg 0.5%"
        showBorder
      />
      <StatCard
        title="Payout Cycle"
        value="T+1"
        variant={StatCardVariant.NUMBER}
        subtitle="next payout: $28,400"
        showBorder
      />
    </div>
  </div>
);

const paymentsTab = (
  <div className="space-y-6">
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
      {[
        {
          title: "Send Money",
          desc: "Wire or ACH transfer",
          icon: <Send size={20} />,
          color: "bg-indigo-50 text-indigo-600",
          action: "Send",
        },
        {
          title: "Receive Payment",
          desc: "Generate payment link",
          icon: <ArrowDownLeft size={20} />,
          color: "bg-emerald-50 text-emerald-600",
          action: "Create Link",
        },
        {
          title: "Export Report",
          desc: "Download transactions CSV",
          icon: <Download size={20} />,
          color: "bg-violet-50 text-violet-600",
          action: "Export",
        },
      ].map((item) => (
        <div
          key={item.title}
          className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-start gap-4 hover:border-indigo-200 transition-colors cursor-pointer"
        >
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${item.color}`}>
            {item.icon}
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-gray-900">{item.title}</p>
            <p className="text-xs text-gray-500 mt-0.5 mb-3">{item.desc}</p>
            <Button
              buttonType={ButtonType.PRIMARY}
              size={ButtonSize.SMALL}
              text={item.action}
            />
          </div>
        </div>
      ))}
    </div>
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
      <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
        <h3 className="text-sm font-semibold text-gray-900">
          All Transactions
        </h3>
        <div className="flex gap-2">
          <Button
            buttonType={ButtonType.SECONDARY}
            size={ButtonSize.SMALL}
            subType={ButtonSubType.ICON_ONLY}
            leadingIcon={<Search size={14} />}
          />
          <Button
            buttonType={ButtonType.SECONDARY}
            size={ButtonSize.SMALL}
            text="Filter"
            trailingIcon={<MoreHorizontal size={14} />}
          />
        </div>
      </div>
      <div className="divide-y divide-gray-50">
        {transactions.map((tx) => (
          <TransactionRow key={tx.id} tx={tx} />
        ))}
      </div>
    </div>
  </div>
);

const tabItems = [
  { value: "overview", label: "Overview", content: overviewTab },
  { value: "analytics", label: "Analytics", content: analyticsTab },
  { value: "payments", label: "Payments", content: paymentsTab },
];

export default function FintechDashboard() {
  const [activeTab, setActiveTab] = useState("overview");

  return (
    <ThemeProvider theme={Theme.LIGHT}>
      <div className="min-h-screen bg-gray-50 font-sans">
        {/* Header */}
        <header className="bg-white border-b border-gray-100 sticky top-0 z-30">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
            {/* Logo */}
            <div className="flex items-center gap-2.5 flex-shrink-0">
              <div className="w-7 h-7 bg-indigo-600 rounded-lg flex items-center justify-center">
                <Building2 size={15} className="text-white" />
              </div>
              <span className="text-sm font-bold text-gray-900 hidden sm:block">
                BlendPay
              </span>
            </div>

            {/* Search */}
            <div className="flex-1 max-w-xs hidden md:block">
              <div className="relative">
                <Search
                  size={14}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="text"
                  placeholder="Search transactions..."
                  className="w-full pl-9 pr-3 py-1.5 text-sm bg-gray-50 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 placeholder-gray-400"
                />
              </div>
            </div>

            {/* Right actions */}
            <div className="flex items-center gap-2">
              <Button
                buttonType={ButtonType.SECONDARY}
                size={ButtonSize.SMALL}
                subType={ButtonSubType.ICON_ONLY}
                leadingIcon={<Bell size={15} />}
              />
              <Button
                buttonType={ButtonType.SECONDARY}
                size={ButtonSize.SMALL}
                subType={ButtonSubType.ICON_ONLY}
                leadingIcon={<Settings size={15} />}
              />
              <div className="w-px h-5 bg-gray-200 mx-1" />
              <Avatar
                fallback="WK"
                size={AvatarSize.SM}
                shape={AvatarShape.CIRCULAR}
              />
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6">
          {/* Page header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="text-xl font-bold text-gray-900">Dashboard</h1>
              <p className="text-sm text-gray-500 mt-0.5">
                Welcome back, Waqar. Here's what's happening.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Tag
                text="Live"
                variant={TagVariant.SUBTLE}
                color={TagColor.SUCCESS}
                size={TagSize.SM}
                shape={TagShape.ROUNDED}
              />
              <Button
                buttonType={ButtonType.SECONDARY}
                size={ButtonSize.SMALL}
                text="Aug 2024"
                leadingIcon={<ArrowUpRight size={14} />}
              />
              <Button
                buttonType={ButtonType.PRIMARY}
                size={ButtonSize.SMALL}
                text="New Payment"
                leadingIcon={<Plus size={14} />}
              />
            </div>
          </div>

          {/* Tabs */}
          <Tabs
            variant={TabsVariant.UNDERLINE}
            size={TabsSize.MD}
            items={tabItems}
            defaultValue="overview"
            value={activeTab}
            onValueChange={setActiveTab}
          />
        </main>
      </div>
    </ThemeProvider>
  );
}
