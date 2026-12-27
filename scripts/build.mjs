import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  calculateSalary,
  calculateLoan,
  calculateElectricityBill,
  calculateAirConditionerCost
} from '../src/main/resources/static/js/calc-engine.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const BASE_URL = (process.env.APP_BASE_URL || 'https://www.moneycalculator.co.kr').replace(/\/$/, '');
const APP_NAME = process.env.APP_NAME || '머니계산기';
const APP_DESC = process.env.APP_DESCRIPTION || '실수령액, 대출이자, 퇴직금, 배당금, 환율, 전기요금, 자동차 유지비, 생활비 계산기와 금융·세금 가이드를 한 곳에서 확인하세요.';
const APP_CONTACT_EMAIL = process.env.APP_CONTACT_EMAIL || 'moneyfinancecalculator@gmail.com';
const GOOGLE_SITE_VERIFICATION = process.env.GOOGLE_SITE_VERIFICATION || '';
const TOSS_MINIAPP_URL = process.env.TOSS_MINIAPP_URL || 'https://tossminiapp.com/s/Dmf8fSv5';
const STATIC_VERSION = '20261227b';

// 페이지별 개별 OG 이미지 매핑 (GlobalModelAdvice.java 기준)
const PAGE_OG_IMAGES = {
  '/electricity-bill-calculator': { path: '/og/electricity-bill-calculator.png', alt: '가정용 전기요금과 누진구간 계산 안내' },
  '/loan-interest-calculator': { path: '/og/loan-interest-calculator.png', alt: '원리금균등 원금균등 월상환액 비교 안내' },
  '/annual-salary-net-calculator': { path: '/og/annual-salary-net-calculator.png', alt: '2026 연봉 실수령액과 공제액 계산 안내' },
  '/air-conditioner-electricity-calculator': { path: '/og/air-conditioner-electricity-calculator.png', alt: '하루 8시간 에어컨 예상 전기세 계산 안내' },
  '/domestic-stock-tax-calculator': { path: '/og/domestic-stock-tax-calculator.png', alt: '국내주식 매도세금과 증권거래세 계산 안내' },
  '/stock-average-calculator': { path: '/og/stock-average-calculator.png', alt: '추가매수 후 주식 평균단가 계산 안내' }
};

const CALCULATOR_KEYS = new Set([
  'dividend', 'fair-value', 'loan', 'stock-average', 'loan-refinance', 'mortgage',
  'annual-salary-net', 'salary', 'severance', 'annual-leave', 'exchange',
  'electricity-bill', 'air-conditioner-cost', 'car-maintenance', 'monthly-budget',
  'stock-tax', 'domestic-stock-tax', 'overseas-tax'
]);

const pagesDataRaw = fs.readFileSync(path.join(__dirname, 'page-data.json'), 'utf8');
const ALL_PAGES = JSON.parse(pagesDataRaw);

const NAVIGATION_KEYS = [
  'loan',
  'stock-average',
  'loan-refinance',
  'stock-tax',
  'domestic-stock-tax',
  'overseas-tax',
  'mortgage',
  'dividend',
  'annual-salary-net',
  'salary',
  'severance',
  'annual-leave',
  'fair-value',
  'exchange',
  'electricity-bill',
  'air-conditioner-cost',
  'car-maintenance',
  'monthly-budget',
  'guide',
  'privacy',
  'contact'
];

const NAVIGATION_PAGES = NAVIGATION_KEYS.map((k) => ALL_PAGES.find((p) => p.key === k)).filter(Boolean);
const GUIDE_PAGES = ALL_PAGES.filter((p) => p.key.startsWith('guide-'));
const CALCULATOR_PAGES = NAVIGATION_PAGES.filter((p) => !['home', 'guide', 'privacy', 'contact'].includes(p.key));

const TEMPLATE_MAP = {
  'home': 'index.html',
  'guide': 'guide.html',
  'dividend': 'dividend-calculator.html',
  'fair-value': 'fair-value-calculator.html',
  'loan': 'loan-interest-calculator.html',
  'stock-average': 'stock-average-calculator.html',
  'loan-refinance': 'loan-refinance-calculator.html',
  'mortgage': 'mortgage-monthly-payment-calculator.html',
  'annual-salary-net': 'annual-salary-net-calculator.html',
  'salary': 'salary-calculator.html',
  'severance': 'severance-pay-calculator.html',
  'annual-leave': 'annual-leave-pay-calculator.html',
  'exchange': 'exchange-calculator.html',
  'electricity-bill': 'electricity-bill-calculator.html',
  'air-conditioner-cost': 'air-conditioner-electricity-calculator.html',
  'car-maintenance': 'car-maintenance-calculator.html',
  'monthly-budget': 'monthly-budget-calculator.html',
  'stock-tax': 'stock-tax-calculator.html',
  'domestic-stock-tax': 'domestic-stock-tax-calculator.html',
  'overseas-tax': 'overseas-stock-tax-calculator.html',
  'privacy': 'privacy-policy.html',
  'about': 'about.html',
  'terms': 'terms.html',
  'disclaimer': 'disclaimer.html',
  'contact': 'contact.html',

  'guide-stock-tax': 'guide-stock-tax.html',
  'guide-overseas-stock-tax': 'guide-overseas-stock-tax.html',
  'guide-dividend-tax': 'guide-dividend-tax.html',
  'guide-salary-3000': 'guide-salary-3000-net.html',
  'guide-salary-5000': 'guide-salary-5000-net.html',
  'guide-salary-100m': 'guide-salary-100m-net.html',
  'guide-monthly-salary-300': 'guide-monthly-salary-300-net.html',
  'guide-loan-100m-interest': 'guide-loan-100m-interest.html',
  'guide-repayment-difference': 'guide-repayment-method-difference.html',
  'guide-ltv-dsr': 'guide-ltv-dsr-difference.html',
  'guide-severance-average-wage': 'guide-severance-average-wage.html',
  'guide-overseas-deduction': 'guide-overseas-stock-tax-deduction.html',
  'guide-electricity-tier': 'guide-electricity-tier.html',
  'guide-aircon-8hours': 'guide-aircon-8hours-cost.html',
  'guide-car-cost': 'guide-car-monthly-cost.html',
  'guide-dividend-100m': 'guide-dividend-100man.html',
  'guide-budget-items': 'guide-monthly-budget-items.html',
  'guide-per-limit': 'guide-per-fair-value-limit.html'
};

