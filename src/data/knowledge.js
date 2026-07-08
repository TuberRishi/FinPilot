/**
 * FinPilot AI — Knowledge Base Content
 * Curated finance education articles for Indian retail investors
 */

export const knowledgeCategories = [
  {
    id: 'investing-basics',
    title: 'Investing Basics',
    description: 'Learn the fundamentals of investing, different asset classes, and how to start your journey.',
    icon: '📈',
    color: 'hsl(250, 80%, 60%)',
    articles: [
      {
        id: 'what-is-investing',
        title: 'What is Investing?',
        readTime: '4 min',
        content: `## What is Investing?

Investing means putting your money into financial instruments, assets, or ventures with the expectation of generating returns over time. Unlike saving, where money sits in a bank account earning low interest, investing aims to grow your wealth at a rate that beats inflation.

## Why Should You Invest?

- **Beat Inflation**: At 6-7% inflation, ₹1 lakh today will be worth ~₹55,000 in 10 years. Investing helps your money keep up.
- **Compound Growth**: Returns on your returns create exponential growth over time. Even small amounts grow significantly over 15-20 years.
- **Financial Goals**: Whether it's buying a house, funding education, or retirement — investing is the most reliable path.
- **Passive Income**: Eventually, your investments can generate income without active work.

## Common Investment Options in India

- **Fixed Deposits (FDs)**: Safe but low returns (~5-7%)
- **Mutual Funds**: Professionally managed, diversified (~10-15% for equity)
- **Stocks**: Direct ownership in companies (higher risk, higher potential)
- **PPF/EPF**: Government-backed, tax-free (~7-8%)
- **Gold**: Traditional hedge against inflation
- **Real Estate**: Physical property investment

## Getting Started

Start with mutual funds through SIPs. Invest ₹500-5,000/month, stay consistent, and increase over time. Don't try to time the market.`
      },
      {
        id: 'power-of-compounding',
        title: 'The Power of Compounding',
        readTime: '3 min',
        content: `## The Power of Compounding

Albert Einstein reportedly called compound interest the "eighth wonder of the world." Here's why.

## How Compounding Works

When you invest ₹10,000 at 12% annual return:
- **Year 1**: ₹10,000 → ₹11,200 (gain ₹1,200)
- **Year 5**: ₹10,000 → ₹17,623 (gain ₹7,623)
- **Year 10**: ₹10,000 → ₹31,058 (gain ₹21,058)
- **Year 20**: ₹10,000 → ₹96,462 (gain ₹86,462)
- **Year 30**: ₹10,000 → ₹2,99,599 (gain ₹2,89,599!)

Your money grew 30x in 30 years — most of the growth happened in the last 10 years.

## The Time Factor

The most critical ingredient in compounding is **time**. Starting 5 years earlier can mean 50-100% more wealth by retirement.

## Rule of 72

Want to know how long it takes to double your money? Divide 72 by the return rate.
- At 12%: 72/12 = **6 years** to double
- At 8%: 72/8 = **9 years** to double
- At 15%: 72/15 = **4.8 years** to double

## Key Takeaway

Start early. Stay invested. Let time do the heavy lifting.`
      },
      {
        id: 'risk-and-return',
        title: 'Understanding Risk and Return',
        readTime: '4 min',
        content: `## Understanding Risk and Return

In investing, risk and return are inseparable. Higher potential returns always come with higher potential risk.

## Types of Risk

- **Market Risk**: Overall market movements affecting your investments
- **Inflation Risk**: Your returns not keeping pace with rising prices
- **Credit Risk**: The borrower failing to repay (relevant for bonds/FDs)
- **Liquidity Risk**: Difficulty selling an investment quickly
- **Concentration Risk**: Too much money in one stock or sector

## Risk-Return Spectrum (India)

| Investment | Risk | Expected Return |
|---|---|---|
| Savings Account | Very Low | 3-4% |
| FDs | Low | 5-7% |
| Govt Bonds/PPF | Low | 7-8% |
| Debt Mutual Funds | Low-Medium | 6-9% |
| Large Cap Equity | Medium | 10-13% |
| Mid Cap Equity | Medium-High | 12-16% |
| Small Cap Equity | High | 14-20%+ |
| Crypto | Very High | Unpredictable |

## Managing Risk

- **Diversify**: Don't put all eggs in one basket
- **Asset Allocation**: Mix equity, debt, and gold based on your age and goals
- **Time Horizon**: Longer horizons can absorb more volatility
- **SIP**: Rupee-cost averaging reduces timing risk

## The 100-Minus-Age Rule

A simple guideline: invest (100 - your age)% in equity. If you're 25, put 75% in equity and 25% in debt/fixed income.`
      },
    ],
  },
  {
    id: 'mutual-funds',
    title: 'Mutual Funds',
    description: 'Everything about mutual funds — types, how they work, and choosing the right ones.',
    icon: '🏦',
    color: 'hsl(170, 75%, 45%)',
    articles: [
      {
        id: 'what-are-mutual-funds',
        title: 'What are Mutual Funds?',
        readTime: '4 min',
        content: `## What are Mutual Funds?

A mutual fund pools money from many investors and invests it in stocks, bonds, or other assets. It's managed by professional fund managers (called AMCs — Asset Management Companies).

## Why Mutual Funds?

- **Professional Management**: Experts make investment decisions for you
- **Diversification**: Your ₹500 SIP buys a slice of 30-50 stocks
- **Accessibility**: Start with as low as ₹100-500 per month
- **Liquidity**: Sell anytime (for open-ended funds)
- **Regulated**: SEBI-regulated for investor protection
- **Tax Benefits**: ELSS funds offer Section 80C deductions

## Types of Mutual Funds

### By Asset Class
- **Equity Funds**: Invest in stocks (higher risk, higher return)
- **Debt Funds**: Invest in bonds/fixed income (lower risk)
- **Hybrid Funds**: Mix of equity and debt
- **Index Funds**: Track Nifty 50, Sensex, etc.

### By Market Cap
- **Large Cap**: Top 100 companies (stable)
- **Mid Cap**: 101-250 companies (growth potential)
- **Small Cap**: 251+ companies (high risk, high reward)
- **Flexi Cap**: Manager picks across caps

## How to Choose?

Consider your goal timeline:
- **< 3 years**: Debt funds or liquid funds
- **3-5 years**: Hybrid or balanced funds
- **5+ years**: Equity funds or index funds
- **7+ years**: Small/mid cap for aggressive growth`
      },
      {
        id: 'sip-explained',
        title: 'SIP — Systematic Investment Plan',
        readTime: '3 min',
        content: `## What is a SIP?

SIP (Systematic Investment Plan) lets you invest a fixed amount in mutual funds at regular intervals — usually monthly. Think of it as a recurring deposit, but in mutual funds.

## How SIP Works

1. You choose a mutual fund and SIP amount (e.g., ₹5,000/month)
2. On a fixed date each month, the amount is auto-debited
3. Units are purchased at the current NAV (Net Asset Value)
4. Over time, you accumulate units at different prices

## Benefits of SIP

- **Rupee Cost Averaging**: Buy more units when markets are low, fewer when high
- **No Timing Needed**: You don't need to predict market movements
- **Disciplined Saving**: Automated, consistent investing habit
- **Power of Compounding**: Even ₹5,000/month at 12% becomes ~₹50 lakh in 20 years
- **Flexible**: Increase, decrease, pause, or stop anytime

## SIP vs Lump Sum

SIP works better for salaried people with regular income. Lump sum is suitable when you have a large amount (e.g., bonus) and markets look favorable.

## Top SIP Practices

- Start early, even with ₹500
- Increase SIP by 10% every year (step-up SIP)
- Don't stop SIP during market crashes — that's when you get the best deals
- Use direct plans to save on commission`
      },
      {
        id: 'index-funds-etfs',
        title: 'Index Funds & ETFs',
        readTime: '3 min',
        content: `## Index Funds & ETFs

Index funds and ETFs are passive investment vehicles that track a market index like Nifty 50 or Sensex, rather than trying to beat it.

## What is an Index Fund?

An index fund holds the same stocks in the same proportion as its benchmark index. If Nifty 50 has 50 stocks, the fund buys all 50 in matching weights.

## What is an ETF?

An Exchange Traded Fund is similar to an index fund but trades on the stock exchange like a regular stock. You need a demat account to buy ETFs.

## Index Fund vs ETF

| Feature | Index Fund | ETF |
|---|---|---|
| Buying | Through AMC/app | On stock exchange |
| Demat Required | No | Yes |
| SIP | Easy | Harder |
| Expense Ratio | Slightly higher | Lower |
| Minimum | ₹100-500 | 1 unit price |

## Why Choose Passive Investing?

- **Lower costs**: Expense ratios of 0.1-0.5% vs 1-2% for active funds
- **Consistency**: Most active fund managers fail to beat the index over 10+ years
- **Simplicity**: No need to research or switch funds
- **Transparency**: You always know what the fund holds

## Popular Indian Index Funds

- Nifty 50 Index Funds (UTI, HDFC, Nippon)
- Nifty Next 50
- Nifty Midcap 150
- S&P 500 Index Funds (for US exposure)

## Who Should Invest?

Index funds are ideal for beginners, long-term investors, and anyone who wants market returns without the hassle of fund selection.`
      },
    ],
  },
  {
    id: 'tax-planning',
    title: 'Tax Planning',
    description: 'Understand tax-saving options, sections, and strategies to keep more of your earnings.',
    icon: '📋',
    color: 'hsl(40, 95%, 55%)',
    articles: [
      {
        id: 'tax-saving-80c',
        title: 'Section 80C: Tax Saving Investments',
        readTime: '4 min',
        content: `## Section 80C: Save Up to ₹1.5 Lakh Tax

Section 80C of the Income Tax Act lets you claim deductions up to ₹1,50,000 per year on specified investments and expenses.

## Popular 80C Options

### Best for Growth
- **ELSS Mutual Funds**: 3-year lock-in, equity exposure, ~12-15% returns
- **PPF**: 15-year tenure, 7-8% tax-free returns, very safe

### Employment-Based
- **EPF**: Auto-deducted from salary, employer matches contribution
- **NPS**: Additional ₹50,000 deduction under 80CCD(1B)

### Insurance & Others
- **Life Insurance Premium**: Term plan premiums qualify
- **Children's Tuition Fees**: Up to 2 children
- **Home Loan Principal**: Principal repayment of housing loan

## Tax Saving Strategy

1. **Max out EPF first** — it's automatic and safe
2. **Invest in ELSS** — shortest lock-in (3 years) with best growth
3. **Consider PPF** — for the debt portion of your portfolio
4. **Add NPS** — extra ₹50,000 deduction under 80CCD(1B)

## New vs Old Tax Regime

The new regime (2024+) has lower rates but no deductions. If you claim 80C, HRA, and other deductions totaling >₹3.75 lakh, the old regime may save more.

## Key Tip

Don't invest just for tax saving. Choose instruments that also align with your financial goals and risk profile.`
      },
    ],
  },
  {
    id: 'insurance',
    title: 'Insurance Basics',
    description: 'Protect yourself and your family with the right insurance coverage.',
    icon: '🛡️',
    color: 'hsl(340, 75%, 55%)',
    articles: [
      {
        id: 'insurance-basics',
        title: 'Why Insurance Matters',
        readTime: '3 min',
        content: `## Why Insurance Matters

Insurance is not an investment — it's protection. It ensures your family's financial stability if something happens to you.

## Types of Insurance You Need

### 1. Term Life Insurance
- Pure protection — pays a lump sum if you pass away
- Cheapest way to get high coverage
- Rule: Cover = 10-15x annual income
- Example: ₹1 Cr cover costs ~₹12,000-15,000/year at age 25

### 2. Health Insurance
- Covers hospitalization and medical expenses
- Family floater plans cover spouse + kids
- Minimum ₹10 lakh cover recommended
- Super top-up plans for additional coverage at low cost

### 3. Critical Illness Cover
- Lump sum payment on diagnosis of serious illness (cancer, heart attack)
- Supplement to health insurance

## Insurance Red Flags

- **ULIPs**: Mix of insurance + investment = bad at both
- **Endowment Plans**: Low returns (5-6%), high commission
- **Money-back Plans**: Complex, low returns

## The Right Strategy

- Buy **term insurance** for life cover
- Buy **health insurance** for medical costs
- **Don't mix insurance with investment**
- Invest separately in mutual funds for wealth creation`
      },
    ],
  },
  {
    id: 'banking',
    title: 'Banking & Savings',
    description: 'Make the most of your bank accounts, FDs, and savings strategies.',
    icon: '🏛️',
    color: 'hsl(200, 80%, 50%)',
    articles: [
      {
        id: 'savings-guide',
        title: 'The 50-30-20 Budgeting Rule',
        readTime: '3 min',
        content: `## The 50-30-20 Rule

A simple budgeting framework to manage your salary:

## The Formula

- **50% — Needs**: Rent, groceries, utilities, EMIs, insurance
- **30% — Wants**: Dining out, entertainment, shopping, subscriptions
- **20% — Savings & Investments**: SIPs, FDs, emergency fund

## Example: ₹60,000 Salary

| Category | Amount | Examples |
|---|---|---|
| Needs (50%) | ₹30,000 | Rent, food, transport, bills |
| Wants (30%) | ₹18,000 | Netflix, eating out, hobbies |
| Savings (20%) | ₹12,000 | SIP, RD, emergency fund |

## Adapting the Rule

- New to saving? Start with 50-40-10 and improve over time
- Living at home? You can push savings to 40-50%
- High EMIs? Reduce wants first, then tackle debt

## Emergency Fund First

Before investing, build an emergency fund of 3-6 months of expenses in a liquid fund or savings account. This prevents you from breaking investments during crises.

## Automate Everything

- Set up SIPs on salary day
- Auto-transfer to savings account
- Use expense tracking apps

The best budget is one you actually follow. Start simple, be consistent.`
      },
    ],
  },
];

export const allArticles = knowledgeCategories.flatMap(cat =>
  cat.articles.map(article => ({
    ...article,
    categoryId: cat.id,
    categoryTitle: cat.title,
    categoryIcon: cat.icon,
  }))
);