// 각 계산기 DTO 기본값 (Java *Request.java 기준)
const FORM_DEFAULTS = {
  'dividend': {
    values: { shares: '100', dividendPerShare: '500', taxRate: '15.4' },
    selects: { period: 'QUARTERLY' },
    checked: ['taxApplied']
  },
  'stock-average': {
    values: { currentShares: '100', currentAveragePrice: '50,000', additionalShares: '50', additionalPrice: '40,000' }
  },
  'fair-value': {
    values: { eps: '5,000', targetPer: '12', growthRate: '5', discountRate: '8', safetyMargin: '20' }
  },
  'loan': {
    values: { principal: '100,000,000', annualRate: '4.5', years: '20' },
    selects: { repaymentType: 'EQUAL_PAYMENT' }
  },
  'loan-refinance': {
    values: {
      currentBalance: '200,000,000',
      currentAnnualRate: '5',
      currentRemainingYears: '20',
      newAnnualRate: '4',
      newYears: '20',
      prepaymentPenaltyRate: '1',
      additionalCost: '500,000'
    },
    selects: { repaymentType: 'EQUAL_PAYMENT' },
    optional: ['prepaymentPenaltyRate', 'additionalCost']
  },
  'mortgage': {
    values: {
      housePrice: '600,000,000',
      cashOnHand: '200,000,000',
      expectedLoanAmount: '400,000,000',
      annualRate: '4',
      years: '30',
      ltvRatio: '70',
      annualIncome: '80,000,000',
      existingMonthlyDebtPayment: '0'
    },
    selects: { repaymentType: 'EQUAL_PAYMENT' },
    optional: ['cashOnHand', 'existingMonthlyDebtPayment']
  },
  'salary': {
    values: { amount: '3,500,000', taxFreeAmount: '200,000', dependents: '1', children: '0' },
    selects: { incomeType: 'MONTHLY' },
    checked: ['applyInsurance'],
    optional: ['taxFreeAmount', 'children']
  },
  'severance': {
    values: {
      totalWageForLastThreeMonths: '10,500,000',
      annualBonus: '0',
      annualLeaveAllowance: '0',
      ordinaryDailyWage: '0'
    },
    optional: ['annualBonus', 'annualLeaveAllowance', 'ordinaryDailyWage']
  },
  'annual-leave': {
    values: { unusedLeaveDays: '5', dailyOrdinaryWage: '120,000' }
  },
  'exchange': {
    values: { amount: '1,000', exchangeRate: '1,350', targetExchangeRate: '1,350', feeRate: '1' },
    selects: { fromCurrency: 'USD', toCurrency: 'KRW' },
    optional: ['targetExchangeRate', 'feeRate']
  },
  'electricity-bill': {
    values: { usageKwh: '350', previousUsageKwh: '300' },
    selects: { season: 'NORMAL' },
    optional: ['previousUsageKwh']
  },
  'air-conditioner-cost': {
    values: {
      powerWatts: '1,800',
      hoursPerDay: '8',
      loadFactor: '1',
      daysPerMonth: '30',
      electricityRatePerKwh: '160',
      standbyWatts: '7.5',
      householdUsageKwh: '250'
    },
    selects: { season: 'SUMMER' },
    optional: ['standbyWatts', 'householdUsageKwh']
  },
  'car-maintenance': {
    values: {
      monthlyDistanceKm: '1,000',
      fuelEfficiencyKmPerLiter: '12',
      fuelPricePerLiter: '1,700',
      parkingFeeMonthly: '100,000',
      insuranceAnnual: '900,000',
      taxAnnual: '300,000',
      maintenanceAnnual: '600,000',
      tollMonthly: '50,000',
      installmentMonthly: '0'
    },
    optional: ['parkingFeeMonthly', 'insuranceAnnual', 'taxAnnual', 'maintenanceAnnual', 'tollMonthly', 'installmentMonthly']
  },
  'monthly-budget': {
    values: {
      monthlyIncome: '3,500,000',
      housing: '900,000',
      food: '600,000',
      transport: '200,000',
      communication: '100,000',
      insurance: '150,000',
      education: '0',
      subscriptions: '50,000',
      leisure: '300,000',
      savingsGoal: '700,000',
      other: '200,000'
    },
    optional: ['housing', 'food', 'transport', 'communication', 'insurance', 'education', 'subscriptions', 'leisure', 'savingsGoal', 'other']
  },
  'overseas-tax': {
    values: {
      buyAmountForeign: '10,000',
      buyExchangeRate: '1,350',
      sellAmountForeign: '13,000',
      sellExchangeRate: '1,350',
      dividendForeign: '300',
      dividendExchangeRate: '1,350',
      feeKrw: '50,000',
      basicDeductionKrw: '2,500,000',
      capitalGainsTaxRate: '22',
      dividendTaxRate: '15.4'
    },
    checked: ['applyBasicDeduction'],
    optional: ['dividendForeign', 'dividendExchangeRate', 'feeKrw', 'basicDeductionKrw']
  }
};

function formatWon(val) {
  return `${Math.round(val).toLocaleString('ko-KR')}원`;
}

function formatNum(val, decimals = 0) {
  return Number(val).toLocaleString('ko-KR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });
}

function labelWon(value) {
  if (value >= 100_000_000 && value % 100_000_000 === 0) return `${value / 100_000_000}억원`;
  if (value >= 10_000_000 && value % 10_000_000 === 0) return `${value / 10_000_000},000만원`;
  return `${value.toLocaleString('ko-KR')}원`;
}

function renderAnnualSalaryExampleRows() {
  const salaries = [30_000_000, 40_000_000, 50_000_000, 60_000_000, 70_000_000, 80_000_000, 100_000_000];
  return salaries.map((annualSalary) => {
    const r = calculateSalary({
      incomeType: 'ANNUAL',
      amount: annualSalary,
      taxFreeAmount: 200_000,
      dependents: 1,
      children: 0,
      applyInsurance: true
    });
    const ins = r.nationalPension + r.healthInsurance + r.longTermCareInsurance + r.employmentInsurance;
    const tax = r.incomeTax + r.localIncomeTax;
    return `<tr>
      <td>${labelWon(annualSalary)}</td>
      <td>${formatWon(r.grossMonthly)}</td>
      <td>${formatWon(ins)}</td>
      <td>${formatWon(tax)}</td>
      <td>${formatWon(r.netMonthly)}</td>
      <td>${formatWon(r.netAnnual)}</td>
    </tr>`;
  }).join('\n');
}

function renderLoanComparisonRows() {
  const methods = [
    { type: 'EQUAL_PAYMENT', label: '원리금균등', bullet: false },
    { type: 'EQUAL_PRINCIPAL', label: '원금균등', bullet: false },
    { type: 'BULLET', label: '만기일시상환', bullet: true }
  ];
  return methods.map((m) => {
    const r = calculateLoan({ principal: 100_000_000, annualRate: 4.5, years: 20, repaymentType: m.type });
    const avgLabel = m.bullet ? '전체 기간 산술평균(만기 원금 포함)' : '평균 월 납입액';
    const lastLabel = m.bullet ? '만기월 총 납입액' : '마지막 달 납입액';
    return `<tr>
      <td>${m.label}</td>
      <td>${formatWon(r.firstMonthlyPayment)}</td>
      <td><span class="field-help">${avgLabel}</span><strong>${formatWon(r.averageMonthlyPayment)}</strong></td>
      <td><span class="field-help">${lastLabel}</span><strong>${formatWon(r.lastMonthlyPayment)}</strong></td>
      <td>${formatWon(r.totalInterest)}</td>
      <td>${formatWon(r.totalPayment)}</td>
    </tr>`;
  }).join('\n');
}

function renderElectricityExampleRows() {
  const usages = [100, 200, 300, 400, 500];
  return usages.map((kwh) => {
    const normalBill = calculateElectricityBill({ usageKwh: kwh, season: 'NORMAL' }).totalBill;
    const summerBill = calculateElectricityBill({ usageKwh: kwh, season: 'SUMMER' }).totalBill;
    const diff = summerBill - normalBill;
    return `<tr>
      <td>${kwh}kWh</td>
      <td>${formatWon(normalBill)}</td>
      <td>${formatWon(summerBill)}</td>
      <td>${diff >= 0 ? '+' : ''}${formatWon(diff)}</td>
    </tr>`;
  }).join('\n');
}

function renderAirConditionerExampleRows() {
  const presets = [
    { label: '벽걸이형 인버터 예시(부하율 0.6)', powerWatts: 900, hoursPerDay: 8, loadFactor: 0.6 },
    { label: '스탠드형 정속형 예시(부하율 1.0)', powerWatts: 1800, hoursPerDay: 8, loadFactor: 1.0 },
    { label: '시스템 에어컨 예시(부하율 0.7)', powerWatts: 2500, hoursPerDay: 8, loadFactor: 0.7 },
    { label: '스탠드형 하루 4시간', powerWatts: 1800, hoursPerDay: 4, loadFactor: 1.0 },
    { label: '스탠드형 하루 12시간', powerWatts: 1800, hoursPerDay: 12, loadFactor: 1.0 }
  ];
  return presets.map((p) => {
    const r = calculateAirConditionerCost({
      powerWatts: p.powerWatts,
      hoursPerDay: p.hoursPerDay,
      loadFactor: p.loadFactor,
      daysPerMonth: 30,
      electricityRatePerKwh: 160,
      standbyWatts: 7.5,
      householdUsageKwh: 250,
      season: 'SUMMER'
    });
    return `<tr>
      <td>${p.label}</td>
      <td>${formatNum(p.powerWatts)}W</td>
      <td>${formatNum(p.hoursPerDay, 1)}시간</td>
      <td>${formatNum(r.totalUsageKwh, 1)}kWh</td>
      <td>${formatWon(r.estimatedCost)}</td>
      <td>${formatWon(r.householdIncrementalCost)}</td>
    </tr>`;
  }).join('\n');
}

function applyFormDefaults(html, pageKey) {
  const cfg = FORM_DEFAULTS[pageKey];
  if (!cfg) return html;
  let out = html;

  if (cfg.values) {
    for (const [id, val] of Object.entries(cfg.values)) {
      const re = new RegExp(`(<input\\b[^>]*\\bid="${id}"[^>]*?)>`, 'g');
      out = out.replace(re, (m, before) => {
        if (/\bvalue="/.test(before)) return m;
        return `${before} value="${val}">`;
      });
    }
  }

  if (cfg.optional) {
    for (const id of cfg.optional) {
      const re = new RegExp(`(<input\\b[^>]*\\bid="${id}"[^>]*?)>`, 'g');
      out = out.replace(re, (m, before) => {
        if (/\bdata-optional="/.test(before)) return m;
        return `${before} data-optional="true">`;
      });
    }
  }

  if (cfg.checked) {
    for (const id of cfg.checked) {
      const re = new RegExp(`(<input\\b[^>]*\\bid="${id}"[^>]*?)>`, 'g');
      out = out.replace(re, (m, before) => {
        if (/\bchecked\b/.test(before)) return m;
        return `${before} checked>`;
      });
    }
  }

  if (cfg.selects) {
    for (const [id, selectedVal] of Object.entries(cfg.selects)) {
      const re = new RegExp(`(<select\\b[^>]*\\bid="${id}"[^>]*>[\\s\\S]*?<\\/select>)`, 'g');
      out = out.replace(re, (block) =>
        block.replace(new RegExp(`(<option\\s+value="${selectedVal}")>`), '$1 selected>')
      );
    }
  }

  return out;
}

function getEyebrow(key) {
  if (['salary', 'annual-salary-net'].includes(key)) return '급여·실수령액 계산';
  if (['severance', 'annual-leave'].includes(key)) return '노무·퇴직·연차 계산';
  if (['loan', 'loan-refinance', 'mortgage'].includes(key)) return '대출·주거 계산';
  if (['stock-tax', 'domestic-stock-tax', 'overseas-tax'].includes(key)) return '세금·신고 참고 계산';
  if (['dividend', 'fair-value', 'stock-average'].includes(key)) return '투자 판단 보조 계산';
  if (['exchange'].includes(key)) return '환율·해외거래 계산';
  if (['electricity-bill', 'air-conditioner-cost'].includes(key)) return '전기요금·공과금 계산';
  if (['car-maintenance', 'monthly-budget'].includes(key)) return '생활비·가계 예산 계산';
  if (key === 'guide' || key.startsWith('guide-')) return '설명형 금융 가이드';
  if (key === 'about') return '사이트 운영 안내';
  if (key === 'contact') return '문의·오류 제보 안내';
  if (key === 'privacy') return '개인정보 처리 안내';
  if (key === 'terms') return '서비스 이용 정책';
  if (key === 'disclaimer') return '면책·책임 범위 안내';
  return '이용 안내';
}

const longformFile = fs.readFileSync(path.join(ROOT_DIR, 'src/main/resources/templates/fragments/longform.html'), 'utf8');
function extractLongform(key) {
  const regex = new RegExp(`<th:block th:if="\\$\\{([^}]+)\\}\\">([\\s\\S]*?)<\\/th:block>`, 'g');
  let match;
  while ((match = regex.exec(longformFile)) !== null) {
    const cond = match[1];
    const content = match[2];
    if (cond.includes(`'${key}'`)) {
      return content.trim();
    }
  }
  return '';
}

function generateStructuredData(page) {
  const pageUrl = `${BASE_URL}${page.path}`;
  const siteUrl = `${BASE_URL}/`;
  const orgId = `${siteUrl}#organization`;
  const siteId = `${siteUrl}#website`;
  const pageId = `${pageUrl}#webpage`;
  const ogImageUrl = `${BASE_URL}/og-image.png`;

  const isGuide = page.key.startsWith('guide-');
  const isCalculator = CALCULATOR_KEYS.has(page.key);
  const isHome = page.path === '/';

  const graph = [];

  graph.push({
    '@type': 'Organization',
    '@id': orgId,
    'name': APP_NAME,
    'url': siteUrl,
    'email': APP_CONTACT_EMAIL,
    'contactPoint': { '@type': 'ContactPoint', 'email': APP_CONTACT_EMAIL, 'contactType': 'customer support' },
    'logo': ogImageUrl
  });

  graph.push({
    '@type': 'WebSite',
    '@id': siteId,
    'name': APP_NAME,
    'url': siteUrl,
    'description': APP_DESC,
    'publisher': { '@id': orgId },
    'inLanguage': 'ko-KR'
  });

  graph.push({
    '@type': 'WebPage',
    '@id': pageId,
    'url': pageUrl,
    'name': page.title,
    'description': page.description,
    'isPartOf': { '@id': siteId },
    'about': { '@id': orgId },
    'inLanguage': 'ko-KR',
    'image': ogImageUrl,
    'primaryImageOfPage': ogImageUrl,
    'dateModified': `${page.lastModified}T12:00:00+09:00`
  });

  if (isCalculator) {
    graph.push({
      '@type': 'WebApplication',
      '@id': `${pageUrl}#webapplication`,
      'name': page.label,
      'url': pageUrl,
      'applicationCategory': 'FinanceApplication',
      'operatingSystem': 'Web',
      'description': page.description,
      'inLanguage': 'ko-KR',
      'isAccessibleForFree': true,
      'offers': { '@type': 'Offer', 'price': '0', 'priceCurrency': 'KRW' }
    });
  }

  if (isGuide) {
    graph.push({
      '@type': 'Article',
      '@id': `${pageUrl}#article`,
      'mainEntityOfPage': { '@id': pageId },
      'headline': page.title,
      'description': page.description,
      'url': pageUrl,
      'image': ogImageUrl,
      'author': { '@id': orgId },
      'publisher': { '@id': orgId },
      'inLanguage': 'ko-KR',
      'datePublished': `${page.lastModified}T12:00:00+09:00`,
      'dateModified': `${page.lastModified}T12:00:00+09:00`
    });
  }

  const breadcrumbItems = [{ '@type': 'ListItem', 'position': 1, 'name': '홈', 'item': siteUrl }];
  if (!isHome) {
    breadcrumbItems.push({ '@type': 'ListItem', 'position': 2, 'name': page.label, 'item': pageUrl });
  }
  graph.push({ '@type': 'BreadcrumbList', 'itemListElement': breadcrumbItems });

  if (page.faqs && page.faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${pageUrl}#faq`,
      'mainEntity': page.faqs.map((faq) => ({
        '@type': 'Question',
        'name': faq.question,
        'acceptedAnswer': { '@type': 'Answer', 'text': faq.answer }
      }))
    });
  }

  const root = { '@context': 'https://schema.org', '@graph': graph };
  return JSON.stringify(root, null, 2)
    .replace(/</g, '\\u003C')
    .replace(/>/g, '\\u003E')
    .replace(/&/g, '\\u0026');
}

function renderHead(page, aitMode) {
  const canonicalUrl = `${BASE_URL}${page.path}`;
  const ogMeta = PAGE_OG_IMAGES[page.path];
  const ogImageUrl = ogMeta ? `${BASE_URL}${ogMeta.path}` : `${BASE_URL}/og-image.png`;
  const ogImageAlt = ogMeta ? ogMeta.alt : `${APP_NAME} 금융 계산기 모음`;
  const structuredData = generateStructuredData(page);
  const googleVerificationMeta = GOOGLE_SITE_VERIFICATION
    ? `\n    <meta name="google-site-verification" content="${GOOGLE_SITE_VERIFICATION}">`
    : '';

  if (aitMode) {
    return `<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
    <meta name="theme-color" content="#fbfbff">
    <meta name="format-detection" content="telephone=no, address=no, email=no">
    <meta name="application-name" content="${APP_NAME}">
    <title>${page.title}</title>
    <meta name="description" lang="ko" content="${page.description}">
    <link rel="icon" href="/favicon.svg" type="image/svg+xml">
    <link rel="stylesheet" href="/css/styles.css?v=${STATIC_VERSION}">
</head>`;
  }

  return `<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
    <meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1">
    <meta name="googlebot" content="index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1">
    <meta name="theme-color" content="#f7f6ff">
    <meta name="format-detection" content="telephone=no, address=no, email=no">
    <meta name="application-name" content="${APP_NAME}">
    <title>${page.title}</title>
    <meta name="description" lang="ko" content="${page.description}">
    <link rel="canonical" href="${canonicalUrl}">
    <link rel="alternate" hreflang="ko-KR" href="${canonicalUrl}">
    <link rel="alternate" hreflang="ko" href="${canonicalUrl}">
    <link rel="alternate" hreflang="x-default" href="${canonicalUrl}">
    <link rel="alternate" type="application/rss+xml" title="${APP_NAME} RSS" href="${BASE_URL}/rss.xml">

    <meta property="og:locale" content="ko_KR">
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="${APP_NAME}">
    <meta property="og:title" content="${page.title}">
    <meta property="og:description" content="${page.description}">
    <meta property="og:url" content="${canonicalUrl}">
    <meta property="og:image" content="${ogImageUrl}">
    <meta property="og:image:type" content="image/png">
    <meta property="og:image:alt" content="${ogImageAlt}">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${page.title}">
    <meta name="twitter:description" content="${page.description}">
    <meta name="twitter:image" content="${ogImageUrl}">
    <meta name="twitter:image:alt" content="${ogImageAlt}">${googleVerificationMeta}
    <meta name="naver-site-verification" content="1ee183886e284f895a1709cd041bda149e20e662">

    <link rel="icon" href="/favicon.svg" type="image/svg+xml">
    <link rel="manifest" href="/site.webmanifest">
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/flatpickr@4.6.13/dist/flatpickr.min.css">
    <link rel="stylesheet" href="/css/styles.css?v=${STATIC_VERSION}">

    <script src="https://cdn.jsdelivr.net/npm/flatpickr@4.6.13" defer></script>
    <script src="https://cdn.jsdelivr.net/npm/flatpickr@4.6.13/dist/l10n/ko.js" defer></script>
    <script type="application/ld+json">${structuredData}</script>
</head>`;
}

function renderMobileTopbar(activeKey, aitMode) {
  if (aitMode) {
    const quickItems = [
      { key: 'home', path: '/', label: '홈' },
      { key: 'annual-salary-net', path: '/annual-salary-net-calculator', label: '실수령액' },
      { key: 'loan', path: '/loan-interest-calculator', label: '대출이자' },
      { key: 'severance', path: '/severance-pay-calculator', label: '퇴직금' },
      { key: 'electricity-bill', path: '/electricity-bill-calculator', label: '전기요금' },
      { key: 'stock-tax', path: '/stock-tax-calculator', label: '주식세금' }
    ];
    const chips = quickItems.map((item) => {
      const cls = activeKey === item.key ? ' class="active"' : '';
      return `<a href="${item.path}"${cls} data-quick-chip="${item.key}">${item.label}</a>`;
    }).join('');
    return `<header class="ait-quickbar" aria-label="빠른 이동">
    <nav class="ait-quickbar-links">${chips}</nav>
    <button class="ait-menu-trigger" type="button" data-menu-toggle aria-label="전체 계산기 메뉴 열기">전체 메뉴</button>
</header>`;
  }

  return `<header class="mobile-topbar">
    <a class="mobile-topbar-brand" href="/" aria-label="${APP_NAME} 홈으로 이동">
        <span class="brand-mark-sm">₩</span>
        <strong>${APP_NAME}</strong>
    </a>
    <button class="mobile-topbar-menu" type="button" data-menu-toggle aria-label="메뉴 열기">메뉴</button>
</header>`;
}

function renderNav(activeKey, aitMode) {
  const links = NAVIGATION_PAGES.map((menu) => {
    const isActive = activeKey === menu.key;
    const isUtility = menu.key === 'guide';
    const classes = [
      isActive ? 'active' : '',
      isUtility ? 'utility-start' : ''
    ].filter(Boolean).join(' ');
    const classAttr = classes ? ` class="${classes}"` : '';
    return `<a href="${menu.path}" data-nav-key="${menu.key}"${classAttr}>${menu.label}</a>`;
  }).join('\n        ');

  const headerBlock = aitMode
    ? `<div class="drawer-header">
        <strong>전체 계산기 목록</strong>
        <button class="drawer-close-btn" type="button" data-menu-toggle aria-label="메뉴 닫기">닫기</button>
    </div>`
    : `<a class="brand" href="/" aria-label="${APP_NAME} 홈으로 이동">
        <span class="brand-mark">₩</span>
        <span>
            <strong>${APP_NAME}</strong>
            <small>생활비·금융·세금 계산 가이드</small>
        </span>
    </a>`;

  return `<aside class="sidebar" id="sidebar">
    ${headerBlock}

    <nav class="side-nav" aria-label="계산기 메뉴">
        ${links}
    </nav>

    <div class="sidebar-note">
        <strong>계산 결과는 참고용</strong>
        <p>세금·급여·투자 판단 전에는 최신 기준과 전문가 확인이 필요합니다.</p>
    </div>
</aside>`;
}

function renderFooter(aitMode) {
  const sitemapLink = aitMode ? '' : '\n        <a href="/sitemap.xml">사이트맵</a>';
  const scriptsBlock = aitMode
    ? `<script src="/js/calculator.js?v=${STATIC_VERSION}" defer></script>
    <script src="/js/ait-pages.js?v=${STATIC_VERSION}" defer></script>
    <script src="/js/ait-bridge.js?v=${STATIC_VERSION}" defer></script>`
    : `<script src="/js/calculator.js?v=${STATIC_VERSION}" defer></script>
    <script>
      if ('serviceWorker' in navigator) {
        window.addEventListener('load', function() {
          navigator.serviceWorker.register('/service-worker.js').catch(function() {});
        });
      }
    </script>`;

  return `<footer class="footer">
    <div>
        <strong>${APP_NAME}</strong>
        <p>본 사이트의 계산 결과는 참고용이며 법률, 세무, 투자, 노무 자문을 대체하지 않습니다.</p>
    </div>
    <div class="footer-links">
        <a href="/about">사이트 소개</a>
        <a href="/guide">이용안내</a>
        <a href="/privacy-policy">개인정보처리방침</a>
        <a href="/terms">이용약관</a>
        <a href="/disclaimer">면책고지</a>
        <a href="/contact">문의하기</a>${sitemapLink}
    </div>
    <p class="copyright">© 2026 ${APP_NAME}. All rights reserved.</p>
    ${scriptsBlock}
</footer>`;
}

function renderBreadcrumbs(page) {
  return `<nav class="breadcrumbs" aria-label="breadcrumb">
    <a href="/">홈</a>
    <span aria-hidden="true">/</span>
    <strong>${page.label}</strong>
</nav>`;
}

function renderPageHero(page, customTitle) {
  const eyebrow = getEyebrow(page.key);
  const title = customTitle || page.label;
  return `<section class="page-hero">
    <p class="eyebrow">${eyebrow}</p>
    <h1>${title}</h1>
    <p>${page.description}</p>
</section>`;
}

function renderCalculationBasis(key) {
  let liContent = '';
  if (['salary', 'annual-salary-net', 'severance', 'annual-leave'].includes(key)) {
    liContent = '<li>반영 기준: 2026년 9월 기준 최신 급여 공제 체계, 4대보험 요율(국민연금 4.75%, 건강보험 3.595%, 장기요양 0.4724%, 고용보험 0.9%) 및 2026년 7월 고시 개정 국민연금 기준소득월액 상·하한액(하한 41만 원, 상한 659만 원), 근로소득 간이세액표 및 근로기준법상 통상임금 산정 원칙을 기준으로 계산합니다.</li>';
  } else if (['stock-tax', 'domestic-stock-tax', 'overseas-tax', 'dividend'].includes(key)) {
    liContent = '<li>반영 기준: 2026년 9월 기준 국내주식 시장별 증권거래세 및 농어촌특별세(코스피 0.2%, 코스닥 0.2%, 코넥스 0.1%), 해외주식 양도소득세 22%(기본공제 250만 원), 배당소득세 15.4%(지방소득세 포함) 및 원천징수 세율 구조를 반영합니다.</li>';
  } else if (['loan', 'loan-refinance', 'mortgage'].includes(key)) {
    liContent = '<li>반영 기준: 2026년 9월 기준 금융권 여신 계산 공식(원리금균등, 원금균등, 만기일시 상환방식), LTV·DTI·DSR 규제 산출 기준 및 조기상환 수수료율 체계를 반영합니다.</li>';
  } else if (['electricity-bill', 'air-conditioner-cost'].includes(key)) {
    liContent = '<li>반영 기준: 2026년 9월 기준 한국전력 주택용 전기요금 누진제 요금표(기본요금 3단계, 전력량요금 3단계, 기후환경요금 9원/kWh, 연료비조정단가 +5원/kWh)를 반영합니다.</li>';
  } else {
    liContent = '<li>반영 기준: 2026년 9월 기준 최신 고시 환율, 표준 유지비 산출 모델 및 정부 고시 기준을 바탕으로 참고값을 계산합니다.</li>';
  }

  return `<section class="notice-box calculation-basis-box">
    <strong>계산 기준일: 2026년 9월 기준</strong>
    <ul>
        ${liContent}
        <li>주의: 실제 급여·세금·요금·금융상품 결과와 다를 수 있으며, 회사 정책, 금융사 조건, 계약 종류, 신고 기준, 고시 변경에 따라 최종 금액은 달라질 수 있습니다.</li>
    </ul>
</section>`;
}

function renderOfficialSources(key, aitMode) {
  let sources;
  if (['salary', 'annual-salary-net', 'guide-salary-3000', 'guide-salary-5000', 'guide-salary-100m', 'guide-monthly-salary-300'].includes(key)) {
    sources = [
      { label: '국세청 근로소득·원천세 안내', url: 'https://www.nts.go.kr', host: 'nts.go.kr' },
      { label: '국민연금공단 공식 홈페이지', url: 'https://www.nps.or.kr', host: 'nps.or.kr' },
      { label: '국민건강보험공단 공식 홈페이지', url: 'https://www.nhis.or.kr', host: 'nhis.or.kr' },
      { label: '고용노동부 임금·근로기준 안내', url: 'https://www.moel.go.kr', host: 'moel.go.kr' }
    ];
  } else if (['severance', 'annual-leave', 'guide-severance-average-wage'].includes(key)) {
    sources = [
      { label: '고용노동부 퇴직금·연차휴가 안내', url: 'https://www.moel.go.kr', host: 'moel.go.kr' },
      { label: '국가법령정보센터 근로기준법·근로자퇴직급여보장법', url: 'https://www.law.go.kr', host: 'law.go.kr' },
      { label: '고용보험 공식 사이트', url: 'https://www.ei.go.kr', host: 'ei.go.kr' }
    ];
  } else if (['loan', 'loan-refinance', 'mortgage', 'guide-loan-100m-interest', 'guide-repayment-difference', 'guide-ltv-dsr'].includes(key)) {
    sources = [
      { label: '금융감독원 금융소비자 정보포털', url: 'https://www.fss.or.kr', host: 'fss.or.kr' },
      { label: '한국주택금융공사 공식 홈페이지', url: 'https://www.hf.go.kr', host: 'hf.go.kr' },
      { label: '한국은행 기준금리 및 통계', url: 'https://www.bok.or.kr', host: 'bok.or.kr' }
    ];
  } else if (['stock-tax', 'domestic-stock-tax', 'overseas-tax', 'dividend', 'guide-stock-tax', 'guide-overseas-stock-tax', 'guide-dividend-tax', 'guide-overseas-deduction'].includes(key)) {
    sources = [
      { label: '국세청 양도소득세·금융소득 안내', url: 'https://www.nts.go.kr', host: 'nts.go.kr' },
      { label: '국세청 홈택스 세금신고', url: 'https://www.hometax.go.kr', host: 'hometax.go.kr' },
      { label: '한국거래소 공시 및 시장안내', url: 'https://www.krx.co.kr', host: 'krx.co.kr' }
    ];
  } else if (['electricity-bill', 'air-conditioner-cost', 'guide-electricity-tier', 'guide-aircon-8hours'].includes(key)) {
    sources = [
      { label: '한국전력 전기요금표·가정용 요금 안내', url: 'https://home.kepco.co.kr', host: 'home.kepco.co.kr' },
      { label: '한국에너지공단 에너지 절약 정보', url: 'https://www.energy.or.kr', host: 'energy.or.kr' }
    ];
  } else {
    sources = [
      { label: '금융감독원 금융소비자 정보포털', url: 'https://www.fss.or.kr', host: 'fss.or.kr' },
      { label: '국세청 공식 홈페이지', url: 'https://www.nts.go.kr', host: 'nts.go.kr' },
      { label: '고용노동부 공식 홈페이지', url: 'https://www.moel.go.kr', host: 'moel.go.kr' }
    ];
  }

  const listItems = aitMode
    ? sources.map((s) => `<li><span>${s.label}</span> <small class="source-host">(${s.host})</small></li>`).join('\n        ')
    : sources.map((s) => `<li><a href="${s.url}" rel="noopener noreferrer" target="_blank">${s.label}</a></li>`).join('\n        ');

  return `<section class="content-card official-sources">
    <h2>공식 참고자료</h2>
    <p>아래 공식 기관 안내를 기준으로 계산 구조를 정리했습니다. 실제 신고, 납부, 심사, 급여 정산 전에는 반드시 최신 공지와 원문을 확인해야 합니다.</p>
    <ul class="source-list">
        ${listItems}
    </ul>
</section>`;
}

function renderFaqList(faqs) {
  if (!faqs || faqs.length === 0) return '';
  const items = faqs.map((f) => `
        <details>
            <summary>${f.question}</summary>
            <p>${f.answer}</p>
        </details>`).join('');

  return `<section class="faq-section">
    <h2>자주 묻는 질문</h2>
    <div class="faq-list">
        ${items}
    </div>
</section>`;
}

function renderRelatedLinks(currentKey) {
  const related = NAVIGATION_PAGES
    .filter((p) => p.key !== currentKey && !['home', 'guide', 'privacy', 'contact'].includes(p.key))
    .map((p) => `<a href="${p.path}">${p.label} 바로가기</a>`)
    .join('\n            ');

  return `<section class="related-box">
    <h2>함께 사용하면 좋은 계산기</h2>
    <div class="related-links">
        ${related}
    </div>
</section>`;
}

function renderRelatedNextActions(currentKey) {
  const map = {
    'electricity-bill': [
      { href: '/air-conditioner-electricity-calculator', key: 'electricity_to_aircon', title: '에어컨 전기세 따로 계산하기', desc: '냉방 사용량만 분리해 월 예상 비용을 확인합니다.' },
      { href: '/guide/electricity-tier', key: 'electricity_to_tier_guide', title: '전기 누진구간 확인하기', desc: '사용량이 어느 구간을 넘을 때 요금이 커지는지 봅니다.' },
      { href: '/monthly-budget-calculator', key: 'electricity_to_budget', title: '월 생활비에 전기요금 반영하기', desc: '예상 전기요금을 고정비 예산에 넣어 봅니다.' }
    ],
    'loan': [
      { href: '/loan-refinance-calculator', key: 'loan_to_refinance', title: '대출 갈아타기 손익 비교', desc: '낮은 금리로 바꿀 때 비용 회수 기간을 봅니다.' },
      { href: '/mortgage-monthly-payment-calculator', key: 'loan_to_mortgage', title: '주담대 월납입액 계산', desc: '주택 가격과 소득 대비 상환 부담률까지 확인합니다.' },
      { href: '/guide/repayment-method-difference', key: 'loan_to_repayment_guide', title: '상환 방식 차이 확인', desc: '원리금균등·원금균등·만기일시상환 구조를 비교합니다.' }
    ],
    'annual-salary-net': [
      { href: '/salary-calculator', key: 'annual_salary_to_monthly_salary', title: '월급 기준 실수령액 계산', desc: '세전 월급을 기준으로 공제액과 세후 급여를 확인합니다.' },
      { href: '/severance-pay-calculator', key: 'annual_salary_to_severance', title: '퇴직금 계산', desc: '입사일·퇴사일과 최근 임금으로 예상 퇴직금을 봅니다.' },
      { href: '/monthly-budget-calculator', key: 'annual_salary_to_budget', title: '월 생활비와 비교', desc: '실수령액에서 고정비와 변동비를 빼 예산을 점검합니다.' }
    ],
    'air-conditioner-cost': [
      { href: '/electricity-bill-calculator', key: 'aircon_to_electricity', title: '가정 전체 전기요금 계산', desc: '전체 사용량 기준의 누진 전기요금을 다시 확인합니다.' },
      { href: '/guide/electricity-tier', key: 'aircon_to_tier_guide', title: '전기요금 누진구간 확인', desc: '여름철과 기타 계절의 구간 차이를 읽습니다.' },
      { href: '/guide/aircon-8hours-cost', key: 'aircon_to_8hours_guide', title: '에어컨 하루 8시간 사례 읽기', desc: '대표 소비전력과 사용시간으로 계산 흐름을 봅니다.' }
    ],
    'domestic-stock-tax': [
      { href: '/overseas-stock-tax-calculator', key: 'domestic_stock_to_overseas_tax', title: '해외주식 세금 계산', desc: '양도차익과 기본공제 250만원을 함께 확인합니다.' },
      { href: '/stock-average-calculator', key: 'domestic_stock_to_average', title: '추가매수 후 평단 계산', desc: '보유 수량과 추가 매수 조건으로 평균단가를 계산합니다.' },
      { href: '/dividend-calculator', key: 'domestic_stock_to_dividend', title: '배당금 계산', desc: '세전·세후 배당금과 월·연 현금흐름을 봅니다.' }
    ]
  };
  const items = map[currentKey];
  if (!items) return renderRelatedLinks(currentKey);
  const anchors = items.map((item) => `
            <a href="${item.href}" data-event-key="${item.key}">
                <strong>${item.title}</strong>
                <span>${item.desc}</span>
            </a>`).join('');
  return `<section class="related-box related-next-actions">
    <h2>다음에 확인할 계산기</h2>
    <div class="related-links next-action-list">${anchors}
    </div>
</section>`;
}

function renderCalculatorSideNote() {
  return `<section class="content-card calculator-side-note">
    <h2>계산기 이용 시 꼭 확인하세요</h2>
    <div class="note-grid">
        <div>
            <h3>참고용 결과</h3>
            <p>본 계산 결과는 사용자가 입력한 수치와 2026년 기준 기본 공식을 조합한 추정값입니다. 실제 금융기관 심사, 회사 급여명세서, 국세청 최종 세액과 차이가 발생할 수 있습니다.</p>
        </div>
        <div>
            <h3>입력값 확인</h3>
            <p>이자율 단위(연이율 %), 기간(년/개월), 비과세 금액, 부양가족 수 등 세부 조건이 정확하지 않으면 계산 오차가 커질 수 있습니다.</p>
        </div>
        <div>
            <h3>공식 자료 검토</h3>
            <p>계약 체결, 대출 실행, 세금 신고 전에는 반드시 하단의 공식 참고자료와 약관, 공고문을 다시 확인하시기 바랍니다.</p>
        </div>
    </div>
</section>`;
}

function renderResultEmptyState(msg) {
  return `<section class="content-card empty-result-state">
    <h2>결과 안내</h2>
    <p>${msg || '값을 입력하면 결과가 표시됩니다.'}</p>
</section>`;
}

function renderDisclaimer(text) {
  return `<div class="notice-box">
    <strong>안내</strong>
    <p>${text || '계산 결과는 참고용입니다.'}</p>
</div>`;
}

export async function buildSite({ outDir = path.join(ROOT_DIR, 'dist'), aitMode = false } = {}) {
  if (fs.existsSync(outDir)) {
    fs.rmSync(outDir, { recursive: true, force: true });
  }
  fs.mkdirSync(outDir, { recursive: true });

  console.log(`[Build] Building Moneytools (${aitMode ? 'Apps-in-Toss' : 'Web Static'}) to ${outDir}...`);

  // 1. 정적 에셋 복사
  const staticSrc = path.join(ROOT_DIR, 'src/main/resources/static');
  if (fs.existsSync(staticSrc)) {
    fs.cpSync(staticSrc, outDir, { recursive: true });
    if (aitMode) {
      for (const removeItem of ['ads.txt', 'service-worker.js', 'site.webmanifest', 'og', 'og-image.png', 'img/coupang-partners-banner.png']) {
        const target = path.join(outDir, removeItem);
        if (fs.existsSync(target)) {
          fs.rmSync(target, { recursive: true, force: true });
        }
      }
    }
    console.log('[Build] Copied static assets.');
  }

  // 2. 템플릿 컴파일
  const templatesDir = path.join(ROOT_DIR, 'src/main/resources/templates');
  const pagesMap = {};

  for (const page of ALL_PAGES) {
    const templateFileName = TEMPLATE_MAP[page.key];
    if (!templateFileName) {
      console.warn(`[Build] No template mapped for page key: ${page.key}`);
      continue;
    }

    const templatePath = path.join(templatesDir, templateFileName);
    if (!fs.existsSync(templatePath)) {
      console.warn(`[Build] Template file not found: ${templatePath}`);
      continue;
    }

    let html = fs.readFileSync(templatePath, 'utf8');

    // Thymeleaf xmlns 제거
    html = html.replace(/<html\s+lang="ko"\s+xmlns:th="http:\/\/www\.thymeleaf\.org">/g, '<html lang="ko">');

    // Body + Mobile Topbar 주입
    if (aitMode) {
      html = html.replace(/<body>\s*<button class="mobile-menu-button"[^>]*>[\s\S]*?<\/button>/, `<body class="ait-mode">\n${renderMobileTopbar(page.key, true)}`);
    } else {
      html = html.replace(/<body>\s*<button class="mobile-menu-button"[^>]*>[\s\S]*?<\/button>/, `<body>\n${renderMobileTopbar(page.key, false)}`);
    }

    // main-content에 경로 메타데이터 부여 (SPA 라우터용)
    html = html.replace(/<main class="main-content">/, `<main class="main-content" data-page-path="${page.path}" data-page-key="${page.key}">`);

    // Head 치환
    html = html.replace(/<head\s+th:replace="~\{fragments\/head\s+::\s+head\([^)]*\)\}"\s*>[\s\S]*?<\/head>/g, renderHead(page, aitMode));

    // Nav 치환
    html = html.replace(/<aside\s+th:replace="~\{fragments\/nav\s+::\s+sidebar\([^)]*\)\}"\s*>[\s\S]*?<\/aside>/g, renderNav(page.key, aitMode));

    // Footer 치환
    html = html.replace(/<footer\s+th:replace="~\{fragments\/footer\s+::\s+footer\}"\s*>[\s\S]*?<\/footer>/g, renderFooter(aitMode));

    // Breadcrumbs 치환
    html = html.replace(/<div\s+th:replace="~\{fragments\/components\s+::\s+breadcrumbs\([^)]*\)\}"\s*>[\s\S]*?<\/div>/g, renderBreadcrumbs(page));

    // PageHero 치환
    html = html.replace(/<div\s+th:replace="~\{fragments\/components\s+::\s+pageHero\('([^']+)'[^)]*\)\}"\s*>[\s\S]*?<\/div>/g, (m, title) => renderPageHero(page, title));
    html = html.replace(/<div\s+th:replace="~\{fragments\/components\s+::\s+pageHero\([^)]*\)\}"\s*>[\s\S]*?<\/div>/g, renderPageHero(page));

    // 토스에서 열기 CTA: 앱인토스 내부(aitMode)에서는 숨김, 웹에서는 TOSS_MINIAPP_URL 반영
    if (aitMode) {
      html = html.replace(/<div class="toss-open-cta">[\s\S]*?<\/div>/g, '');
    } else if (TOSS_MINIAPP_URL !== 'https://tossminiapp.com/s/Dmf8fSv5') {
      html = html.replace(/href="https:\/\/tossminiapp\.com\/s\/Dmf8fSv5"/g, `href="${TOSS_MINIAPP_URL}"`);
    }

    // 잔여 광고/쿠팡 태그 완전 제거
    html = html.replace(/<div\s+th:replace="~\{fragments\/coupang\s+::\s+banner\}"\s*>[\s\S]*?<\/div>/g, '');
    html = html.replace(/<div\s+th:replace="~\{fragments\/adfit\s+::\s+slot\([^)]*\)\}"\s*>[\s\S]*?<\/div>/g, '');
    html = html.replace(/<section\s+class="home-hero-ad"[\s\S]*?<\/section>/g, '');

    // CalculationBasis 치환
    html = html.replace(/<div\s+th:replace="~\{fragments\/components\s+::\s+calculationBasis\([^)]*\)\}"\s*>[\s\S]*?<\/div>/g, renderCalculationBasis(page.key));

    // OfficialSources 치환
    html = html.replace(/<div\s+th:replace="~\{fragments\/components\s+::\s+officialSources\([^)]*\)\}"\s*>[\s\S]*?<\/div>/g, renderOfficialSources(page.key, aitMode));

    // FaqList 치환
    html = html.replace(/<div\s+th:replace="~\{fragments\/components\s+::\s+faqList\([^)]*\)\}"\s*>[\s\S]*?<\/div>/g, renderFaqList(page.faqs));

    // RelatedNextActions 치환
    html = html.replace(/<div\s+th:replace="~\{fragments\/components\s+::\s+relatedNextActions\([^)]*\)\}"\s*>[\s\S]*?<\/div>/g, renderRelatedNextActions(page.key));

    // RelatedLinks 치환
    html = html.replace(/<div\s+th:replace="~\{fragments\/components\s+::\s+relatedLinks\([^)]*\)\}"\s*>[\s\S]*?<\/div>/g, renderRelatedLinks(page.key));

    // CalculatorSideNote 치환
    html = html.replace(/<div\s+th:replace="~\{fragments\/components\s+::\s+calculatorSideNote\}"\s*>[\s\S]*?<\/div>/g, renderCalculatorSideNote());

    // ResultEmptyState 치환
    html = html.replace(/<div[^>]*th:replace="~\{fragments\/components\s+::\s+resultEmptyState\('([^']+)'\)\}"\s*>[\s\S]*?<\/div>/g, (m, msg) => renderResultEmptyState(msg));
    html = html.replace(/<div[^>]*th:replace="~\{fragments\/components\s+::\s+resultEmptyState\([^)]*\)\}"\s*>[\s\S]*?<\/div>/g, renderResultEmptyState());

    // Disclaimer 치환 (공백 포함 `\s*>` 대응)
    html = html.replace(/<div\s+th:replace="~\{fragments\/components\s+::\s+disclaimer\('([^']+)'\)\}"\s*>[\s\S]*?<\/div>/g, (m, text) => renderDisclaimer(text));
    html = html.replace(/<div\s+th:replace="~\{fragments\/components\s+::\s+disclaimer\([^)]*\)\}"\s*>[\s\S]*?<\/div>/g, renderDisclaimer());

    // Longform content 치환
    html = html.replace(/<div\s+th:replace="~\{fragments\/longform\s+::\s+calculatorContent\([^)]*\)\}"\s*>[\s\S]*?<\/div>/g, extractLongform(page.key));

    // index.html 특수 처리: hero-card, electricityFeatureActive, calculatorPages
    if (page.key === 'home') {
      html = html.replace(
        /<a class="hero-card"\s+th:href="\$\{homeHeroHref\}"\s+th:attr="aria-label=\$\{homeHeroLabel \+ '로 이동'\}">/,
        '<a class="hero-card" href="/mortgage-monthly-payment-calculator" aria-label="주담대 월납입 계산기로 이동">'
      );
      html = html.replace(/<th:block\s+th:if="\$\{electricityFeatureActive\}">([\s\S]*?)<\/th:block>/g, '$1');
      html = html.replace(/<a\s+th:unless="\$\{electricityFeatureActive\}"[^>]*>[\s\S]*?<\/a>/g, '');
      const calcCards = CALCULATOR_PAGES.map((c) => `
        <a class="calculator-card" href="${c.path}">
            <span class="card-badge">계산기</span>
            <h3>${c.label}</h3>
            <p>${c.description}</p>
        </a>
      `).join('\n');
      html = html.replace(/<a class="calculator-card"\s+th:each="calculator : \$\{calculatorPages\}"[\s\S]*?<\/a>/g, calcCards);
    }

    // guide.html 카드 목록
    if (page.key === 'guide') {
      const allGuideCards = GUIDE_PAGES.map((g) => `
        <a class="calculator-card" href="${g.path}">
            <span class="card-badge">가이드</span>
            <h3>${g.label}</h3>
            <p>${g.description}</p>
        </a>
      `).join('\n');
      html = html.replace(/<a class="calculator-card"\s+th:each="guidePage : \$\{guidePages\}"[\s\S]*?<\/a>/g, allGuideCards);
    }

    // contact / about / privacy / disclaimer mailto 링크 복원 + 복사 버튼
    html = html.replace(
      /<a class="primary-button"\s+th:href="'mailto:' \+ \$\{contactEmail\}"\s+th:text="\$\{contactEmail\}">[^<]*<\/a>/g,
      aitMode
        ? `<div class="hero-actions"><button class="primary-button" type="button" data-copy-email="${APP_CONTACT_EMAIL}">이메일 주소 복사 (${APP_CONTACT_EMAIL})</button></div>`
        : `<div class="hero-actions"><a class="primary-button" href="mailto:${APP_CONTACT_EMAIL}">${APP_CONTACT_EMAIL}</a><button class="ghost-button" type="button" data-copy-email="${APP_CONTACT_EMAIL}">이메일 주소 복사</button></div>`
    );
    html = html.replace(
      /<a\s+th:href="'mailto:' \+ \$\{contactEmail\}"\s+th:text="\$\{contactEmail\}">[^<]*<\/a>/g,
      aitMode
        ? `<strong>${APP_CONTACT_EMAIL}</strong>`
        : `<a href="mailto:${APP_CONTACT_EMAIL}">${APP_CONTACT_EMAIL}</a>`
    );

    // 정적 예시 비교표 사전 렌더링 (0원 더미 행 제거)
    if (page.key === 'annual-salary-net') {
      html = html.replace(
        /(<table[^>]*id="annual-salary-examples"[\s\S]*?<tbody>)[\s\S]*?(<\/tbody>)/,
        `$1\n${renderAnnualSalaryExampleRows()}\n$2`
      );
    }
    if (page.key === 'electricity-bill') {
      html = html.replace(
        /(<table[^>]*id="electricity-usage-comparison"[\s\S]*?<tbody>)[\s\S]*?(<\/tbody>)/,
        `$1\n${renderElectricityExampleRows()}\n$2`
      );
    }
    if (page.key === 'air-conditioner-cost') {
      html = html.replace(
        /(<table[^>]*id="air-conditioner-comparison"[\s\S]*?<tbody>)[\s\S]*?(<\/tbody>)/,
        `$1\n${renderAirConditionerExampleRows()}\n$2`
      );
    }
    if (page.key === 'loan') {
      html = html.replace(/<section class="content-card"[^>]*th:if="[^"]*result[^"]*"[^>]*>/g, '<section class="content-card" data-loan-schedule-section hidden>');
      // #loan-schedule의 tbody만 비우고 #loan-repayment-comparison은 사전 계산 채우기
      html = html.replace(
        /(<table[^>]*id="loan-schedule"[\s\S]*?<tbody>)[\s\S]*?(<\/tbody>)/,
        '$1$2'
      );
      html = html.replace(
        /(<table[^>]*id="loan-repayment-comparison"[\s\S]*?<tbody>)[\s\S]*?(<\/tbody>)/,
        `$1\n${renderLoanComparisonRows()}\n$2`
      );
      if (aitMode) {
        html = html.replace(
          /(<button[^>]*data-download-table="loan-schedule"[^>]*>)[^<]*(<\/button>)/,
          '$1상환표 복사$2'
        );
      }
    }

    // 가이드 내 외부 링크 정리 (aitMode에서는 외부 이탈 링크 대신 참고 안내 텍스트)
    if (aitMode && page.key.startsWith('guide-')) {
      html = html.replace(
        /<a\s+href="(https?:\/\/[^"]+)"[^>]*>([^<]+)<\/a>/g,
        (m, url, label) => {
          let host = '';
          try { host = new URL(url).hostname.replace(/^www\./, ''); } catch { host = url; }
          return `<span class="source-pill">${label} (${host})</span>`;
        }
      );
    }

    // Spring/Thymeleaf 폼 속성 정제
    html = html.replace(/th:action="@[^"]*"/g, '');
    html = html.replace(/th:object="\$\{[^"]*\}"/g, '');
    html = html.replace(/th:field="\*\{([^}]+)\}"/g, 'id="$1" name="$1"');
    html = html.replace(/th:value="\$\{[^"]*\}"/g, '');
    html = html.replace(/th:classappend="[^"]*"/g, '');
    html = html.replace(/<span\s+class="field-error"[^>]*>[\s\S]*?<\/span>/g, '');

    // DTO 기본값 주입 (th:field / th:value 정제 후 실행)
    html = applyFormDefaults(html, page.key);

    // 결과 패널에 hidden 속성 보장
    if (html.includes('class="result-panel"') && !html.includes('data-annual-salary-result-panel') && !html.includes('data-domestic-stock-tax-result-panel')) {
      html = html.replace(/th:if="[^"]*result\s*!=\s*null[^"]*"/g, '');
      html = html.replace(/<section class="result-panel"([^>]*)>/g, (m, attrs) => {
        if (attrs.includes('hidden')) return m;
        return `<section class="result-panel"${attrs} hidden>`;
      });
    }

    // 반응형 테이블 래퍼 접근성 속성 보강
    html = html.replace(/<div class="table-scroll overflow-x-auto">/g, '<div class="table-scroll overflow-x-auto" tabindex="0" role="region" aria-label="데이터 표">');

    // 남은 th: 문법 정리
    html = html.replace(/th:[a-zA-Z0-9_-]+="[^"]*"/g, '');

    // AIT SPA 라우터용 페이지 본문 추출 (<main> 내부, footer 제외)
    if (aitMode) {
      const mainMatch = html.match(/<main class="main-content"[^>]*>([\s\S]*?)<footer class="footer">/);
      if (mainMatch) {
        pagesMap[page.path] = {
          key: page.key,
          title: page.title,
          mainHtml: mainMatch[1].trim()
        };
      }
    }

    // 파일 저장
    if (page.path === '/') {
      fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8');
    } else {
      const slug = page.path.replace(/^\//, '');
      const outPath = path.join(outDir, `${slug}.html`);
      fs.mkdirSync(path.dirname(outPath), { recursive: true });
      fs.writeFileSync(outPath, html, 'utf8');

      const cleanOutPath = path.join(outDir, slug, 'index.html');
      fs.mkdirSync(path.dirname(cleanOutPath), { recursive: true });
      fs.writeFileSync(cleanOutPath, html, 'utf8');
    }
  }

  // 3. 에러 페이지 복사 (404.html)
  const error404Src = path.join(templatesDir, 'error/404.html');
  if (fs.existsSync(error404Src)) {
    let e404 = fs.readFileSync(error404Src, 'utf8');
    const dummyPage = { title: '페이지를 찾을 수 없습니다 | 머니계산기', description: '요청하신 페이지가 존재하지 않거나 주소가 변경되었습니다.', path: '/404', key: '404' };
    e404 = e404.replace(/<head\s+th:replace="[^"]*"\s*>[\s\S]*?<\/head>/g, renderHead(dummyPage, aitMode));
    e404 = e404.replace(/<aside\s+th:replace="[^"]*"\s*>[\s\S]*?<\/aside>/g, renderNav('', aitMode));
    e404 = e404.replace(/<footer\s+th:replace="[^"]*"\s*>[\s\S]*?<\/footer>/g, renderFooter(aitMode));
    fs.writeFileSync(path.join(outDir, '404.html'), e404, 'utf8');
  }

  if (!aitMode) {
    // 4. sitemap.xml 생성
    const sitemapPages = ALL_PAGES.filter((p) => p.inSitemap);
    const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapPages.map((p) => `  <url>
    <loc>${BASE_URL}${p.path}</loc>
    <lastmod>${p.lastModified}</lastmod>
    <changefreq>${p.path === '/' ? 'daily' : 'weekly'}</changefreq>
    <priority>${p.path === '/' ? '1.0' : '0.8'}</priority>
  </url>`).join('\n')}
</urlset>`;
    fs.writeFileSync(path.join(outDir, 'sitemap.xml'), sitemapXml, 'utf8');
    console.log('[Build] Generated sitemap.xml.');

    // 5. robots.txt 생성
    const robotsTxt = `User-agent: *
Allow: /

Sitemap: ${BASE_URL}/sitemap.xml
`;
    fs.writeFileSync(path.join(outDir, 'robots.txt'), robotsTxt, 'utf8');
    console.log('[Build] Generated robots.txt.');

    // 6. rss.xml 생성
    const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>${APP_NAME}</title>
  <link>${BASE_URL}/</link>
  <description>${APP_DESC}</description>
  <atom:link href="${BASE_URL}/rss.xml" rel="self" type="application/rss+xml" />
  <language>ko-KR</language>
  <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
${sitemapPages.map((p) => `  <item>
    <title><![CDATA[${p.title}]]></title>
    <link>${BASE_URL}${p.path}</link>
    <guid isPermaLink="true">${BASE_URL}${p.path}</guid>
    <description><![CDATA[${p.description}]]></description>
    <pubDate>${new Date(p.lastModified).toUTCString()}</pubDate>
  </item>`).join('\n')}
</channel>
</rss>`;
    fs.writeFileSync(path.join(outDir, 'rss.xml'), rssXml, 'utf8');
    console.log('[Build] Generated rss.xml.');

    // 7. .well-known/assetlinks.json 생성
    const assetlinksDir = path.join(outDir, '.well-known');
    fs.mkdirSync(assetlinksDir, { recursive: true });
    const assetlinksJson = [
      {
        relation: ['delegate_permission/common.handle_all_urls'],
        target: {
          namespace: 'android_app',
          package_name: 'com.moneycalculator.app',
          sha256_cert_fingerprints: []
        }
      }
    ];
    fs.writeFileSync(path.join(assetlinksDir, 'assetlinks.json'), JSON.stringify(assetlinksJson, null, 2), 'utf8');
    console.log('[Build] Generated .well-known/assetlinks.json.');
  }

  console.log(`[Build] Successfully compiled ${ALL_PAGES.length} pages!`);
  return { pagesMap, outDir };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  buildSite().catch((err) => {
    console.error('[Build Error]', err);
    process.exit(1);
  });
}
